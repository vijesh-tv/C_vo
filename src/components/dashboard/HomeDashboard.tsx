import React, { useRef, useState } from 'react';
import { Plus, ShieldCheck, RefreshCw } from 'lucide-react';
import { Appliance, ApplianceStatus, SystemStatusType } from '../../types/appliance';
import { UserSettings } from '../../types/settings';
import { HomeHeader } from './HomeHeader';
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

  // The top card shows the most urgent item, so the full list leaves it out. A filtered list is
  // always complete, so it matches the count that was tapped.
  const attentionList = sortedAppliances.filter((a) => matches(a, 'attention'));
  const nextUp: Appliance | undefined = attentionList[0];
  const displayedList =
    filter === 'all' ? sortedAppliances.filter((a) => a !== nextUp) : sortedAppliances.filter((a) => matches(a, filter));
  const listTitle =
    filter === 'all' ? (nextUp ? 'Other appliances' : 'All appliances') : filter === 'attention' ? 'Needs attention' : filter;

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

  return (
    <div
      className="relative pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] text-slate-900 dark:text-[#F0F3FA] min-h-screen overflow-hidden"
    >
      {/* 1. TOP BACKGROUND: Light mode uses hero image, Dark mode uses exact Warm Lamp Light radial gradient */}
      <div className="absolute top-0 left-0 right-0 h-[380px] sm:h-[420px] overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <img
          src="/home-hero-bg.jpg"
          alt="Soft peach and cream gradient background"
          className="h-full w-full object-cover object-center scale-[1.0] transition-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#F4F3F0]" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#F4F3F0] via-[#F4F3F0]/90 to-transparent" />
      </div>

      {/* Dark mode exact Warm Lamp Light ambient background */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 480px 360px at 15% 0, rgba(227, 169, 63, 0.16), rgba(227, 169, 63, 0)), #0D111E',
        }}
      />

      {/* 2. AMBIENT SHADE BLOOMS (Only in light mode) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-44 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-[#EAE8E2]/50 to-[#E1DED8]/25 blur-3xl" />
        <div className="absolute top-[480px] -left-24 w-80 h-80 rounded-full bg-gradient-to-tr from-[#E6E4DE]/40 to-[#EAE9E4]/30 blur-3xl" />
        <div className="absolute top-[840px] -right-16 w-96 h-96 rounded-full bg-gradient-to-bl from-[#E8E6E0]/35 to-[#DFDDD6]/25 blur-3xl" />
      </div>

      {/* 3. FOREGROUND CONTENT */}
      <div className="relative z-10">
        <HomeHeader userName={settings.userName} unreadCount={unreadCount} onNotificationClick={onOpenNotifications} />

        {/* One job: what to deal with now */}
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
          appliances.length > 0 && (
            <NothingDueCard
              next={upcoming ? `${upcoming.a.n} ${upcoming.what}, ${formatDate(upcoming.date!)}` : null}
              onOpen={upcoming ? () => onSelectAppliance(upcoming.a.id) : undefined}
            />
          )
        )}

        {/* Counts, which also filter the list */}
        <div className="pt-3">
          <StatsOverview
            statuses={statuses}
            activeFilter={filter}
            onFilterClick={setFilter}
          />
        </div>

        {/* If no appliances exist yet, show clean welcoming liquid glass state */}
        {appliances.length === 0 ? (
          <div
            className="mx-5 mb-5 rounded-[26px] p-8 text-center bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-700 dark:text-[#C9D0E8] shadow-inner">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="text-title font-bold text-slate-900 dark:text-[#F0F3FA]">
              No appliances added yet
            </h2>
            <p className="mt-1 text-caption font-medium leading-relaxed max-w-[280px] mx-auto text-slate-500 dark:text-[#A6AFC8]">
              Add your appliances to track warranties, service countdowns, and invoices in one secure place.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onAddAppliance}
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-caption font-bold text-white shadow-md transition-transform active:scale-95 cursor-pointer bg-[#1F2A44] dark:bg-[#B4C2FF] dark:text-[#0D111E]"
              >
                <Plus className="h-4 w-4" />
                <span>Add appliance</span>
              </button>
              {onRestoreDemoAppliances && (
                <button
                  type="button"
                  onClick={onRestoreDemoAppliances}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-caption font-bold border transition-transform active:scale-95 cursor-pointer bg-white/80 dark:bg-[#252C47] text-slate-800 dark:text-[#F0F3FA] border-white/85 dark:border-transparent shadow-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Load sample appliances</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {(displayedList.length > 0 || filter !== 'all') && (
            <section ref={listRef} className="px-5 pt-1 pb-6 scroll-mt-4">
              <div className="mb-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-body font-bold tracking-tight text-slate-900 dark:text-white">
                    {listTitle}
                  </h2>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-caption font-bold tracking-tight bg-black/[0.06] dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/10 tabular-nums">
                    {displayedList.length}
                  </span>
                </div>
                {filter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="-my-2 -mr-2 h-11 px-2 text-small font-semibold cursor-pointer text-[#4A6FA5] hover:text-[#1F2A44] dark:text-[#B4C2FF] dark:hover:text-white transition-colors"
                  >
                    Show all
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {displayedList.length > 0 ? (
                  displayedList.map((appliance, idx) => (
                    <ApplianceRow
                      key={appliance.id}
                      appliance={appliance}
                      status={getApplianceStatus(appliance)}
                      onClick={() => onSelectAppliance(appliance.id)}
                      isLast={idx === displayedList.length - 1}
                    />
                  ))
                ) : (
                  <div
                    className="px-4 py-8 text-center text-small rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] text-slate-500 dark:text-[#A6AFC8] shadow-none"
                  >
                    Nothing here right now.
                  </div>
                )}
              </div>
            </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};
