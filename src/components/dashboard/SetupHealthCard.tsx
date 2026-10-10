import React from 'react';
import { ShieldCheck, ShieldAlert, X } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';

interface SetupHealthCardProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onOpenSetup: () => void;
  onDismiss?: () => void;
  alwaysShow?: boolean;
  className?: string;
}

export const SetupHealthCard: React.FC<SetupHealthCardProps> = ({
  appliances,
  statuses,
  onOpenSetup,
  onDismiss,
  alwaysShow = false,
  className = '',
}) => {
  let incompleteCount = 0;
  statuses.forEach((st) => {
    if (st.kind === 'gray') incompleteCount++;
  });

  // If no appliances exist, don't show setup health
  if (appliances.length === 0) return null;

  // If all are complete and not alwaysShow, return null (dashboard)
  if (incompleteCount === 0 && !alwaysShow) {
    return null;
  }

  const completedCount = appliances.length - incompleteCount;
  const percentage = Math.round((completedCount / appliances.length) * 100);
  const isAllComplete = incompleteCount === 0;

  return (
    <div
      onClick={onOpenSetup}
      className={`group/card relative z-10 flex items-start gap-3.5 sm:gap-4 p-4 sm:p-4.5 rounded-[28px] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 transition-all hover:bg-white/85 dark:hover:bg-slate-900/85 active:scale-[0.99] cursor-pointer overflow-hidden ${className}`}
      style={{
        boxShadow:
          '0 18px 38px -6px rgba(35,28,20,0.09), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
      }}
    >
      {/* Optional Dismiss button if dismissable */}
      {onDismiss && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          title="Dismiss card"
          aria-label="Dismiss card"
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 flex h-6 w-6 sm:h-6.5 sm:w-6.5 items-center justify-center rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-black/10 dark:border-white/15 text-slate-500 hover:text-slate-800 hover:bg-white dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-700/80 opacity-0 group-hover/card:opacity-100 transition-opacity duration-150 active:scale-95 cursor-pointer z-30 pointer-events-none group-hover/card:pointer-events-auto"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.2} />
        </button>
      )}

      {/* Desaturated Linen Squircle Icon - Top aligned (matching Notification Cards design system) */}
      <div className="flex h-[48px] w-[48px] sm:h-[50px] sm:w-[50px] flex-none items-center justify-center rounded-[17px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 shadow-inner mt-0.5 text-slate-800 dark:text-slate-200">
        {isAllComplete ? (
          <ShieldCheck className="h-6 w-6 text-[#4C7A5A]" strokeWidth={1.8} />
        ) : (
          <ShieldAlert className="h-6 w-6 text-[#9A6417]" strokeWidth={1.8} />
        )}
      </div>

      {/* Typography & Details matching Notification Cards */}
      <div className="min-w-0 flex-1 pr-6 sm:pr-8 flex flex-col justify-start pt-0.5">
        <div className="flex items-start justify-between gap-2">
          <b className="text-[15px] sm:text-[16px] font-bold text-slate-900 dark:text-white leading-tight">
            Setup health · {percentage}%
          </b>
          <span className="text-[12px] font-normal text-slate-400 dark:text-slate-500 whitespace-nowrap flex-none">
            {completedCount}/{appliances.length} ready
          </span>
        </div>

        <p className="mt-1 text-[13.5px] sm:text-[14px] font-medium text-slate-800 dark:text-slate-200 leading-snug">
          {isAllComplete ? 'All Appliances Protected' : 'Setup Incomplete'}
        </p>

        <p className="mt-1 text-[12.5px] sm:text-[13px] font-normal text-slate-600 dark:text-slate-300 leading-relaxed">
          {isAllComplete
            ? 'All appliances are configured with purchase date and warranty coverage.'
            : `${incompleteCount} appliance${incompleteCount > 1 ? 's are' : ' is'} missing purchase date or warranty duration.`}
        </p>

        {/* Minimal progress bar matching design system */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${percentage}%`,
              backgroundColor: isAllComplete ? '#4C7A5A' : '#9A6417',
            }}
          />
        </div>

        {/* Action Chip matching semantic chip style */}
        <div className="mt-3 flex items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSetup();
            }}
            className="inline-flex cursor-pointer items-center rounded-full px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-semibold tracking-wide border transition-all active:scale-95 shadow-none"
            style={{
              backgroundColor: isAllComplete ? '#E7EFE4' : '#E4E8F0',
              color: isAllComplete ? '#4C7A5A' : '#334155',
              borderColor: isAllComplete ? 'rgba(76, 122, 90, 0.25)' : 'rgba(51, 65, 85, 0.2)',
            }}
          >
            {isAllComplete ? 'View configuration' : 'Complete details'}
          </button>
        </div>
      </div>
    </div>
  );
};
