import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { CategoryIcon } from '../common/CategoryIcon';
import { StatusBadge } from '../common/StatusBadge';
import { calculateApplianceStatus } from '../../services/statusEngine';

interface ApplianceRowProps {
  appliance: Appliance;
  status?: ApplianceStatus;
  onClick: () => void;
  isLast?: boolean;
}

export const ApplianceRow: React.FC<ApplianceRowProps> = ({
  appliance,
  status,
  onClick,
  isLast = false,
}) => {
  const currentStatus = status || calculateApplianceStatus(appliance);
  const category = CATEGORIES[appliance.c] || CATEGORIES.other;

  // Icon background styling
  const getIconBgStyle = () => {
    switch (currentStatus.kind) {
      case 'red':
        return { backgroundColor: 'var(--rb)' };
      case 'yellow':
        return { backgroundColor: 'var(--yb)' };
      case 'green':
        return { backgroundColor: 'var(--gb)' };
      default:
        return { backgroundColor: 'var(--nb)' };
    }
  };

  return (
    <div
      onClick={onClick}
      className="flex cursor-pointer items-center gap-3 px-4 py-3.5 transition-colors active:bg-black/5"
      style={{
        borderBottom: isLast ? 'none' : '1px solid var(--bd)',
      }}
    >
      <div
        className="flex h-10 w-10 flex-none items-center justify-center rounded-[10px]"
        style={getIconBgStyle()}
      >
        <CategoryIcon
          category={appliance.c}
          className="h-5 w-5"
          style={{
            color:
              currentStatus.kind === 'red'
                ? 'var(--rt)'
                : currentStatus.kind === 'yellow'
                ? 'var(--yt)'
                : currentStatus.kind === 'green'
                ? 'var(--gt)'
                : 'var(--t2)',
          }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <b className="block truncate text-[14px] font-semibold" style={{ color: 'var(--ink)' }}>
          {appliance.n}
        </b>
        <span
          className="block truncate text-[11px]"
          style={{
            color: currentStatus.needsDetails ? 'var(--ac)' : 'var(--t2)',
            fontWeight: currentStatus.needsDetails ? 600 : 400,
          }}
        >
          {appliance.b ? `${appliance.b} · ` : ''}
          {currentStatus.headline}
        </span>
      </div>

      <StatusBadge
        kind={currentStatus.kind}
        label={currentStatus.pillText}
        className="flex-none"
      />
    </div>
  );
};
