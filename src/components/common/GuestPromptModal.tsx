import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { InputField } from './InputField';

interface GuestPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProfile: (name: string, email: string) => void;
}

export const GuestPromptModal: React.FC<GuestPromptModalProps> = ({
  isOpen,
  onClose,
  onSaveProfile,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      type="modal"
      maxWidth="max-w-[390px]"
      icon={<Bell className="h-6 w-6" />}
      title="Provide details to set reminders"
    >
      <p className="-mt-2 text-[12px] font-medium leading-relaxed" style={{ color: 'var(--t2)' }}>
        Guest users cannot set reminders. To receive warranty expiration alerts and periodic service notifications, verified email is required.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          const trimmedName = name.trim() || 'Vijesh';
          const trimmedEmail = email.trim() || 'vijesh@example.com';
          onSaveProfile(trimmedName, trimmedEmail);
          onClose();
        }}
        className="mt-4 space-y-3.5"
      >
        <InputField
          label="Your Name"
          placeholder="e.g. Vijesh"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <InputField
          label="Email Address"
          type="email"
          placeholder="e.g. vijesh@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          helperText="Receive warranty expiration and service alerts."
        />

        <div className="pt-2">
          <button
            type="submit"
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full font-bold text-[14px] tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] cursor-pointer border-0"
          >
            <span>Save Profile & Enable Alerts</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="mt-2.5 w-full text-center text-[11px] font-semibold cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--t3)' }}
          >
            Stay as Guest
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
