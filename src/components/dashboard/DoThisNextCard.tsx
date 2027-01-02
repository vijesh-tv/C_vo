import React from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { formatShortDate } from '../../services/statusEngine';
import { Button } from '../common/Button';
import { CoverRing, Ring } from '../common/CoverRing';
import { STATUS_STYLE } from '../common/statusStyle';

interface DoThisNextCardProps {
  appliance: Appliance;
  status: ApplianceStatus;
  /** How many other appliances also need attention */
  moreCount: number;
  onOpen: () => void;
  onMarkServiced: () => void;
  onShowMore: () => void;
}

/** The single most urgent item, with the one action that deals with it. Sits on the navy field. */
export const DoThisNextCard: React.FC<DoThisNextCardProps> = ({
  appliance,
  status,
  moreCount,
  onOpen,
  onMarkServiced,
  onShowMore,
}) => {
  const isService = status.focus === 'service';
  const isLate = status.statusType === 'Overdue';
  const date = isService ? status.nextServiceDate : status.expiryDate;

  return (
    <section aria-labelledby="next-heading">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${appliance.n}`}
        className="flex w-full items-center gap-4 text-left"
      >
        <span className="min-w-0 flex-1">
          <span id="next-heading" className="block text-small font-medium text-field-muted">
            Do this next
          </span>
          <b className="mt-1 block text-heading font-bold leading-[1.15] tracking-tight text-field-ink break-words">
            {appliance.n}
          </b>
          <span className={`mt-2 block text-body font-semibold leading-snug ${STATUS_STYLE[status.statusType].onField}`}>
            {status.detail}
          </span>
          {date !== null && (
            <span className="block text-small text-field-muted">
              {isLate ? 'Was due ' : 'On '}
              {formatShortDate(date)}
            </span>
          )}
        </span>
        <CoverRing appliance={appliance} status={status} size={124} strokeWidth={7} onField />
      </button>

      <Button variant="field" onClick={isService ? onMarkServiced : onOpen} className="mt-5">
        {isService ? 'Mark serviced' : 'View details'}
      </Button>

      {moreCount > 0 && (
        <button
          type="button"
          onClick={onShowMore}
          className="-mb-3 mt-1.5 flex h-11 w-full items-center justify-center gap-1 text-small font-semibold text-field-ink"
        >
          {moreCount} more {moreCount === 1 ? 'needs' : 'need'} attention
          <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
        </button>
      )}
    </section>
  );
};

interface NothingDueCardProps {
  /** e.g. "Kitchen fridge service, 10 Jun 2027". Null when no dates are coming up. */
  next: string | null;
  onOpen?: () => void;
}

/** Shown in the same place when nothing is late or close. */
export const NothingDueCard: React.FC<NothingDueCardProps> = ({ next, onOpen }) => (
  <button type="button" onClick={onOpen} disabled={!onOpen} className="flex w-full items-center gap-4 text-left">
    <span className="min-w-0 flex-1">
      <b className="block text-heading font-bold leading-tight tracking-tight text-field-ink">Nothing due</b>
      <span className="mt-1.5 block text-body text-field-muted">
        {next ? `Next: ${next}` : 'No service or warranty dates coming up'}
      </span>
    </span>
    <Ring fraction={1} size={88} strokeWidth={6} colour="text-field-good" onField>
      <ShieldCheck className="h-9 w-9 text-field-good" strokeWidth={1.8} />
    </Ring>
  </button>
);
