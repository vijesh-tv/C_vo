import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { getDaysDiff, addMonths } from '../../services/statusEngine';
import { ApplianceArt } from './ApplianceArt';
import { STATUS_STYLE } from './statusStyle';

interface RingProps {
  /** 0 to 1, or null for a dashed ring when it isn't known */
  fraction: number | null;
  /** Diameter in px */
  size: number;
  strokeWidth?: number;
  /** Text colour class for the filled part */
  colour: string;
  /** On the navy field the track and inside are navy */
  onField?: boolean;
  children?: React.ReactNode;
}

/** A washing-machine-door ring, from the logo. It empties as time runs out. */
export const Ring: React.FC<RingProps> = ({ fraction, size, strokeWidth = 4, colour, onField, children }) => {
  const r = (size - strokeWidth) / 2;
  const length = 2 * Math.PI * r;
  const centre = size / 2;

  return (
    <span
      className={`relative flex flex-none items-center justify-center rounded-full ${onField ? 'bg-field-raised' : 'bg-tile'}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        fill="none"
        aria-hidden="true"
        className={`absolute inset-0 -rotate-90 ${colour}`}
      >
        <circle
          cx={centre}
          cy={centre}
          r={r}
          strokeWidth={strokeWidth}
          className={onField ? 'stroke-white/15' : 'stroke-track'}
          strokeDasharray={fraction === null ? `${length / 24} ${length / 24}` : undefined}
        />
        {fraction !== null && fraction > 0 && (
          <circle
            cx={centre}
            cy={centre}
            r={r}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${Math.max(fraction, 0.02) * length} ${length}`}
          />
        )}
      </svg>
      {children}
    </span>
  );
};

/** Share of the warranty still left. Null when the dates aren't known. */
export function getCoverLeft(appliance: Appliance, status: ApplianceStatus): number | null {
  if (!appliance.pd || !appliance.w || status.warrantyDays === null) return null;
  const total = status.warrantyDays - getDaysDiff(addMonths(appliance.pd, 0));
  return total > 0 ? Math.min(1, Math.max(0, status.warrantyDays / total)) : 0;
}

interface CoverRingProps {
  appliance: Appliance;
  status: ApplianceStatus;
  size: number;
  strokeWidth?: number;
  onField?: boolean;
}

/** The appliance's picture inside a ring that shows how much warranty is left. */
export const CoverRing: React.FC<CoverRingProps> = ({ appliance, status, size, strokeWidth, onField }) => {
  const style = STATUS_STYLE[status.statusType];
  return (
    <Ring
      fraction={getCoverLeft(appliance, status)}
      size={size}
      strokeWidth={strokeWidth}
      colour={onField ? style.onField : style.text}
      onField={onField}
    >
      <ApplianceArt category={appliance.c} className="h-[60%] w-[60%]" />
    </Ring>
  );
};
