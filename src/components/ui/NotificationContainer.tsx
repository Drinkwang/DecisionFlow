import React from 'react';
import { Notification } from '@/types';
import { useNotifications } from '@/hooks/useNotifications';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { clsx } from 'clsx';

interface NotificationContainerProps {
  notifications: Notification[];
}

const NotificationItem: React.FC<{ notification: Notification }> = ({ notification }) => {
  const { removeNotification } = useNotifications();
  
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };
  
  const colors = {
    success: 'bg-success-50 border-success-200 text-success-800',
    error: 'bg-danger-50 border-danger-200 text-danger-800',
    warning: 'bg-warning-50 border-warning-200 text-warning-800',
    info: 'bg-primary-50 border-primary-200 text-primary-800',
  };
  
  const iconColors = {
    success: 'text-success-600',
    error: 'text-danger-600',
    warning: 'text-warning-600',
    info: 'text-primary-600',
  };
  
  const Icon = icons[notification.type];
  
  return (
    <div
      className={clsx(
        'flex items-start p-4 rounded-lg border shadow-sm animate-slide-down',
        colors[notification.type]
      )}
    >
      <Icon className={clsx('w-5 h-5 mt-0.5 mr-3 flex-shrink-0', iconColors[notification.type])} />
      
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium">{notification.title}</h4>
        {notification.message && (
          <p className="mt-1 text-sm opacity-90">{notification.message}</p>
        )}
        
        {notification.action && (
          <button
            onClick={notification.action.callback}
            className="mt-2 text-sm font-medium underline hover:no-underline"
          >
            {notification.action.label}
          </button>
        )}
      </div>
      
      <button
        onClick={() => removeNotification(notification.id)}
        className="ml-3 flex-shrink-0 p-1 rounded-md hover:bg-black/10 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const NotificationContainer: React.FC<NotificationContainerProps> = ({ notifications }) => {
  if (notifications.length === 0) return null;
  
  return (
    <div className="fixed top-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)] space-y-2">
      {notifications.slice(0, 5).map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </div>
  );
};