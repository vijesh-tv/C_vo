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
            'bg-[#F7E0D9] dark:bg-[#B3402D]/20 text-[#B3402D] dark:text-[#EAA599] border-[#B3402D]/25 dark:border-[#B3402D]/40',
          dotClass: 'bg-[#B3402D]',
        };
      case 'Expired':
        return {
          label: 'Expired',
          className:
            'bg-[#F7E0D9] dark:bg-[#B3402D]/20 text-[#B3402D] dark:text-[#EAA599] border-[#B3402D]/25 dark:border-[#B3402D]/40',
          dotClass: 'bg-[#B3402D]',
        };
      case 'Due soon':
        return {
          label: 'Due soon',
          className:
            'bg-[#F6EAD0] dark:bg-[#9A6417]/20 text-[#9A6417] dark:text-[#F3CA7E] border-[#9A6417]/25 dark:border-[#9A6417]/40',
          dotClass: 'bg-[#9A6417]',
        };
      case 'Incomplete':
        return {
          label: 'Incomplete',
          className:
            'bg-[#E4E8F0] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700',
          dotClass: 'bg-slate-500',
        };
      case 'All good':
      default:
        return {
          label: 'All good',
          className:
            'bg-[#E7EFE4] dark:bg-[#4C7A5A]/20 text-[#4C7A5A] dark:text-[#95C8A4] border border-[#4C7A5A]/25 dark:border-[#4C7A5A]/40',
          dotClass: 'bg-[#4C7A5A]',
        };
    }
  };

  const badgeConfig = getBadgeStyle(statusType);

  return (
    <div
      onClick={() => onClick(notification)}
      className={`group/card relative z-10 flex items-start gap-3.5 sm:gap-4 h-auto min-h-[96px] p-4 sm:p-4.5 rounded-[28px] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 transition-all hover:bg-white/85 dark:hover:bg-slate-900/85 active:scale-[0.99] cursor-pointer overflow-hidden ${className}`}
      style={{
        boxShadow:
          '0 18px 38px -6px rgba(35,28,20,0.09), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
      }}
    >
      {/* Close / Dismiss Button Inside Card on Right - Visible on hover */}
      {onDismiss && (
        <button
          type="button"
          onClick={handleDismissClick}
          title="Dismiss notification"
          aria-label="Dismiss notification"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex h-6 w-6 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-black/10 dark:border-white/15 text-slate-500 hover:text-slate-800 hover:bg-white dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700/80 opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 active:scale-95 cursor-pointer z-30 pointer-events-none group-hover/card:pointer-events-auto"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      )}

      {/* Desaturated Linen Squircle Icon - Top aligned */}
      <div className="flex h-[48px] w-[48px] sm:h-[50px] sm:w-[50px] flex-none items-center justify-center rounded-[17px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 shadow-inner mt-0.5">
        {renderCategoryIcon(notification.applianceCategory)}
      </div>

      {/* Typography & Details matching design system */}
      <div className="min-w-0 flex-1 pr-6 sm:pr-8 flex flex-col justify-start pt-0.5">
        {/* Title row with unread dot, notification title, and timestamp */}
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {!notification.isRead && (
              <span className="h-2 w-2 flex-none rounded-full bg-blue-500 ring-2 ring-white dark:ring-slate-900" />
            )}
            <b className="text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-white leading-tight truncate">
              {notification.title}
            </b>
          </div>
          {notification.timeAgo && notification.timeAgo !== 'now' && (
            <span className="text-[12px] font-normal text-slate-400 dark:text-slate-500 whitespace-nowrap flex-none">
              {notification.timeAgo}
            </span>
          )}
        </div>

        {/* Appliance Name */}
        <p className="mt-1 text-[13.5px] sm:text-[14px] font-bold text-slate-900 dark:text-slate-100 leading-snug">
          {notification.applianceName || 'Household Protection'}
        </p>

        {/* Description body */}
        <p className="mt-1 text-[12.5px] sm:text-[13px] font-normal text-slate-600 dark:text-slate-300 leading-relaxed">
          {notification.description}
        </p>

        {/* Status Chip positioned where the action button previously was */}
        <div className="mt-2.5 flex items-center">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-bold tracking-wide border shadow-none shrink-0 ${badgeConfig.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badgeConfig.dotClass}`} />
            <span>{badgeConfig.label}</span>
          </span>
        </div>
      </div>
    </div>
  );
};
