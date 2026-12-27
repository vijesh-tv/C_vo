import React from 'react';
import {
  Bell,
  Calendar,
  ChevronRight,
  HelpCircle,
  LogOut,
  Trash2,
  User,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Moon,
  Sun,
  Laptop,
  SunMoon,
} from 'lucide-react';
import { UserSettings, SubPageKey } from '../../types/settings';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { SetupHealthCard } from '../dashboard/SetupHealthCard';

interface ProfileViewProps {
  settings: UserSettings;
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onNavigateSub: (key: SubPageKey) => void;
  onUpdateSettings?: (updater: (prev: UserSettings) => UserSettings) => void;
  onPromptGuest?: () => void;
  onSignOut: () => void;
  onResetData: () => void;
  onShowToast: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  settings,
  appliances,
  statuses,
  onNavigateSub,
  onUpdateSettings,
  onPromptGuest,
  onSignOut,
  onResetData,
  onShowToast,
}) => {
  const isGuest = settings.isGuest;

  return (
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden">
      {/* Ambient Lighting Blooms (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Dark mode exact Warm Lamp Light ambient background */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 480px 360px at 15% 0, rgba(227, 169, 63, 0.12), rgba(227, 169, 63, 0)), #0D111E',
        }}
      />

      {/* Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-center px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-[#0D111E]/90 border-b border-black/5 dark:border-white/[0.07] transition-colors">
        <h1 className="text-title font-bold text-slate-900 dark:text-[#F0F3FA]">
          Profile & Preferences
        </h1>
      </header>

      <div className="relative z-10 px-5 pt-4 space-y-4">
        {/* User Identity Header - No card container, clean inline action to login/register */}
        <div className="pt-2 pb-1 text-center">
          {/* Avatar Squircle / Circle in Ink Navy */}
          <div className="relative mx-auto mb-3 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-[0_8px_20px_rgba(31,42,68,0.25)] dark:shadow-[0_8px_20px_rgba(180,194,255,0.2)] text-display font-bold">
            {isGuest ? (
              <User className="h-8 w-8 text-white dark:text-[#0D111E]" />
            ) : (
              (settings.userName || 'U').charAt(0).toUpperCase()
            )}
          </div>

          <h2 className="text-heading font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
            {isGuest ? 'Guest' : settings.userName}
          </h2>

          {/* Guests can add their details; everyone else sees their email */}
          <div className="mt-2 flex items-center justify-center">
            {isGuest ? (
            <button
              type="button"
              onClick={onPromptGuest}
              className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 rounded-full text-caption font-semibold text-[#1F2A44] dark:text-[#F0F3FA] bg-[#E4E8F0] dark:bg-[#252C47] border border-slate-300/80 dark:border-transparent hover:bg-[#d8dde8] dark:hover:bg-[#2e3758] transition-all active:scale-95 shadow-none"
            >
              <span>Add your details</span>
              <span className="text-caption text-slate-500 dark:text-[#A6AFC8]">→</span>
            </button>
            ) : (
              <span className="text-small font-medium text-slate-500 dark:text-[#A6AFC8]">{settings.userEmail}</span>
            )}
          </div>
        </div>

        {/* Setup Health Card */}
        <SetupHealthCard
          appliances={appliances}
          statuses={statuses}
          alwaysShow={true}
          onOpenSetup={() => onNavigateSub('setup')}
        />

        {/* Preferences Section Group */}
        <div>
          <div className="px-2 mb-2 text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#8E98B4]">
            Preferences & Sync
          </div>
          <div
            className="rounded-[28px] divide-y divide-black/5 dark:divide-white/[0.07] overflow-hidden bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            {/* Reminders Row */}
            <div
              onClick={() => onNavigateSub('rem')}
              className="flex items-center gap-3.5 px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] active:bg-black/[0.04]"
            >
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
                <Bell className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div className="min-w-0 flex-1">
                <b className="block text-small font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
                  Reminders
                </b>
                <div className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8] leading-snug mt-0.5">
                  {[...new Set([settings.w1, settings.w2])].sort((a, b) => b - a).join(' & ')} days before expiry
                </div>
              </div>
              <ChevronRight className="h-4 w-4 flex-none text-slate-400 dark:text-[#6D7796]" />
            </div>

            {/* Calendar Sync Row with Direct Toggle Button on the Right */}
            <div
              className="flex items-center justify-between gap-3 px-4.5 py-3 transition-colors"
            >
              <div
                className="flex items-center gap-3.5 min-w-0 flex-1"
              >
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
                  <Calendar className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <b className="block text-small font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
                    Calendar sync
                  </b>
                  <div className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8] leading-snug mt-0.5">
                    {settings.cal ? (
                      'Demo only, not connected to Google'
                    ) : (
                      'Sync warranty & service dates'
                    )}
                  </div>
                </div>
              </div>

              {/* Toggle Switch directly on the right side */}
              <button
                type="button"
                role="switch"
                aria-checked={settings.cal}
                aria-label="Toggle Calendar sync"
                onClick={() => {
                  const next = !settings.cal;
                  if (onUpdateSettings) {
                    onUpdateSettings((s) => ({ ...s, cal: next }));
                  }
                  onShowToast(next ? 'Calendar sync on (demo only)' : 'Calendar sync off');
                }}
                className={`relative inline-flex h-6.5 w-11 flex-none cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.cal
                    ? 'bg-[#1F2A44] dark:bg-[#B4C2FF]'
                    : 'bg-slate-300 dark:bg-[#252C47]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5.5 w-5.5 rounded-full bg-white dark:bg-[#0D111E] shadow-sm transition-transform duration-200 ease-in-out ${
                    settings.cal ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Appearance Row with Icon-Only Segmented Toggle on the Right */}
            <div
              className="flex items-center justify-between gap-3 px-4.5 py-3 transition-colors"
            >
              <div
                className="flex items-center gap-3.5 min-w-0 flex-1"
              >
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] shadow-inner">
                  <SunMoon className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <b className="block text-small font-bold text-slate-900 dark:text-[#F0F3FA] leading-tight">
                    Appearance
                  </b>
                  <div className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8] leading-snug mt-0.5 capitalize">
                    {settings.theme}
                  </div>
                </div>
              </div>

              {/* Icon-only segmented toggle placed on the right */}
              <div className="flex items-center gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-[#11162A] border border-black/5 dark:border-white/[0.08] flex-none">
                {[
                  { mode: 'dark' as const, label: 'Dark', icon: <Moon className="h-3.5 w-3.5" strokeWidth={2.2} /> },
                  { mode: 'system' as const, label: 'System', icon: <Laptop className="h-3.5 w-3.5" strokeWidth={2.2} /> },
                  { mode: 'light' as const, label: 'Light', icon: <Sun className="h-3.5 w-3.5" strokeWidth={2.2} /> },
                ].map((step) => {
                  const active = settings.theme === step.mode;
                  return (
                    <button
                      key={step.mode}
                      type="button"
                      onClick={() => {
                        if (onUpdateSettings) {
                          onUpdateSettings((s) => ({ ...s, theme: step.mode }));
                        }
                        onShowToast(`Appearance set to ${step.label.toLowerCase()} mode`);
                      }}
                      title={`${step.label} mode`}
                      aria-label={`${step.label} mode`}
                      className={`flex h-7.5 w-7.5 items-center justify-center rounded-full transition-all duration-200 cursor-pointer select-none active:scale-95 ${
                        active
                          ? 'bg-[#1F2A44] text-white dark:bg-[#B4C2FF] dark:text-[#0D111E] shadow-[0_2px_8px_rgba(0,0,0,0.18)] dark:shadow-[0_2px_8px_rgba(180,194,255,0.25)]'
                          : 'text-slate-500 hover:text-slate-900 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA]'
                      }`}
                    >
                      {step.icon}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Support & Account Group */}
        <div>
          <div className="px-2 mb-2 text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#8E98B4]">
            Support & Account
          </div>
          <div
            className="rounded-[28px] divide-y divide-black/5 dark:divide-white/[0.07] overflow-hidden bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            {/* Help & feedback */}
            <div
              onClick={() => onNavigateSub('help')}
              className="flex items-center justify-between px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] active:bg-black/[0.04]"
            >
              <b className="text-small font-bold text-slate-900 dark:text-[#F0F3FA]">
                Help & feedback
              </b>
              <ChevronRight className="h-4 w-4 text-slate-400 dark:text-[#6D7796]" />
            </div>

            {/* About */}
            <div className="flex items-center justify-between px-4.5 py-3.5">
              <b className="text-small font-bold text-slate-900 dark:text-[#F0F3FA]">
                Version
              </b>
              <span className="rounded-full px-2.5 py-0.5 text-caption font-semibold bg-[#E4E8F0] text-slate-700 dark:bg-[#252C47] dark:text-[#C9D0E8] border border-slate-300/80 dark:border-transparent">
                1.0 demo
              </span>
            </div>

            {/* Sign Out / Exit Guest */}
            <div
              onClick={onSignOut}
              className="flex items-center justify-between px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-rose-50/50 dark:hover:bg-[rgba(255,125,115,.08)] active:bg-rose-50 dark:active:bg-[rgba(255,125,115,.14)]"
            >
              <b className="text-small font-bold text-[#B3402D] dark:text-[#FFA39B]">
                {isGuest ? 'Exit Guest Mode' : 'Sign out'}
              </b>
              <LogOut className="h-4 w-4 text-[#B3402D] dark:text-[#FFA39B]" />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div>
          <div className="px-2 mb-2 text-caption font-bold uppercase tracking-wider text-[#B3402D] dark:text-[#FFA39B]">
            Danger zone
          </div>
          <div
            className="rounded-[28px] overflow-hidden bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
          >
            <div
              onClick={() => {
                if (window.confirm(
                  `Delete ${
                    appliances.length === 0 ? '' : appliances.length === 1 ? '1 appliance and ' : `all ${appliances.length} appliances and `
                  }your settings from this device? This can't be undone.`
                )) {
                  onResetData();
                }
              }}
              className="flex cursor-pointer items-center justify-between px-4.5 py-3.5 transition-colors hover:bg-rose-50/50 dark:hover:bg-[rgba(255,125,115,.08)] active:bg-rose-50 dark:active:bg-[rgba(255,125,115,.14)]"
            >
              <div>
                <b className="block text-small font-bold text-[#B3402D] dark:text-[#FFA39B]">
                  Delete all data
                </b>
                <span className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8]">
                  Removes every appliance and setting from this device
                </span>
              </div>
              <Trash2 className="h-4.5 w-4.5 text-[#B3402D] dark:text-[#FFA39B] flex-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
