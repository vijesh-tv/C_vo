import React, { useState } from 'react';
import { Plus, ShieldCheck, RefreshCw } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { UserSettings, AppNotification } from '../../types/settings';
import { TopHeader } from '../layout/TopHeader';
import { NotificationCard } from '../notifications/NotificationCard';
import { StatsOverview } from './StatsOverview';
import { SetupHealthCard } from './SetupHealthCard';
import { ApplianceRow } from './ApplianceRow';
import { calculateApplianceStatus } from '../../services/statusEngine';

interface HomeDashboardProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  settings: UserSettings;
  notifications: AppNotification[];
  unreadCount?: number;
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
  onOpenNotifications,
  onSelectAppliance,
  onOpenSetup,
  onMarkNotificationRead,
  onMarkServiced,
  onAddAppliance,
  onRestoreDemoAppliances,
  onPromptGuest,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<'all' | 'yellow' | 'red'>('all');
  const [isSetupHealthDismissed, setIsSetupHealthDismissed] = useState(false);

  // Helper to get guaranteed status
  const getApplianceStatus = (a: Appliance): ApplianceStatus => {
    return statuses.get(Number(a.id)) || calculateApplianceStatus(a);
  };

  // Only display the latest unread notification on Home.
  // Once clicked or marked read, it disappears from Home but remains in the Notifications screen.
  const topNotification = notifications.find((n) => !n.isRead) || null;

  const attentionList = appliances.filter((a) => {
    const st = getApplianceStatus(a);
    return st && (st.kind === 'red' || st.kind === 'yellow');
  });

  const displayedList = appliances.filter((a) => {
    if (filter === 'all') return true;
    const st = getApplianceStatus(a);
    return st && st.kind === filter;
  });

  return (
    <div className="pb-28">
      {/* Top Header */}
      <TopHeader
        userName={settings.userName}
        isGuest={settings.isGuest}
        onNotificationClick={onOpenNotifications}
        onPromptGuest={onPromptGuest}
        hasUnread={unreadCount > 0}
        unreadCount={unreadCount}
      />

      {/* Top Notification Card (Urgent / Warning Alert) */}
      {topNotification && (
        <div className="mx-5 mb-3">
          <NotificationCard
            notification={topNotification}
            onClick={(n) => {
              onMarkNotificationRead(n.id);
              if (n.applianceId) {
                onSelectAppliance(n.applianceId);
              } else {
                onOpenNotifications();
              }
            }}
            onQuickAction={(n) => {
              onMarkNotificationRead(n.id);
              if (n.type === 'service_overdue' && n.applianceId) {
                onMarkServiced(n.applianceId);
              } else if (n.applianceId) {
                onSelectAppliance(n.applianceId);
              } else {
                onOpenNotifications();
              }
            }}
          />
        </div>
      )}

      {/* Setup Health Notification Card */}
      {!isSetupHealthDismissed && (
        <SetupHealthCard
          appliances={appliances}
          statuses={statuses}
          onOpenSetup={onOpenSetup}
          onDismiss={() => {
            setIsSetupHealthDismissed(true);
            onShowToast('Setup health notification dismissed ✓');
          }}
        />
      )}

      {/* 3 Stats Numbers Cards (Total, Expiring Soon, Overdue) */}
      <StatsOverview
        totalCount={appliances.length}
        statuses={statuses}
        onFilterClick={(kind) => {
          setFilter((prev) => (prev === kind ? 'all' : kind));
        }}
      />

      {/* If no appliances exist yet, show a clean welcoming empty state */}
      {appliances.length === 0 ? (
        <div
          className="mx-5 mb-5 rounded-2xl p-8 text-center"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
          }}
        >
          <div
            className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ backgroundColor: 'var(--acb)', color: 'var(--ac)' }}
          >
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="text-[17px] font-bold" style={{ color: 'var(--ink)' }}>
            No appliances added yet
          </h2>
          <p className="mt-1 text-[12px] font-medium leading-relaxed max-w-[280px] mx-auto" style={{ color: 'var(--t2)' }}>
            Add your appliances to track warranties, service countdowns, and invoices in one secure place.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onAddAppliance}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-md transition-transform active:scale-95 cursor-pointer"
              style={{ backgroundColor: 'var(--btn)' }}
            >
              <Plus className="h-4 w-4" />
              <span>Add appliance</span>
            </button>
            {onRestoreDemoAppliances && (
              <button
                type="button"
                onClick={onRestoreDemoAppliances}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold border transition-transform active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nb)',
                  borderColor: 'var(--bd)',
                  color: 'var(--ink)',
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Load 5 Demo Appliances</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Filter notification pill if active */}
          {filter !== 'all' && (
            <div className="mx-5 mb-4 flex items-center justify-between rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--acb)', color: 'var(--ac)' }}>
              <span>
                Filtering by: <b>{filter === 'yellow' ? 'Expiring soon' : 'Overdue'}</b>
              </span>
              <button
                onClick={() => setFilter('all')}
                className="font-semibold underline cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          {/* Needs Attention Section (only show when attention items exist) */}
          {filter === 'all' && attentionList.length > 0 && (
            <section className="px-5 pb-5">
              <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
                <span>Needs attention</span>
                <span className="font-semibold normal-case" style={{ color: 'var(--r)' }}>
                  {attentionList.length} action{attentionList.length > 1 ? 's' : ''}
                </span>
              </div>

              <div
                className="overflow-hidden rounded-2xl"
                style={{
                  backgroundColor: 'var(--sf)',
                  boxShadow: 'var(--sh)',
                }}
              >
                {attentionList.map((appliance, idx) => (
                  <ApplianceRow
                    key={appliance.id}
                    appliance={appliance}
                    status={getApplianceStatus(appliance)}
                    onClick={() => onSelectAppliance(appliance.id)}
                    isLast={idx === attentionList.length - 1}
                  />
                ))}
              </div>
            </section>
          )}

          {/* All Appliances Section */}
          <section className="px-5 pb-5">
            <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
              <span>{filter === 'all' ? 'All appliances' : `Appliances (${displayedList.length})`}</span>
              <span>{appliances.length} total</span>
            </div>

            <div
              className="overflow-hidden rounded-2xl"
              style={{
                backgroundColor: 'var(--sf)',
                boxShadow: 'var(--sh)',
              }}
            >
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
                  className="px-4 py-6 text-center text-[13px]"
                  style={{ color: 'var(--t2)' }}
                >
                  No appliances found for this filter.
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
