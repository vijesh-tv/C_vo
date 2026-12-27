import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CategoryIcon } from '../common/CategoryIcon';
import { calculateApplianceStatus } from '../../services/statusEngine';

interface ApplianceRowProps {
  appliance: Appliance;
  status?: ApplianceStatus;
  onClick: () => void;
  isLast?: boolean;
}

export const ApplianceRow: React.FC<ApplianceRowProps> = ({
  appliance,
  status,
  onClick,
}) => {
  const currentStatus = status || calculateApplianceStatus(appliance);

  // Get badge text & badge styling matching user semantic pills
  const getBadgeConfig = (st: ApplianceStatus) => {
    switch (st.statusType) {
      case 'Overdue':
        return {
          label: 'Overdue',
          className:
            'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] border border-[#B3402D]/25 dark:border-transparent',
        };
      case 'Expired':
        return {
          label: 'Expired',
          className:
            'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] border border-[#B3402D]/25 dark:border-transparent',
        };
      case 'Due soon':
        return {
          label: 'Due soon',
          className:
            'bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873] border border-[#9A6417]/25 dark:border-transparent',
        };
      case 'All good':
        return {
          label: 'All good',
          className:
            'bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8] border border-[#4C7A5A]/25 dark:border-transparent',
        };
      case 'Incomplete':
      default:
        return {
          label: 'Incomplete',
          className:
            'bg-[#E4E8F0] dark:bg-[#252C47] text-slate-700 dark:text-[#C9D0E8] border border-slate-300/80 dark:border-transparent',
        };
    }
  };

  const badge = getBadgeConfig(currentStatus);

  return (
    <div
      onClick={onClick}
      className="group relative flex items-center justify-between p-2.5 sm:p-3 rounded-[22px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] cursor-pointer transition-all hover:bg-white/85 dark:hover:bg-[#1C223A] active:scale-[0.99] shadow-none"
    >
      {/* Left: Category Icon in Squircle, Name & Status Detail */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-[46px] w-[46px] sm:h-[48px] sm:w-[48px] flex-none items-center justify-center rounded-[16px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-900 dark:text-[#C9D0E8] shadow-inner">
          <CategoryIcon category={appliance.c} className="h-5.5 w-5.5" strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <b className="block text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight truncate">
            {appliance.n}
          </b>
          <span className="block text-[12px] min-[380px]:text-[13px] font-medium text-slate-500 dark:text-[#A6AFC8] leading-normal truncate mt-0.5 tabular-nums">
            {currentStatus.detail}
          </span>
        </div>
      </div>

      {/* Right: Status Pill */}
      <span
        className={`ml-2 inline-flex flex-none items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight ${badge.className}`}
      >
        {badge.label}
      </span>
    </div>
  );
};
