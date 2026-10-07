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
  const getBadgeStyle = () => {
    switch (kind) {
      case 'red':
        return { backgroundColor: 'var(--rb)', color: 'var(--rt)' };
      case 'yellow':
        return { backgroundColor: 'var(--yb)', color: 'var(--yt)' };
      case 'green':
        return { backgroundColor: 'var(--gb)', color: 'var(--gt)' };
      case 'gray':
      default:
        return { backgroundColor: 'var(--nb)', color: 'var(--t2)' };
    }
  };

  const sizeClasses =
    size === 'md'
      ? 'px-3 py-1 text-[11px] font-semibold'
      : 'px-2 py-0.5 text-[10px] font-semibold';

  return (
    <span
      className={`inline-block rounded-full leading-normal whitespace-nowrap transition-colors ${sizeClasses} ${className}`}
      style={getBadgeStyle()}
    >
      {label}
    </span>
  );
};
