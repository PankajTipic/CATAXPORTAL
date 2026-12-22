import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Calendar,
  AlertTriangle,
  FileText,
  CheckCircle2,
  Clock,
  ExternalLink,
  X,
  Sparkles,
  ShieldAlert,
  Info,
  ChevronRight,
  UserCheck,
  FileEdit,
} from "lucide-react";
import { useNotifications } from "../context/NotificationContext";

export default function NotificationCenter({ style, align = "right", track: propTrack }) {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    notifications,
    unreadCount,
    urgentCount,
    selfUnreadCount,
    hireCaUnreadCount,
    noticesUnreadCount,
    remindersCount,
    loading,
    markAsRead,
    markAllAsRead,
    dismiss,
    seedSampleReminders,
  } = useNotifications();

  // Auto-detect track context from route if not provided explicitly
  const detectedTrack = propTrack || (() => {
    if (location.pathname.startsWith("/dashboard")) return "self";
    if (location.pathname.startsWith("/agent") || location.pathname.startsWith("/ca-portal")) return "hire_ca";
    return "all";
  })();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTrack, setActiveTrack] = useState(detectedTrack); // 'all' | 'self' | 'hire_ca' | 'notices'
  const [activeSubTab, setActiveSubTab] = useState("all"); // 'all' | 'actions' | 'deadlines' | 'unread'
  const dropdownRef = useRef(null);

  // Sync active track when route changes
  useEffect(() => {
    if (propTrack) {
      setActiveTrack(propTrack);
    } else if (location.pathname.startsWith("/dashboard")) {
      setActiveTrack("self");
    } else if (location.pathname.startsWith("/agent") || location.pathname.startsWith("/ca-portal")) {
      setActiveTrack("hire_ca");
    }
  }, [location.pathname, propTrack]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Track-aware badge count on the Bell Icon
  const currentBadgeCount = (() => {
    if (detectedTrack === "self") return selfUnreadCount;
    if (detectedTrack === "hire_ca") return hireCaUnreadCount;
    return unreadCount;
  })();

  // Filter items based on Active Track AND Active SubTab
  const filteredNotifications = notifications.filter((item) => {
    // 1. Track Filter
    if (activeTrack === "self") {
      if (item.track !== "self" && item.track !== "both") return false;
    } else if (activeTrack === "hire_ca") {
      if (item.track !== "hire_ca" && item.track !== "both") return false;
    } else if (activeTrack === "notices") {
      if (item.category !== "itd_notice" && item.type !== "notice") return false;
    }

    // 2. SubTab Filter
    if (activeSubTab === "unread") return !item.is_read;
    if (activeSubTab === "actions") return item.type === "action_required" || item.category === "missing_doc" || item.category === "review_approval";
    if (activeSubTab === "deadlines") return item.type === "deadline" || !!item.due_date;
    return true;
  });

  const handleActionClick = (notification) => {
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
    setIsOpen(false);
    if (notification.action_url) {
      navigate(notification.action_url);
    }
  };

  const getCategoryIcon = (item) => {
    if (item.category === "itd_notice" || item.type === "notice") {
      return <ShieldAlert size={17} color="#dc2626" />;
    }
    if (item.category === "missing_doc" || item.type === "action_required") {
      return <FileText size={17} color="#ea580c" />;
    }
    if (item.category === "review_approval") {
      return <CheckCircle2 size={17} color="#7c3aed" />;
    }
    if (item.type === "deadline" || item.category === "advance_tax" || item.category === "itr_deadline") {
      return <Calendar size={17} color="#d97706" />;
    }
    if (item.category === "e_verify") {
      return <Clock size={17} color="#db2777" />;
    }
    return <Info size={17} color="#2563eb" />;
  };

  const getPriorityBadge = (priority, daysLeft, isOverdue) => {
    if (isOverdue) {
      return (
        <span
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            fontSize: "10px",
            fontWeight: "800",
            padding: "2px 7px",
            borderRadius: "6px",
            display: "inline-flex",
            alignItems: "center",
            gap: "3px",
          }}
        >
          ⚠️ OVERDUE
        </span>
      );
    }
    if (priority === "urgent") {
      return (
        <span
          style={{
            background: "#fee2e2",
            color: "#b91c1c",
            fontSize: "10px",
            fontWeight: "800",
            padding: "2px 7px",
            borderRadius: "6px",
            display: "inline-flex",
            alignItems: "center",
            gap: "3px",
          }}
        >
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#dc2626" }} />
          URGENT
        </span>
      );
    }
    if (priority === "high") {
      return (
        <span
          style={{
            background: "#fef3c7",
            color: "#92400e",
            fontSize: "10px",
            fontWeight: "700",
            padding: "2px 7px",
            borderRadius: "6px",
          }}
        >
          HIGH
        </span>
      );
    }
    return null;
  };

  const getTrackBadge = (track) => {
    if (track === "self") {
      return (
        <span style={{ fontSize: "10px", fontWeight: "700", color: "#0A8E4B", background: "#ecfdf5", padding: "1px 6px", borderRadius: "4px" }}>
          Self Filing
        </span>
      );
    }
    if (track === "hire_ca") {
      return (
        <span style={{ fontSize: "10px", fontWeight: "700", color: "#7c3aed", background: "#f5f3ff", padding: "1px 6px", borderRadius: "4px" }}>
          Hire CA
        </span>
      );
    }
    return (
      <span style={{ fontSize: "10px", fontWeight: "700", color: "#c2410c", background: "#fff7ed", padding: "1px 6px", borderRadius: "4px" }}>
        Govt Compliance
      </span>
    );
  };

  const getCountdownBadge = (daysLeft, isOverdue) => {
    if (daysLeft === null || daysLeft === undefined || isOverdue) return null;

    if (daysLeft === 0) {
      return (
        <span style={{ fontSize: "11px", fontWeight: "800", color: "#dc2626", background: "#fef2f2", padding: "2px 6px", borderRadius: "6px" }}>
          ⏱️ Due Today
        </span>
      );
    }
    if (daysLeft === 1) {
      return (
        <span style={{ fontSize: "11px", fontWeight: "800", color: "#ea580c", background: "#fff7ed", padding: "2px 6px", borderRadius: "6px" }}>
          ⏱️ Due Tomorrow
        </span>
      );
    }
    if (daysLeft <= 7) {
      return (
        <span style={{ fontSize: "11px", fontWeight: "700", color: "#d97706", background: "#fffbeb", padding: "2px 6px", borderRadius: "6px" }}>
          ⏱️ {daysLeft} days left
        </span>
      );
    }
    return (
      <span style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", background: "#f1f5f9", padding: "2px 6px", borderRadius: "6px" }}>
        📅 {daysLeft} days left
      </span>
    );
  };

  return (
    <div ref={dropdownRef} style={{ position: "relative", display: "inline-block", ...style }}>
      {/* Bell Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          position: "relative",
          width: "38px",
          height: "38px",
          borderRadius: "50%",
          background: currentBadgeCount > 0 ? "rgba(240, 33, 134, 0.08)" : "#f8fafc",
          border: currentBadgeCount > 0 ? "1.5px solid rgba(240, 33, 134, 0.3)" : "1px solid #e2e8f0",
          color: currentBadgeCount > 0 ? "#E83E8C" : "#475569",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          transition: "all 0.2s ease",
          boxShadow: currentBadgeCount > 0 ? "0 2px 8px rgba(232, 62, 140, 0.15)" : "none",
        }}
        title={`Reminders & Alerts (${currentBadgeCount} unread)`}
        aria-label="Notifications"
      >
        <Bell size={18} />

        {/* Unread Counter Badge */}
        {currentBadgeCount > 0 && (
          <span
            style={{
              position: "absolute",
              top: "-3px",
              right: "-3px",
              background: urgentCount > 0 ? "#ef4444" : "#E83E8C",
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: "900",
              minWidth: "18px",
              height: "18px",
              padding: "0 4px",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #ffffff",
              boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
            }}
          >
            {currentBadgeCount > 99 ? "99+" : currentBadgeCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown Panel */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            right: align === "right" ? 0 : "auto",
            left: align === "left" ? 0 : "auto",
            width: "410px",
            maxWidth: "94vw",
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
            boxShadow: "0 20px 45px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(0,0,0,0.04)",
            zIndex: 1100,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            maxHeight: "600px",
            animation: "fadeIn 0.15s ease-out",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 18px 12px 18px",
              borderBottom: "1px solid #f1f5f9",
              background: "linear-gradient(135deg, #ffffff 0%, #fbfcfe 100%)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "16px" }}>🔔</span>
                <h6 style={{ margin: 0, fontWeight: "800", color: "#0f172a", fontSize: "15px" }}>
                  Reminders & Action Items
                </h6>
                {currentBadgeCount > 0 && (
                  <span
                    style={{
                      background: "rgba(240, 33, 134, 0.12)",
                      color: "#E83E8C",
                      fontSize: "11px",
                      fontWeight: "800",
                      padding: "2px 8px",
                      borderRadius: "12px",
                    }}
                  >
                    {currentBadgeCount} new
                  </span>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: "#64748b",
                      fontSize: "12px",
                      fontWeight: "600",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "4px 8px",
                      borderRadius: "6px",
                    }}
                    title="Mark all as read"
                  >
                    <CheckCheck size={14} />
                    <span>Read all</span>
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#94a3b8",
                    cursor: "pointer",
                    padding: "4px",
                    borderRadius: "6px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* TRACK SWITCHER (Self Filing vs Hire CA vs Notices) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "4px",
                marginTop: "12px",
                background: "#f1f5f9",
                padding: "3px",
                borderRadius: "10px",
              }}
            >
              {[
                { id: "all", label: "All", count: unreadCount },
                { id: "self", label: "Self Filing", count: selfUnreadCount },
                { id: "hire_ca", label: "Hire Tax Agent", count: hireCaUnreadCount },
                { id: "notices", label: "Notices", count: noticesUnreadCount },
              ].map((trk) => {
                const isSelected = activeTrack === trk.id;
                return (
                  <button
                    key={trk.id}
                    onClick={() => setActiveTrack(trk.id)}
                    style={{
                      background: isSelected ? "#ffffff" : "transparent",
                      color: isSelected ? "#0f172a" : "#64748b",
                      border: "none",
                      borderRadius: "8px",
                      padding: "6px 2px",
                      fontSize: "11.5px",
                      fontWeight: isSelected ? "800" : "600",
                      cursor: "pointer",
                      boxShadow: isSelected ? "0 1px 4px rgba(0,0,0,0.06)" : "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <span>{trk.label}</span>
                    {trk.count > 0 && (
                      <span
                        style={{
                          background: isSelected ? "#E83E8C" : "#cbd5e1",
                          color: "#ffffff",
                          fontSize: "9.5px",
                          fontWeight: "900",
                          padding: "1px 5px",
                          borderRadius: "10px",
                          lineHeight: "1.2",
                        }}
                      >
                        {trk.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sub-Filters: All | Action Needed | Deadlines | Unread */}
            <div
              style={{
                display: "flex",
                gap: "6px",
                marginTop: "10px",
                overflowX: "auto",
                paddingBottom: "2px",
              }}
            >
              {[
                { id: "all", label: "All Items" },
                { id: "actions", label: "Action Needed" },
                { id: "deadlines", label: "Deadlines" },
                { id: "unread", label: "Unread" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id)}
                  style={{
                    background: activeSubTab === tab.id ? "#0f172a" : "#ffffff",
                    color: activeSubTab === tab.id ? "#ffffff" : "#475569",
                    border: activeSubTab === tab.id ? "1px solid #0f172a" : "1px solid #e2e8f0",
                    borderRadius: "20px",
                    padding: "3px 10px",
                    fontSize: "11px",
                    fontWeight: activeSubTab === tab.id ? "700" : "600",
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    transition: "all 0.15s ease",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications Scroll List */}
          <div
            style={{
              overflowY: "auto",
              padding: "10px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              flex: 1,
            }}
          >
            {filteredNotifications.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px 16px" }}>
                <div style={{ fontSize: "36px", marginBottom: "8px" }}>🎉</div>
                <h6 style={{ fontWeight: "700", color: "#334155", fontSize: "14px", marginBottom: "4px" }}>
                  {activeTrack === "self"
                    ? "No Self-Filing Reminders"
                    : activeTrack === "hire_ca"
                    ? "No Pending Tax Agent Actions"
                    : "All Caught Up!"}
                </h6>
                <p style={{ fontSize: "12px", color: "#64748b", margin: 0 }}>
                  {activeTrack === "self"
                    ? "Your self-filed returns and deadlines are currently in order."
                    : activeTrack === "hire_ca"
                    ? "Your assigned Tax Agent has all needed items. No action required from you right now."
                    : "No pending compliance tasks or deadlines."}
                </p>
                <button
                  onClick={seedSampleReminders}
                  disabled={loading}
                  style={{
                    marginTop: "14px",
                    background: "rgba(240, 33, 134, 0.08)",
                    border: "1px dashed rgba(240, 33, 134, 0.35)",
                    color: "#E83E8C",
                    borderRadius: "8px",
                    padding: "6px 12px",
                    fontSize: "11px",
                    fontWeight: "700",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Sparkles size={13} />
                  <span>{loading ? "Generating..." : "Generate Sample Reminders"}</span>
                </button>
              </div>
            ) : (
              filteredNotifications.map((n) => {
                const isUrgent = n.priority === "urgent";
                const isOverdue = n.is_overdue;

                return (
                  <div
                    key={n.id}
                    style={{
                      background: n.is_read ? "#f8fafc" : "#ffffff",
                      border: n.is_read
                        ? "1px solid #e2e8f0"
                        : isUrgent
                        ? "1.5px solid #fca5a5"
                        : "1.5px solid rgba(240, 33, 134, 0.25)",
                      borderRadius: "12px",
                      padding: "12px",
                      boxShadow: n.is_read ? "none" : "0 2px 6px rgba(0,0,0,0.03)",
                      position: "relative",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                      <div
                        style={{
                          marginTop: "2px",
                          width: "30px",
                          height: "30px",
                          borderRadius: "8px",
                          background: isUrgent ? "#fee2e2" : "#f1f5f9",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {getCategoryIcon(n)}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "5px", marginBottom: "4px" }}>
                          {getTrackBadge(n.track)}
                          {getPriorityBadge(n.priority, n.days_left, isOverdue)}
                          {getCountdownBadge(n.days_left, isOverdue)}
                          {!n.is_read && (
                            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#E83E8C" }} />
                          )}
                        </div>

                        <div
                          style={{
                            fontWeight: n.is_read ? "700" : "800",
                            color: "#0f172a",
                            fontSize: "13px",
                            lineHeight: "1.35",
                            marginBottom: "4px",
                          }}
                        >
                          {n.title}
                        </div>

                        <div
                          style={{
                            fontSize: "12px",
                            color: "#475569",
                            lineHeight: "1.45",
                            marginBottom: "8px",
                          }}
                        >
                          {n.message}
                        </div>

                        {/* Action CTA + Read / Dismiss controls */}
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "6px" }}>
                          {n.action_url ? (
                            <button
                              onClick={() => handleActionClick(n)}
                              style={{
                                background: isUrgent
                                  ? "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)"
                                  : "linear-gradient(135deg, #E83E8C 0%, #A020C0 100%)",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "8px",
                                padding: "5px 12px",
                                fontSize: "11.5px",
                                fontWeight: "700",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                              }}
                            >
                              <span>{n.action_label || "Take Action"}</span>
                              <ChevronRight size={13} />
                            </button>
                          ) : <div />}

                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            {!n.is_read && (
                              <button
                                onClick={() => markAsRead(n.id)}
                                style={{
                                  background: "transparent",
                                  border: "none",
                                  color: "#64748b",
                                  fontSize: "11px",
                                  cursor: "pointer",
                                  padding: "2px 6px",
                                }}
                                title="Mark as read"
                              >
                                Mark read
                              </button>
                            )}
                            <button
                              onClick={() => dismiss(n.id)}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#94a3b8",
                                cursor: "pointer",
                                padding: "2px",
                                borderRadius: "4px",
                              }}
                              title="Dismiss reminder"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              padding: "10px 16px",
              background: "#f8fafc",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "11px",
              color: "#64748b",
            }}
          >
            <span>Viewing: <strong>{activeTrack === "self" ? "Self Filing Only" : activeTrack === "hire_ca" ? "Hire Tax Agent Only" : activeTrack === "notices" ? "Notices Only" : "All Tracks"}</strong></span>
            <button
              onClick={seedSampleReminders}
              disabled={loading}
              style={{
                background: "transparent",
                border: "none",
                color: "#E83E8C",
                fontWeight: "700",
                cursor: "pointer",
                padding: "2px 6px",
              }}
            >
              ↻ Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
