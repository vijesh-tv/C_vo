import React from 'react';
import { ShieldX, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ApplianceStatus } from '../../types/appliance';

interface StatsOverviewProps {
  totalCount: number;
  statuses: Map<number, ApplianceStatus>;
  activeFilter?: 'all' | 'yellow' | 'red' | 'green';
  onFilterClick?: (filterKind: 'all' | 'yellow' | 'red' | 'green') => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  totalCount: _totalCount,
  statuses,
  activeFilter = 'all',
  onFilterClick,
}) => {
  let dueSoonCount = 0;
  let overdueCount = 0;
  let allGoodCount = 0;

  statuses.forEach((st) => {
    // Red color bucket: Overdue, Expired, or kind === 'red'
    if (st.kind === 'red' || st.statusType === 'Overdue' || st.statusType === 'Expired') {
      overdueCount++;
    } else if (st.kind === 'yellow' || st.statusType === 'Due soon') {
      // Yellow color bucket: Due soon
      dueSoonCount++;
    } else if (st.kind === 'green' || st.statusType === 'All good') {
      // Green color bucket: All good
      allGoodCount++;
    }
  });

  return (
    <div className="px-5 pb-3.5">
      <div
        className="grid grid-cols-3 rounded-[24px] p-3 sm:p-4 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] transition-all shadow-none"
      >
        {/* 1. Overdue Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.(activeFilter === 'red' ? 'all' : 'red')}
          className={`flex flex-col items-center justify-center py-2 px-2 rounded-[20px] transition-all cursor-pointer ${
            activeFilter === 'red'
              ? 'bg-[#F7E0D9]/80 dark:bg-[rgba(255,125,115,.22)]'
              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]'
          }`}
        >
          <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] shadow-xs">
            <ShieldX className="h-[22px] w-[22px]" strokeWidth={2} />
          </div>
          <span className="mt-2 text-[28px] sm:text-[30px] font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA] leading-none tabular-nums">
            {overdueCount}
          </span>
          <span className="mt-1 text-[13px] font-medium text-slate-500 dark:text-[#A6AFC8]">
            Overdue
          </span>
        </button>

        {/* 2. Due Soon Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.(activeFilter === 'yellow' ? 'all' : 'yellow')}
          className={`flex flex-col items-center justify-center py-2 px-2 rounded-[20px] transition-all cursor-pointer ${
            activeFilter === 'yellow'
              ? 'bg-[#F6EAD0]/80 dark:bg-[rgba(245,194,107,.2)]'
              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]'
          }`}
        >
          <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873] shadow-xs">
            <ShieldAlert className="h-[22px] w-[22px]" strokeWidth={2} />
          </div>
          <span className="mt-2 text-[28px] sm:text-[30px] font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA] leading-none tabular-nums">
            {dueSoonCount}
          </span>
          <span className="mt-1 text-[13px] font-medium text-slate-500 dark:text-[#A6AFC8]">
            Due soon
          </span>
        </button>

        {/* 3. All Good Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.(activeFilter === 'green' ? 'all' : 'green')}
          className={`flex flex-col items-center justify-center py-2 px-2 rounded-[20px] transition-all cursor-pointer ${
            activeFilter === 'green'
              ? 'bg-[#E7EFE4]/80 dark:bg-[rgba(120,214,160,.2)]'
              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]'
          }`}
        >
          <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8] shadow-xs">
            <ShieldCheck className="h-[22px] w-[22px]" strokeWidth={2} />
          </div>
          <span className="mt-2 text-[28px] sm:text-[30px] font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA] leading-none tabular-nums">
            {allGoodCount}
          </span>
          <span className="mt-1 text-[13px] font-medium text-slate-500 dark:text-[#A6AFC8]">
            All good
          </span>
        </button>
      </div>
    </div>
  );
};
