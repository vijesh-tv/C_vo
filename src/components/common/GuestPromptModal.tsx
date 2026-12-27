import React from 'react';
import { Bell, Lock } from 'lucide-react';
import { ModalShell } from './ModalShell';
import { InputField } from './InputField';

interface GuestPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Accounts are off in this demo, so the form is inactive, the same as on the welcome screen. */
export const GuestPromptModal: React.FC<GuestPromptModalProps> = ({ isOpen, onClose }) => (
  <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    type="modal"
    maxWidth="max-w-[390px]"
    icon={<Bell className="h-6 w-6" />}
    title="Add your details"
  >
    <p className="-mt-2 text-small leading-relaxed text-slate-600 dark:text-[#A6AFC8]">
      Accounts aren't available in this demo yet. You can keep using Coverly as a guest.
    </p>

    <div className="mt-4 space-y-3.5">
      <div className="space-y-3.5 opacity-60">
        <InputField label="Your Name" placeholder="e.g. Vijesh" disabled />
        <InputField label="Email Address" type="email" placeholder="e.g. vijesh@example.com" disabled />
      </div>

      <div className="pt-1.5">
        <button
          type="button"
          disabled
          className="flex h-[44px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-slate-300 bg-slate-100 text-small font-bold text-slate-500 opacity-50 dark:border-white/10 dark:bg-[#252C47] dark:text-[#A6AFC8]"
        >
          <Lock className="h-3.5 w-3.5" />
          <span>Verify your email</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="-mb-2 mt-1 h-11 w-full cursor-pointer text-small font-semibold text-slate-600 transition-colors hover:text-slate-900 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA]"
        >
          Stay as Guest
        </button>
      </div>
    </div>
  </ModalShell>
);
