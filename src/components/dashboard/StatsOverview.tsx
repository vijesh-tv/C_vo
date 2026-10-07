import React from 'react';
import { ApplianceStatus } from '../../types/appliance';

interface StatsOverviewProps {
  totalCount: number;
  statuses: Map<number, ApplianceStatus>;
  onFilterClick?: (filterKind: 'all' | 'yellow' | 'red') => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  totalCount,
  statuses,
  onFilterClick,
}) => {
  let expiringSoonCount = 0;
  let overdueCount = 0;

  statuses.forEach((st) => {
    if (st.kind === 'yellow') expiringSoonCount++;
    if (st.kind === 'red') overdueCount++;
  });

  return (
    <div className="grid grid-cols-3 gap-2.5 px-5 pb-6">
      <div
        onClick={() => onFilterClick?.('all')}
        className="cursor-pointer rounded-2xl p-3.5 transition-transform active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <b className="mb-1 block text-[26px] leading-none" style={{ color: 'var(--ink)' }}>
          {totalCount}
        </b>
        <span className="text-[10px] font-medium" style={{ color: 'var(--t2)' }}>
          Total
        </span>
      </div>

      <div
        onClick={() => onFilterClick?.('yellow')}
        className="cursor-pointer rounded-2xl p-3.5 transition-transform active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <b className="mb-1 block text-[26px] leading-none" style={{ color: 'var(--y)' }}>
          {expiringSoonCount}
        </b>
        <span className="text-[10px] font-medium" style={{ color: 'var(--t2)' }}>
          Expiring soon
        </span>
      </div>

      <div
        onClick={() => onFilterClick?.('red')}
        className="cursor-pointer rounded-2xl p-3.5 transition-transform active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <b className="mb-1 block text-[26px] leading-none" style={{ color: 'var(--r)' }}>
          {overdueCount}
        </b>
        <span className="text-[10px] font-medium" style={{ color: 'var(--t2)' }}>
          Overdue
        </span>
      </div>
    </div>
  );
};
