import React from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ExternalLink,
  CheckCircle2,
  Moon,
  Sun,
  Laptop,
  Bell,
  Mail,
  Clock,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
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
    setup: 'Complete setup',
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
    <div className="space-y-4 px-5 pt-1">
      {/* Guest Mode Warning Card */}
      {settings.isGuest && onPromptGuest && (
        <div
          className="rounded-[28px] p-5 bg-[#F6EAD0]/90 dark:bg-[#9A6417]/15 backdrop-blur-xl border border-[#9A6417]/25 dark:border-[#9A6417]/35 text-[#9A6417] dark:text-[#F3CA7E]"
          style={{
            boxShadow:
              '0 14px 32px -4px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.7)',
          }}
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-[#9A6417] dark:text-[#F3CA7E] shadow-inner mt-0.5">
              <AlertCircle className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <b className="block text-[14px] font-bold leading-tight text-slate-900 dark:text-white">
                Reminders inactive for Guest Mode
              </b>
              <p className="mt-1 text-[12px] font-medium leading-relaxed text-[#9A6417] dark:text-[#F3CA7E]/90">
                To receive warranty expiry emails and service alerts, register your account or provide your name and email.
              </p>
              <button
                type="button"
                onClick={onPromptGuest}
                className="mt-3.5 inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold text-white bg-[#1F2A44] dark:bg-white dark:text-[#1F2A44] transition-all active:scale-95 shadow-[0_4px_12px_rgba(31,42,68,0.2)]"
              >
                <span>Activate Reminders</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Default Schedule Card */}
      <div
        className="rounded-[28px] p-5 space-y-4 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
        style={{
          boxShadow:
            '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-inner">
            <Clock className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <b className="block text-[14px] font-bold text-slate-900 dark:text-white leading-tight">
              Default Schedule
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Trigger reminders in advance (days)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Warranty ends
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={settings.w1}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, w1: Number(e.target.value) || 0 }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              And again
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={settings.w2}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, w2: Number(e.target.value) || 0 }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Service due (days before)
          </label>
          <input
            type="number"
            inputMode="numeric"
            value={settings.sr}
            onChange={(e) =>
              onUpdateSettings((s) => ({ ...s, sr: Number(e.target.value) || 0 }))
            }
            className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white"
          />
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            New appliances will automatically begin tracking with this lead time.
          </p>
        </div>
      </div>

      {/* Notification Recipients Card */}
      <div
        className="rounded-[28px] p-5 space-y-3.5 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
        style={{
          boxShadow:
            '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-inner">
            <Mail className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <b className="block text-[14px] font-bold text-slate-900 dark:text-white leading-tight">
              Send Alerts To
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Email addresses for reminders
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Primary recipient
            </label>
            <input
              disabled
              value={settings.userEmail}
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium opacity-60 cursor-not-allowed bg-slate-100 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Additional recipient (optional)
            </label>
            <input
              placeholder="e.g. partner@example.com"
              value={settings.rcp}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, rcp: e.target.value }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Quiet Hours Card */}
      <div
        className="rounded-[28px] p-5 flex items-center justify-between gap-3 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
        style={{
          boxShadow:
            '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-inner">
            <Moon className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <b className="block text-[14px] font-bold text-slate-900 dark:text-white leading-tight">
              Quiet hours
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
              Hold alerts between 10 PM and 7 AM
            </span>
          </div>
        </div>

        {/* Tactile Toggle Switch */}
        <button
          type="button"
          role="switch"
          aria-checked={settings.quiet}
          aria-label="Toggle quiet hours"
          onClick={() => {
            const next = !settings.quiet;
            onUpdateSettings((s) => ({ ...s, quiet: next }));
            onShowToast(next ? 'Quiet hours activated (10 PM – 7 AM)' : 'Quiet hours disabled');
          }}
          className={`relative inline-flex h-6.5 w-11 flex-none cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
            settings.quiet
              ? 'bg-[#1F2A44] dark:bg-white'
              : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5.5 w-5.5 rounded-full bg-white dark:bg-slate-900 shadow-sm transition-transform duration-200 ease-in-out ${
              settings.quiet ? 'translate-x-4.5 dark:bg-[#1F2A44]' : 'translate-x-0'
            }`}
          />
        </button>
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
    const steps: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
      {
        mode: 'dark',
        label: 'DARK',
        icon: <Moon className="h-4 w-4" strokeWidth={2.2} />,
      },
      {
        mode: 'system',
        label: 'SYSTEM',
        icon: <Laptop className="h-4 w-4" strokeWidth={2.2} />,
      },
      {
        mode: 'light',
        label: 'LIGHT',
        icon: <Sun className="h-4 w-4" strokeWidth={2.2} />,
      },
    ];

    return (
      <div className="space-y-6 px-5 pt-3">
        {/* Toggle Container Card in Frosted Glass */}
        <div
          className="rounded-[28px] p-6 text-center bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
          style={{
            boxShadow:
              '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
          }}
        >
          <div className="mb-4">
            <b className="block text-[16px] font-bold text-slate-900 dark:text-white">
              Interface Appearance
            </b>
            <p className="mt-1 text-[12px] font-normal text-slate-500 dark:text-slate-400">
              Choose your preferred visual theme across devices
            </p>
          </div>

          {/* 3-Step Pill Toggle matching user screenshot - only active item shows text */}
          <div className="inline-flex items-center p-1 rounded-full bg-white/90 dark:bg-slate-800/90 border border-black/10 dark:border-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            {steps.map((step) => {
              const active = settings.theme === step.mode;
              return (
                <button
                  key={step.mode}
                  type="button"
                  onClick={() => {
                    onUpdateSettings((s) => ({ ...s, theme: step.mode }));
                    onShowToast(`Appearance set to ${step.label.toLowerCase()}`);
                  }}
                  title={`${step.label} mode`}
                  aria-label={`${step.label} mode`}
                  className={`flex items-center justify-center transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                    active
                      ? 'gap-2 px-4 py-2 rounded-full text-[12px] font-bold tracking-wider bg-[#141517] text-white dark:bg-white dark:text-slate-950 shadow-[0_4px_14px_rgba(0,0,0,0.2)]'
                      : 'h-9 w-9 rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <span className={active ? 'text-white dark:text-slate-950' : 'text-slate-500 dark:text-slate-400'}>
                    {step.icon}
                  </span>
                  {active && <span>{step.label}</span>}
                </button>
              );
            })}
          </div>

          <div className="mt-5 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
            Currently active:{' '}
            <b className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
              {settings.theme} mode
            </b>
          </div>
        </div>
      </div>
    );
  };

  // Setup Health Sub-screen (Complete setup)
  const renderSetupHealth = () => {
    const incomplete = appliances.filter((a) => {
      const st = statuses.get(a.id);
      return st?.kind === 'gray';
    });

    return (
      <div className="space-y-4 px-5 pt-2">
        {/* List of incomplete items or full completion card */}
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
                applianceName: a.n,
                applianceCategory: a.c,
                type: 'incomplete',
                title: 'Finish setup',
                description: missingText,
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
            className="rounded-[28px] p-8 text-center bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
            style={{
              boxShadow:
                '0 18px 38px -6px rgba(35,28,20,0.08), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#E7EFE4] dark:bg-emerald-950/40 text-[#4C7A5A] dark:text-emerald-400 border border-[#4C7A5A]/20">
              <CheckCircle2 className="h-7 w-7" strokeWidth={2} />
            </div>
            <b className="block text-[16px] font-bold text-slate-900 dark:text-white">
              100% Configured! 🎉
            </b>
            <p className="mt-1 text-[12.5px] font-medium text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Every appliance in your home has its warranty and service tracking fully active.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-slate-950 overflow-hidden">
      {/* Ambient Lighting Blooms matching design system */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl dark:from-slate-800/15 dark:to-transparent" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl dark:from-slate-800/10 dark:to-slate-900/10" />
      </div>

      {/* Top Header */}
      <ScreenHeader
        title={titles[subKey]}
        onBack={onBack}
      />

      <div className="relative z-10 pt-2">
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
