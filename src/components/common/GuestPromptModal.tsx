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

      <div className="mt-4 space-y-3.5">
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
          helperText="Email verification is locked for this demo preview."
        />

        <div className="pt-2">
          <button
            type="button"
            disabled
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-xs font-semibold opacity-60 cursor-not-allowed"
            style={{
              borderColor: 'var(--bd)',
              backgroundColor: 'var(--nb)',
              color: 'var(--t3)',
            }}
          >
            <span>Send Verification Link (Demo Locked)</span>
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
      </div>
    </ModalShell>
  );
};
