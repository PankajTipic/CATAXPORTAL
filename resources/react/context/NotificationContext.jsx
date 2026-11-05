import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/client";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [urgentCount, setUrgentCount] = useState(0);
  const [remindersCount, setRemindersCount] = useState(0);
  const [selfUnreadCount, setSelfUnreadCount] = useState(0);
  const [hireCaUnreadCount, setHireCaUnreadCount] = useState(0);
  const [noticesUnreadCount, setNoticesUnreadCount] = useState(0);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastFetched, setLastFetched] = useState(null);

  const token = localStorage.getItem("auth_token");

  const fetchNotifications = useCallback(async (filter = "all", track = "all") => {
    const currentToken = localStorage.getItem("auth_token");
    if (!currentToken) {
      setNotifications([]);
      setUnreadCount(0);
      setUrgentCount(0);
      return;
    }

    try {
      setLoading(true);
      const res = await api.get(`/notifications?filter=${filter}&track=${track}`);
      if (res.data?.status === "success") {
        setNotifications(res.data.data || []);
        setUnreadCount(res.data.unread_count || 0);
        setUrgentCount(res.data.urgent_count || 0);
        setRemindersCount(res.data.reminders_count || 0);
        setSelfUnreadCount(res.data.self_unread_count || 0);
        setHireCaUnreadCount(res.data.hire_ca_unread_count || 0);
        setNoticesUnreadCount(res.data.notices_unread_count || 0);
        setUpcomingDeadlines(res.data.upcoming_deadlines || []);
        setLastFetched(Date.now());
      }
    } catch (err) {
      // Ignore unauthorized or network errors silently
      console.warn("Could not fetch notifications:", err?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll notifications periodically when user is logged in
  useEffect(() => {
    if (token) {
      fetchNotifications();
      const interval = setInterval(() => {
        fetchNotifications();
      }, 45000); // 45 seconds
      return () => clearInterval(interval);
    }
  }, [token, fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      // Optimistic update
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));

      const res = await api.post(`/notifications/${id}/read`);
      if (res.data?.unread_count !== undefined) {
        setUnreadCount(res.data.unread_count);
      }
    } catch (err) {
      console.error("Failed to mark as read:", err);
      fetchNotifications();
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      setUrgentCount(0);

      await api.post("/notifications/read-all");
    } catch (err) {
      console.error("Failed to mark all as read:", err);
      fetchNotifications();
    }
  };

  const dismiss = async (id) => {
    try {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setUpcomingDeadlines((prev) => prev.filter((n) => n.id !== id));
      const res = await api.post(`/notifications/${id}/dismiss`);
      if (res.data?.unread_count !== undefined) {
        setUnreadCount(res.data.unread_count);
      }
    } catch (err) {
      console.error("Failed to dismiss notification:", err);
      fetchNotifications();
    }
  };

  const seedSampleReminders = async () => {
    try {
      setLoading(true);
      await api.post("/notifications/seed-sample");
      await fetchNotifications();
    } catch (err) {
      console.error("Failed to seed sample reminders:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterByTrack = useCallback(
    (track = "all") => {
      if (!track || track === "all") return notifications;
      if (track === "self") {
        return notifications.filter((n) => n.track === "self" || n.track === "both");
      }
      if (track === "hire_ca" || track === "agent") {
        return notifications.filter((n) => n.track === "hire_ca" || n.track === "both");
      }
      return notifications.filter((n) => n.track === track);
    },
    [notifications]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        urgentCount,
        remindersCount,
        selfUnreadCount,
        hireCaUnreadCount,
        noticesUnreadCount,
        upcomingDeadlines,
        loading,
        lastFetched,
        fetchNotifications,
        filterByTrack,
        markAsRead,
        markAllAsRead,
        dismiss,
        seedSampleReminders,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    // Graceful fallback if called outside provider
    return {
      notifications: [],
      unreadCount: 0,
      urgentCount: 0,
      remindersCount: 0,
      upcomingDeadlines: [],
      loading: false,
      fetchNotifications: () => {},
      markAsRead: () => {},
      markAllAsRead: () => {},
      dismiss: () => {},
      seedSampleReminders: () => {},
    };
  }
  return context;
}

