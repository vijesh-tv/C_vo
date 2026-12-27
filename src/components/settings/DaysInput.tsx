import React, { useState } from 'react';
import { toPositiveInt } from '../../utils/input';

interface DaysInputProps {
  label: string;
  value: number;
  onChange: (days: number) => void;
}

const MAX_DAYS = 365;

/** A number of days from 1 to 365. It can be cleared while typing; leaving it empty brings back the saved value. */
export const DaysInput: React.FC<DaysInputProps> = ({ label, value, onChange }) => {
  const [draft, setDraft] = useState<number | ''>(value);

  return (
    <input
      type="number"
      inputMode="numeric"
      min={1}
      max={MAX_DAYS}
      aria-label={label}
      value={draft}
      onChange={(e) => {
        const typed = toPositiveInt(e.target.value);
        const next = typed === '' ? '' : Math.min(typed, MAX_DAYS);
        setDraft(next);
        if (next !== '') onChange(next);
      }}
      onBlur={() => setDraft(value)}
      className="h-[48px] w-full rounded-[16px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
    />
  );
};
