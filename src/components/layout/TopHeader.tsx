import React from 'react';
import { Bell } from 'lucide-react';

interface TopHeaderProps {
  userName: string;
  isGuest?: boolean;
  onNotificationClick: () => void;
  onPromptGuest?: () => void;
  hasUnread?: boolean;
  unreadCount?: number;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  userName,
  isGuest = false,
  onNotificationClick,
  onPromptGuest,
  hasUnread = false,
  unreadCount = 0,
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = isGuest ? 'Guest' : userName || 'Friend';

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-4 pb-3" style={{ backgroundColor: 'var(--bg)' }}>
      <div>
        <div className="flex items-center gap-1.5 text-caption font-medium" style={{ color: 'var(--t2)' }}>
          <span>{getGreeting()}</span>
          {isGuest && onPromptGuest && (
            <button
              onClick={onPromptGuest}
              className="rounded-full px-2 py-0.5 text-caption font-bold tracking-wide transition-all cursor-pointer"
              style={{
                backgroundColor: 'var(--yb)',
                color: 'var(--yt)',
              }}
            >
              Guest Mode · Unlock Reminders
            </button>
          )}
        </div>
        <h1 className="text-heading font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
          {displayName} 👋
        </h1>
      </div>
      <button
        onClick={onNotificationClick}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
          color: 'var(--t2)',
        }}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 ? (
          <span
            className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-caption font-bold text-white"
            style={{ backgroundColor: 'var(--r)' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : hasUnread ? (
          <span
            className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--r)' }}
          />
        ) : null}
      </button>
    </header>
  );
};
