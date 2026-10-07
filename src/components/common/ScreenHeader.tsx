import React from 'react';
import { ArrowLeft } from 'lucide-react';

export interface ScreenHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  className?: string;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  rightElement,
  className = '',
}) => {
  return (
    <header
      className={`sticky top-0 z-20 flex items-center justify-between px-5 pt-4 pb-3 transition-colors ${className}`}
      style={{ backgroundColor: 'var(--bg)' }}
    >
      {/* Left button or spacer */}
      <div className="flex w-9 items-center justify-start">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label="Back"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--sf)',
              boxShadow: 'var(--sh)',
              color: 'var(--t2)',
            }}
          >
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <div className="w-9" />
        )}
      </div>

      {/* Center Title & Subtitle */}
      <div className="flex-1 text-center px-2 min-w-0">
        <h1 className="text-[17px] font-bold truncate" style={{ color: 'var(--ink)' }}>
          {title}
        </h1>
        {subtitle && (
          <div className="text-[10px] font-semibold leading-tight truncate">
            {subtitle}
          </div>
        )}
      </div>

      {/* Right Action button or spacer */}
      <div className="flex items-center justify-end">
        {rightElement ? (
          rightElement
        ) : (
          <div className="w-9" />
        )}
      </div>
    </header>
  );
};
