import { useState, useCallback, useEffect, useRef } from "react";

export type NotificationType = "info" | "success" | "warning" | "error";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
  actions?: {
    label: string;
    onClick: () => void;
  }[];
}

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">) => string;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

// 简单的通知管理 hook
export function useNotification(): NotificationState {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const idCounter = useRef(0);

  const addNotification = useCallback(
    (notification: Omit<Notification, "id">) => {
      const id = `notification-${Date.now()}-${idCounter.current++}`;
      const newNotification = { ...notification, id };

      setNotifications((prev) => [...prev, newNotification]);

      // 自动移除
      if (notification.duration !== 0) {
        setTimeout(() => {
          setNotifications((prev) =>
            prev.filter((n) => n.id !== id)
          );
        }, notification.duration || 5000);
      }

      return id;
    },
    []
  );

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll,
  };
}

// 便捷方法 hook
export function useNotificationHelpers() {
  const { addNotification, removeNotification } = useNotification();

  const success = useCallback(
    (message: string, title: string = "成功") => {
      return addNotification({
        type: "success",
        title,
        message,
        duration: 3000,
      });
    },
    [addNotification]
  );

  const error = useCallback(
    (message: string, title: string = "错误") => {
      return addNotification({
        type: "error",
        title,
        message,
        duration: 5000,
      });
    },
    [addNotification]
  );

  const warning = useCallback(
    (message: string, title: string = "警告") => {
      return addNotification({
        type: "warning",
        title,
        message,
        duration: 4000,
      });
    },
    [addNotification]
  );

  const info = useCallback(
    (message: string, title: string = "提示") => {
      return addNotification({
        type: "info",
        title,
        message,
        duration: 3000,
      });
    },
    [addNotification]
  );

  const confirm = useCallback(
    (
      message: string,
      onConfirm: () => void,
      onCancel?: () => void,
      title: string = "确认"
    ) => {
      return addNotification({
        type: "info",
        title,
        message,
        duration: 0, // 不自动关闭
        actions: [
          {
            label: "确认",
            onClick: () => {
              onConfirm();
              // 手动关闭通知
            },
          },
          {
            label: "取消",
            onClick: () => {
              onCancel?.();
              // 手动关闭通知
            },
          },
        ],
      });
    },
    [addNotification]
  );

  return {
    success,
    error,
    warning,
    info,
    confirm,
    remove: removeNotification,
  };
}

// 桌面通知 hook
export function useDesktopNotification() {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window
      ? Notification.permission
      : "default"
  );

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) {
      return false;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
    return result === "granted";
  }, []);

  const showNotification = useCallback(
    (title: string, options?: NotificationOptions) => {
      if (!("Notification" in window)) {
        console.warn("This browser does not support desktop notifications");
        return null;
      }

      if (permission !== "granted") {
        console.warn("Notification permission not granted");
        return null;
      }

      return new Notification(title, {
        icon: "/icon.png",
        badge: "/icon.png",
        ...options,
      });
    },
    [permission]
  );

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      requestPermission();
    }
  }, [requestPermission]);

  return {
    permission,
    requestPermission,
    showNotification,
    isSupported: "Notification" in window,
  };
}

// 声音提醒 hook
export function useSoundNotification() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const play = useCallback((soundUrl?: string) => {
    const audio = new Audio(soundUrl || "/notification.mp3");
    audio.volume = 0.5;
    audio.play().catch((err) => {
      console.warn("Failed to play notification sound:", err);
    });
  }, []);

  const success = useCallback(() => {
    play("/success.mp3");
  }, [play]);

  const error = useCallback(() => {
    play("/error.mp3");
  }, [play]);

  return { play, success, error };
}
