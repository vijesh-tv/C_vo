import React from 'react';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  CheckCircle2,
  Moon,
  Bell,
  Mail,
  Clock,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
import { SubPageKey, UserSettings, AppNotification } from '../../types/settings';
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
    setup: 'Complete setup',
    help: 'Help & feedback',
  };

  // Reminders Sub-screen
  const renderReminders = () => (
    <div className="space-y-4 px-5 pt-1">
      {/* Guest Mode Warning Card matching system NotificationCard style */}
      {settings.isGuest && onPromptGuest && (
        <div
          className="group/card relative z-10 flex items-start gap-3.5 sm:gap-4 p-4 sm:p-4.5 rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] transition-all hover:bg-white/85 dark:hover:bg-[#1C223A] shadow-none"
        >
          {/* Squircle Icon Container matching notification cards in dark mode */}
          <div className="flex h-[48px] w-[48px] sm:h-[50px] sm:w-[50px] flex-none items-center justify-center rounded-[16px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner mt-0.5">
            <AlertCircle className="h-6 w-6 text-slate-800 dark:text-[#C9D0E8]" strokeWidth={1.8} />
          </div>

          <div className="min-w-0 flex-1 pt-0.5">
            <b className="block text-[15px] sm:text-[16px] font-bold leading-tight text-slate-900 dark:text-[#F0F3FA]">
              Reminders inactive for Guest Mode
            </b>
            <p className="mt-1 text-[12.5px] sm:text-[13px] font-normal leading-relaxed text-slate-600 dark:text-[#A6AFC8]">
              To receive warranty expiry emails and service alerts, register your account or provide your name and email.
            </p>

            {/* Status Chip matching system notification tokens */}
            <div className="mt-2.5 flex items-center">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight border shadow-none shrink-0 bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873] border-[#9A6417]/25 dark:border-transparent">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9A6417] dark:bg-[#F6C873]" />
                <span>Guest mode</span>
              </span>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={onPromptGuest}
                className="inline-flex items-center gap-1.5 h-[32px] sm:h-[34px] px-3.5 rounded-full text-[13px] font-bold tracking-tight bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_2px_10px_rgba(31,42,68,0.18)] dark:shadow-[0_2px_12px_rgba(180,194,255,0.22)] hover:opacity-95 transition-all active:scale-95 cursor-pointer border-0"
              >
                <span>Activate Reminders</span>
                <span className="text-[14px]">→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Default Schedule Card */}
      <div
        className="rounded-[28px] p-5 space-y-4 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
            <Clock className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <b className="block text-[14px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
              Default Schedule
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-[#A6AFC8]">
              Trigger reminders in advance (days)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              Warranty ends
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={settings.w1}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, w1: Number(e.target.value) || 0 }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              And again
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={settings.w2}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, w2: Number(e.target.value) || 0 }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
            />
          </div>
        </div>

        <div className="space-y-1.5 pt-1">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
            Service due (days before)
          </label>
          <input
            type="number"
            inputMode="numeric"
            value={settings.sr}
            onChange={(e) =>
              onUpdateSettings((s) => ({ ...s, sr: Number(e.target.value) || 0 }))
            }
            className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
          />
          <p className="text-[11px] font-medium text-slate-500 dark:text-[#A6AFC8]">
            New appliances will automatically begin tracking with this lead time.
          </p>
        </div>
      </div>

      {/* Notification Recipients Card */}
      <div
        className="rounded-[28px] p-5 space-y-3.5 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
            <Mail className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div>
            <b className="block text-[14px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
              Send Alerts To
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-[#A6AFC8]">
              Email addresses for reminders
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              Primary recipient
            </label>
            <input
              disabled
              value={settings.userEmail}
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium opacity-60 cursor-not-allowed bg-slate-100 dark:bg-[#11162A]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C9D0E8]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              Additional recipient (optional)
            </label>
            <input
              placeholder="e.g. partner@example.com"
              value={settings.rcp}
              onChange={(e) =>
                onUpdateSettings((s) => ({ ...s, rcp: e.target.value }))
              }
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
            />
          </div>
        </div>
      </div>

      {/* Quiet Hours Card */}
      <div
        className="rounded-[28px] p-5 flex items-center justify-between gap-3 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
            <Moon className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <b className="block text-[14px] font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
              Quiet hours
            </b>
            <span className="text-[11.5px] font-medium text-slate-500 dark:text-[#A6AFC8]">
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
              ? 'bg-[#1F2A44] dark:bg-[#B4C2FF]'
              : 'bg-slate-300 dark:bg-[#252C47]'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5.5 w-5.5 rounded-full bg-white dark:bg-[#0D111E] shadow-sm transition-transform duration-200 ease-in-out ${
              settings.quiet ? 'translate-x-4.5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );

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
            className="rounded-[28px] p-8 text-center bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8] border border-[#4C7A5A]/20 dark:border-transparent">
              <CheckCircle2 className="h-7 w-7" strokeWidth={2} />
            </div>
            <b className="block text-[16px] font-bold text-slate-900 dark:text-[#F0F3FA]">
              100% Configured! 🎉
            </b>
            <p className="mt-1 text-[12.5px] font-medium text-slate-500 dark:text-[#A6AFC8] max-w-xs mx-auto">
              Every appliance in your home has its warranty and service tracking fully active.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden">
      {/* Ambient Lighting Blooms matching design system (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Dark mode exact Warm Lamp Light ambient background matching Home & Profile */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 480px 360px at 15% 0, rgba(227, 169, 63, 0.12), rgba(227, 169, 63, 0)), #0D111E',
        }}
      />

      {/* Top Header */}
      <ScreenHeader
        title={titles[subKey]}
        onBack={onBack}
      />

      <div className="relative z-10 pt-2">
        {subKey === 'rem' && renderReminders()}
        {subKey === 'setup' && renderSetupHealth()}
        {subKey === 'help' && (
          <HelpFeedbackView settings={settings} onShowToast={onShowToast} />
        )}
      </div>
    </div>
  );
};
