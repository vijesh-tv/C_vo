import React from 'react';
import { ShieldAlert, CheckCircle2, ArrowRight, X } from 'lucide-react';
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
      className={`mx-5 mb-5 relative flex cursor-pointer gap-3.5 rounded-2xl p-4 transition-transform active:scale-[0.99] ${className}`}
      style={{
        backgroundColor: 'var(--sf)',
        boxShadow: 'var(--sh)',
      }}
    >
      {/* Icon matching NotificationCard format */}
      <div
        className="flex h-10 w-10 flex-none items-center justify-center rounded-xl"
        style={{
          backgroundColor: isAllComplete ? 'var(--gb)' : 'var(--acb)',
          color: isAllComplete ? 'var(--gt)' : 'var(--ac)',
        }}
      >
        {isAllComplete ? <CheckCircle2 className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
      </div>

      <div className="min-w-0 flex-1">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <b className="block text-[13px] font-bold leading-tight" style={{ color: 'var(--ink)' }}>
            Setup health · {percentage}%
          </b>
          <div className="flex items-center gap-1.5">
            <span
              className="flex-none rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap"
              style={{
                backgroundColor: isAllComplete ? 'var(--gb)' : 'var(--nb)',
                color: isAllComplete ? 'var(--gt)' : 'var(--t2)',
              }}
            >
              {completedCount}/{appliances.length} ready
            </span>
            {onDismiss && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                }}
                title="Dismiss from Home"
                className="flex h-5 w-5 items-center justify-center rounded-full transition-transform active:scale-90 cursor-pointer hover:bg-black/5"
                style={{ color: 'var(--t3)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Description matching NotificationCard typography */}
        <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--t2)' }}>
          {isAllComplete
            ? 'All appliances are fully configured with purchase and warranty tracking.'
            : `${incompleteCount} appliance${incompleteCount > 1 ? 's are' : ' is'} missing purchase date or warranty duration.`}
        </p>

        {/* Progress track */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: 'var(--nb)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              backgroundColor: isAllComplete ? 'var(--g)' : 'var(--ac)',
              width: `${percentage}%`,
            }}
          />
        </div>

        {/* Action Button matching NotificationCard CTA */}
        <div className="mt-3 flex items-center justify-between">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSetup();
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: isAllComplete ? 'var(--gb)' : 'var(--acb)',
              color: isAllComplete ? 'var(--gt)' : 'var(--ac)',
            }}
          >
            <span>{isAllComplete ? 'View configuration' : 'Complete details'}</span>
            <ArrowRight className="h-3 w-3" />
          </button>

          {onDismiss && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismiss();
              }}
              className="inline-flex cursor-pointer items-center rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors hover:opacity-80"
              style={{
                color: 'var(--t3)',
                backgroundColor: 'var(--nb)',
              }}
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
