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
  const [filter, setFilter] = useState<'all' | 'yellow' | 'red'>('all');

  // Helper to get guaranteed status
  const getApplianceStatus = (a: Appliance): ApplianceStatus => {
    return statuses.get(Number(a.id)) || calculateApplianceStatus(a);
  };

  // List of appliances requiring immediate attention (red or yellow)
  const attentionList = appliances.filter((a) => {
    const st = getApplianceStatus(a);
    return st && (st.kind === 'red' || st.kind === 'yellow');
  });

  // Filtered list for "All appliances"
  const displayedList = appliances.filter((a) => {
    if (filter === 'all') return true;
    const st = getApplianceStatus(a);
    return st && st.kind === filter;
  });

  return (
    <div className="relative pb-32 bg-[#F4F3F0] dark:bg-slate-950 min-h-screen overflow-hidden">
      {/* 1. TOP BACKGROUND ARCHITECTURAL IMAGE (Modern kitchen with island and three stools - Puscas Adryan / Unsplash ilbLEHMhxMA) */}
      <div className="absolute top-0 left-0 right-0 h-[380px] sm:h-[420px] overflow-hidden pointer-events-none select-none z-0">
        <img
          src="/home-hero-bg.jpg"
          alt="Modern kitchen with island and three stools"
          className="h-full w-full object-cover object-center scale-[1.0] transition-transform"
        />

        {/* Luminous Top Overlay to ensure high contrast for greeting & bell button */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/10 to-[#F4F3F0] dark:from-slate-950/65 dark:via-slate-950/75 dark:to-slate-950" />

        {/* Graceful Bottom Gradient Feather: merges the photograph directly into the screen's desaturated shade */}
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#F4F3F0] via-[#F4F3F0]/90 to-transparent dark:from-slate-950 dark:via-slate-950/85" />
      </div>

      {/* 2. AMBIENT SHADE & LIGHTING BLOOMS ACROSS THE ENTIRE SCREEN */}
      {/* Subtle desaturated neutral-tint blooms providing soft glass refraction without heavy color cast */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        {/* Upper soft neutral-stone bloom */}
        <div className="absolute top-44 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-[#EAE8E2]/50 to-[#E1DED8]/25 blur-3xl dark:from-slate-800/10 dark:to-transparent" />
        {/* Mid-left gentle architectural bloom */}
        <div className="absolute top-[480px] -left-24 w-80 h-80 rounded-full bg-gradient-to-tr from-[#E6E4DE]/40 to-[#EAE9E4]/30 blur-3xl dark:from-slate-800/15 dark:to-slate-900/10" />
        {/* Lower soft ambient bloom */}
        <div className="absolute top-[840px] -right-16 w-96 h-96 rounded-full bg-gradient-to-bl from-[#E8E6E0]/35 to-[#DFDDD6]/25 blur-3xl dark:from-slate-800/10 dark:to-transparent" />
      </div>

      {/* 3. FOREGROUND CONTENT (Sitting on the architectural image and warm shade) */}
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
            className="mx-5 mb-5 rounded-[26px] p-8 text-center bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/10"
            style={{
              boxShadow:
                '0 14px 34px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.2)',
            }}
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-700 dark:text-slate-300 shadow-inner">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
              No appliances added yet
            </h2>
            <p className="mt-1 text-[12px] font-medium leading-relaxed max-w-[280px] mx-auto text-slate-500 dark:text-slate-400">
              Add your appliances to track warranties, service countdowns, and invoices in one secure place.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onAddAppliance}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition-transform active:scale-95 cursor-pointer bg-[#1F2A44] dark:bg-white dark:text-[#1F2A44]"
              >
                <Plus className="h-4 w-4" />
                <span>Add appliance</span>
              </button>
              {onRestoreDemoAppliances && (
                <button
                  type="button"
                  onClick={onRestoreDemoAppliances}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold border transition-transform active:scale-95 cursor-pointer bg-white/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-white/85 shadow-xs"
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
                className="mx-5 mb-4 flex items-center justify-between rounded-xl px-3.5 py-2 text-xs bg-white/75 dark:bg-slate-800/80 backdrop-blur-xl border border-white/85 dark:border-white/10 text-slate-800 dark:text-slate-200"
                style={{
                  boxShadow:
                    '0 8px 20px -4px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.9)',
                }}
              >
                <span>
                  Filtering by: <b>{filter === 'yellow' ? 'Expiring soon' : 'Overdue'}</b>
                </span>
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className="font-semibold underline cursor-pointer text-slate-900 dark:text-white"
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
              />
            )}

            {/* All Appliances Section (Liquid Glass Rows) */}
            <section className="px-5 pb-6">
              <div className="mb-3.5 flex items-center justify-between">
                <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
                  All appliances
                </h2>
                {/* Add appliance primary action button with 'New' text and Plus icon */}
                <button
                  type="button"
                  onClick={onAddAppliance}
                  aria-label="Add new appliance"
                  title="Add new appliance"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-bold tracking-wide bg-[#1F2A44] dark:bg-white text-white dark:text-[#1F2A44] shadow-[0_4px_12px_rgba(31,42,68,0.22)] dark:shadow-[0_4px_12px_rgba(255,255,255,0.15)] hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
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
                    className="px-4 py-8 text-center text-[13px] rounded-[24px] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/10 text-slate-500"
                    style={{
                      boxShadow:
                        '0 12px 28px -4px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.9)',
                    }}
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
