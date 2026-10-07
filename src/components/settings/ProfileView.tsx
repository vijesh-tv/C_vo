import React from 'react';
import { Bell, Calendar, Sun, ChevronRight, HelpCircle, Info, LogOut, Trash2, User, AlertCircle } from 'lucide-react';
import { UserSettings, SubPageKey } from '../../types/settings';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { SetupHealthCard } from '../dashboard/SetupHealthCard';
import { ScreenHeader } from '../common/ScreenHeader';
import { ListRow } from '../common/ListRow';

interface ProfileViewProps {
  settings: UserSettings;
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onNavigateSub: (key: SubPageKey) => void;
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
  onPromptGuest,
  onSignOut,
  onResetData,
  onShowToast,
}) => {
  const isGuest = settings.isGuest;

  return (
    <div className="pb-32">
      {/* Top Header */}
      <ScreenHeader title="Profile" />

      {/* User Avatar Card */}
      <div className="px-5 pt-2 pb-5 text-center">
        <div
          className="mx-auto mb-2.5 flex h-[68px] w-[68px] items-center justify-center rounded-full text-[28px] font-bold text-white shadow-md"
          style={{ backgroundColor: isGuest ? 'var(--t2)' : 'var(--btn)' }}
        >
          {isGuest ? (
            <User className="h-8 w-8" />
          ) : (
            (settings.userName || 'U').charAt(0).toUpperCase()
          )}
        </div>
        <h2 className="text-[18px] font-bold" style={{ color: 'var(--ink)' }}>
          {isGuest ? 'Guest User' : settings.userName}
        </h2>
        <p className="text-[12px] font-medium" style={{ color: 'var(--t2)' }}>
          {isGuest ? 'Local storage mode · Reminders disabled' : settings.userEmail}
        </p>

        {isGuest && onPromptGuest && (
          <div
            onClick={onPromptGuest}
            className="mt-3.5 mx-auto max-w-[340px] flex items-center justify-between rounded-xl p-3 border text-left cursor-pointer transition-all active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--yb)',
              borderColor: 'var(--y)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 flex-none" style={{ color: 'var(--yt)' }} />
              <div>
                <b className="block text-[12px] font-bold" style={{ color: 'var(--yt)' }}>
                  Unlock Warranty Reminders
                </b>
                <span className="text-[10px] font-medium leading-tight block" style={{ color: 'var(--yt)' }}>
                  Add your name & email to activate alerts
                </span>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg text-white" style={{ backgroundColor: 'var(--yt)' }}>
              Setup →
            </span>
          </div>
        )}
      </div>

      {/* Setup Health Card */}
      <SetupHealthCard
        appliances={appliances}
        statuses={statuses}
        alwaysShow={true}
        onOpenSetup={() => onNavigateSub('setup')}
      />

      {/* Preferences Group */}
      <div className="mx-5 mb-4 overflow-hidden rounded-2xl" style={{ backgroundColor: 'var(--sf)', boxShadow: 'var(--sh)' }}>
        <ListRow
          icon={<Bell className="h-5 w-5" />}
          title="Reminders"
          subtitle={
            isGuest ? (
              <span className="font-semibold" style={{ color: 'var(--y)' }}>
                Requires name & email · Tap to set up
              </span>
            ) : (
              <>
                {settings.userEmail}
                <br />
                {settings.w1} & {settings.w2} days before expiry
                {settings.rcp ? ' · +1 recipient' : ''}
              </>
            )
          }
          showChevron
          onClick={() => {
            if (isGuest && onPromptGuest) {
              onPromptGuest();
            } else {
              onNavigateSub('rem');
            }
          }}
        />

        <ListRow
          icon={<Calendar className="h-5 w-5" />}
          title="Calendar sync"
          subtitle={
            isGuest ? (
              <span className="font-semibold" style={{ color: 'var(--y)' }}>
                Disabled for guest users
              </span>
            ) : settings.cal ? (
              'Connected'
            ) : (
              'Not connected'
            )
          }
          showChevron
          onClick={() => {
            if (isGuest && onPromptGuest) {
              onPromptGuest();
            } else {
              onNavigateSub('cal');
            }
          }}
        />

        <ListRow
          icon={<Sun className="h-5 w-5" />}
          title="Appearance"
          subtitle={settings.theme.charAt(0).toUpperCase() + settings.theme.slice(1)}
          showChevron
          isLast
          onClick={() => onNavigateSub('app')}
        />
      </div>

      {/* App & Support Group */}
      <div
        className="mx-5 mb-5 overflow-hidden rounded-2xl"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <ListRow
          title="Help & feedback"
          showChevron
          onClick={() => onNavigateSub('help')}
        />

        <ListRow
          title="About"
          rightElement={<b className="font-semibold text-xs" style={{ color: 'var(--ink)' }}>v0.1 prototype</b>}
        />

        <ListRow
          title={<span style={{ color: 'var(--r)' }}>{isGuest ? 'Exit Guest Mode' : 'Sign out'}</span>}
          rightElement={<LogOut className="h-4 w-4" style={{ color: 'var(--r)' }} />}
          isLast
          onClick={onSignOut}
        />
      </div>

      {/* Danger Zone */}
      <div className="mx-5">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          Danger zone
        </div>
        <div
          className="overflow-hidden rounded-2xl"
          style={{ backgroundColor: 'var(--sf)', boxShadow: 'var(--sh)' }}
        >
          <div
            onClick={() => {
              if (window.confirm('Reset all appliances back to default state?')) {
                onResetData();
              }
            }}
            className="flex cursor-pointer items-center justify-between px-4 py-3.5 text-[13px] transition-colors active:bg-black/5"
          >
            <b className="font-semibold" style={{ color: 'var(--r)' }}>
              Delete account and all data
            </b>
            <Trash2 className="h-4 w-4" style={{ color: 'var(--r)' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

