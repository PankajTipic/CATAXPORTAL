import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, ArrowRight, X, Calendar, Clock, FileWarning, ShieldAlert } from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

export default function UrgentReminderBanner({ track: propTrack }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { notifications, markAsRead, dismiss } = useNotifications();
  const [dismissedLocal, setDismissedLocal] = useState(false);

  // Auto-detect track from location or prop
  const activeTrack = propTrack || (() => {
    if (location.pathname.startsWith("/dashboard")) return "self";
    if (location.pathname.startsWith("/agent") || location.pathname.startsWith("/ca-portal")) return "hire_ca";
    return "all";
  })();

  // Filter urgent unread notifications specifically for the current track
  const urgentItem = notifications.find((n) => {
    if (n.is_read) return false;

    // Check track match
    if (activeTrack === "self") {
      if (n.track !== "self" && n.track !== "both") return false;
    } else if (activeTrack === "hire_ca") {
      if (n.track !== "hire_ca" && n.track !== "both") return false;
    }

    return n.priority === "urgent" || n.is_overdue || (n.days_left !== null && n.days_left <= 3);
  });

  if (!urgentItem || dismissedLocal) return null;

  const handleAction = () => {
    markAsRead(urgentItem.id);
    if (urgentItem.action_url) {
      navigate(urgentItem.action_url);
    }
  };

  const handleDismiss = () => {
    setDismissedLocal(true);
    dismiss(urgentItem.id);
  };

  const isOverdue = urgentItem.is_overdue;

  const getTrackLabel = () => {
    if (urgentItem.track === "hire_ca") return "TAX AGENT ACTION";
    if (urgentItem.track === "self") return "SELF FILING ALERT";
    return "GOVT NOTICE";
  };

  return (
    <div
      style={{
        background: isOverdue
          ? "linear-gradient(90deg, #b91c1c 0%, #991b1b 100%)"
          : urgentItem.track === "hire_ca"
          ? "linear-gradient(90deg, #7c3aed 0%, #a855f7 50%, #db2777 100%)"
          : "linear-gradient(90deg, #ea580c 0%, #c2410c 40%, #be185d 100%)",
        color: "#ffffff",
        padding: "10px 20px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        position: "relative",
        zIndex: 90,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: "260px" }}>
          <span
            style={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              width: "28px",
              height: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {isOverdue ? <AlertCircle size={16} /> : <Clock size={16} />}
          </span>

          <div style={{ fontSize: "13px", lineHeight: "1.4" }}>
            <span
              style={{
                background: "rgba(255,255,255,0.25)",
                fontWeight: "900",
                fontSize: "10px",
                padding: "2px 7px",
                borderRadius: "4px",
                marginRight: "8px",
                letterSpacing: "0.5px",
                textTransform: "uppercase",
              }}
            >
              {isOverdue ? "OVERDUE ACTION" : getTrackLabel()}
            </span>
            <strong style={{ fontWeight: "700" }}>{urgentItem.title}</strong>
            <span style={{ opacity: 0.92, marginLeft: "6px" }} className="d-none d-md-inline">
              — {urgentItem.message}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {urgentItem.days_left !== null && !isOverdue && (
            <span
              style={{
                fontSize: "11px",
                fontWeight: "800",
                background: "rgba(0,0,0,0.2)",
                padding: "4px 8px",
                borderRadius: "6px",
              }}
            >
              ⏱️ {urgentItem.days_left === 0 ? "Due Today" : `${urgentItem.days_left}d remaining`}
            </span>
          )}

          <button
            onClick={handleAction}
            style={{
              background: "#ffffff",
              color: isOverdue ? "#991b1b" : urgentItem.track === "hire_ca" ? "#7c3aed" : "#c2410c",
              border: "none",
              borderRadius: "20px",
              padding: "5px 14px",
              fontSize: "12px",
              fontWeight: "800",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "4px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
              whiteSpace: "nowrap",
            }}
          >
            <span>{urgentItem.action_label || "Resolve Now"}</span>
            <ArrowRight size={13} />
          </button>

          <button
            onClick={handleDismiss}
            style={{
              background: "transparent",
              border: "none",
              color: "rgba(255,255,255,0.7)",
              cursor: "pointer",
              padding: "4px",
              display: "flex",
              alignItems: "center",
            }}
            title="Dismiss banner"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
