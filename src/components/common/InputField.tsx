import React, { useId } from 'react';

const CONTROL =
  'w-full rounded-[14px] border border-transparent bg-fill px-4 text-body font-medium text-ink placeholder:font-normal placeholder:text-faint transition focus:border-link focus:bg-ground focus:outline-none disabled:cursor-not-allowed disabled:opacity-60';

interface FieldProps {
  label: string;
  required?: boolean;
  error?: string | null;
  helperText?: string;
}

const Field: React.FC<FieldProps & { id: string; children: React.ReactNode }> = ({
  id,
  label,
  required,
  error,
  helperText,
  children,
}) => (
  <div className="min-w-0">
    <label htmlFor={id} className="mb-1.5 block text-small font-semibold text-ink">
      {label}
      {required && <span className="text-late"> *</span>}
    </label>
    {children}
    {error ? (
      <p role="alert" className="mt-1.5 text-small font-medium text-late">
        {error}
      </p>
    ) : helperText ? (
      <p className="mt-1.5 text-small text-muted">{helperText}</p>
    ) : null}
  </div>
);

type InputFieldProps = FieldProps & React.InputHTMLAttributes<HTMLInputElement>;

export const InputField: React.FC<InputFieldProps> = ({ label, required, error, helperText, ...props }) => {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error} helperText={helperText}>
      <input id={id} required={required} aria-invalid={Boolean(error)} className={`h-[52px] ${CONTROL}`} {...props} />
    </Field>
  );
};

type TextAreaFieldProps = FieldProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const TextAreaField: React.FC<TextAreaFieldProps> = ({ label, required, error, helperText, ...props }) => {
  const id = useId();
  return (
    <Field id={id} label={label} required={required} error={error} helperText={helperText}>
      <textarea id={id} required={required} className={`block resize-none py-3.5 ${CONTROL}`} {...props} />
    </Field>
  );
};
