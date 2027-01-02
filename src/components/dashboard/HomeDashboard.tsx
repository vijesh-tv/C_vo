import React, { useRef, useState } from 'react';
import { Bell, Plus } from 'lucide-react';
import { Appliance, ApplianceStatus, SystemStatusType } from '../../types/appliance';
import { UserSettings } from '../../types/settings';
import { ApplianceArt } from '../common/ApplianceArt';
import { Button, IconButton } from '../common/Button';
import { DoThisNextCard, NothingDueCard } from './DoThisNextCard';
import { StatsOverview, StatusFilter } from './StatsOverview';
import { ApplianceRow } from './ApplianceRow';
import { calculateApplianceStatus, formatDate } from '../../services/statusEngine';

interface HomeDashboardProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  settings: UserSettings;
  unreadCount?: number;
  onOpenNotifications: () => void;
  onSelectAppliance: (id: number) => void;
  onMarkServiced: (id: number) => void;
  onAddAppliance: () => void;
  onRestoreDemoAppliances?: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  appliances,
  statuses,
  settings,
  unreadCount = 0,
  onOpenNotifications,
  onSelectAppliance,
  onMarkServiced,
  onAddAppliance,
  onRestoreDemoAppliances,
}) => {
  const [chosenFilter, setFilter] = useState<StatusFilter>('all');

  // Helper to get guaranteed status
  const getApplianceStatus = (a: Appliance): ApplianceStatus => {
    return statuses.get(Number(a.id)) || calculateApplianceStatus(a);
  };

  // Most pressing first, then the nearest date, so the top item is always what to deal with next
  const PRIORITY: Record<SystemStatusType, number> = {
    Overdue: 0,
    'Due soon': 1,
    Incomplete: 2,
    Expired: 3,
    'All good': 4,
  };
  const nearestDays = (st: ApplianceStatus) => Math.min(st.serviceDays ?? Infinity, st.warrantyDays ?? Infinity);

  const sortedAppliances = [...appliances].sort((a, b) => {
    const stA = getApplianceStatus(a);
    const stB = getApplianceStatus(b);
    return PRIORITY[stA.statusType] - PRIORITY[stB.statusType] || nearestDays(stA) - nearestDays(stB) || a.id - b.id;
  });

  const matches = (a: Appliance, f: StatusFilter) => {
    const type = getApplianceStatus(a).statusType;
    if (f === 'all') return true;
    if (f === 'attention') return type === 'Overdue' || type === 'Due soon';
    return type === f;
  };

  // Once nothing matches the chosen filter any more (say, after a service), show everything again
  const filter = appliances.some((a) => matches(a, chosenFilter)) ? chosenFilter : 'all';

  // The list always holds everything that matches, so it agrees with its count
  const attentionList = sortedAppliances.filter((a) => matches(a, 'attention'));
  const nextUp: Appliance | undefined = attentionList[0];
  const displayedList = sortedAppliances.filter((a) => matches(a, filter));
  const listTitle = filter === 'all' ? 'All appliances' : filter === 'attention' ? 'Needs attention' : filter;

  // Nearest future date, for when nothing needs attention
  const upcoming = appliances
    .flatMap((a) => {
      const st = getApplianceStatus(a);
      return [
        { a, what: 'service', date: st.nextServiceDate, days: st.serviceDays },
        { a, what: 'warranty ends', date: st.expiryDate, days: st.warrantyDays },
      ];
    })
    .filter((e) => e.days !== null && e.days >= 0)
    .sort((x, y) => x.days! - y.days!)[0];

  const listRef = useRef<HTMLElement>(null);
  const showAttention = () => {
    setFilter('attention');
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Greeting for the time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning!' : hour < 17 ? 'Good afternoon!' : 'Good evening!';

  return (
    <div className="flex min-h-screen flex-col bg-field">
      {/* Navy field: the greeting and the one thing to deal with now */}
      <div className="px-5 pb-7 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-body text-field-muted">Hi, {settings.userName?.trim() || 'Guest'}</p>
            <h1 className="text-display font-bold leading-tight tracking-tight text-field-ink">{greeting}</h1>
          </div>
          <IconButton onField onClick={onOpenNotifications} aria-label="View notifications">
            <Bell className="h-[22px] w-[22px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-field-late ring-2 ring-field-raised" />
            )}
          </IconButton>
        </header>

        {appliances.length > 0 && (
          <div className="mt-6">
            {nextUp ? (
              <DoThisNextCard
                appliance={nextUp}
                status={getApplianceStatus(nextUp)}
                moreCount={attentionList.length - 1}
                onOpen={() => onSelectAppliance(nextUp.id)}
                onMarkServiced={() => onMarkServiced(nextUp.id)}
                onShowMore={showAttention}
              />
            ) : (
              <NothingDueCard
                next={upcoming ? `${upcoming.a.n} ${upcoming.what}, ${formatDate(upcoming.date!)}` : null}
                onOpen={upcoming ? () => onSelectAppliance(upcoming.a.id) : undefined}
              />
            )}
          </div>
        )}
      </div>

      <div className="flex-1 rounded-t-[28px] bg-ground pb-28 pt-5">
        {/* Counts, which also filter the list */}
        <StatsOverview statuses={statuses} activeFilter={filter} onFilterClick={setFilter} />

        {appliances.length === 0 ? (
          <div className="px-8 pt-10 text-center">
            <div className="mx-auto flex max-w-[280px] items-end justify-center gap-2 rounded-[28px] bg-tile px-4 pt-5">
              <ApplianceArt category="wp" className="h-16 w-16" />
              <ApplianceArt category="fridge" className="h-24 w-24" />
              <ApplianceArt category="wm" className="h-16 w-16" />
            </div>
            <h2 className="mt-5 text-heading font-bold tracking-tight text-ink">No appliances added yet</h2>
            <p className="mt-2 text-body leading-relaxed text-muted">
              Add your appliances to track warranties, service countdowns, and invoices in one secure place.
            </p>
            <Button onClick={onAddAppliance} className="mt-6">
              <Plus className="h-5 w-5" strokeWidth={2.2} />
              Add appliance
            </Button>
            {onRestoreDemoAppliances && (
              <Button variant="soft" onClick={onRestoreDemoAppliances} className="mt-2.5">
                Load sample appliances
              </Button>
            )}
          </div>
        ) : (
          <section ref={listRef} className="scroll-mt-2 pt-7">
            <div className="mb-1.5 flex items-center justify-between px-5">
              <h2 className="text-title font-bold text-ink">
                {listTitle} <span className="font-medium tabular-nums text-muted">{displayedList.length}</span>
              </h2>
              {filter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="-my-3 -mr-2 h-11 px-2 text-small font-semibold text-link"
                >
                  All appliances
                </button>
              )}
            </div>

            {displayedList.map((appliance) => (
              <ApplianceRow
                key={appliance.id}
                appliance={appliance}
                status={getApplianceStatus(appliance)}
                onClick={() => onSelectAppliance(appliance.id)}
              />
            ))}
          </section>
        )}
      </div>
    </div>
  );
};
