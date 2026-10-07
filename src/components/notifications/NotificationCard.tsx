import React from 'react';
import {
  Wrench,
  ShieldAlert,
  Clock,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { AppNotification } from '../../types/settings';

export interface NotificationCardProps {
  notification: AppNotification;
  onClick: (notif: AppNotification) => void;
  onQuickAction?: (notif: AppNotification) => void;
  className?: string;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onClick,
  onQuickAction,
  className = '',
}) => {
  const getPriorityIcon = (type: AppNotification['type'], priority: AppNotification['priority']) => {
    switch (priority) {
      case 'urgent':
        return (
          <div
            className="flex h-10 w-10 flex-none items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--rb)', color: 'var(--rt)' }}
          >
            {type.includes('service') ? (
              <Wrench className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </div>
        );
      case 'warning':
        return (
          <div
            className="flex h-10 w-10 flex-none items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--yb)', color: 'var(--yt)' }}
          >
            <Clock className="h-5 w-5" />
          </div>
        );
      case 'info':
      default:
        return (
          <div
            className="flex h-10 w-10 flex-none items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--acb)', color: 'var(--ac)' }}
          >
            <Info className="h-5 w-5" />
          </div>
        );
    }
  };

  const handleQuickActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onQuickAction) {
      onQuickAction(notification);
    }
  };

  return (
    <div
      onClick={() => onClick(notification)}
      className={`relative flex cursor-pointer gap-3.5 rounded-2xl p-4 transition-transform active:scale-[0.99] ${className}`}
      style={{
        backgroundColor: 'var(--sf)',
        boxShadow: 'var(--sh)',
      }}
    >
      {/* Priority icon */}
      {getPriorityIcon(notification.type, notification.priority)}

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <b
            className={`block text-[13px] leading-tight ${
              !notification.isRead ? 'font-bold' : 'font-semibold'
            }`}
            style={{ color: 'var(--ink)' }}
          >
            {notification.title}
          </b>
          <span
            className="flex-none text-[10px] font-medium whitespace-nowrap"
            style={{ color: 'var(--t3)' }}
          >
            {notification.timeAgo}
          </span>
        </div>

        <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--t2)' }}>
          {notification.description}
        </p>

        {/* Action Button & Status Footer */}
        <div className="mt-3 flex items-center justify-between">
          {notification.actionLabel ? (
            <button
              type="button"
              onClick={handleQuickActionClick}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors"
              style={{
                backgroundColor:
                  notification.priority === 'urgent'
                    ? 'var(--rb)'
                    : notification.priority === 'warning'
                    ? 'var(--yb)'
                    : 'var(--acb)',
                color:
                  notification.priority === 'urgent'
                    ? 'var(--rt)'
                    : notification.priority === 'warning'
                    ? 'var(--yt)'
                    : 'var(--ac)',
              }}
            >
              {notification.type === 'service_overdue' && <CheckCircle2 className="h-3 w-3" />}
              {notification.actionLabel} →
            </button>
          ) : (
            <div />
          )}

          {!notification.isRead && (
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--ac)' }}
              title="Unread notification"
            />
          )}
        </div>
      </div>
    </div>
  );
};
