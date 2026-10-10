import React from 'react';
import { ShieldX, ShieldAlert, ShieldCheck } from 'lucide-react';
import { ApplianceStatus } from '../../types/appliance';

interface StatsOverviewProps {
  totalCount: number;
  statuses: Map<number, ApplianceStatus>;
  activeFilter?: 'all' | 'yellow' | 'red';
  onFilterClick?: (filterKind: 'all' | 'yellow' | 'red') => void;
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
    if (st.statusType === 'Due soon') dueSoonCount++;
    if (st.statusType === 'Overdue') overdueCount++;
    if (st.statusType === 'All good') allGoodCount++;
  });

  return (
    <div className="px-5 pb-3.5">
      <div
        className="grid grid-cols-3 rounded-[28px] p-2 sm:p-2.5 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 transition-all"
        style={{
          boxShadow:
            '0 16px 36px -6px rgba(35, 28, 20, 0.08), 0 4px 14px rgba(35, 28, 20, 0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.25)',
        }}
      >
        {/* 1. Overdue Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.(activeFilter === 'red' ? 'all' : 'red')}
          className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-[22px] transition-all cursor-pointer ${
            activeFilter === 'red'
              ? 'bg-[#F7E0D9]/80 dark:bg-[#B3402D]/20'
              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]'
          }`}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F7E0D9] dark:bg-[#B3402D]/30 text-[#B3402D]">
            <ShieldX className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <span className="mt-2 text-[22px] font-bold tracking-tight text-slate-900 dark:text-white leading-none tabular-nums">
            {overdueCount}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Overdue
          </span>
        </button>

        {/* 2. Due Soon Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.(activeFilter === 'yellow' ? 'all' : 'yellow')}
          className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-[22px] transition-all cursor-pointer ${
            activeFilter === 'yellow'
              ? 'bg-[#F6EAD0]/80 dark:bg-[#9A6417]/20'
              : 'hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]'
          }`}
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6EAD0] dark:bg-[#9A6417]/30 text-[#9A6417]">
            <ShieldAlert className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <span className="mt-2 text-[22px] font-bold tracking-tight text-slate-900 dark:text-white leading-none tabular-nums">
            {dueSoonCount}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Due soon
          </span>
        </button>

        {/* 3. All Good Column */}
        <button
          type="button"
          onClick={() => onFilterClick?.('all')}
          className="flex flex-col items-center justify-center py-2.5 px-2 rounded-[22px] transition-all cursor-pointer hover:bg-black/[0.025] dark:hover:bg-white/[0.03] active:scale-[0.98]"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7EFE4] dark:bg-[#4C7A5A]/30 text-[#4C7A5A]">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <span className="mt-2 text-[22px] font-bold tracking-tight text-slate-900 dark:text-white leading-none tabular-nums">
            {allGoodCount}
          </span>
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            All good
          </span>
        </button>
      </div>
    </div>
  );
};
