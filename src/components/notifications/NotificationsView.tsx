import React from 'react';
import {
  ArrowLeft,
  CheckCheck,
  Bell,
  SlidersHorizontal,
} from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { NotificationCard } from './NotificationCard';
import { ScreenHeader } from '../common/ScreenHeader';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onBack: () => void;
  onSelectAppliance: (id: number) => void;
  onMarkServiced: (id: number) => void;
  onOpenReminderSettings: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onShowToast: (msg: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onBack,
  onSelectAppliance,
  onMarkServiced,
  onOpenReminderSettings,
  onMarkAsRead,
  onMarkAllAsRead,
  onShowToast,
}) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleCardClick = (n: AppNotification) => {
    onMarkAsRead(n.id);
    if (n.applianceId) {
      onSelectAppliance(n.applianceId);
    }
  };

  const handleQuickAction = (n: AppNotification) => {
    onMarkAsRead(n.id);
    if (n.type === 'service_overdue' && n.applianceId) {
      onMarkServiced(n.applianceId);
    } else if (n.applianceId) {
      onSelectAppliance(n.applianceId);
    }
  };

  return (
    <div className="pb-32">
      {/* Top Header */}
      <ScreenHeader
        title="Notifications"
        subtitle={
          unreadCount > 0 ? (
            <span style={{ color: 'var(--ac)' }}>{unreadCount} unread</span>
          ) : undefined
        }
        onBack={onBack}
        rightElement={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => {
                  onMarkAllAsRead();
                  onShowToast('All notifications marked as read ✓');
                }}
                title="Mark all as read"
                className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                  color: 'var(--ac)',
                }}
              >
                <CheckCheck className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={onOpenReminderSettings}
              title="Notification preferences"
              className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: 'var(--sf)',
                boxShadow: 'var(--sh)',
                color: 'var(--t2)',
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        }
      />

      {/* Notification Feed */}
      <div className="space-y-3 px-5 pt-1">
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              notification={notif}
              onClick={handleCardClick}
              onQuickAction={handleQuickAction}
            />
          ))
        ) : (
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              backgroundColor: 'var(--sf)',
              boxShadow: 'var(--sh)',
            }}
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--gb)', color: 'var(--gt)' }}>
              <Bell className="h-7 w-7" />
            </div>
            <b className="block text-base font-semibold" style={{ color: 'var(--ink)' }}>
              You're all caught up! 🎉
            </b>
            <p className="mt-1 text-xs" style={{ color: 'var(--t2)' }}>
              No pending alerts. All your appliances are protected and on schedule.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
