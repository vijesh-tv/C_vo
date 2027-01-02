import React from 'react';

interface ToastProps {
  message: string | null;
  onUndo?: (() => void) | null;
}

export const Toast: React.FC<ToastProps> = ({ message, onUndo }) => {
  if (!message) return null;

  return (
    <div
      className="fixed left-1/2 z-50 flex min-h-12 w-max max-w-[min(400px,calc(100vw-32px))] -translate-x-1/2 animate-fade items-center gap-2 rounded-[18px] bg-peri px-5 py-3 text-small font-semibold text-[#111933] shadow-[0_8px_28px_rgba(8,12,30,0.35)]"
      style={{ bottom: 'calc(100px + env(safe-area-inset-bottom, 0px))' }}
    >
      <span role="status">{message}</span>
      {onUndo && (
        <button type="button" onClick={onUndo} className="-my-3 -mr-3 h-11 px-3 font-bold underline underline-offset-4">
          Undo
        </button>
      )}
    </div>
  );
};
