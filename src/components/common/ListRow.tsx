import React from 'react';
import { ChevronRight } from 'lucide-react';

export interface ListRowProps {
  icon?: React.ReactNode;
  iconBg?: string;
  iconColor?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  onClick?: () => void;
  isLast?: boolean;
  className?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  icon,
  iconBg = 'var(--nb)',
  iconColor = 'var(--t2)',
  title,
  subtitle,
  rightElement,
  showChevron = false,
  onClick,
  isLast = false,
  className = '',
}) => {
  const isClickable = Boolean(onClick);

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${
        isClickable ? 'cursor-pointer active:bg-black/5' : ''
      } ${className}`}
      style={{
        borderBottom: isLast ? 'none' : '1px solid var(--bd)',
      }}
    >
      {/* Optional leading icon */}
      {icon && (
        <div
          className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px]"
          style={{ backgroundColor: iconBg, color: iconColor }}
        >
          {icon}
        </div>
      )}

      {/* Main content */}
      <div className="min-w-0 flex-1">
        <b className="block text-[13px] font-semibold truncate" style={{ color: 'var(--ink)' }}>
          {title}
        </b>
        {subtitle && (
          <div className="text-[11px] font-medium leading-snug mt-0.5" style={{ color: 'var(--t2)' }}>
            {subtitle}
          </div>
        )}
      </div>

      {/* Right custom element */}
      {rightElement && (
        <div className="flex-none text-right">
          {rightElement}
        </div>
      )}

      {/* Optional Chevron */}
      {showChevron && (
        <ChevronRight className="h-4 w-4 flex-none" style={{ color: 'var(--t3)' }} />
      )}
    </div>
  );
};
