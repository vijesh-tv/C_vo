import React from 'react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CategoryIcon } from '../common/CategoryIcon';
import { getDaysDiff } from '../../services/statusEngine';

interface NeedsAttentionGridProps {
  appliances: Appliance[];
  statuses: Map<number, ApplianceStatus>;
  onSelectAppliance: (id: number) => void;
}

export const NeedsAttentionGrid: React.FC<NeedsAttentionGridProps> = ({
  appliances,
  statuses,
  onSelectAppliance,
}) => {
  if (appliances.length === 0) return null;

  // Friendly title formatter matching the visual design
  const getShortTitle = (a: Appliance) => {
    if (a.c === 'wp' && (a.n.toLowerCase().includes('water') || a.n.toLowerCase().includes('ro') || a.n.toLowerCase().includes('purifier'))) {
      return 'Water Purifier';
    }
    if (a.c === 'ac') {
      return a.n.includes('AC') ? (a.n.length > 20 ? 'AC Master Bedroom' : a.n) : 'AC Master Bedroom';
    }
    if (a.c === 'wm') {
      return 'Washing Machine';
    }
    if (a.c === 'fridge') {
      return 'Refrigerator';
    }
    if (a.c === 'mw') {
      return 'Microwave';
    }
    return a.n;
  };

  // Get concise subtitle matching the design (e.g. "Service overdue, 29 days" / "Warranty end, 15 days")
  const getSubtitle = (st: ApplianceStatus) => {
    if (st.nextServiceDate && st.nextServiceDate < Date.now()) {
      const overdueDays = Math.max(1, -getDaysDiff(st.nextServiceDate));
      return `Service overdue, ${overdueDays} days`;
    }
    if (st.expiryDate && st.expiryDate < Date.now()) {
      return 'Warranty expired';
    }
    if (st.expiryDate) {
      const daysLeft = Math.max(0, getDaysDiff(st.expiryDate));
      return `Warranty end, ${daysLeft} days`;
    }
    if (st.nextServiceDate) {
      const daysLeft = Math.max(0, getDaysDiff(st.nextServiceDate));
      return `Service in ${daysLeft} days`;
    }
    return st.headline;
  };

  return (
    <section className="px-5 pb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-white">
          Needs attention
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {appliances.map((appliance) => {
          const st = statuses.get(Number(appliance.id));
          const pillText = st?.pillText || 'Due soon';
          const isOverdueOrExpired = st?.statusType === 'Overdue' || st?.statusType === 'Expired';
          const subtitle = st ? getSubtitle(st) : '';

          return (
            <div
              key={appliance.id}
              onClick={() => onSelectAppliance(appliance.id)}
              className="group relative flex flex-col justify-between h-[126px] p-4 rounded-[24px] bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 cursor-pointer transition-all hover:bg-white/85 dark:hover:bg-slate-900/85 active:scale-[0.98]"
              style={{
                boxShadow:
                  '0 14px 32px -4px rgba(35, 28, 20, 0.07), 0 2px 10px rgba(35, 28, 20, 0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.2)',
              }}
            >
              {/* Top Row: Category Icon in Frosted Tan Squircle & Status Pill */}
              <div className="flex items-start justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-[13px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-inner">
                  <CategoryIcon
                    category={appliance.c}
                    className="h-4.5 w-4.5"
                    strokeWidth={1.8}
                  />
                </div>

                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border ${
                    isOverdueOrExpired
                      ? 'bg-[#F7E0D9] dark:bg-[#B3402D]/20 border-[#B3402D]/25 dark:border-[#B3402D]/40 text-[#B3402D] dark:text-[#EAA599]'
                      : 'bg-[#F6EAD0] dark:bg-[#9A6417]/20 border-[#9A6417]/25 dark:border-[#9A6417]/40 text-[#9A6417] dark:text-[#F3CA7E]'
                  }`}
                >
                  {pillText}
                </span>
              </div>

              {/* Bottom Content: Name & Subtitle */}
              <div>
                <b className="block text-[13.5px] font-bold leading-snug text-slate-900 dark:text-white truncate">
                  {getShortTitle(appliance)}
                </b>
                <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                  {subtitle}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
