import React from 'react';
import { Bell } from 'lucide-react';

interface HomeHeaderProps {
  userName?: string;
  unreadCount?: number;
  onNotificationClick: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({ userName, unreadCount = 0, onNotificationClick }) => {
  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 17) return 'Good afternoon!';
    return 'Good evening!';
  };

  const displayName = userName && userName.trim() ? userName : 'Guest';

  return (
    <div className="relative w-full z-10 pt-5 sm:pt-6 pb-1">
      {/* Top Header Row with Name, Greeting & Notification Bell */}
      <div className="flex items-start justify-between px-6">
        <div>
          <span className="block text-[15px] sm:text-[16px] font-semibold text-slate-800 dark:text-slate-200 drop-shadow-sm">
            Hi, {displayName}
          </span>
          <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mt-0.5 drop-shadow-sm">
            {getGreeting()}
          </h1>
        </div>

        {/* Notification Bell Button matching reference: 48x48, bg #171C30, border rgba(255,255,255,.1) */}
        <button
          type="button"
          onClick={onNotificationClick}
          aria-label="View notifications"
          className="relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#E4E8F5] transition-all hover:bg-white dark:hover:bg-[#1D233D] active:scale-95 cursor-pointer"
        >
          <Bell className="h-5.5 w-5.5" strokeWidth={1.8} />
          {unreadCount > 0 && (
            <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-[#FF6B63] ring-2 ring-white dark:ring-[#171C30]" />
          )}
        </button>
      </div>

      <div className="h-6 sm:h-8" />
    </div>
  );
};
