import React, { createContext, useState, useCallback } from "react";

export const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = useCallback((notification) => {
    const id = Date.now();
    const newNotification = {
      id,
      type: notification.type || "info",
      message: notification.message,
      duration: notification.duration || 3000,
    };

    setNotifications((prev) => [...prev, newNotification]);

    if (newNotification.duration) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  }, []);

  const success = (message, duration) => {
    addNotification({ type: "success", message, duration });
  };

  const error = (message, duration) => {
    addNotification({ type: "error", message, duration });
  };

  const warning = (message, duration) => {
    addNotification({ type: "warning", message, duration });
  };

  const info = (message, duration) => {
    addNotification({ type: "info", message, duration });
  };

  const value = {
    notifications,
    addNotification,
    removeNotification,
    success,
    error,
    warning,
    info,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};
