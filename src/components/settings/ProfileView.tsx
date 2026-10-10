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
  onOpenLogin?: () => void;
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
  onPromptGuest: _onPromptGuest,
  onOpenLogin,
  onSignOut,
  onResetData,
  onShowToast,
}) => {
  const isGuest = settings.isGuest;

  return (
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-slate-950 overflow-hidden">
      {/* Ambient Lighting Blooms matching design system */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl dark:from-slate-800/15 dark:to-transparent" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl dark:from-slate-800/10 dark:to-slate-900/10" />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-20 flex items-center justify-center px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-slate-950/80 border-b border-black/5 dark:border-white/10 transition-colors">
        <h1 className="text-[17px] font-bold text-slate-900 dark:text-white">
          Profile & Preferences
        </h1>
      </header>

      <div className="relative z-10 px-5 pt-4 space-y-4">
        {/* User Identity Header - No card container, clean inline action to login/register */}
        <div className="pt-2 pb-1 text-center">
          {/* Avatar Squircle / Circle in Ink Navy */}
          <div className="relative mx-auto mb-3 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] bg-[#1F2A44] dark:bg-white text-white dark:text-[#1F2A44] shadow-[0_8px_20px_rgba(31,42,68,0.25)] text-[26px] font-bold">
            {isGuest ? (
              <User className="h-8 w-8 text-white dark:text-[#1F2A44]" />
            ) : (
              (settings.userName || 'U').charAt(0).toUpperCase()
            )}
          </div>

          <h2 className="text-[19px] font-bold text-slate-900 dark:text-white leading-tight">
            Guest User
          </h2>

          {/* Action button telling user to Log In / Register instead of email text */}
          <div className="mt-2 flex items-center justify-center">
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold text-[#1F2A44] dark:text-white bg-[#E4E8F0] dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 hover:bg-[#d8dde8] dark:hover:bg-slate-700/80 transition-all active:scale-95 shadow-none"
            >
              <span>Log in or Register</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">→</span>
            </button>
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
          <div className="px-2 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Preferences & Sync
          </div>
          <div
            className="rounded-[28px] divide-y divide-black/5 dark:divide-white/10 overflow-hidden bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
            style={{
              boxShadow:
                '0 14px 34px -6px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            {/* Reminders Row */}
            <div
              onClick={() => onNavigateSub('rem')}
              className="flex items-center gap-3.5 px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] active:bg-black/[0.04]"
            >
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-inner">
                <Bell className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div className="min-w-0 flex-1">
                <b className="block text-[13.5px] font-bold text-slate-900 dark:text-white leading-tight">
                  Reminders
                </b>
                <div className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                  {settings.w1} & {settings.w2} days before expiry
                </div>
              </div>
              <ChevronRight className="h-4 w-4 flex-none text-slate-400" />
            </div>

            {/* Calendar Sync Row with Direct Toggle Button on the Right */}
            <div
              className="flex items-center justify-between gap-3 px-4.5 py-3 transition-colors hover:bg-black/[0.015] dark:hover:bg-white/[0.015]"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-800 dark:text-slate-200 shadow-inner">
                  <Calendar className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <b className="block text-[13.5px] font-bold text-slate-900 dark:text-white leading-tight">
                    Calendar sync
                  </b>
                  <div className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {settings.cal ? (
                      <span className="font-semibold text-[#4C7A5A]">Connected (Google Calendar)</span>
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
                  onShowToast(next ? 'Google Calendar connected ✓' : 'Calendar sync disabled');
                }}
                className={`relative inline-flex h-6.5 w-11 flex-none cursor-pointer rounded-full p-0.5 transition-colors duration-200 ease-in-out focus:outline-none ${
                  settings.cal
                    ? 'bg-[#1F2A44] dark:bg-white'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5.5 w-5.5 rounded-full bg-white dark:bg-slate-900 shadow-sm transition-transform duration-200 ease-in-out ${
                    settings.cal ? 'translate-x-4.5 dark:bg-[#1F2A44]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Support & Account Group */}
        <div>
          <div className="px-2 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Support & Account
          </div>
          <div
            className="rounded-[28px] divide-y divide-black/5 dark:divide-white/10 overflow-hidden bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
            style={{
              boxShadow:
                '0 14px 34px -6px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            {/* Help & feedback */}
            <div
              onClick={() => onNavigateSub('help')}
              className="flex items-center justify-between px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] active:bg-black/[0.04]"
            >
              <b className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Help & feedback
              </b>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>

            {/* About */}
            <div className="flex items-center justify-between px-4.5 py-3.5">
              <b className="text-[13.5px] font-bold text-slate-900 dark:text-white">
                Coverly Edition
              </b>
              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-[#E4E8F0] text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300/80 dark:border-slate-700">
                v1.0 Production
              </span>
            </div>

            {/* Sign Out / Exit Guest */}
            <div
              onClick={onSignOut}
              className="flex items-center justify-between px-4.5 py-3.5 transition-colors cursor-pointer hover:bg-rose-50/50 dark:hover:bg-rose-950/20 active:bg-rose-50 dark:active:bg-rose-950/40"
            >
              <b className="text-[13.5px] font-bold text-[#B3402D]">
                {isGuest ? 'Exit Guest Mode' : 'Sign out'}
              </b>
              <LogOut className="h-4 w-4 text-[#B3402D]" />
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div>
          <div className="px-2 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#B3402D]">
            Danger zone
          </div>
          <div
            className="rounded-[28px] overflow-hidden bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
            style={{
              boxShadow:
                '0 14px 34px -6px rgba(35,28,20,0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
            }}
          >
            <div
              onClick={() => {
                if (window.confirm('Reset all appliances back to default state?')) {
                  onResetData();
                }
              }}
              className="flex cursor-pointer items-center justify-between px-4.5 py-3.5 transition-colors hover:bg-rose-50/50 dark:hover:bg-rose-950/20 active:bg-rose-50 dark:active:bg-rose-950/40"
            >
              <div>
                <b className="block text-[13.5px] font-bold text-[#B3402D]">
                  Delete account and all data
                </b>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Permanently clears local appliances and caches
                </span>
              </div>
              <Trash2 className="h-4.5 w-4.5 text-[#B3402D] flex-none" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
