import React from 'react';
import { Bell, Calendar, ChevronRight, HelpCircle, Info, Laptop, LogOut, Moon, Sun, SunMoon, Trash2, User } from 'lucide-react';
import { UserSettings, SubPageKey } from '../../types/settings';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { ListGroup, ListRow } from '../common/ListRow';
import { Switch } from '../common/Switch';
import { SetupHealthCard } from '../dashboard/SetupHealthCard';

const THEMES = [
  { mode: 'dark' as const, label: 'Dark', icon: Moon },
  { mode: 'system' as const, label: 'System', icon: Laptop },
  { mode: 'light' as const, label: 'Light', icon: Sun },
];

interface ProfileViewProps {
  settings: UserSettings;
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onNavigateSub: (key: SubPageKey) => void;
  onUpdateSettings?: (updater: (prev: UserSettings) => UserSettings) => void;
  onPromptGuest?: () => void;
  onSignOut: () => void;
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
  onShowToast,
}) => {
  const isGuest = settings.isGuest;

  return (
    <div className="flex min-h-screen flex-col bg-field">
      <div className="px-5 pb-7 pt-5">
        <h1 className="text-small font-medium text-field-muted">Profile & Preferences</h1>
        <div className="mt-4 flex items-center gap-4">
          <div className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-full bg-peri text-display font-bold text-[#111933]">
            {isGuest ? <User className="h-8 w-8" strokeWidth={2} /> : (settings.userName || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-display font-bold leading-tight tracking-tight text-field-ink">
              {isGuest ? 'Guest' : settings.userName}
            </h2>
            {/* Guests can add their details; everyone else sees their email */}
            {isGuest ? (
              <button
                type="button"
                onClick={onPromptGuest}
                className="relative flex items-center gap-1 text-body font-semibold text-peri after:absolute after:-inset-x-2 after:-inset-y-3"
              >
                Add your details
                <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
              </button>
            ) : (
              <p className="truncate text-body text-field-muted">{settings.userEmail}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-8 rounded-t-[28px] bg-ground px-5 pb-32 pt-6">
        <SetupHealthCard appliances={appliances} statuses={statuses} onOpenSetup={() => onNavigateSub('setup')} />

        <ListGroup title="Preferences & sync">
          <ListRow
            icon={Bell}
            title="Reminders"
            subtitle={`${[...new Set([settings.w1, settings.w2])].sort((a, b) => b - a).join(' & ')} days before expiry`}
            onClick={() => onNavigateSub('rem')}
          />
          {/* Always off: there is no calendar to connect to in this demo */}
          <ListRow
            icon={Calendar}
            title="Calendar sync"
            subtitle="Not available in this demo yet"
            rightElement={<Switch label="Calendar sync" checked={false} disabled />}
          />
          <ListRow
            icon={SunMoon}
            title="Appearance"
            subtitle={<span className="capitalize">{settings.theme}</span>}
            rightElement={
              <span className="flex flex-none rounded-full bg-fill-strong p-1">
                {THEMES.map(({ mode, label, icon: Icon }) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      if (onUpdateSettings) {
                        onUpdateSettings((s) => ({ ...s, theme: mode }));
                      }
                      onShowToast(`Appearance set to ${label.toLowerCase()} mode`);
                    }}
                    title={`${label} mode`}
                    aria-label={`${label} mode`}
                    aria-pressed={settings.theme === mode}
                    className={`relative flex h-9 w-8 items-center min-[350px]:w-10 justify-center rounded-full transition-colors after:absolute after:-inset-y-2 after:inset-x-0 ${
                      settings.theme === mode ? 'bg-action text-on-action' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                  </button>
                ))}
              </span>
            }
          />
        </ListGroup>

        <ListGroup title="Support & account">
          <ListRow icon={HelpCircle} title="Help & feedback" onClick={() => onNavigateSub('help')} />
          <ListRow icon={Info} title="Version" rightElement={<span className="text-body text-muted">1.0 demo</span>} />
          <ListRow
            icon={LogOut}
            title={isGuest ? 'Back to welcome screen' : 'Sign out'}
            onClick={onSignOut}
            destructive={!isGuest}
          />
        </ListGroup>

        <ListGroup title="Danger zone">
          {/* Shown for the design only: tapping it does nothing in this demo */}
          <ListRow
            icon={Trash2}
            title="Delete all data"
            subtitle="Removes every appliance and setting from this device"
            destructive
          />
        </ListGroup>
      </div>
    </div>
  );
};
