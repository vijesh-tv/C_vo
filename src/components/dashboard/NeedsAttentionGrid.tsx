import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CategoryIcon } from '../common/CategoryIcon';

interface NeedsAttentionGridProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onSelectAppliance: (id: number) => void;
  totalCount?: number;
  onViewAll?: () => void;
}

export const NeedsAttentionGrid: React.FC<NeedsAttentionGridProps> = ({
  appliances,
  statuses,
  onSelectAppliance,
  totalCount = appliances.length,
  onViewAll,
}) => {
  if (appliances.length === 0) return null;

  return (
    <section className="px-5 pb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[18px] sm:text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-[#F0F3FA]">
          Needs attention
        </h2>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-[14px] font-semibold text-[#4A6FA5] hover:text-[#1F2A44] dark:text-[#B4C2FF] dark:hover:text-white transition-colors cursor-pointer"
          >
            View all {totalCount}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {appliances.map((appliance) => {
          const st = statuses.get(Number(appliance.id));
          const pillText = st?.pillText || 'Due soon';
          const isOverdueOrExpired = st?.statusType === 'Overdue' || st?.statusType === 'Expired';

          return (
            <div
              key={appliance.id}
              onClick={() => onSelectAppliance(appliance.id)}
              className="group relative flex flex-col gap-3 min-h-[126px] p-3.5 sm:p-4 rounded-[22px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] cursor-pointer transition-all hover:bg-white/85 dark:hover:bg-[#1C223A] active:scale-[0.98] shadow-none"
            >
              {/* Top Row: Category Icon in Squircle & Status Pill */}
              <div className="flex items-start justify-between">
                <div className="flex h-[44px] w-[44px] items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-900 dark:text-[#C9D0E8] shadow-inner">
                  <CategoryIcon
                    category={appliance.c}
                    className="h-[22px] w-[22px]"
                    strokeWidth={1.8}
                  />
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-tight border ${
                    isOverdueOrExpired
                      ? 'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] border-[#B3402D]/25 dark:border-transparent text-[#B3402D] dark:text-[#FFA39B]'
                      : 'bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] border-[#9A6417]/25 dark:border-transparent text-[#9A6417] dark:text-[#F6C873]'
                  }`}
                >
                  {pillText}
                </span>
              </div>

              {/* Bottom Content: Name & Subtitle */}
              <div>
                <b className="block text-[15px] sm:text-[16px] font-bold leading-snug text-slate-900 dark:text-[#F0F3FA] truncate">
                  {appliance.n}
                </b>
                <span className="block text-[13px] font-normal text-slate-500 dark:text-[#A6AFC8] leading-snug mt-0.5 tabular-nums">
                  {st?.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
