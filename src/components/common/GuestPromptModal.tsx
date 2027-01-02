import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from './Button';
import { InputField } from './InputField';
import { ModalShell } from './ModalShell';

interface GuestPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Accounts are off in this demo, so the form is inactive, the same as on the welcome screen. */
export const GuestPromptModal: React.FC<GuestPromptModalProps> = ({ isOpen, onClose }) => (
  <ModalShell
    isOpen={isOpen}
    onClose={onClose}
    title="Add your details"
    subtitle="Accounts aren't available in this demo yet. You can keep using Coverly as a guest."
  >
    <div className="space-y-4">
      <InputField label="Your name" placeholder="e.g. Vijesh" disabled />
      <InputField label="Email address" type="email" placeholder="e.g. vijesh@example.com" disabled />
    </div>
    <Button disabled className="mt-6">
      <Lock className="h-4 w-4" strokeWidth={2.2} />
      Verify your email
    </Button>
    <Button variant="text" onClick={onClose} className="mt-1">
      Stay as Guest
    </Button>
  </ModalShell>
);
