import React, { useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';

interface OnboardingViewProps {
  onComplete: (name: string, email: string) => void;
  onContinueAsGuest: () => void;
  onShowToast: (msg: string) => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onComplete: _onComplete,
  onContinueAsGuest,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleDisabledLoginClick = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Account registration & cloud login are disabled in Guest Mode');
  };

  return (
    <div className="relative min-h-screen pb-12 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden flex flex-col justify-between">
      {/* Ambient Lighting Blooms (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Dark Mode Ambient Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block opacity-75"
        style={{
          background: 'radial-gradient(ellipse 90% 45% at 50% 0%, rgba(37,44,71,0.55) 0%, rgba(13,17,30,0) 75%)',
        }}
      />

      {/* Hero Branding with Official Logo */}
      <div className="relative z-10 px-6 pt-10 text-center max-w-md mx-auto w-full">
        {/* Official Brand Mark Logo */}
        <div className="mx-auto mb-5 flex items-center justify-center text-slate-900 dark:text-[#F0F3FA]">
          <img
            src="/coverly-mark.svg"
            alt="Coverly"
            className="w-[96px] h-[96px] object-contain text-slate-900 dark:text-[#F0F3FA]"
          />
        </div>

        <h1 className="text-[26px] sm:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA] leading-tight">
          Welcome to Coverly
        </h1>
        <p className="mt-2 text-[13px] font-medium leading-relaxed text-slate-600 dark:text-[#A6AFC8] max-w-[320px] mx-auto">
          Appliance warranties, invoice vault, and automated service schedule reminders.
        </p>

        {/* Feature Highlights in Design System Squircles */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 text-left">
          {[
            { icon: '🛡️', title: 'Warranties', desc: 'Pre-expiry alerts' },
            { icon: '🔧', title: 'Services', desc: 'Never miss a date' },
            { icon: '📄', title: 'Vault', desc: 'Secure receipts' },
          ].map((feat, i) => (
            <div
              key={i}
              className="rounded-[20px] p-3.5 bg-white/75 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.07] shadow-none"
            >
              <div className="text-base mb-1.5">{feat.icon}</div>
              <b className="block text-[11.5px] font-bold text-slate-900 dark:text-[#F0F3FA]">
                {feat.title}
              </b>
              <span className="text-[10px] font-medium leading-tight block mt-0.5 text-slate-500 dark:text-[#A6AFC8]">
                {feat.desc}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Interactive Login / Access Card */}
      <div className="relative z-10 px-6 my-4 max-w-md mx-auto w-full">
        <div
          className="rounded-[28px] p-5 sm:p-6 text-left bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          {/* Primary Action: Continue as Guest */}
          <div>
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full py-3.5 px-4 rounded-full font-bold text-[14.5px] text-white bg-[#1F2A44] dark:bg-[#B4C2FF] dark:text-[#0D111E] hover:bg-[#182136] dark:hover:bg-[#C2CEFF] shadow-[0_10px_25px_-5px_rgba(31,42,68,0.25)] dark:shadow-[0_10px_25px_-5px_rgba(180,194,255,0.2)] transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Continue as Guest</span>
              <ArrowRight className="h-4.5 w-4.5 ml-0.5" />
            </button>
          </div>

          {/* Visual Divider */}
          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-black/10 dark:border-white/[0.08]" />
            </div>
            <span className="relative px-3.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-white dark:bg-[#11162A] text-slate-400 dark:text-[#8E98B4] rounded-full border border-black/5 dark:border-white/[0.08]">
              Account Registration
            </span>
          </div>

          {/* Login Form: UI polished in design system, disabled for guest mode */}
          <form onSubmit={handleDisabledLoginClick} className="space-y-3.5 pt-0.5">
            <div className="opacity-60 pointer-events-none space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Your Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Vijesh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled
                  className="h-[46px] w-full rounded-[16px] border px-3.5 text-[13.5px] font-medium bg-slate-100/90 dark:bg-[#11162A]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C9D0E8]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. vijesh@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled
                  className="h-[46px] w-full rounded-[16px] border px-3.5 text-[13.5px] font-medium bg-slate-100/90 dark:bg-[#11162A]/60 border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#C9D0E8]"
                />
                <p className="text-[11px] font-medium text-slate-500 dark:text-[#A6AFC8]">
                  We need your email to send warranty and service reminders.
                </p>
              </div>
            </div>

            {/* Verify your email disabled button */}
            <button
              type="button"
              onClick={() => {
                onShowToast('Account registration & cloud login are disabled in Guest Mode');
              }}
              className="w-full py-3 px-4 rounded-full font-bold text-[13px] transition-all cursor-not-allowed opacity-50 border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-[#252C47] text-slate-500 dark:text-[#A6AFC8] flex items-center justify-center gap-2"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Verify your email</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
