import React, { useState } from 'react';
import { Plus, ShieldCheck, RefreshCw } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { UserSettings, AppNotification } from '../../types/settings';
import { HeroGlassSection } from './HeroGlassSection';
import { StatsOverview } from './StatsOverview';
import { NeedsAttentionGrid } from './NeedsAttentionGrid';
import { ApplianceRow } from './ApplianceRow';
import { calculateApplianceStatus } from '../../services/statusEngine';

interface HomeDashboardProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  settings: UserSettings;
  notifications: AppNotification[];
  unreadCount?: number;
  dismissedIds?: Set<string>;
  onDismissNotification?: (id: string) => void;
  onOpenNotifications: () => void;
  onSelectAppliance: (id: number) => void;
  onOpenSetup: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkServiced: (id: number) => void;
  onAddAppliance: () => void;
  onRestoreDemoAppliances?: () => void;
  onPromptGuest?: () => void;
  onShowToast: (msg: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  appliances,
  statuses,
  settings,
  notifications,
  unreadCount = 0,
  dismissedIds,
  onDismissNotification,
  onOpenNotifications,
  onSelectAppliance,
  onOpenSetup: _onOpenSetup,
  onMarkNotificationRead,
  onMarkServiced: _onMarkServiced,
  onAddAppliance,
  onRestoreDemoAppliances,
  onPromptGuest: _onPromptGuest,
  onShowToast: _onShowToast,
}) => {
  const [filter, setFilter] = useState<'all' | 'yellow' | 'red' | 'green'>('all');

  // Helper to get guaranteed status
  const getApplianceStatus = (a: Appliance): ApplianceStatus => {
    return statuses.get(Number(a.id)) || calculateApplianceStatus(a);
  };

  // List of appliances requiring immediate attention (red or yellow)
  const attentionList = appliances.filter((a) => {
    const st = getApplianceStatus(a);
    return st && (st.kind === 'red' || st.kind === 'yellow');
  });

  // Priority ranking: Red (overdue/expired) -> Incomplete (gray) -> Yellow (due soon) -> Green (all good)
  const getStatusPriority = (st: ApplianceStatus): number => {
    if (st.kind === 'red' || st.statusType === 'Overdue' || st.statusType === 'Expired') return 1;
    if (st.kind === 'gray' || st.statusType === 'Incomplete' || st.needsDetails) return 2;
    if (st.kind === 'yellow' || st.statusType === 'Due soon') return 3;
    if (st.kind === 'green' || st.statusType === 'All good') return 4;
    return 5;
  };

  // Filtered and sorted list for "All appliances"
  const displayedList = appliances
    .filter((a) => {
      if (filter === 'all') return true;
      const st = getApplianceStatus(a);
      return st && st.kind === filter;
    })
    .sort((a, b) => {
      const stA = getApplianceStatus(a);
      const stB = getApplianceStatus(b);
      const prioDiff = getStatusPriority(stA) - getStatusPriority(stB);
      if (prioDiff !== 0) return prioDiff;
      // Secondary sort: maintain ID order
      return a.id - b.id;
    });

  return (
    <div
      className="relative pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] text-slate-900 dark:text-[#F0F3FA] min-h-screen overflow-hidden"
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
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
        {/* Hero Section with Greeting & Stacked Liquid Glass Notification Card */}
        <HeroGlassSection
          userName={settings.userName}
          isGuest={settings.isGuest}
          notifications={notifications}
          unreadCount={unreadCount}
          dismissedIds={dismissedIds}
          onDismissNotification={onDismissNotification}
          onNotificationClick={onOpenNotifications}
          onSelectAppliance={onSelectAppliance}
          onMarkNotificationRead={onMarkNotificationRead}
        />

        {/* Liquid Glass 3-Column Stats Card (Overdue, Expiring Soon, All Good) */}
        <div className="pt-2 sm:pt-2.5">
          <StatsOverview
            totalCount={appliances.length}
            statuses={statuses}
            activeFilter={filter}
            onFilterClick={(kind) => {
              setFilter(kind);
            }}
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
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-[#F0F3FA]">
              No appliances added yet
            </h2>
            <p className="mt-1 text-[12px] font-medium leading-relaxed max-w-[280px] mx-auto text-slate-500 dark:text-[#A6AFC8]">
              Add your appliances to track warranties, service countdowns, and invoices in one secure place.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onAddAppliance}
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold text-white shadow-md transition-transform active:scale-95 cursor-pointer bg-[#1F2A44] dark:bg-[#B4C2FF] dark:text-[#0D111E]"
              >
                <Plus className="h-4 w-4" />
                <span>Add appliance</span>
              </button>
              {onRestoreDemoAppliances && (
                <button
                  type="button"
                  onClick={onRestoreDemoAppliances}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold border transition-transform active:scale-95 cursor-pointer bg-white/80 dark:bg-[#252C47] text-slate-800 dark:text-[#F0F3FA] border-white/85 dark:border-transparent shadow-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Load 5 Demo Appliances</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Active Filter notification pill if filtered */}
            {filter !== 'all' && (
              <div
                className="mx-5 mb-4 flex items-center justify-between rounded-xl px-3.5 py-2 text-xs bg-white/75 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.07] text-slate-800 dark:text-[#F0F3FA]"
              >
                <span>
                  Filtering by:{' '}
                  <b>
                    {filter === 'red'
                      ? 'Overdue & Expired'
                      : filter === 'yellow'
                      ? 'Due soon'
                      : 'All good'}
                  </b>
                </span>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="font-semibold underline cursor-pointer text-[#4A6FA5] hover:text-[#1F2A44] dark:text-[#B4C2FF] dark:hover:text-white ml-2"
                >
                  Clear filter
                </button>
              </div>
            )}

            {/* Needs Attention Section (2-Column Liquid Glass Grid) */}
            {filter === 'all' && attentionList.length > 0 && (
              <NeedsAttentionGrid
                appliances={attentionList.slice(0, 2)}
                statuses={statuses}
                onSelectAppliance={onSelectAppliance}
                onViewAll={() => setFilter('red')}
              />
            )}

            {/* All Appliances Section (Liquid Glass Rows) */}
            <section className="px-5 pb-6">
              <div className="mb-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
                    All appliances
                  </h2>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-bold tracking-tight bg-black/[0.06] dark:bg-white/10 text-slate-700 dark:text-slate-300 border border-black/5 dark:border-white/10 tabular-nums">
                    {appliances.length}
                  </span>
                </div>
                {/* Add appliance primary action button matching design reference */}
                <button
                  type="button"
                  onClick={onAddAppliance}
                  aria-label="Add new appliance"
                  title="Add new appliance"
                  className="inline-flex items-center gap-1.5 h-[40px] sm:h-[44px] px-4 rounded-full text-[14px] sm:text-[15px] font-bold tracking-tight bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_4px_14px_rgba(31,42,68,0.22)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.25)] hover:opacity-95 transition-all active:scale-95 cursor-pointer border-0"
                >
                  <Plus className="h-4.5 w-4.5" strokeWidth={2.4} />
                  <span>New</span>
                </button>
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
                    className="px-4 py-8 text-center text-[13px] rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] text-slate-500 dark:text-[#A6AFC8] shadow-none"
                  >
                    No appliances found for this filter.
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
