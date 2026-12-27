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
        return 'bg-[#F7E0D9] text-[#B3402D] border-[#B3402D]/25 dark:bg-[rgba(255,125,115,.16)] dark:text-[#FFA39B] dark:border-transparent';
      case 'yellow':
        return 'bg-[#F6EAD0] text-[#9A6417] border-[#9A6417]/25 dark:bg-[rgba(245,194,107,.15)] dark:text-[#F6C873] dark:border-transparent';
      case 'green':
        return 'bg-[#E7EFE4] text-[#4C7A5A] border-[#4C7A5A]/25 dark:bg-[rgba(120,214,160,.14)] dark:text-[#86DBA8] dark:border-transparent';
      case 'gray':
      default:
        return 'bg-[#E4E8F0] text-slate-700 border-slate-300/80 dark:bg-[#252C47] dark:text-[#C9D0E8] dark:border-transparent';
    }
  };

  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-caption font-semibold border'
      : 'px-2 py-0.5 text-caption font-semibold border';

  return (
    <span
      className={`inline-block rounded-full leading-normal whitespace-nowrap transition-colors ${sizeClasses} ${getBadgeClasses()} ${className}`}
    >
      {label}
    </span>
  );
};
