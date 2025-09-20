import { create } from 'zustand';
import { Notification } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface NotificationStore {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  removeNotification: (id: string) => void;
  markAsRead: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  
  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: uuidv4(),
      timestamp: new Date(),
      read: false,
    };
    
    set((state) => ({
      notifications: [newNotification, ...state.notifications],
    }));
    
    // 自动移除通知（除了错误类型）
    if (notification.type !== 'error') {
      setTimeout(() => {
        get().removeNotification(newNotification.id);
      }, 5000);
    }
  },
  
  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },
  
  markAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },
  
  clearAll: () => {
    set({ notifications: [] });
  },
}));

export const useNotifications = () => {
  const { notifications, addNotification, removeNotification, markAsRead, clearAll } = useNotificationStore();
  
  // 便捷方法
  const notify = {
    success: (title: string, message?: string) => {
      addNotification({ type: 'success', title, message: message || '' });
    },
    error: (title: string, message?: string) => {
      addNotification({ type: 'error', title, message: message || '' });
    },
    warning: (title: string, message?: string) => {
      addNotification({ type: 'warning', title, message: message || '' });
    },
    info: (title: string, message?: string) => {
      addNotification({ type: 'info', title, message: message || '' });
    },
  };
  
  return {
    notifications,
    addNotification,
    removeNotification,
    markAsRead,
    clearAll,
    notify,
  };
};