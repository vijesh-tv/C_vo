import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, User } from 'lucide-react';
import { InputField } from '../common/InputField';

interface OnboardingViewProps {
  onComplete: (name: string, email: string) => void;
  onContinueAsGuest: () => void;
  onShowToast: (msg: string) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onContinueAsGuest,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <div className="flex min-h-screen flex-col justify-between px-6 pt-10 pb-8 text-center">
      {/* Top Hero Branding */}
      <div className="pt-4">
        <div
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-md"
          style={{ backgroundColor: 'var(--acb)', color: 'var(--ac)' }}
        >
          <ShieldCheck className="h-9 w-9" strokeWidth={2.2} />
        </div>

        <h1 className="text-[24px] font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
          Welcome to Coverly
        </h1>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed" style={{ color: 'var(--t2)' }}>
          Track appliance warranties, store bills safely and automate service reminders.
        </p>

        {/* Feature Highlights */}
        <div className="mt-6 grid grid-cols-3 gap-2 text-left">
          {[
            { icon: '🛡️', title: 'Warranties', desc: 'Pre-expiry alerts' },
            { icon: '🔧', title: 'Services', desc: 'Never miss a date' },
            { icon: '📄', title: 'Vault', desc: 'Secure receipts' },
          ].map((feat, i) => (
            <div
              key={i}
              className="rounded-xl p-2.5"
              style={{ backgroundColor: 'var(--sf)', boxShadow: 'var(--sh)' }}
            >
              <div className="text-base mb-1">{feat.icon}</div>
              <b className="block text-[11px] font-bold" style={{ color: 'var(--ink)' }}>
                {feat.title}
              </b>
              <span className="text-[9px] font-medium leading-tight block mt-0.5" style={{ color: 'var(--t2)' }}>
                {feat.desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Interactive Card */}
      <div
        className="my-6 rounded-2xl p-5 text-left space-y-4"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        {/* Major & First Option: Guest Mode */}
        <div>
          <button
            type="button"
            onClick={onContinueAsGuest}
            className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl text-[14px] font-bold text-white transition-transform active:scale-[0.98] cursor-pointer shadow-md"
            style={{ backgroundColor: 'var(--btn)' }}
          >
            <User className="h-4 w-4" />
            <span>Continue as Guest</span>
            <ArrowRight className="h-4 w-4 ml-0.5" />
          </button>
        </div>

        {/* Visual Divider */}
        <div className="relative my-4 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" style={{ borderColor: 'var(--bd)' }} />
          </div>
          <span
            className="relative px-3 text-[10px] font-semibold uppercase tracking-wider"
            style={{ backgroundColor: 'var(--sf)', color: 'var(--t3)' }}
          >
            Account Registration
          </span>
        </div>

        {/* Name & Email Address UI (Visible for demo, non-actionable) */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold" style={{ color: 'var(--t2)' }}>
              Full Account Setup
            </span>
          </div>

          <InputField
            label="Your Name"
            placeholder="e.g. Alex Johnson"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled
          />

          <InputField
            label="Email Address"
            type="email"
            placeholder="e.g. alex@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled
            helperText="Enter your email to receive magic link verification."
          />

          <button
            type="button"
            disabled
            onClick={() => onShowToast('Full registration is disabled in preview. Use Continue as Guest above!')}
            className="flex h-[42px] w-full items-center justify-center gap-2 rounded-xl border text-[12px] font-semibold opacity-60 cursor-not-allowed"
            style={{
              borderColor: 'var(--bd)',
              backgroundColor: 'var(--nb)',
              color: 'var(--t3)',
            }}
          >
            <span>Verify Email ID</span>
          </button>
        </div>
      </div>
    </div>
  );
};
