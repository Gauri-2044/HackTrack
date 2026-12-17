import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Platform.css";
import { useHackDrop } from "../context/hackDropStore";

const NOTIFICATION_FILTERS = [
  { id: "all", label: "All Alerts" },
  { id: "unread", label: "Unread" },
  { id: "task_assigned", label: "Task Assigned" },
  { id: "task_deadline", label: "Task Deadline" },
  { id: "task_completed", label: "Task Completed" },
  { id: "hackdrop_shared", label: "HackDrop Shared" },
  { id: "code_reviewed", label: "Code Reviewed" },
  { id: "team_announcement", label: "Announcements" },
  { id: "milestone_updated", label: "Milestones" },
  { id: "ai_plan_generated", label: "AI Plans" },
  { id: "project_update", label: "Project Updates" }
];

function Notification() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotification,
    setHighlightedSnippetId
  } = useHackDrop();

  const filteredNotifications = notifications.filter((notif) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notif.read;
    return notif.type === filter;
  });

  const handleOpenTarget = (notif) => {
    markNotificationRead(notif.id);
    if (notif.snippetId) {
      setHighlightedSnippetId(notif.snippetId);
    }
    navigate(notif.targetRoute || "/dashboard");
  };

  const getIconBadge = (type) => {
    switch (type) {
      case "hackdrop_shared":
      case "code_reviewed":
      case "code":
        return { bg: "rgba(79, 209, 197, 0.12)", color: "var(--accent-teal)", symbol: "</>" };
      case "task_deadline":
      case "deadline":
        return { bg: "rgba(236, 72, 153, 0.12)", color: "var(--accent-pink)", symbol: "!" };
      case "task_assigned":
      case "task":
        return { bg: "rgba(245, 158, 11, 0.12)", color: "var(--accent-orange)", symbol: "✓" };
      case "task_completed":
      case "milestone_updated":
      case "success":
        return { bg: "rgba(79, 209, 197, 0.12)", color: "var(--accent-teal)", symbol: "★" };
      case "ai_plan_generated":
        return { bg: "rgba(139, 92, 246, 0.14)", color: "var(--accent-purple)", symbol: "✦" };
      case "team_announcement":
      case "team":
        return { bg: "rgba(59, 130, 246, 0.12)", color: "var(--accent-blue)", symbol: "#" };
      default:
        return { bg: "rgba(59, 130, 246, 0.12)", color: "var(--accent-blue)", symbol: "i" };
    }
  };

  return (
    <div className="dash-content ht-page">
      {/* HEADER SECTION */}
      <div className="ht-page-header">
        <div>
          <div className="ht-badge-row" style={{ marginBottom: "8px" }}>
            <span className="ht-pill teal">Frontend Notification Center</span>
            <span className="ht-pill">{unreadCount} unread</span>
          </div>
          <h1 className="ht-page-title">
            Message <span>Center</span>
          </h1>
          <p className="ht-page-subtitle">
            Track task updates, deadlines, HackDrop code shares, AI plans, announcements, and project activity.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="ht-btn"
          >
            Mark all as read
          </button>
        )}
      </div>

      {/* FILTER BAR */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", overflowX: "auto", paddingBottom: "8px" }}>
        {NOTIFICATION_FILTERS.map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setFilter(btn.id)}
            className={`ht-btn ht-btn-sm ${filter === btn.id ? "ht-btn-primary" : ""}`}
            style={{ whiteSpace: "nowrap" }}
          >
            {btn.id === "unread" ? `Unread (${unreadCount})` : btn.label}
          </button>
        ))}
      </div>

      {/* NOTIFICATIONS LIST */}
      {filteredNotifications.length === 0 ? (
        <div className="ht-card" style={{ textAlign: "center", padding: "50px 20px" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem", margin: 0 }}>
            No notifications found in this category.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {filteredNotifications.map((notif) => {
            const badge = getIconBadge(notif.type);
            return (
              <div
                key={notif.id}
                className="ht-card"
                style={{
                  display: "flex",
                  gap: "16px",
                  padding: "18px 20px",
                  opacity: notif.read ? 0.78 : 1,
                  borderLeft: !notif.read
                    ? "4px solid var(--accent-teal)"
                    : "1px solid var(--border-color)"
                }}
              >
                <div
                  style={{
                    background: badge.bg,
                    color: badge.color,
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "0.85rem",
                    flexShrink: 0
                  }}
                >
                  {badge.symbol}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "4px" }}>
                    <h3 style={{ color: "var(--text-primary)", fontSize: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
                      {notif.title}
                      {!notif.read && (
                        <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "var(--accent-teal)" }} />
                      )}
                    </h3>
                    <span style={{ color: "var(--text-muted)", fontSize: "0.76rem", whiteSpace: "nowrap" }}>
                      {notif.time}
                    </span>
                  </div>

                  <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", lineHeight: 1.5, margin: 0 }}>
                    {notif.message}
                  </p>

                  <div style={{ display: "flex", gap: "12px", marginTop: "12px", alignItems: "center", flexWrap: "wrap" }}>
                    {notif.targetRoute && (
                      <button
                        type="button"
                        onClick={() => handleOpenTarget(notif)}
                        className="ht-btn ht-btn-sm ht-btn-primary"
                      >
                        Open &rarr;
                      </button>
                    )}
                    {!notif.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(notif.id)}
                        style={{ background: "none", border: "none", color: "var(--accent-teal)", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer" }}
                      >
                        Mark as Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => clearNotification(notif.id)}
                      style={{ background: "none", border: "none", color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Notification;
