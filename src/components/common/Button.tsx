import React from 'react';

const VARIANTS = {
  primary: 'bg-action text-on-action',
  /** Main button on the navy field, the same in light and dark */
  field: 'bg-peri text-[#111933]',
  soft: 'bg-fill text-ink hover:bg-fill-strong',
  danger: 'bg-late text-white dark:text-[#111933]',
  text: 'text-muted hover:text-ink',
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

/** Full-width button. Every main action in the app uses it. */
export const Button: React.FC<ButtonProps> = ({ variant = 'primary', className = '', type = 'button', ...props }) => (
  <button
    type={type}
    className={`flex w-full items-center justify-center gap-2 rounded-full px-5 text-body font-semibold transition enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-fill-strong disabled:text-faint ${
      variant === 'text' ? 'h-11' : 'h-[52px]'
    } ${VARIANTS[variant]} ${className}`}
    {...props}
  />
);

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  onField?: boolean;
}

/** Round 44px button for a single icon. Always give it an aria-label. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ onField, className = '', type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`relative flex h-11 w-11 flex-none items-center justify-center rounded-full transition active:scale-95 ${
        onField ? 'bg-field-raised text-field-ink' : 'bg-fill text-ink hover:bg-fill-strong'
      } ${className}`}
      {...props}
    />
  )
);

/** Keeps a page's main button in reach at the bottom of the screen. */
export const ActionBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[440px] border-t border-line bg-ground px-5 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pt-3.5">
    {children}
  </div>
);
