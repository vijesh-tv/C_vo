import React from 'react';

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      className="fixed top-4 left-1/2 z-50 -translate-x-1/2 transform rounded-full px-5 py-3 text-[13px] font-semibold text-white shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-200"
      style={{
        backgroundColor: 'var(--btn)',
        top: 'calc(14px + env(safe-area-inset-top, 0px))',
      }}
    >
      {message}
    </div>
  );
};
