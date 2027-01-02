import React, { useEffect, useRef, useState } from 'react';
import { LucideIcon, MoreVertical } from 'lucide-react';
import { IconButton } from './Button';

interface MenuItem {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
  destructive?: boolean;
}

interface OverflowMenuProps {
  label: string;
  items: MenuItem[];
  onField?: boolean;
  /** No circle behind the dots, for use inside a list */
  isSmall?: boolean;
}

/** Three-dot button with a small menu. Closes on a choice, a tap elsewhere, or Escape. */
export const OverflowMenu: React.FC<OverflowMenuProps> = ({ label, items, onField, isSmall }) => {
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
      <IconButton
        ref={buttonRef}
        onField={onField}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={label}
        aria-expanded={isOpen}
        className={isSmall ? 'bg-transparent' : ''}
      >
        <MoreVertical className="h-5 w-5" strokeWidth={2.2} />
      </IconButton>

      {isOpen && (
        <div className="absolute right-0 top-full z-40 mt-1.5 w-44 animate-pop rounded-[18px] border border-line bg-raised p-1.5 shadow-[0_12px_32px_rgba(8,12,30,0.22)]">
          {items.map(({ label: itemLabel, icon: Icon, onSelect, destructive }) => (
            <button
              key={itemLabel}
              type="button"
              onClick={() => {
                setIsOpen(false);
                onSelect();
              }}
              className={`flex h-12 w-full items-center gap-3 rounded-[12px] px-3 text-body font-semibold transition-colors ${
                destructive ? 'text-late hover:bg-late-bg' : 'text-ink hover:bg-fill-strong'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.9} />
              {itemLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
