import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { calculateApplianceStatus } from '../../services/statusEngine';
import { CoverRing } from '../common/CoverRing';
import { StatusBadge } from '../common/StatusBadge';

interface ApplianceRowProps {
  appliance: Appliance;
  status?: ApplianceStatus;
  onClick: () => void;
}

export const ApplianceRow: React.FC<ApplianceRowProps> = ({ appliance, status, onClick }) => {
  const currentStatus = status || calculateApplianceStatus(appliance);

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-fill active:bg-fill"
    >
      <CoverRing appliance={appliance} status={currentStatus} size={60} />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-body font-semibold text-ink">{appliance.n}</b>
        <span className="mt-0.5 block truncate text-small tabular-nums text-muted">{currentStatus.detail}</span>
      </span>
      <StatusBadge status={currentStatus.statusType} />
    </button>
  );
};
