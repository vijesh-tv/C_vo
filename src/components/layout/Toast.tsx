import React from 'react';

interface ToastProps {
  message: string | null;
  onUndo?: (() => void) | null;
}

export const Toast: React.FC<ToastProps> = ({ message, onUndo }) => {
  if (!message) return null;

  return (
    <div
      className="fixed top-4 left-1/2 z-50 -translate-x-1/2 transform flex w-max max-w-[calc(100vw-32px)] items-center gap-3 rounded-full px-5 py-3 text-[13px] font-semibold text-white dark:text-[#0D111E] shadow-lg transition-all animate-in fade-in slide-in-from-top-4 duration-200"
      style={{
        backgroundColor: 'var(--btn)',
        top: 'calc(14px + env(safe-area-inset-top, 0px))',
      }}
    >
      <span role="status">{message}</span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className="-my-3 -mr-3 h-11 cursor-pointer px-3 font-bold underline underline-offset-2"
        >
          Undo
        </button>
      )}
    </div>
  );
};
