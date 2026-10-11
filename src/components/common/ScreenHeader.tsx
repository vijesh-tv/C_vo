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
      className={`sticky top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-[#0D111E]/90 border-b border-black/5 dark:border-white/[0.07] transition-colors ${className}`}
    >
      {/* Left button or spacer */}
      <div className="flex w-10 items-center justify-start">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label="Back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.08] shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
        ) : (
          <div className="w-10" />
        )}
      </div>

      {/* Center Title & Subtitle */}
      <div className="flex-1 text-center px-2 min-w-0">
        <h1 className="text-[17px] font-bold text-slate-900 dark:text-[#F0F3FA] truncate">
          {title}
        </h1>
        {subtitle && (
          <div className="text-[11px] font-medium text-slate-500 dark:text-[#A6AFC8] leading-tight truncate mt-0.5">
            {subtitle}
          </div>
        )}
      </div>

      {/* Right Action button or spacer */}
      <div className="flex w-10 items-center justify-end">
        {rightElement ? (
          rightElement
        ) : (
          <div className="w-10" />
        )}
      </div>
    </header>
  );
};
