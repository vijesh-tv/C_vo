import React, { useState } from 'react';
import { ArrowRight, FileText, Lock, ShieldCheck, Wrench } from 'lucide-react';
import { ApplianceArt } from '../common/ApplianceArt';
import { Button } from '../common/Button';
import { CoverlyLogo } from '../common/CoverlyLogo';
import { InputField } from '../common/InputField';

interface OnboardingViewProps {
  onComplete: (name: string, email: string) => void;
  onContinueAsGuest: () => void;
  onShowToast: (msg: string) => void;
}

const DISABLED_MESSAGE = 'Account registration & cloud login are disabled in Guest Mode';

const FEATURES = [
  { icon: ShieldCheck, title: 'Warranties', desc: 'Pre-expiry alerts' },
  { icon: Wrench, title: 'Services', desc: 'Never miss a date' },
  { icon: FileText, title: 'Vault', desc: 'Secure receipts' },
];

/** A kitchen wall: the appliances the app looks after, lined up along one floor. */
const KitchenScene: React.FC = () => (
  <div aria-hidden="true" className="relative mx-auto h-[196px] w-[350px] max-w-full">
    <ApplianceArt category="ac" className="absolute left-[40%] top-0 h-[92px] w-[92px]" />
    <ApplianceArt category="fridge" className="absolute -left-9 bottom-[1px] h-[188px] w-[188px]" />
    <ApplianceArt category="wm" className="absolute bottom-[3px] left-[38%] h-[112px] w-[112px]" />
    <div className="absolute -right-5 bottom-[10px] h-[52px] w-[116px] rounded-tl-[8px] bg-field-raised" />
    <div className="absolute -right-5 bottom-[58px] h-[8px] w-[122px] bg-peri" />
    <ApplianceArt category="mw" className="absolute -right-2 bottom-[49px] h-[96px] w-[96px]" />
    <div className="absolute -inset-x-5 bottom-0 h-[10px] bg-peri" />
  </div>
);

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onComplete: _onComplete,
  onContinueAsGuest,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleDisabledLoginClick = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast(DISABLED_MESSAGE);
  };

  return (
    <div className="min-h-screen bg-ground">
      <div className="overflow-hidden bg-field px-5 pt-5">
        <div className="mb-5 flex items-center gap-2.5 text-heading font-bold tracking-tight text-field-ink">
          <CoverlyLogo size={36} onField />
          coverly
        </div>
        <KitchenScene />
      </div>

      <div className="px-5 pb-10 pt-6">
        <h1 className="text-display font-bold leading-tight tracking-tight text-ink">Welcome to Coverly</h1>
        <p className="mt-2 text-body leading-relaxed text-muted">
          Appliance warranties, invoice vault, and automated service schedule reminders.
        </p>

        <ul className="mt-5 grid grid-cols-3 gap-3">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <li key={title}>
              <Icon className="h-6 w-6 text-link" strokeWidth={1.9} />
              <b className="mt-2 block text-small font-semibold leading-tight text-ink">{title}</b>
              <span className="mt-0.5 block text-caption leading-snug text-muted">{desc}</span>
            </li>
          ))}
        </ul>

        <Button onClick={onContinueAsGuest} className="mt-6">
          Continue as Guest
          <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
        </Button>

        {/* Accounts aren't available in this demo, so the form is inactive */}
        <form onSubmit={handleDisabledLoginClick} className="mt-9 border-t border-line pt-6">
          <h2 className="mb-4 text-title font-bold text-ink">Account registration</h2>
          <div className="space-y-4">
            <InputField label="Your name" placeholder="e.g. Vijesh" value={name} onChange={(e) => setName(e.target.value)} disabled />
            <InputField
              label="Email address"
              type="email"
              placeholder="e.g. vijesh@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled
              helperText="We need your email to send warranty and service reminders."
            />
          </div>
          {/* Looks inactive, but a tap explains why */}
          <button
            type="button"
            aria-disabled="true"
            onClick={() => onShowToast(DISABLED_MESSAGE)}
            className="mt-5 flex h-[52px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-fill-strong text-body font-semibold text-faint"
          >
            <Lock className="h-4 w-4" strokeWidth={2.2} />
            Verify your email
          </button>
        </form>
      </div>
    </div>
  );
};
