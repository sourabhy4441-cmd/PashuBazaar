import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications
} from '../services/api';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const isFetchingRef = useRef(false);

  const fetchNotificationData = useCallback(async (quiet = false) => {
    if (!user || isFetchingRef.current) return;
    try {
      isFetchingRef.current = true;
      if (!quiet) setLoading(true);

      const [listRes, count] = await Promise.all([
        getNotifications({ limit: 10 }).catch(() => ({ data: [] })),
        getUnreadNotificationCount().catch(() => 0)
      ]);

      setNotifications(listRes.data || []);
      setUnreadCount(typeof count === 'number' ? count : (listRes.unreadCount || 0));
    } catch (err) {
      console.warn('[NotificationContext] Fetch error:', err.message);
    } finally {
      isFetchingRef.current = false;
      if (!quiet) setLoading(false);
    }
  }, [user]);

  // Initial fetch and adaptive polling when authenticated
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotificationData(false);

    // Poll every 20 seconds
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchNotificationData(true);
      }
    }, 20000);

    // Refresh immediately when window/tab is focused
    const handleFocus = () => {
      fetchNotificationData(true);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, fetchNotificationData]);

  const markAsRead = async (id) => {
    try {
      // Optimistic update
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, read: true } : n))
      );
      setUnreadCount(prev => Math.max(0, prev - 1));

      await markNotificationAsRead(id);
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      fetchNotificationData(true);
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      await markAllNotificationsAsRead();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
      fetchNotificationData(true);
    }
  };

  const deleteItem = async (id) => {
    try {
      const target = notifications.find(n => n._id === id);
      setNotifications(prev => prev.filter(n => n._id !== id));
      if (target && !target.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      await deleteNotification(id);
    } catch (err) {
      console.error('Failed to delete notification:', err);
      fetchNotificationData(true);
    }
  };

  const clearAll = async () => {
    try {
      setNotifications([]);
      setUnreadCount(0);
      await clearAllNotifications();
    } catch (err) {
      console.error('Failed to clear notifications:', err);
      fetchNotificationData(true);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refreshNotifications: () => fetchNotificationData(false),
        markAsRead,
        markAllAsRead,
        deleteItem,
        clearAll
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    return {
      notifications: [],
      unreadCount: 0,
      loading: false,
      refreshNotifications: () => {},
      markAsRead: () => {},
      markAllAsRead: () => {},
      deleteItem: () => {},
      clearAll: () => {}
    };
  }
  return context;
}
