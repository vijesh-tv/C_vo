import React, { useState, useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  WashingMachine,
  Droplets,
  AirVent,
  Refrigerator,
  Microwave,
  Tv,
  Flame,
  Wrench,
  Camera,
  ShieldCheck,
  X,
  ChevronRight,
} from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { ApplianceCategoryKey } from '../../types/appliance';

interface HeroGlassSectionProps {
  userName?: string;
  isGuest?: boolean;
  notifications: AppNotification[];
  unreadCount?: number;
  onNotificationClick: () => void;
  onSelectAppliance?: (id: number) => void;
  onMarkNotificationRead?: (id: string) => void;
  dismissedIds?: Set<string>;
  onDismissNotification?: (id: string) => void;
}

export const HeroGlassSection: React.FC<HeroGlassSectionProps> = ({
  userName,
  notifications,
  unreadCount = 0,
  onNotificationClick,
  onSelectAppliance,
  onMarkNotificationRead,
  dismissedIds: externalDismissedIds,
  onDismissNotification,
}) => {
  // Dynamic time-of-day greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 17) return 'Good afternoon!';
    return 'Good evening!';
  };

  const displayName = userName && userName.trim() ? userName : 'Guest';

  // Track dismissed notification IDs locally so clicking close immediately hides the top card
  const [localDismissedIds, setLocalDismissedIds] = useState<Set<string>>(new Set());
  const activeDismissedIds = externalDismissedIds || localDismissedIds;

  // Active notifications for the stack, excluding cards dismissed by the user with the close button
  // Note: Only removed when explicitly dismissed via the close button, not simply by viewing/reading
  const stackItems = useMemo(() => {
    return notifications.filter((n) => !activeDismissedIds.has(n.id));
  }, [notifications, activeDismissedIds]);

  const currentNotif = stackItems.length > 0 ? stackItems[0] : null;

  // Dismiss top notification and immediately cycle up the next one
  const handleDismissTop = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentNotif) return;
    const notifId = currentNotif.id;
    setLocalDismissedIds((prev) => new Set([...prev, notifId]));
    if (onDismissNotification) {
      onDismissNotification(notifId);
    }
    if (onMarkNotificationRead) {
      onMarkNotificationRead(notifId);
    }
  };

  // Clicking the front card executes the card's action (does not dismiss the card)
  const handleFrontCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentNotif) {
      if (onMarkNotificationRead) {
        onMarkNotificationRead(currentNotif.id);
      }
      if (currentNotif.applianceId && onSelectAppliance) {
        onSelectAppliance(currentNotif.applianceId);
      } else {
        onNotificationClick();
      }
    }
  };

  // Clicking the stacked area goes to the notifications page
  const handleStackedAreaClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNotificationClick();
  };

  const renderIcon = (cat?: ApplianceCategoryKey) => {
    const props = { className: 'h-6 w-6 text-slate-900 dark:text-slate-100', strokeWidth: 1.8 };
    switch (cat) {
      case 'wm':
        return <WashingMachine {...props} />;
      case 'wp':
        return <Droplets {...props} />;
      case 'ac':
        return <AirVent {...props} />;
      case 'fridge':
        return <Refrigerator {...props} />;
      case 'mw':
        return <Microwave {...props} />;
      case 'tv':
        return <Tv {...props} />;
      case 'gy':
        return <Flame {...props} />;
      case 'other':
        return <Wrench {...props} />;
      default:
        return <ShieldCheck {...props} />;
    }
  };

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

      {/* Compact breathing space below greeting text to fit more elements on screen */}
      <div className={currentNotif ? 'h-6 sm:h-8' : 'h-14 sm:h-18'} />

      {/* STACKED NOTIFICATION SECTION - Only rendered when active notifications exist */}
      {currentNotif && (
        <div className="px-5">
          {/* Top Header Row above Card: 'View all' button on the right */}
          <div className="flex items-center justify-end px-1 mb-1.5">
            <button
              type="button"
              onClick={onNotificationClick}
              className="text-[12px] font-medium text-[#4A6FA5] hover:text-[#1F2A44] dark:text-[#B4C2FF] dark:hover:text-[#F0F3FA] transition-colors cursor-pointer"
            >
              View all {stackItems.length}
            </button>
          </div>

          <div className="relative select-none transition-all duration-200 h-[100px] sm:h-[104px] mb-4">
            {/* Stacked Peek Layers (Clicking stacked area goes to notifications page) */}
            <div
              onClick={handleStackedAreaClick}
              className="absolute inset-0 cursor-pointer group pointer-events-auto"
              title="View all notifications"
              aria-label="View all notifications"
            >
              {/* 3rd Card (Bottom-most layer peeking out: exactly 14px down, exactly same height and radius) */}
              <div
                className="absolute top-[14px] inset-x-5 h-[100px] sm:h-[104px] z-[1] rounded-[24px] bg-white/50 dark:bg-[#11162A] backdrop-blur-md border border-white/65 dark:border-white/[0.05] transition-all duration-200 group-hover:bg-white/60 dark:group-hover:bg-[#141A2E] shadow-none"
              />

              {/* 2nd Card (Middle layer peeking out: exactly 7px down, exactly same height and radius) */}
              <div
                className="absolute top-[7px] inset-x-2.5 h-[100px] sm:h-[104px] z-[2] rounded-[24px] bg-white/70 dark:bg-[#141A2E] backdrop-blur-xl border border-white/80 dark:border-white/[0.06] transition-all duration-200 group-hover:bg-white/75 dark:group-hover:bg-[#192036] shadow-none"
              />
            </div>

            {/* Main Front Card (Clicking card executes card's action) */}
            <div
              onClick={handleFrontCardClick}
              className="group/card relative z-10 flex items-start gap-3.5 sm:gap-4 h-[100px] sm:h-[104px] max-h-[100px] sm:max-h-[104px] px-4 py-3 sm:px-5 sm:py-3.5 rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] transition-all hover:bg-white/85 dark:hover:bg-[#1C223A] active:scale-[0.99] cursor-pointer overflow-hidden shadow-none"
            >
              {/* Close Button Inside the Card on Right - Visible on mouse hover, no shadows, light outline */}
              <button
                type="button"
                onClick={handleDismissTop}
                title="Dismiss notification"
                aria-label="Dismiss notification"
                className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex h-6 w-6 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-md border border-black/10 dark:border-white/15 text-slate-500 hover:text-slate-800 hover:bg-white dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] dark:hover:bg-white/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 active:scale-95 cursor-pointer z-30 pointer-events-none group-hover/card:pointer-events-auto"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.2} />
              </button>

              {/* Squircle Icon Container matching current dark design system: dark:bg-[#252C47] text-[#C9D0E8] */}
              <div className="flex h-[48px] w-[48px] sm:h-[50px] sm:w-[50px] flex-none items-center justify-center rounded-[17px] bg-[#EAE7DF] dark:bg-[#252C47] text-[#1F2A44] dark:text-[#C9D0E8] border border-[#DEDACF]/70 dark:border-transparent shadow-inner mt-0.5">
                {renderIcon(currentNotif.applianceCategory)}
              </div>

              {/* Typography matching current dark design system tokens */}
              <div className="min-w-0 flex-1 flex flex-col justify-start pt-0.5">
                <div className="min-w-0">
                  <b className="block text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight truncate">
                    {currentNotif.title}
                  </b>
                </div>

                <p className="mt-1 text-[13.5px] sm:text-[14px] font-semibold text-slate-800 dark:text-[#F0F3FA] leading-snug truncate">
                  {currentNotif.applianceName}
                </p>

                <p className="mt-0.5 text-[12.5px] sm:text-[13px] font-normal text-slate-500 dark:text-[#A6AFC8] leading-snug truncate">
                  {currentNotif.summary || currentNotif.description}
                </p>
              </div>

              {/* Right Chevron Indicator matching design system */}
              <div className="flex-none self-center pl-1 text-slate-400 dark:text-[#6D7796]">
                <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
