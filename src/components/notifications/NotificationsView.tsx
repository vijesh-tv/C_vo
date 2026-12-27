import React from 'react';
import {
  ArrowLeft,
  CheckCheck,
  Bell,
  SlidersHorizontal,
} from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { NotificationCard } from './NotificationCard';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onBack: () => void;
  onSelectAppliance: (id: number) => void;
  onMarkServiced: (id: number) => void;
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
  onMarkServiced,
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

  const handleQuickAction = (n: AppNotification) => {
    onMarkAsRead(n.id);
    if (n.type === 'service_overdue' && n.applianceId) {
      onMarkServiced(n.applianceId);
    } else if (n.applianceId) {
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
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden">
      {/* Ambient Lighting Blooms (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Dark mode exact Warm Lamp Light ambient background matching Home & Profile */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 480px 360px at 15% 0, rgba(227, 169, 63, 0.12), rgba(227, 169, 63, 0)), #0D111E',
        }}
      />

      {/* Top Header Row with Back Button, Title & Action Pills */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-[#0D111E]/90 border-b border-black/5 dark:border-white/[0.07] transition-colors">
        {/* Left Back Button */}
        <div className="flex items-center">
          <button
            onClick={onBack}
            aria-label="Back to home"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Center Title */}
        <div className="flex-1 text-center px-2 min-w-0">
          <h1 className="text-[18px] font-bold text-slate-900 dark:text-[#F0F3FA] truncate">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="text-[12px] font-medium text-slate-500 dark:text-[#A6AFC8]">
              {unreadCount} unread
            </p>
          )}
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={() => {
                onMarkAllAsRead();
                onShowToast('All notifications marked as read ✓');
              }}
              title="Mark all as read"
              aria-label="Mark all as read"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-700 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
            >
              <CheckCheck className="h-5 w-5" strokeWidth={2} />
            </button>
          )}

          <button
            onClick={onOpenReminderSettings}
            title="Notification preferences"
            aria-label="Notification preferences"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-700 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
          >
            <SlidersHorizontal className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
      </header>

      {/* Notification Feed */}
      <div className="relative z-10 space-y-3.5 px-5 pt-4">
        {activeNotifications.length > 0 ? (
          activeNotifications.map((notif) => (
            <NotificationCard
              key={notif.id}
              notification={notif}
              onClick={handleCardClick}
              onQuickAction={handleQuickAction}
              onDismiss={handleDismiss}
            />
          ))
        ) : (
          <div
            className="rounded-[28px] p-8 text-center bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
              <Bell className="h-6 w-6" strokeWidth={1.8} />
            </div>
            <b className="block text-base font-bold text-slate-900 dark:text-[#F0F3FA]">
              You're all caught up! 🎉
            </b>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-[#A6AFC8] max-w-[280px] mx-auto">
              No pending alerts. All your appliances are protected and on schedule.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
