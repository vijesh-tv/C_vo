import React from 'react';

interface SwitchProps {
  label: string;
  checked: boolean;
  onChange?: () => void;
  disabled?: boolean;
}

export const Switch: React.FC<SwitchProps> = ({ label, checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-8 w-[52px] flex-none rounded-full p-1 transition-colors after:absolute after:-inset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
      checked ? 'bg-action' : 'bg-faint'
    }`}
  >
    <span
      className={`h-6 w-6 rounded-full transition-transform ${checked ? 'translate-x-5 bg-on-action' : 'bg-white'}`}
    />
  </button>
);
