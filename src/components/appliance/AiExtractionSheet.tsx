import React, { useState } from 'react';
import { CATEGORIES } from '../../constants/categories';
import { ApplianceCategoryKey } from '../../types/appliance';
import { formatDate } from '../../services/statusEngine';
import { Sparkles } from 'lucide-react';
import { ModalShell } from '../common/ModalShell';

export interface ExtractedBillData {
  n: string;
  b: string;
  c: ApplianceCategoryKey;
  pd?: string;
  p?: number;
  s?: string;
  sn?: string;
  docName?: string;
}

interface AiExtractionSheetProps {
  isOpen: boolean;
  data: ExtractedBillData | null;
  initialWarranty?: number | '';
  initialServiceInterval?: number | '';
  smartSuggestion?: { warrantyMonths: number; serviceMonths: number; source: string } | null;
  onConfirm: (warranty: number | '', serviceInterval: number | '') => void;
  onEditAll: (warranty: number | '', serviceInterval: number | '') => void;
  onClose: () => void;
}

export const AiExtractionSheet: React.FC<AiExtractionSheetProps> = ({
  isOpen,
  data,
  initialWarranty = '',
  initialServiceInterval = '',
  smartSuggestion,
  onConfirm,
  onEditAll,
  onClose,
}) => {
  const [warranty, setWarranty] = useState<number | ''>(initialWarranty);
  const [serviceInterval, setServiceInterval] = useState<number | ''>(initialServiceInterval);

  if (!isOpen || !data) return null;

  const categoryInfo = CATEGORIES[data.c] || CATEGORIES.other;

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: 'Product', value: data.n },
    { label: 'Brand', value: data.b },
    {
      label: 'Category',
      value: categoryInfo.name,
    },
    data.pd ? { label: 'Purchase date', value: formatDate(data.pd) } : null,
    data.p ? { label: 'Price', value: `₹${data.p.toLocaleString('en-IN')}` } : null,
    data.s ? { label: 'Store', value: data.s } : null,
    data.sn ? { label: 'Model / Serial', value: data.sn } : null,
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  const handleApplySuggestion = () => {
    if (smartSuggestion) {
      if (smartSuggestion.warrantyMonths > 0) setWarranty(smartSuggestion.warrantyMonths);
      if (smartSuggestion.serviceMonths > 0) setServiceInterval(smartSuggestion.serviceMonths);
    }
  };

  return (
    <ModalShell
      isOpen={true}
      onClose={onClose}
      type="drawer"
      maxWidth="max-w-[440px]"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[14px] bg-[#1F2A44] dark:bg-[#B4C2FF] text-white dark:text-[#0D111E] shadow-sm">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-[18px] font-extrabold text-slate-900 dark:text-[#F0F3FA] tracking-tight leading-tight">
            AI found these details
          </h2>
          <p className="mt-0.5 text-[12px] font-medium text-slate-500 dark:text-[#A6AFC8]">
            Quick check — do they look right?
          </p>
        </div>
      </div>

      {/* Extracted Details Card */}
      <div className="my-4 divide-y divide-black/5 dark:divide-white/[0.07] overflow-hidden rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none">
        {rows.map((r, i) => (
          <div key={i} className="flex items-center justify-between px-4.5 py-3.5 text-[13px]">
            <span className="text-[12.5px] font-medium text-slate-600 dark:text-[#A6AFC8]">
              {r.label}
            </span>
            <b className="font-bold text-right text-slate-900 dark:text-[#F0F3FA] text-[13.5px]">
              {r.value}
            </b>
          </div>
        ))}
      </div>

      {/* Still needed from you */}
      <div className="px-1 mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#8E98B4]">
        Still needed from you
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
            Warranty (months)
          </label>
          <input
            type="number"
            inputMode="numeric"
            placeholder="e.g. 24"
            value={warranty}
            onChange={(e) => setWarranty(e.target.value ? Number(e.target.value) : '')}
            className="h-[46px] w-full rounded-[14px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
            Service every (mo)
          </label>
          <input
            type="number"
            inputMode="numeric"
            placeholder="e.g. 6"
            value={serviceInterval}
            onChange={(e) => setServiceInterval(e.target.value ? Number(e.target.value) : '')}
            className="h-[46px] w-full rounded-[14px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
          />
        </div>
      </div>

      {/* Smart heuristic chip */}
      {smartSuggestion && (!warranty || !serviceInterval) && (
        <button
          onClick={handleApplySuggestion}
          type="button"
          className="mt-3 flex w-full cursor-pointer items-center gap-2.5 rounded-[16px] p-3 text-left text-[12px] font-semibold bg-[#EAE7DF] dark:bg-[#252C47] text-slate-800 dark:text-[#C9D0E8] border border-[#DEDACF]/70 dark:border-transparent transition-all hover:opacity-90 active:scale-[0.99] shadow-inner"
        >
          <span className="text-[14px]">💡</span>
          <span className="flex-1 truncate">
            {smartSuggestion.serviceMonths > 0
              ? `Usually service is every ${smartSuggestion.serviceMonths} months. Tap to apply`
              : smartSuggestion.warrantyMonths > 0
              ? `Usually warranty is ${smartSuggestion.warrantyMonths} months. Tap to apply`
              : 'Apply typical suggestion. Tap to apply'}
          </span>
        </button>
      )}

      {/* CTA buttons */}
      <button
        onClick={() => onConfirm(warranty, serviceInterval)}
        className="mt-5 mb-2 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-[14.5px] tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
      >
        Looks good, save
      </button>

      <button
        onClick={() => onEditAll(warranty, serviceInterval)}
        className="w-full cursor-pointer py-2 text-center text-[13px] font-bold text-slate-600 hover:text-slate-900 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] transition-colors"
      >
        Edit all details instead
      </button>
    </ModalShell>
  );
};
