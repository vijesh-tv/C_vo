import React, { useState } from 'react';
import { BellOff, Check, Moon } from 'lucide-react';
import { SubPageKey, UserSettings, AppNotification } from '../../types/settings';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { HelpFeedbackView } from './HelpFeedbackView';
import { Ring } from '../common/CoverRing';
import { InputField } from '../common/InputField';
import { ListRow } from '../common/ListRow';
import { Switch } from '../common/Switch';
import { ScreenHeader } from '../common/ScreenHeader';
import { NotificationCard } from '../notifications/NotificationCard';
import { DaysInput } from './DaysInput';
import { isEmail } from '../../utils/input';

interface SubSettingsViewProps {
  subKey: SubPageKey;
  settings: UserSettings;
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onUpdateSettings: (updater: (prev: UserSettings) => UserSettings) => void;
  onBack: () => void;
  onSelectIncompleteAppliance: (id: number) => void;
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
  onShowToast,
}) => {
  const [recipientLeft, setRecipientLeft] = useState(false);

  const titles: Record<SubPageKey, string> = {
    rem: 'Reminders',
    setup: 'Complete setup',
    help: 'Help & feedback',
  };

  // Reminders Sub-screen
  const renderReminders = () => (
    <div className="space-y-9">
      {settings.isGuest && (
        <div className="flex items-start gap-3.5 rounded-[20px] bg-soon-bg p-4">
          <BellOff className="mt-0.5 h-6 w-6 flex-none text-soon" strokeWidth={1.9} />
          <div className="min-w-0 flex-1">
            <b className="block text-body font-semibold leading-snug text-ink">Reminders are off for guests</b>
            <p className="mt-1 text-small leading-relaxed text-muted">
              Reminders need a verified email, which isn't available in this demo yet.
            </p>
          </div>
        </div>
      )}

      <section>
        <h2 className="text-title font-bold text-ink">Default schedule</h2>
        <p className="mb-4 text-small text-muted">Trigger reminders in advance (days)</p>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <DaysInput
              label="Warranty ends"
              description="First warranty reminder, days before"
              value={settings.w1}
              onChange={(days) => onUpdateSettings((s) => ({ ...s, w1: days }))}
            />
            <DaysInput
              label="And again"
              description="Second warranty reminder, days before"
              value={settings.w2}
              onChange={(days) => onUpdateSettings((s) => ({ ...s, w2: days }))}
            />
          </div>
          <DaysInput
            label="Service due (days before)"
            description="Service reminder, days before"
            helperText="Applies to every appliance with a service interval."
            value={settings.sr}
            onChange={(days) => onUpdateSettings((s) => ({ ...s, sr: days }))}
          />
        </div>
      </section>

      <section>
        <h2 className="text-title font-bold text-ink">Send alerts to</h2>
        <p className="mb-4 text-small text-muted">Email addresses for reminders</p>
        <div className="space-y-4">
          <InputField label="Primary recipient" disabled value={settings.userEmail} placeholder="No email added yet" />
          <InputField
            label="Additional recipient (optional)"
            type="email"
            onBlur={() => setRecipientLeft(true)}
            placeholder="e.g. partner@example.com"
            value={settings.rcp}
            onChange={(e) => onUpdateSettings((s) => ({ ...s, rcp: e.target.value }))}
            error={
              recipientLeft && settings.rcp.trim() !== '' && !isEmail(settings.rcp)
                ? 'Enter a full email address, like name@example.com'
                : null
            }
          />
        </div>
      </section>

      <div className="overflow-hidden rounded-[20px] bg-fill">
        <ListRow
          icon={Moon}
          title="Quiet hours"
          subtitle="Hold alerts between 10 PM and 7 AM"
          rightElement={
            <Switch
              label="Toggle quiet hours"
              checked={settings.quiet}
              onChange={() => {
                const next = !settings.quiet;
                onUpdateSettings((s) => ({ ...s, quiet: next }));
                onShowToast(next ? 'Quiet hours activated (10 PM – 7 AM)' : 'Quiet hours disabled');
              }}
            />
          }
        />
      </div>
    </div>
  );

  // Setup Health Sub-screen (Complete setup)
  const renderSetupHealth = () => {
    const incomplete = appliances.filter((a) => {
      const st = statuses.get(a.id);
      return st?.needsDetails;
    });

    return incomplete.length > 0 ? (
      <div className="-mx-5 divide-y divide-line border-y border-line">
        {incomplete.map((a) => {
          const missingFields: string[] = [];
          if (!a.pd) missingFields.push('purchase date');
          if (!a.w) missingFields.push('warranty period');
          const missingText =
            missingFields.length > 0
              ? `Add the ${missingFields.join(' and ')} to track when the warranty ends.`
              : 'Add details to enable automated reminders and warranty tracking.';

          const incompleteNotif: AppNotification = {
            id: `setup-item-${a.id}`,
            applianceId: a.id,
            applianceName: a.n,
            applianceCategory: a.c,
            type: 'incomplete',
            title: 'Details missing',
            description: missingText,
            isRead: true, // this is a to-do list, so no unread dot
            priority: 'info',
            actionLabel: 'Complete setup',
          };

          return (
            <NotificationCard
              key={a.id}
              notification={incompleteNotif}
              onClick={() => onSelectIncompleteAppliance(a.id)}
            />
          );
        })}
      </div>
    ) : (
      <div className="px-3 pt-16 text-center">
        <div className="flex justify-center">
          <Ring fraction={1} size={104} strokeWidth={7} colour="text-good">
            <Check className="h-10 w-10 text-good" strokeWidth={2.2} />
          </Ring>
        </div>
        <h2 className="mt-5 text-heading font-bold tracking-tight text-ink">All details added</h2>
        <p className="mt-2 text-body text-muted">Every appliance has a purchase date and warranty period.</p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-ground pb-12">
      <ScreenHeader title={titles[subKey]} onBack={onBack} />
      <div className="px-5 pt-2">
        {subKey === 'rem' && renderReminders()}
        {subKey === 'setup' && renderSetupHealth()}
        {subKey === 'help' && <HelpFeedbackView settings={settings} />}
      </div>
    </div>
  );
};
