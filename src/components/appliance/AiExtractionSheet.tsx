import React, { useState } from 'react';
import { CATEGORIES } from '../../constants/categories';
import { ApplianceCategoryKey } from '../../types/appliance';
import { formatDate, formatPrice } from '../../services/statusEngine';
import { toPositiveInt } from '../../utils/input';
import { ApplianceArt } from '../common/ApplianceArt';
import { Button } from '../common/Button';
import { InputField } from '../common/InputField';
import { ModalShell } from '../common/ModalShell';
import { SuggestionButton } from './SuggestionButton';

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
    data.p ? { label: 'Price', value: formatPrice(data.p) } : null,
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
      title="Sample scan result"
      subtitle="Scanning isn't live in this demo. These are example details, not read from your file."
    >
      <div className="flex justify-center rounded-t-[20px] bg-field py-4">
        <ApplianceArt category={data.c} className="h-24 w-24" />
      </div>
      <dl className="mb-6 divide-y divide-line rounded-b-[20px] bg-fill px-4">
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-6 py-3">
            <dt className="flex-none text-small text-muted">{r.label}</dt>
            <dd className="min-w-0 text-right text-body font-semibold text-ink break-words">{r.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mb-3 text-body font-semibold text-ink">Optional, helps with reminders</p>
      <div className="grid grid-cols-2 gap-3">
        <InputField
          label="Warranty (months)"
          type="number"
          inputMode="numeric"
          placeholder="e.g. 24"
          value={warranty}
          onChange={(e) => setWarranty(toPositiveInt(e.target.value))}
        />
        <InputField
          label="Service every (mo)"
          type="number"
          inputMode="numeric"
          placeholder="e.g. 6"
          value={serviceInterval}
          onChange={(e) => setServiceInterval(toPositiveInt(e.target.value))}
        />
      </div>

      {smartSuggestion && (!warranty || !serviceInterval) && (
        <SuggestionButton suggestion={smartSuggestion} onClick={handleApplySuggestion} />
      )}

      <Button onClick={() => onConfirm(warranty, serviceInterval)} className="mt-6">
        Save sample appliance
      </Button>
      <Button variant="text" onClick={() => onEditAll(warranty, serviceInterval)} className="mt-1">
        Edit all details instead
      </Button>
    </ModalShell>
  );
};
