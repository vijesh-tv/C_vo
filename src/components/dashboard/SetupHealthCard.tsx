import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { Ring } from '../common/CoverRing';

interface SetupHealthCardProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onOpenSetup: () => void;
}

/** How many appliances have the two dates the app needs. */
export const SetupHealthCard: React.FC<SetupHealthCardProps> = ({ appliances, statuses, onOpenSetup }) => {
  let incompleteCount = 0;
  statuses.forEach((st) => {
    if (st.needsDetails) incompleteCount++;
  });

  // If no appliances exist, there is nothing to complete
  if (appliances.length === 0) return null;

  const completedCount = appliances.length - incompleteCount;
  const percentage = Math.round((completedCount / appliances.length) * 100);
  const isAllComplete = incompleteCount === 0;

  const content = (
    <>
      <Ring fraction={completedCount / appliances.length} size={76} strokeWidth={6} colour={isAllComplete ? 'text-good' : 'text-soon'}>
        <span className="text-title font-bold tabular-nums text-ink">{percentage}%</span>
      </Ring>
      <span className="min-w-0 flex-1">
        <b className="block text-title font-bold leading-tight text-ink">Appliance details</b>
        <span className="mt-1 block text-small leading-snug text-muted">
          {isAllComplete
            ? 'Every appliance has a purchase date and warranty period.'
            : `${incompleteCount} of ${appliances.length} ${
                incompleteCount > 1 ? 'are' : 'is'
              } missing a purchase date or warranty period.`}
        </span>
        {/* Nothing to open once every detail is in */}
        {!isAllComplete && (
          <span className="mt-2 inline-flex items-center gap-0.5 text-small font-semibold text-link">
            Complete details
            <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
          </span>
        )}
      </span>
    </>
  );

  return isAllComplete ? (
    <div className="flex items-center gap-4">{content}</div>
  ) : (
    <button type="button" onClick={onOpenSetup} className="flex w-full items-center gap-4 text-left">
      {content}
    </button>
  );
};
