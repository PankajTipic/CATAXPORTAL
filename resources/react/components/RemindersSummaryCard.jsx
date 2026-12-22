import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  AlertTriangle,
  FileText,
  ShieldAlert,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

export default function RemindersSummaryCard({ track: propTrack = "self" }) {
  const navigate = useNavigate();
  const { notifications, unreadCount, selfUnreadCount, hireCaUnreadCount, markAsRead, seedSampleReminders, loading } = useNotifications();

  // Get active unread notifications for this specific track
  const activeReminders = notifications
    .filter((n) => !n.is_read)
    .filter((n) => {
      if (propTrack === "self") return n.track === "self" || n.track === "both";
      if (propTrack === "hire_ca") return n.track === "hire_ca" || n.track === "both";
      return true;
    })
    .slice(0, 3);

  if (activeReminders.length === 0) {
    return null;
  }

  const trackCount = propTrack === "self" ? selfUnreadCount : propTrack === "hire_ca" ? hireCaUnreadCount : unreadCount;

  const getIcon = (item) => {
    if (item.category === "itd_notice" || item.type === "notice") {
      return <ShieldAlert size={16} color="#dc2626" />;
    }
    if (item.category === "missing_doc" || item.type === "action_required") {
      return <FileText size={16} color="#ea580c" />;
    }
    if (item.category === "advance_tax" || item.type === "deadline") {
      return <Calendar size={16} color="#d97706" />;
    }
    return <Clock size={16} color="#db2777" />;
  };

  const handleAction = (item) => {
    markAsRead(item.id);
    if (item.action_url) {
      navigate(item.action_url);
    }
  };

  return (
    <div
      style={{
        background: propTrack === "hire_ca"
          ? "linear-gradient(135deg, #ffffff 0%, #faf5ff 100%)"
          : "linear-gradient(135deg, #ffffff 0%, #fffbf7 100%)",
        border: propTrack === "hire_ca" ? "1.5px solid #e9d5ff" : "1.5px solid #fed7aa",
        borderRadius: "16px",
        padding: "16px 20px",
        marginBottom: "20px",
        boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span
            style={{
              background: propTrack === "hire_ca" ? "#f3e8ff" : "#ffedd5",
              color: propTrack === "hire_ca" ? "#7c3aed" : "#ea580c",
              width: "28px",
              height: "28px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Bell size={16} />
          </span>
          <div>
            <h6 style={{ margin: 0, fontWeight: "800", color: "#0f172a", fontSize: "14px" }}>
              {propTrack === "hire_ca"
                ? "Assigned Tax Agent Requests & Action Items"
                : "Self-Filing Deadlines & Compliance Alerts"}
            </h6>
            <span style={{ fontSize: "11.5px", color: "#64748b" }}>
              {trackCount} pending reminder{trackCount !== 1 ? "s" : ""} for your active track
            </span>
          </div>
        </div>

        <button
          onClick={seedSampleReminders}
          disabled={loading}
          style={{
            background: "transparent",
            border: propTrack === "hire_ca" ? "1px dashed #d8b4fe" : "1px dashed #fdba74",
            color: propTrack === "hire_ca" ? "#7c3aed" : "#ea580c",
            borderRadius: "8px",
            padding: "4px 10px",
            fontSize: "11px",
            fontWeight: "700",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <Sparkles size={12} />
          <span>{loading ? "Refreshing..." : "Sync Reminders"}</span>
        </button>
      </div>

      {/* Grid of Top 3 Reminders */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "12px",
        }}
      >
        {activeReminders.map((item) => {
          const isUrgent = item.priority === "urgent";

          return (
            <div
              key={item.id}
              style={{
                background: "#ffffff",
                border: isUrgent ? "1px solid #fca5a5" : propTrack === "hire_ca" ? "1px solid #e9d5ff" : "1px solid #fed7aa",
                borderRadius: "12px",
                padding: "12px 14px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "10px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    {getIcon(item)}
                    <span
                      style={{
                        background: isUrgent ? "#fee2e2" : propTrack === "hire_ca" ? "#f3e8ff" : "#ffedd5",
                        color: isUrgent ? "#b91c1c" : propTrack === "hire_ca" ? "#7c3aed" : "#c2410c",
                        fontSize: "10px",
                        fontWeight: "800",
                        padding: "1px 6px",
                        borderRadius: "4px",
                        textTransform: "uppercase",
                      }}
                    >
                      {item.category.replace("_", " ")}
                    </span>
                  </div>

                  {item.days_left !== null && (
                    <span style={{ fontSize: "11px", fontWeight: "700", color: isUrgent ? "#dc2626" : "#d97706" }}>
                      ⏱️ {item.days_left === 0 ? "Due Today" : `${item.days_left}d left`}
                    </span>
                  )}
                </div>

                <div style={{ fontWeight: "700", fontSize: "12.5px", color: "#1e293b", marginBottom: "4px", lineHeight: "1.3" }}>
                  {item.title}
                </div>

                <div
                  style={{
                    fontSize: "11.5px",
                    color: "#64748b",
                    lineHeight: "1.4",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                  title={item.message}
                >
                  {item.message}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "6px", borderTop: "1px solid #f1f5f9" }}>
                <button
                  onClick={() => handleAction(item)}
                  style={{
                    background: isUrgent ? "#dc2626" : propTrack === "hire_ca" ? "#7c3aed" : "#ea580c",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "6px",
                    padding: "4px 10px",
                    fontSize: "11px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <span>{item.action_label || "Resolve"}</span>
                  <ArrowRight size={12} />
                </button>

                <button
                  onClick={() => markAsRead(item.id)}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#94a3b8",
                    fontSize: "11px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                  title="Mark as read"
                >
                  <CheckCircle2 size={12} />
                  <span>Dismiss</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
