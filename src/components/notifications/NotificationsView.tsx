import React from 'react';
import { Check, CheckCheck, SlidersHorizontal } from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { IconButton } from '../common/Button';
import { Ring } from '../common/CoverRing';
import { ScreenHeader } from '../common/ScreenHeader';
import { NotificationCard } from './NotificationCard';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onBack: () => void;
  onSelectAppliance: (id: number) => void;
  onOpenReminderSettings: () => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  dismissedIds?: Set<string>;
  onDismissNotification?: (id: string) => void;
  onShowToast: (msg: string) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onBack,
  onSelectAppliance,
  onOpenReminderSettings,
  onMarkAsRead,
  onMarkAllAsRead,
  dismissedIds,
  onDismissNotification,
  onShowToast,
}) => {
  // Filter out any dismissed notifications if tracking dismissals
  const activeNotifications = notifications.filter(
    (n) => !dismissedIds || !dismissedIds.has(n.id)
  );

  const unreadCount = activeNotifications.filter((n) => !n.isRead).length;

  const handleCardClick = (n: AppNotification) => {
    onMarkAsRead(n.id);
    if (n.applianceId) {
      onSelectAppliance(n.applianceId);
    }
  };

  const handleDismiss = (id: string) => {
    if (onDismissNotification) {
      onDismissNotification(id);
    } else {
      onMarkAsRead(id);
    }
  };

  return (
    <div className="min-h-screen bg-ground pb-10">
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : undefined}
        onBack={onBack}
        backLabel="Back to home"
        rightElement={
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <IconButton
                onClick={() => {
                  onMarkAllAsRead();
                  onShowToast('All notifications marked as read ✓');
                }}
                title="Mark all as read"
                aria-label="Mark all as read"
              >
                <CheckCheck className="h-5 w-5" strokeWidth={2} />
              </IconButton>
            )}
            <IconButton onClick={onOpenReminderSettings} title="Notification preferences" aria-label="Notification preferences">
              <SlidersHorizontal className="h-5 w-5" strokeWidth={2} />
            </IconButton>
          </div>
        }
      />

      {activeNotifications.length > 0 ? (
        <div className="divide-y divide-line border-y border-line">
          {activeNotifications.map((notif) => (
            <NotificationCard key={notif.id} notification={notif} onClick={handleCardClick} onDismiss={handleDismiss} />
          ))}
        </div>
      ) : (
        <div className="px-8 pt-20 text-center">
          <div className="flex justify-center">
            <Ring fraction={1} size={104} strokeWidth={7} colour="text-good">
              <Check className="h-10 w-10 text-good" strokeWidth={2.2} />
            </Ring>
          </div>
          <h2 className="mt-5 text-heading font-bold tracking-tight text-ink">You're all caught up!</h2>
          <p className="mt-2 text-body text-muted">Nothing needs your attention right now.</p>
        </div>
      )}
    </div>
  );
};
