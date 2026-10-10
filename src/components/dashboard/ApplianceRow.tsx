import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CategoryIcon } from '../common/CategoryIcon';
import { calculateApplianceStatus, getDaysDiff, formatDate } from '../../services/statusEngine';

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

  // Friendly short title formatting
  const getShortTitle = (a: Appliance) => {
    if (a.c === 'wp' && (a.n.toLowerCase().includes('water') || a.n.toLowerCase().includes('ro') || a.n.toLowerCase().includes('purifier'))) {
      return 'Water Purifier';
    }
    if (a.c === 'ac' && a.n.length > 22) {
      return 'AC Master Bedroom';
    }
    return a.n;
  };

  // Get concise status description for the right-hand text
  const getStatusDetail = (st: ApplianceStatus) => {
    if (st.nextServiceDate && st.nextServiceDate < Date.now()) {
      const overdueDays = Math.max(1, -getDaysDiff(st.nextServiceDate));
      return `Service overdue, ${overdueDays} days`;
    }
    if (st.expiryDate && st.expiryDate < Date.now()) {
      return 'Warranty expired';
    }
    if (st.nextServiceDate && getDaysDiff(st.nextServiceDate) <= 7) {
      return `Service in ${Math.max(1, getDaysDiff(st.nextServiceDate))} days`;
    }
    if (st.expiryDate && getDaysDiff(st.expiryDate) <= 30) {
      return `Warranty end, ${Math.max(1, getDaysDiff(st.expiryDate))} days`;
    }
    if (st.expiryDate) {
      return `Warranty till ${formatDate(st.expiryDate)}`;
    }
    if (st.needsDetails) {
      return 'Add warranty details';
    }
    return st.headline;
  };

  // Get badge text & badge styling matching user semantic pills
  const getBadgeConfig = (st: ApplianceStatus) => {
    switch (st.statusType) {
      case 'Overdue':
        return {
          label: 'Overdue',
          className:
            'bg-[#F7E0D9] dark:bg-[#B3402D]/20 text-[#B3402D] dark:text-[#EAA599] border border-[#B3402D]/25 dark:border-[#B3402D]/40',
        };
      case 'Expired':
        return {
          label: 'Expired',
          className:
            'bg-[#F7E0D9] dark:bg-[#B3402D]/20 text-[#B3402D] dark:text-[#EAA599] border border-[#B3402D]/25 dark:border-[#B3402D]/40',
        };
      case 'Due soon':
        return {
          label: 'Due soon',
          className:
            'bg-[#F6EAD0] dark:bg-[#9A6417]/20 text-[#9A6417] dark:text-[#F3CA7E] border border-[#9A6417]/25 dark:border-[#9A6417]/40',
        };
      case 'All good':
        return {
          label: 'All good',
          className:
            'bg-[#E7EFE4] dark:bg-[#4C7A5A]/20 text-[#4C7A5A] dark:text-[#95C8A4] border border-[#4C7A5A]/25 dark:border-[#4C7A5A]/40',
        };
      case 'Incomplete':
      default:
        return {
          label: 'Incomplete',
          className:
            'bg-[#E4E8F0] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700',
        };
    }
  };

  const badge = getBadgeConfig(currentStatus);
  const detail = getStatusDetail(currentStatus);

  return (
    <div
      onClick={onClick}
      className="group relative flex items-center justify-between p-3.5 sm:p-4 rounded-[24px] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 cursor-pointer transition-all hover:bg-white/85 dark:hover:bg-slate-900/85 active:scale-[0.99]"
      style={{
        boxShadow:
          '0 12px 28px -4px rgba(35, 28, 20, 0.06), 0 2px 8px rgba(35, 28, 20, 0.02), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.2)',
      }}
    >
      {/* Left: Category Icon in Frosted Tan Squircle & Appliance Details */}
      <div className="flex items-center gap-3.5 min-w-0">
        <div className="flex h-11 w-11 flex-none items-center justify-center rounded-[16px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-inner">
          <CategoryIcon category={appliance.c} className="h-5 w-5" strokeWidth={1.8} />
        </div>

        <div className="min-w-0">
          <b className="block text-[14px] font-bold text-slate-900 dark:text-white leading-tight truncate">
            {getShortTitle(appliance)}
          </b>
          <span className="block text-[11.5px] font-medium text-slate-500 dark:text-slate-400 leading-normal truncate mt-0.5">
            {appliance.b} {appliance.sn ? `· ${appliance.sn}` : ''}
          </span>
        </div>
      </div>

      {/* Right: Status Pill & Relative Expiry or Service Detail */}
      <div className="flex flex-col items-end gap-1 flex-none pl-3 text-right">
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${badge.className}`}
        >
          {badge.label}
        </span>
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
          {detail}
        </span>
      </div>
    </div>
  );
};
