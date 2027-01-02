import React, { useState } from 'react';
import { toPositiveInt } from '../../utils/input';
import { InputField } from '../common/InputField';

interface DaysInputProps {
  label: string;
  /** Full description for screen readers */
  description: string;
  helperText?: string;
  value: number;
  onChange: (days: number) => void;
}

const MAX_DAYS = 365;

/** A number of days from 1 to 365. It can be cleared while typing; leaving it empty brings back the saved value. */
export const DaysInput: React.FC<DaysInputProps> = ({ label, description, helperText, value, onChange }) => {
  const [draft, setDraft] = useState<number | ''>(value);

  return (
    <InputField
      label={label}
      helperText={helperText}
      type="number"
      inputMode="numeric"
      min={1}
      max={MAX_DAYS}
      aria-label={description}
      value={draft}
      onChange={(e) => {
        const typed = toPositiveInt(e.target.value);
        const next = typed === '' ? '' : Math.min(typed, MAX_DAYS);
        setDraft(next);
        if (next !== '') onChange(next);
      }}
      onBlur={() => setDraft(value)}
    />
  );
};
