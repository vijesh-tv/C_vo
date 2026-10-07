import React, { useState } from 'react';
import { CATEGORIES } from '../../constants/categories';
import { ApplianceCategoryKey } from '../../types/appliance';
import { formatDate } from '../../services/statusEngine';
import { Sparkles, Check } from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';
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
      value: (
        <span className="inline-flex items-center gap-1.5">
          <CategoryIcon category={data.c} className="h-4 w-4" />
          {categoryInfo.name}
        </span>
      ),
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
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5" style={{ color: 'var(--ac)' }} />
        <h2 className="text-[17px] font-bold" style={{ color: 'var(--ink)' }}>
          AI found these details
        </h2>
      </div>
      <p className="mt-0.5 text-[11px] font-medium" style={{ color: 'var(--t2)' }}>
        Quick check — do they look right?
      </p>

        {/* Extracted Details Card */}
        <div
          className="my-3.5 divide-y overflow-hidden rounded-2xl"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
            borderColor: 'var(--bd)',
          }}
        >
          {rows.map((r, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3 text-[13px]">
              <span className="flex items-center gap-1.5 text-[12px] font-medium" style={{ color: 'var(--t2)' }}>
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                {r.label}
              </span>
              <div className="flex items-center gap-1.5">
                <b className="font-semibold text-right" style={{ color: 'var(--ink)' }}>
                  {r.value}
                </b>
                <span
                  className="rounded px-1.5 py-0.5 text-[9px] font-bold"
                  style={{
                    backgroundColor: 'var(--acb)',
                    color: 'var(--ac)',
                  }}
                >
                  AI
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Still needed from you */}
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          Still needed from you
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
              Warranty (months)
            </label>
            <input
              type="number"
              inputMode="numeric"
              placeholder="e.g. 24"
              value={warranty}
              onChange={(e) => setWarranty(e.target.value ? Number(e.target.value) : '')}
              className="h-[46px] w-full rounded-[10px] border px-3 text-[14px] font-medium transition-colors focus:outline-none"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--bd)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
              Service every (mo)
            </label>
            <input
              type="number"
              inputMode="numeric"
              placeholder="e.g. 6"
              value={serviceInterval}
              onChange={(e) => setServiceInterval(e.target.value ? Number(e.target.value) : '')}
              className="h-[46px] w-full rounded-[10px] border px-3 text-[14px] font-medium transition-colors focus:outline-none"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--bd)',
                color: 'var(--ink)',
              }}
            />
          </div>
        </div>

        {/* Smart heuristic chip */}
        {smartSuggestion && (!warranty || !serviceInterval) && (
          <button
            onClick={handleApplySuggestion}
            type="button"
            className="mt-2.5 flex w-full cursor-pointer items-center gap-1.5 rounded-lg p-2.5 text-left text-[11px] font-semibold transition-opacity hover:opacity-90 active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--acb)',
              color: 'var(--ac)',
            }}
          >
            <span>💡</span>
            <span className="flex-1 truncate">
              {smartSuggestion.warrantyMonths > 0 ? `${smartSuggestion.warrantyMonths} mo warranty` : ''}
              {smartSuggestion.warrantyMonths > 0 && smartSuggestion.serviceMonths > 0 ? ' · ' : ''}
              {smartSuggestion.serviceMonths > 0 ? `service every ${smartSuggestion.serviceMonths} mo` : ''} —{' '}
              {smartSuggestion.source}. Use this
            </span>
          </button>
        )}

        {/* CTA buttons */}
        <button
          onClick={() => onConfirm(warranty, serviceInterval)}
          className="mt-4.5 mb-1.5 h-[50px] w-full cursor-pointer rounded-full font-semibold text-[15px] text-white transition-transform active:scale-[0.98]"
          style={{ backgroundColor: 'var(--btn)' }}
        >
          Looks good, save
        </button>

        <button
          onClick={() => onEditAll(warranty, serviceInterval)}
          className="w-full cursor-pointer py-2 text-center text-[13px] font-semibold transition-colors"
          style={{ color: 'var(--ac)' }}
        >
          Edit all details instead
        </button>
    </ModalShell>
  );
};
