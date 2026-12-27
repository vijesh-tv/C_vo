import React from 'react';
import { ShieldX, ShieldAlert, ShieldCheck, ShieldOff, ChevronRight, LucideIcon } from 'lucide-react';
import { ApplianceStatus, SystemStatusType } from '../../types/appliance';

export type StatusFilter = 'all' | 'attention' | SystemStatusType;

interface StatsOverviewProps {
  statuses: Map<number, ApplianceStatus>;
  activeFilter?: StatusFilter;
  onFilterClick?: (filter: StatusFilter) => void;
}

const COLUMNS: { status: SystemStatusType; icon: LucideIcon; tint: string; active: string }[] = [
  {
    status: 'Overdue',
    icon: ShieldX,
    tint: 'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B]',
    active: 'bg-[#F7E0D9]/80 dark:bg-[rgba(255,125,115,.22)]',
  },
  {
    status: 'Due soon',
    icon: ShieldAlert,
    tint: 'bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873]',
    active: 'bg-[#F6EAD0]/80 dark:bg-[rgba(245,194,107,.2)]',
  },
  {
    status: 'Expired',
    icon: ShieldOff,
    tint: 'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B]',
    active: 'bg-[#F7E0D9]/80 dark:bg-[rgba(255,125,115,.22)]',
  },
  {
    status: 'All good',
    icon: ShieldCheck,
    tint: 'bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8]',
    active: 'bg-[#E7EFE4]/80 dark:bg-[rgba(120,214,160,.2)]',
  },
];

/**
 * Counts by status. Each appliance has one status, so the four columns plus the
 * "need details" row always add up to the number of appliances.
 */
export const StatsOverview: React.FC<StatsOverviewProps> = ({ statuses, activeFilter = 'all', onFilterClick }) => {
  const count = (type: SystemStatusType) => [...statuses.values()].filter((st) => st.statusType === type).length;
  const incomplete = count('Incomplete');

  const toggle = (status: SystemStatusType) => onFilterClick?.(activeFilter === status ? 'all' : status);

  return (
    <div className="px-5 pb-3.5">
      <div className="rounded-[24px] p-2.5 sm:p-3.5 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] transition-all shadow-none">
        <div className="grid grid-cols-4">
          {COLUMNS.map(({ status, icon: Icon, tint, active }) => (
            <button
              key={status}
              type="button"
              aria-pressed={activeFilter === status}
              disabled={count(status) === 0}
              onClick={() => toggle(status)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-[20px] transition-all enabled:cursor-pointer ${
                activeFilter === status
                  ? active
                  : 'enabled:hover:bg-black/[0.025] dark:enabled:hover:bg-white/[0.03] enabled:active:scale-[0.98]'
              }`}
            >
              <div className={`flex h-[44px] w-[44px] items-center justify-center rounded-full shadow-xs ${tint}`}>
                <Icon className="h-[22px] w-[22px]" strokeWidth={2} />
              </div>
              <span className="mt-2 text-display font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA] leading-none tabular-nums">
                {count(status)}
              </span>
              <span className="mt-1 text-small font-medium text-slate-500 dark:text-[#A6AFC8] whitespace-nowrap">
                {status}
              </span>
            </button>
          ))}
        </div>

        {incomplete > 0 && (
          <button
            type="button"
            aria-pressed={activeFilter === 'Incomplete'}
            onClick={() => toggle('Incomplete')}
            className={`mt-1.5 flex h-11 w-full items-center justify-between rounded-[16px] px-3.5 text-small font-medium transition-all cursor-pointer active:scale-[0.99] text-slate-700 dark:text-[#C9D0E8] ${
              activeFilter === 'Incomplete'
                ? 'bg-[#E4E8F0] dark:bg-[#2e3758]'
                : 'bg-black/[0.03] dark:bg-[#252C47]/60 hover:bg-black/[0.05] dark:hover:bg-[#252C47]'
            }`}
          >
            <span>
              <b className="font-bold tabular-nums">{incomplete}</b> {incomplete === 1 ? 'needs' : 'need'} details to track the warranty
            </span>
            <ChevronRight className="h-4 w-4 flex-none text-slate-400 dark:text-[#8E98B4]" strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
};
