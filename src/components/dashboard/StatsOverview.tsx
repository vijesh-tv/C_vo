import React from 'react';
import { ChevronRight } from 'lucide-react';
import { ApplianceStatus, SystemStatusType } from '../../types/appliance';

export type StatusFilter = 'all' | 'attention' | SystemStatusType;

interface StatsOverviewProps {
  statuses: Map<number, ApplianceStatus>;
  activeFilter?: StatusFilter;
  onFilterClick?: (filter: StatusFilter) => void;
}

const COLUMNS: { status: SystemStatusType; colours: string; chosen: string }[] = [
  { status: 'Overdue', colours: 'bg-late-bg text-late', chosen: 'outline-late' },
  { status: 'Due soon', colours: 'bg-soon-bg text-soon', chosen: 'outline-soon' },
  { status: 'Expired', colours: 'bg-late-bg text-late', chosen: 'outline-late' },
  { status: 'All good', colours: 'bg-good-bg text-good', chosen: 'outline-good' },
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
    <div className="px-5">
      <div className="grid grid-cols-4 gap-1.5 min-[360px]:gap-2">
        {COLUMNS.map(({ status, colours, chosen }) => (
          <button
            key={status}
            type="button"
            aria-pressed={activeFilter === status}
            disabled={count(status) === 0}
            onClick={() => toggle(status)}
            className={`flex flex-col items-start rounded-[16px] px-2.5 pb-3 pt-2.5 transition enabled:active:scale-[0.97] disabled:bg-fill disabled:text-muted ${colours} ${
              activeFilter === status ? `outline-2 outline-offset-2 ${chosen}` : ''
            }`}
          >
            <span className="text-display font-bold leading-none tracking-tight tabular-nums">{count(status)}</span>
            <span className="mt-1.5 text-caption font-semibold leading-tight">{status}</span>
          </button>
        ))}
      </div>

      {incomplete > 0 && (
        <button
          type="button"
          aria-pressed={activeFilter === 'Incomplete'}
          onClick={() => toggle('Incomplete')}
          className={`mt-2 flex min-h-12 w-full items-center justify-between gap-2 rounded-[16px] bg-fill px-3.5 py-2 text-left text-small text-ink transition active:scale-[0.99] ${
            activeFilter === 'Incomplete' ? 'outline-2 outline-offset-2 outline-muted' : ''
          }`}
        >
          <span>
            <b className="font-bold tabular-nums">{incomplete}</b> {incomplete === 1 ? 'needs' : 'need'} details to track the
            warranty
          </span>
          <ChevronRight className="h-5 w-5 flex-none text-faint" strokeWidth={2} />
        </button>
      )}
    </div>
  );
};
