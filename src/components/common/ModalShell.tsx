import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  type?: 'modal' | 'drawer';
  title?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string;
  className?: string;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  type = 'modal',
  title,
  icon,
  children,
  maxWidth = 'max-w-[400px]',
  className = '',
}) => {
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
    <div
      className={`fixed inset-0 z-50 flex ${
        isDrawer ? 'items-end justify-center' : 'items-center justify-center p-4'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#0A0F23]/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Content Container */}
      <div
        className={`relative z-10 w-full ${maxWidth} shadow-2xl transition-all ${
          isDrawer
            ? 'rounded-t-[22px] px-5 pt-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-250 sm:border-x sm:border-t'
            : 'rounded-2xl p-6 animate-in fade-in zoom-in-95 duration-200 sm:border'
        } ${className}`}
        style={{
          backgroundColor: isDrawer ? 'var(--bg)' : 'var(--sf)',
          borderColor: 'var(--bd)',
        }}
      >
        {/* Drawer drag handle */}
        {isDrawer && (
          <div
            className="mx-auto mb-3 h-1 w-10 rounded-full"
            style={{ backgroundColor: 'var(--bd)' }}
          />
        )}

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Optional Header with Icon & Title */}
        {(icon || title) && (
          <div className="mb-4">
            {icon && (
              <div
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm"
                style={{ backgroundColor: 'var(--acb)', color: 'var(--ac)' }}
              >
                {icon}
              </div>
            )}
            {title && (
              <h3 className="text-[17px] font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
                {title}
              </h3>
            )}
          </div>
        )}

        {/* Modal / Drawer Body */}
        {children}
      </div>
    </div>
  );
};
