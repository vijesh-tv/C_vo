import React from 'react';
import { StatusKind } from '../../types/appliance';

export interface StatusBadgeProps {
  kind: StatusKind;
  label: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  kind,
  label,
  size = 'sm',
  className = '',
}) => {
  const getBadgeClasses = () => {
    switch (kind) {
      case 'red':
        return 'bg-[#F7E0D9] text-[#B3402D] border-[#B3402D]/25 dark:bg-[#2D1820] dark:text-[#EAA599] dark:border-[#EAA599]/30';
      case 'yellow':
        return 'bg-[#F6EAD0] text-[#9A6417] border-[#9A6417]/25 dark:bg-[#2E2413] dark:text-[#F3CA7E] dark:border-[#F3CA7E]/30';
      case 'green':
        return 'bg-[#E7EFE4] text-[#4C7A5A] border-[#4C7A5A]/25 dark:bg-[#132B22] dark:text-[#86CBA2] dark:border-[#86CBA2]/30';
      case 'gray':
      default:
        return 'bg-[#E4E8F0] text-[#334155] border-slate-300/80 dark:bg-[#1D253A] dark:text-[#9EABC0] dark:border-white/10';
    }
  };

  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-[11px] font-semibold border'
      : 'px-2 py-0.5 text-[10px] font-semibold border';

  return (
    <span
      className={`inline-block rounded-full leading-normal whitespace-nowrap transition-colors ${sizeClasses} ${getBadgeClasses()} ${className}`}
    >
      {label}
    </span>
  );
};
