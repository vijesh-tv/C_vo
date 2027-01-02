import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { IconButton } from './Button';

interface ScreenHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onBack: () => void;
  backLabel?: string;
  rightElement?: React.ReactNode;
}

/** Top of every inner page. Stays in view while the page scrolls. */
export const ScreenHeader: React.FC<ScreenHeaderProps> = ({ title, subtitle, onBack, backLabel = 'Back', rightElement }) => (
  <header className="sticky top-0 z-20 flex min-h-[76px] items-center gap-3.5 bg-ground px-5 pb-3 pt-4">
    <IconButton onClick={onBack} aria-label={backLabel}>
      <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
    </IconButton>
    <div className="min-w-0 flex-1">
      <h1 className="truncate text-heading font-bold leading-tight tracking-tight text-ink">{title}</h1>
      {subtitle && <p className="text-small text-muted">{subtitle}</p>}
    </div>
    {rightElement}
  </header>
);
