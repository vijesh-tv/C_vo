import React from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { formatShortDate } from '../../services/statusEngine';
import { CategoryIcon } from '../common/CategoryIcon';

const CARD =
  'rounded-[24px] p-4 sm:p-5 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none';
const ICON_BOX =
  'flex h-[48px] w-[48px] flex-none items-center justify-center rounded-[17px] border border-[#DEDACF]/70 dark:border-transparent bg-[#EAE7DF] dark:bg-[#252C47] text-[#1F2A44] dark:text-[#C9D0E8] shadow-inner';

interface DoThisNextCardProps {
  appliance: Appliance;
  status: ApplianceStatus;
  /** How many other appliances also need attention */
  moreCount: number;
  onOpen: () => void;
  onMarkServiced: () => void;
  onShowMore: () => void;
}

/** The single most urgent item, with the one action that deals with it. */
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
    <section aria-labelledby="next-heading" className="px-5">
      <div className={CARD}>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${appliance.n}`}
          className="flex w-full items-start gap-3.5 text-left cursor-pointer"
        >
          <span className={ICON_BOX}>
            <CategoryIcon category={appliance.c} className="h-6 w-6" strokeWidth={1.8} />
          </span>
          <span className="min-w-0 flex-1">
            <span id="next-heading" className="block text-[12px] font-semibold text-slate-500 dark:text-[#A6AFC8]">
              Do this next
            </span>
            <b className="mt-0.5 block text-[17px] font-bold leading-tight text-slate-900 dark:text-[#F0F3FA] break-words">
              {appliance.n}
            </b>
            <span
              className={`mt-1 block text-[13px] font-semibold ${
                isLate ? 'text-[#B3402D] dark:text-[#FFA39B]' : 'text-[#9A6417] dark:text-[#F6C873]'
              }`}
            >
              {status.detail}
              {date !== null && (
                <span className="font-medium text-slate-500 dark:text-[#A6AFC8]">
                  {isLate ? ', was due ' : ', on '}
                  {formatShortDate(date)}
                </span>
              )}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={isService ? onMarkServiced : onOpen}
          className="mt-4 flex h-[44px] w-full cursor-pointer items-center justify-center rounded-full border-0 text-[14.5px] font-bold tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)]"
        >
          {isService ? 'Mark serviced' : 'View details'}
        </button>

        {moreCount > 0 && (
          <button
            type="button"
            onClick={onShowMore}
            className="-mb-2 mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-1 text-[13px] font-semibold text-[#4A6FA5] hover:text-[#1F2A44] dark:text-[#B4C2FF] dark:hover:text-[#F0F3FA] transition-colors"
          >
            {moreCount} more {moreCount === 1 ? 'needs' : 'need'} attention
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          </button>
        )}
      </div>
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
  <section className="px-5">
    <button
      type="button"
      onClick={onOpen}
      disabled={!onOpen}
      className={`${CARD} flex w-full items-center gap-3.5 text-left enabled:cursor-pointer`}
    >
      <span className="flex h-[48px] w-[48px] flex-none items-center justify-center rounded-[17px] bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8]">
        <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-[17px] font-bold leading-tight text-slate-900 dark:text-[#F0F3FA]">Nothing due</b>
        <span className="mt-1 block text-[13px] font-medium text-slate-500 dark:text-[#A6AFC8]">
          {next ? `Next: ${next}` : 'No service or warranty dates coming up'}
        </span>
      </span>
    </button>
  </section>
);
