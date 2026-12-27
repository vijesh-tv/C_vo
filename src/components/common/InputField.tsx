import React from 'react';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  required = false,
  error,
  helperText,
  leftElement,
  rightElement,
  containerClassName = '',
  className = '',
  style,
  disabled,
  ...props
}) => {
  const hasError = Boolean(error);

  return (
    <div className={`space-y-1 ${containerClassName}`}>
      <div className="flex items-center justify-between">
        <label
          className="block text-caption font-semibold uppercase tracking-wider"
          style={{ color: 'var(--t2)' }}
        >
          {label} {required && <span style={{ color: 'var(--r)' }}>*</span>}
        </label>
      </div>

      <div className="relative flex items-center">
        {leftElement && (
          <div className="absolute left-3 flex items-center pointer-events-none text-slate-400">
            {leftElement}
          </div>
        )}

        <input
          disabled={disabled}
          className={`h-[46px] w-full rounded-xl border px-3 text-body font-medium transition-colors focus:outline-none disabled:opacity-60 ${
            leftElement ? 'pl-9' : ''
          } ${rightElement ? 'pr-9' : ''} ${className}`}
          style={{
            backgroundColor: 'var(--sf)',
            borderColor: hasError ? 'var(--r)' : 'var(--bd)',
            color: 'var(--ink)',
            ...style,
          }}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3 flex items-center">
            {rightElement}
          </div>
        )}
      </div>

      {hasError ? (
        <p className="text-caption font-semibold" style={{ color: 'var(--r)' }}>
          {error}
        </p>
      ) : helperText ? (
        <p className="text-caption font-medium" style={{ color: 'var(--t2)' }}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
};
