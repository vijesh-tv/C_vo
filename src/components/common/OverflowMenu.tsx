import React, { useEffect, useRef, useState } from 'react';
import { LucideIcon, MoreVertical } from 'lucide-react';

interface MenuItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  destructive?: boolean;
}

interface OverflowMenuProps {
  label: string;
  items: MenuItem[];
}

/** Three-dot button with a small menu. Closes on a choice, a tap elsewhere, or Escape. */
export const OverflowMenu: React.FC<OverflowMenuProps> = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={label}
        aria-expanded={isOpen}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
      >
        <MoreVertical className="h-5 w-5" strokeWidth={2} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-40 mt-2 w-44 rounded-[18px] border border-black/10 dark:border-white/10 bg-white dark:bg-[#1C223A] p-1.5 shadow-[0_12px_32px_rgba(31,42,68,0.18)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-100">
          {items.map(({ label: itemLabel, icon: Icon, onSelect, destructive }) => (
            <button
              key={itemLabel}
              type="button"
              onClick={() => {
                setIsOpen(false);
                onSelect();
              }}
              className={`flex h-11 w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-body font-semibold transition-colors ${
                destructive
                  ? 'text-[#B3402D] dark:text-[#FFA39B] hover:bg-[#F7E0D9]/60 dark:hover:bg-[rgba(255,125,115,.12)]'
                  : 'text-slate-800 dark:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-white/[0.06]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" strokeWidth={2} />
              {itemLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
