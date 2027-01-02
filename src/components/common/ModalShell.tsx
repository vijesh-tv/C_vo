import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './Button';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  /** A drawer comes up from the bottom; a modal sits in the middle */
  type?: 'modal' | 'drawer';
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({ isOpen, onClose, type = 'modal', title, subtitle, children }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDrawer = type === 'drawer';

  return (
    <div className={`fixed inset-0 z-50 flex justify-center ${isDrawer ? 'items-end' : 'items-center p-5'}`}>
      <div onClick={onClose} className="fixed inset-0 animate-fade bg-[#080C1E]/65" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={`relative max-h-[92vh] w-full overflow-y-auto bg-raised px-5 pt-5 ${
          isDrawer
            ? 'max-w-[440px] animate-sheet rounded-t-[28px] pb-[calc(20px+env(safe-area-inset-bottom,0px))]'
            : 'max-w-[380px] animate-pop rounded-[28px] pb-4'
        }`}
      >
        <div className="mb-5 flex items-start gap-3">
          <div className="min-w-0 flex-1 pt-1.5">
            <h2 className="text-heading font-bold leading-tight tracking-tight text-ink break-words">{title}</h2>
            {subtitle && <p className="mt-1.5 text-small leading-relaxed text-muted">{subtitle}</p>}
          </div>
          <IconButton onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" strokeWidth={2.2} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
};
