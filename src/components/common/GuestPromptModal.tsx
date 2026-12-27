import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { InputField } from './InputField';
import { isEmail } from '../../utils/input';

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
      title="Add your details"
    >
      <p className="-mt-2 text-caption font-medium leading-relaxed" style={{ color: 'var(--t2)' }}>
        Add your name and email to keep your profile on this device. This is a demo, so no emails are sent yet.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || !isEmail(email)) return;
          onSaveProfile(name.trim(), email.trim());
          onClose();
        }}
        className="mt-4 space-y-3.5"
      >
        <InputField
          label="Your Name"
          required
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
          required
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={!name.trim() || !isEmail(email)}
            className="flex h-[44px] w-full items-center justify-center gap-2 rounded-full font-bold text-body tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed border-0"
          >
            <span>Save profile</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="mt-2.5 w-full text-center text-caption font-semibold cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: 'var(--t3)' }}
          >
            Stay as Guest
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
