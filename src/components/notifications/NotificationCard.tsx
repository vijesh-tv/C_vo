import React from 'react';
import {
  WashingMachine,
  Droplets,
  AirVent,
  Refrigerator,
  Microwave,
  Tv,
  Flame,
  Wrench,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { ApplianceCategoryKey, SystemStatusType } from '../../types/appliance';

export interface NotificationCardProps {
  notification: AppNotification;
  onClick: (notif: AppNotification) => void;
  onQuickAction?: (notif: AppNotification) => void;
  onDismiss?: (id: string) => void;
  className?: string;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onClick,
  onDismiss,
  className = '',
}) => {
  const renderCategoryIcon = (cat?: ApplianceCategoryKey) => {
    const props = { className: 'h-6 w-6 text-slate-900 dark:text-[#C9D0E8]', strokeWidth: 1.8 };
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

  const handleDismissClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDismiss) {
      onDismiss(notification.id);
    }
  };

  // Resolve official system status tag for this notification
  const getResolvedStatusType = (): SystemStatusType => {
    if (notification.statusType) return notification.statusType;
    if (notification.type === 'service_overdue') return 'Overdue';
    if (notification.type === 'service_due' || notification.type === 'warranty_expiring') return 'Due soon';
    if (notification.type === 'warranty_expired') return 'Expired';
    if (notification.type === 'incomplete') return 'Incomplete';
    return 'All good';
  };

  const statusType = getResolvedStatusType();

  // Badge styling matching the 5 system status states across the app
  const getBadgeStyle = (st: SystemStatusType) => {
    switch (st) {
      case 'Overdue':
        return {
          label: 'Overdue',
          className:
            'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] border-[#B3402D]/25 dark:border-transparent',
          dotClass: 'bg-[#B3402D] dark:bg-[#FFA39B]',
        };
      case 'Expired':
        return {
          label: 'Expired',
          className:
            'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] border-[#B3402D]/25 dark:border-transparent',
          dotClass: 'bg-[#B3402D] dark:bg-[#FFA39B]',
        };
      case 'Due soon':
        return {
          label: 'Due soon',
          className:
            'bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873] border-[#9A6417]/25 dark:border-transparent',
          dotClass: 'bg-[#9A6417] dark:bg-[#F6C873]',
        };
      case 'Incomplete':
        return {
          label: 'Incomplete',
          className:
            'bg-[#E4E8F0] dark:bg-[#252C47] text-slate-700 dark:text-[#C9D0E8] border border-slate-300/80 dark:border-transparent',
          dotClass: 'bg-slate-500 dark:bg-[#C9D0E8]',
        };
      case 'All good':
      default:
        return {
          label: 'All good',
          className:
            'bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8] border border-[#4C7A5A]/25 dark:border-transparent',
          dotClass: 'bg-[#4C7A5A] dark:bg-[#86DBA8]',
        };
    }
  };

  const badgeConfig = getBadgeStyle(statusType);

  return (
    <div
      onClick={() => onClick(notification)}
      className={`group/card relative z-10 flex items-start gap-3.5 sm:gap-4 h-auto min-h-[96px] p-4 sm:p-4.5 rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] transition-all hover:bg-white/85 dark:hover:bg-[#1C223A] active:scale-[0.99] cursor-pointer overflow-hidden shadow-none ${className}`}
    >
      {/* Close / Dismiss Button Inside Card on Right - Visible on hover */}
      {onDismiss && (
        <button
          type="button"
          onClick={handleDismissClick}
          title="Dismiss notification"
          aria-label="Dismiss notification"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex h-6 w-6 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full bg-white/80 dark:bg-white/10 backdrop-blur-md border border-black/10 dark:border-white/15 text-slate-500 hover:text-slate-800 hover:bg-white dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] dark:hover:bg-white/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 active:scale-95 cursor-pointer z-30 pointer-events-none group-hover/card:pointer-events-auto"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      )}

      {/* Squircle Icon Container */}
      <div className="flex h-[48px] w-[48px] sm:h-[50px] sm:w-[50px] flex-none items-center justify-center rounded-[16px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner mt-0.5">
        {renderCategoryIcon(notification.applianceCategory)}
      </div>

      {/* Typography & Details matching design system */}
      <div className="min-w-0 flex-1 pr-6 sm:pr-8 flex flex-col justify-start pt-0.5">
        {/* Title row with unread dot, notification title, and timestamp */}
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {!notification.isRead && (
              <span className="h-2 w-2 flex-none rounded-full bg-[#4E88FF] dark:bg-[#B4C2FF]" />
            )}
            <b className="text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight truncate">
              {notification.title}
            </b>
          </div>
          {notification.timeAgo && notification.timeAgo !== 'now' && (
            <span className="text-[12px] font-normal text-slate-400 dark:text-[#A6AFC8] whitespace-nowrap flex-none">
              {notification.timeAgo}
            </span>
          )}
        </div>

        {/* Appliance Name */}
        <p className="mt-1 text-[13.5px] sm:text-[14px] font-semibold text-slate-900 dark:text-[#F0F3FA] leading-snug">
          {notification.applianceName || 'Household Protection'}
        </p>

        {/* Description body */}
        <p className="mt-1 text-[12.5px] sm:text-[13px] font-normal text-slate-600 dark:text-[#A6AFC8] leading-relaxed">
          {notification.description}
        </p>

        {/* Status Chip matching the reference chip bad/warn/ok */}
        <div className="mt-2.5 flex items-center">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight border shadow-none shrink-0 ${badgeConfig.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badgeConfig.dotClass}`} />
            <span>{badgeConfig.label}</span>
          </span>
        </div>
      </div>
    </div>
  );
};
