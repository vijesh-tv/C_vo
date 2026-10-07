import React from 'react';
import { ArrowLeft, Calendar, Check, ExternalLink, CheckCircle2 } from 'lucide-react';
import { SubPageKey, UserSettings, ThemeMode, AppNotification } from '../../types/settings';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { formatDate } from '../../services/statusEngine';
import { ApplianceRow } from '../dashboard/ApplianceRow';
import { HelpFeedbackView } from './HelpFeedbackView';
import { ScreenHeader } from '../common/ScreenHeader';
import { NotificationCard } from '../notifications/NotificationCard';
import { InputField } from '../common/InputField';

interface SubSettingsViewProps {
  subKey: SubPageKey;
  settings: UserSettings;
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onUpdateSettings: (updater: (prev: UserSettings) => UserSettings) => void;
  onBack: () => void;
  onSelectIncompleteAppliance: (id: number) => void;
  onPromptGuest?: () => void;
  onShowToast: (msg: string) => void;
}

export const SubSettingsView: React.FC<SubSettingsViewProps> = ({
  subKey,
  settings,
  appliances,
  statuses,
  onUpdateSettings,
  onBack,
  onSelectIncompleteAppliance,
  onPromptGuest,
  onShowToast,
}) => {
  const titles: Record<SubPageKey, string> = {
    rem: 'Reminders',
    cal: 'Calendar sync',
    app: 'Appearance',
    setup: 'Setup health',
    help: 'Help & feedback',
  };

  // Switch Toggle Helper
  const renderSwitch = (checked: boolean, onToggle: () => void) => (
    <button
      type="button"
      onClick={onToggle}
      className={`relative h-7 w-12 flex-none cursor-pointer rounded-full transition-colors ${
        checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  // Reminders Sub-screen
  const renderReminders = () => (
    <div className="space-y-4 px-5">
      {settings.isGuest && onPromptGuest && (
        <div
          className="rounded-2xl p-4 border"
          style={{
            backgroundColor: 'var(--yb)',
            borderColor: 'var(--y)',
          }}
        >
          <b className="block text-[13px] font-bold" style={{ color: 'var(--yt)' }}>
            ⚠️ Reminders Inactive for Guest Mode
          </b>
          <p className="mt-1 text-[11px] font-medium leading-relaxed" style={{ color: 'var(--yt)' }}>
            Guest users cannot set reminders. To activate warranty expiration emails and maintenance alerts, please provide your name and email.
          </p>
          <button
            type="button"
            onClick={onPromptGuest}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm cursor-pointer"
            style={{ backgroundColor: 'var(--yt)' }}
          >
            Enter Name & Email to Activate →
          </button>
        </div>
      )}

      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          Default schedule · days before
        </label>
        <div className="grid grid-cols-2 gap-3">
          <InputField
            label="Warranty ends"
            type="number"
            inputMode="numeric"
            value={settings.w1}
            onChange={(e) =>
              onUpdateSettings((s) => ({ ...s, w1: Number(e.target.value) || 0 }))
            }
          />

          <InputField
            label="And again"
            type="number"
            inputMode="numeric"
            value={settings.w2}
            onChange={(e) =>
              onUpdateSettings((s) => ({ ...s, w2: Number(e.target.value) || 0 }))
            }
          />
        </div>

        <div className="mt-3">
          <InputField
            label="Service due"
            type="number"
            inputMode="numeric"
            value={settings.sr}
            onChange={(e) =>
              onUpdateSettings((s) => ({ ...s, sr: Number(e.target.value) || 0 }))
            }
            helperText="New appliances start with this schedule."
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          Send to
        </label>
        <input
          disabled
          value={settings.userEmail}
          className="h-[46px] w-full rounded-[10px] border px-3 text-[14px] font-medium opacity-60 focus:outline-none"
          style={{
            backgroundColor: 'var(--sf)',
            borderColor: 'var(--bd)',
            color: 'var(--ink)',
          }}
        />
        <input
          placeholder="Add a second person (optional)"
          value={settings.rcp}
          onChange={(e) =>
            onUpdateSettings((s) => ({ ...s, rcp: e.target.value }))
          }
          className="mt-2.5 h-[46px] w-full rounded-[10px] border px-3 text-[14px] font-medium focus:outline-none"
          style={{
            backgroundColor: 'var(--sf)',
            borderColor: 'var(--bd)',
            color: 'var(--ink)',
          }}
        />
      </div>

      <div
        className="flex items-center justify-between rounded-2xl p-4"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <div>
          <b className="block text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
            Quiet hours
          </b>
          <span className="text-[11px] font-medium" style={{ color: 'var(--t2)' }}>
            No emails 10 PM – 7 AM
          </span>
        </div>
        {renderSwitch(settings.quiet, () =>
          onUpdateSettings((s) => ({ ...s, quiet: !s.quiet }))
        )}
      </div>
    </div>
  );

  // Calendar Sync Sub-screen
  const renderCalendar = () => {
    const now = Date.now();
    const upcomingEvents: { title: string; date: number }[] = [];

    appliances.forEach((a) => {
      const st = statuses.get(a.id);
      if (st?.expiryDate && st.expiryDate > now) {
        upcomingEvents.push({
          title: `${a.n} · warranty ends`,
          date: st.expiryDate,
        });
      }
      if (st?.nextServiceDate && st.nextServiceDate > now) {
        upcomingEvents.push({
          title: `${a.n} · service due`,
          date: st.nextServiceDate,
        });
      }
    });

    upcomingEvents.sort((a, b) => a.date - b.date);

    return (
      <div className="space-y-4 px-5">
        <div
          className="flex items-center justify-between rounded-2xl p-4"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
          }}
        >
          <div>
            <b className="block text-[13px] font-semibold" style={{ color: 'var(--ink)' }}>
              Google Calendar
            </b>
            <span className="text-[11px] font-medium" style={{ color: 'var(--t2)' }}>
              {settings.cal ? 'Connected (simulated)' : 'Add warranty and service dates'}
            </span>
          </div>
          {renderSwitch(settings.cal, () => {
            const next = !settings.cal;
            onUpdateSettings((s) => ({ ...s, cal: next }));
            onShowToast(next ? 'Google Calendar connected ✓' : 'Calendar disconnected');
          })}
        </div>

        {settings.cal ? (
          <div>
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
              Next events added to calendar
            </div>
            <div
              className="divide-y overflow-hidden rounded-2xl"
              style={{
                backgroundColor: 'var(--sf)',
                boxShadow: 'var(--sh)',
                borderColor: 'var(--bd)',
              }}
            >
              {upcomingEvents.length > 0 ? (
                upcomingEvents.slice(0, 6).map((ev, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3 text-[13px]">
                    <span className="font-medium text-[12px]" style={{ color: 'var(--t2)' }}>
                      {ev.title}
                    </span>
                    <b className="font-semibold text-right" style={{ color: 'var(--ink)' }}>
                      {formatDate(ev.date)}
                    </b>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs" style={{ color: 'var(--t2)' }}>
                  No upcoming deadlines found.
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-[12px] font-medium" style={{ color: 'var(--t2)' }}>
            Dates sync as all-day events, so reminders reach you outside email too.
          </p>
        )}
      </div>
    );
  };

  // Appearance Sub-screen
  const renderAppearance = () => {
    const modes: [ThemeMode, string][] = [
      ['system', 'System'],
      ['light', 'Light'],
      ['dark', 'Dark'],
    ];

    return (
      <div className="space-y-4 px-5">
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
            Theme
          </label>
          <div
            className="flex rounded-[10px] p-1"
            style={{ backgroundColor: 'var(--nb)' }}
          >
            {modes.map(([mode, label]) => {
              const active = settings.theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    onUpdateSettings((s) => ({ ...s, theme: mode }));
                    onShowToast(`Theme set to ${label}`);
                  }}
                  className="flex-1 cursor-pointer rounded-lg py-2.5 text-center text-[12px] font-semibold transition-all"
                  style={{
                    backgroundColor: active ? 'var(--sf)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--t2)',
                    boxShadow: active ? 'var(--sh)' : 'none',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Setup Health Sub-screen
  const renderSetupHealth = () => {
    const incomplete = appliances.filter((a) => {
      const st = statuses.get(a.id);
      return st?.kind === 'gray';
    });

    return (
      <div className="space-y-3 px-5 pt-1">
        {incomplete.length > 0 ? (
          <div className="space-y-3">
            {incomplete.map((a) => {
              const missingFields: string[] = [];
              if (!a.pd) missingFields.push('purchase date');
              if (!a.w) missingFields.push('warranty duration');
              const missingText =
                missingFields.length > 0
                  ? `Missing ${missingFields.join(' and ')}. Add details to enable warranty tracking & alerts.`
                  : 'Add details to enable automated reminders and warranty tracking.';

              const incompleteNotif: AppNotification = {
                id: `setup-item-${a.id}`,
                applianceId: a.id,
                type: 'incomplete',
                title: `Finish setup: ${a.n}`,
                description: missingText,
                timeAgo: a.b || 'Appliance',
                isRead: false,
                priority: 'info',
                actionLabel: 'Complete setup',
              };

              return (
                <NotificationCard
                  key={a.id}
                  notification={incompleteNotif}
                  onClick={() => onSelectIncompleteAppliance(a.id)}
                  onQuickAction={() => onSelectIncompleteAppliance(a.id)}
                />
              );
            })}
          </div>
        ) : (
          <div
            className="rounded-2xl p-8 text-center"
            style={{
              backgroundColor: 'var(--sf)',
              boxShadow: 'var(--sh)',
            }}
          >
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--gb)', color: 'var(--gt)' }}>
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <b className="block text-base font-semibold" style={{ color: 'var(--ink)' }}>
              100% Configured! 🎉
            </b>
            <p className="mt-1 text-xs" style={{ color: 'var(--t2)' }}>
              Every appliance in your home has its warranty and service tracking fully active.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pb-32">
      {/* Top Header */}
      <ScreenHeader
        title={titles[subKey]}
        onBack={onBack}
      />

      <div className="pt-2">
        {subKey === 'rem' && renderReminders()}
        {subKey === 'cal' && renderCalendar()}
        {subKey === 'app' && renderAppearance()}
        {subKey === 'setup' && renderSetupHealth()}
        {subKey === 'help' && (
          <HelpFeedbackView settings={settings} onShowToast={onShowToast} />
        )}
      </div>
    </div>
  );
};
