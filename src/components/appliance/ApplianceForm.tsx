import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, FileText, Camera, Sparkles, ChevronDown } from 'lucide-react';
import { Appliance, ApplianceCategoryKey } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { getSmartSuggestion, getTodayOffsetString } from '../../services/statusEngine';
import { AiExtractionSheet, ExtractedBillData } from './AiExtractionSheet';
import { ScreenHeader } from '../common/ScreenHeader';
import { InputField } from '../common/InputField';

interface ApplianceFormProps {
  initialAppliance?: Appliance | null;
  existingAppliances: Appliance[];
  onSave: (appliance: Appliance, toastMessage: string) => void;
  onCancel: () => void;
}

const MOCK_AI_EXTRACTION: Record<'bill' | 'scan', ExtractedBillData> = {
  bill: {
    n: 'Samsung Double Door Refrigerator',
    b: 'Samsung',
    c: 'fridge',
    pd: getTodayOffsetString(-20),
    p: 42500,
    s: 'Vijay Sales, Kochi',
  },
  scan: {
    n: 'LG 1.5 Ton Split AC',
    b: 'LG',
    c: 'ac',
    sn: 'LS-Q18YNZA',
  },
};

export const ApplianceForm: React.FC<ApplianceFormProps> = ({
  initialAppliance,
  existingAppliances,
  onSave,
  onCancel,
}) => {
  const isEditing = !!initialAppliance?.id;

  // Form fields
  const [name, setName] = useState(initialAppliance?.n || '');
  const [category, setCategory] = useState<ApplianceCategoryKey | ''>(initialAppliance?.c || '');
  const [brand, setBrand] = useState(initialAppliance?.b || '');
  const [purchaseDate, setPurchaseDate] = useState(initialAppliance?.pd || '');
  const [warranty, setWarranty] = useState<number | ''>(initialAppliance?.w ?? '');
  const [serviceInterval, setServiceInterval] = useState<number | ''>(initialAppliance?.si ?? '');
  const [price, setPrice] = useState<number | ''>(initialAppliance?.p ?? '');
  const [store, setStore] = useState(initialAppliance?.s || '');
  const [serialNumber, setSerialNumber] = useState(initialAppliance?.sn || '');
  const [docs, setDocs] = useState<string[]>(initialAppliance?.docs || []);

  // UI state
  const [isExpanded, setIsExpanded] = useState(isEditing || false);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [aiFilledKeys, setAiFilledKeys] = useState<Set<string>>(new Set());
  const [pendingDocName, setPendingDocName] = useState<string | null>(null);

  // AI Bottom Sheet state
  const [aiSheetData, setAiSheetData] = useState<ExtractedBillData | null>(null);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);

  // Compute smart heuristic suggestion
  const smartSuggestion = useMemo(() => {
    if (!category) return null;
    return getSmartSuggestion(brand, category, existingAppliances, initialAppliance?.id);
  }, [brand, category, existingAppliances, initialAppliance?.id]);

  const isValid = name.trim().length > 0 && category !== '';

  const handleApplySuggestion = () => {
    if (smartSuggestion) {
      if (smartSuggestion.warrantyMonths > 0) {
        setWarranty((prev) => (prev !== '' ? prev : smartSuggestion.warrantyMonths));
      }
      if (smartSuggestion.serviceMonths > 0) {
        setServiceInterval((prev) => (prev !== '' ? prev : smartSuggestion.serviceMonths));
      }
    }
  };

  const handleSimulateAi = (type: 'bill' | 'scan', fileName?: string) => {
    setPendingDocName(fileName || (type === 'bill' ? 'Purchase_invoice.pdf' : null));
    setBusyMessage(type === 'bill' ? '✨ Reading your invoice…' : '✨ Looking up barcode…');

    setTimeout(() => {
      setBusyMessage(null);
      const mockResult = MOCK_AI_EXTRACTION[type];
      setAiSheetData({
        ...mockResult,
        docName: fileName || (type === 'bill' ? 'Purchase_invoice.pdf' : undefined),
      });
      setIsAiSheetOpen(true);
    }, 900);
  };

  const handleAiConfirm = (w: number | '', si: number | '') => {
    if (!aiSheetData) return;

    const updatedDocs = [...docs];
    if (pendingDocName && !updatedDocs.includes(pendingDocName)) {
      updatedDocs.push(pendingDocName);
    }

    const newAppliance: Appliance = {
      id: initialAppliance?.id || Date.now(),
      n: aiSheetData.n,
      c: aiSheetData.c,
      b: aiSheetData.b,
      pd: aiSheetData.pd,
      w: w !== '' ? Number(w) : undefined,
      si: si !== '' ? Number(si) : undefined,
      p: aiSheetData.p,
      s: aiSheetData.s,
      sn: aiSheetData.sn,
      docs: updatedDocs,
      ls: initialAppliance?.ls,
      serviceHistory: initialAppliance?.serviceHistory,
    };

    setIsAiSheetOpen(false);
    onSave(newAppliance, 'Saved ✓');
  };

  const handleAiEditAll = (w: number | '', si: number | '') => {
    if (!aiSheetData) return;

    const filled = new Set<string>();
    if (!name && aiSheetData.n) {
      setName(aiSheetData.n);
      filled.add('n');
    }
    if (!category && aiSheetData.c) {
      setCategory(aiSheetData.c);
      filled.add('c');
    }
    if (!brand && aiSheetData.b) {
      setBrand(aiSheetData.b);
      filled.add('b');
    }
    if (!purchaseDate && aiSheetData.pd) {
      setPurchaseDate(aiSheetData.pd);
      filled.add('pd');
    }
    if (!price && aiSheetData.p) {
      setPrice(aiSheetData.p);
      filled.add('p');
    }
    if (!store && aiSheetData.s) {
      setStore(aiSheetData.s);
      filled.add('s');
    }
    if (!serialNumber && aiSheetData.sn) {
      setSerialNumber(aiSheetData.sn);
      filled.add('sn');
    }

    if (w !== '') setWarranty(w);
    if (si !== '') setServiceInterval(si);

    if (pendingDocName && !docs.includes(pendingDocName)) {
      setDocs((prev) => [...prev, pendingDocName]);
    }

    setAiFilledKeys(filled);
    setIsExpanded(true);
    setIsAiSheetOpen(false);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const updatedAppliance: Appliance = {
      id: initialAppliance?.id || Date.now(),
      n: name.trim(),
      c: category as ApplianceCategoryKey,
      b: brand.trim() || undefined,
      pd: purchaseDate || undefined,
      w: warranty !== '' ? Number(warranty) : undefined,
      si: serviceInterval !== '' ? Number(serviceInterval) : undefined,
      p: price !== '' ? Number(price) : undefined,
      s: store.trim() || undefined,
      sn: serialNumber.trim() || undefined,
      docs: docs,
      ls: initialAppliance?.ls,
      serviceHistory: initialAppliance?.serviceHistory,
    };

    const msg = isEditing || updatedAppliance.pd
      ? 'Saved ✓'
      : 'Saved! Add more details anytime';

    onSave(updatedAppliance, msg);
  };

  return (
    <div className="pb-32">
      {/* Top Header */}
      <ScreenHeader
        title={isEditing ? 'Edit details' : 'Add appliance'}
        onBack={onCancel}
      />

      <form onSubmit={handleFormSubmit} className="space-y-4 px-5 pt-2">
        {/* Name */}
        <InputField
          label="Appliance name"
          required
          placeholder="e.g. Living room AC"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            backgroundColor: aiFilledKeys.has('n') ? 'var(--acb)' : 'var(--sf)',
            borderColor: aiFilledKeys.has('n') ? 'var(--ac)' : undefined,
          }}
        />

        {/* Category */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
            Category <span style={{ color: 'var(--r)' }}>*</span>
          </label>

          <div className="relative">
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value as ApplianceCategoryKey)}
              className="h-[46px] w-full appearance-none rounded-xl border px-3 pr-9 text-[14px] font-medium transition-colors focus:outline-none cursor-pointer"
              style={{
                backgroundColor: aiFilledKeys.has('c') ? 'var(--acb)' : 'var(--sf)',
                borderColor: aiFilledKeys.has('c') ? 'var(--ac)' : 'var(--bd)',
                color: category ? 'var(--ink)' : 'var(--t3)',
              }}
            >
              <option value="" disabled>Select category...</option>
              {Object.entries(CATEGORIES).map(([key, cat]) => (
                <option key={key} value={key} style={{ color: 'var(--ink)', backgroundColor: 'var(--sf)' }}>
                  {cat.name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--t3)' }}>
              <ChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Capture Buttons */}
        {!isEditing && (
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <label
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed p-3.5 text-center transition-colors hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--bd)',
                color: 'var(--ink)',
              }}
            >
              <FileText className="h-5 w-5" style={{ color: 'var(--ac)' }} />
              <span className="text-[12px] font-semibold leading-tight">
                Upload/Take photo of Invoice
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  handleSimulateAi('bill', file?.name);
                }}
              />
            </label>

            <button
              type="button"
              onClick={() => handleSimulateAi('scan')}
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed p-3.5 text-center transition-colors hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--sf)',
                borderColor: 'var(--bd)',
                color: 'var(--ink)',
              }}
            >
              <Camera className="h-5 w-5" style={{ color: 'var(--ac)' }} />
              <span className="text-[12px] font-semibold leading-tight">
                Scan barcode
              </span>
            </button>
          </div>
        )}

        {/* Busy message indicator */}
        {busyMessage && (
          <p className="flex items-center gap-1 text-[11px] font-medium animate-pulse" style={{ color: 'var(--ac)' }}>
            <Sparkles className="h-3.5 w-3.5" />
            {busyMessage}
          </p>
        )}

        {/* Toggle extra details accordion */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="cursor-pointer py-1 text-left text-[13px] font-semibold transition-colors"
          style={{ color: 'var(--ac)' }}
        >
          {isExpanded ? '− Hide extra details' : '+ Add more details'}
        </button>

        {/* Expanded fields */}
        {isExpanded && (
          <div className="space-y-4 pt-1 animate-in fade-in duration-200">
            {aiFilledKeys.size > 0 && (
              <p className="text-[11px] font-medium" style={{ color: 'var(--ac)' }}>
                Blue fields were filled by AI — check and edit.
              </p>
            )}

            {/* Brand */}
            <InputField
              label="Brand"
              placeholder="e.g. LG, Samsung"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              style={{
                backgroundColor: aiFilledKeys.has('b') ? 'var(--acb)' : 'var(--sf)',
                borderColor: aiFilledKeys.has('b') ? 'var(--ac)' : undefined,
              }}
            />

            {/* Purchase Date */}
            <InputField
              label="Purchase date"
              type="date"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              style={{
                backgroundColor: aiFilledKeys.has('pd') ? 'var(--acb)' : 'var(--sf)',
                borderColor: aiFilledKeys.has('pd') ? 'var(--ac)' : undefined,
              }}
            />

            {/* Warranty & Service interval */}
            <div>
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="Warranty (months)"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 24"
                  value={warranty}
                  onChange={(e) => setWarranty(e.target.value ? Number(e.target.value) : '')}
                />

                <InputField
                  label="Service every (mo)"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 12"
                  value={serviceInterval}
                  onChange={(e) => setServiceInterval(e.target.value ? Number(e.target.value) : '')}
                />
              </div>

              {/* Dynamic suggestion chip */}
              {smartSuggestion && (!warranty || !serviceInterval) && (
                <button
                  type="button"
                  onClick={handleApplySuggestion}
                  className="mt-2 flex w-full cursor-pointer items-center gap-1.5 rounded-lg p-2.5 text-left text-[11px] font-semibold transition-opacity hover:opacity-90 active:scale-[0.99]"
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
            </div>

            {/* Price & Store */}
            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Price (₹)"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 35000"
                value={price}
                onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
              />

              <InputField
                label="Store"
                placeholder="e.g. Croma"
                value={store}
                onChange={(e) => setStore(e.target.value)}
              />
            </div>

            {/* Serial / Model */}
            <InputField
              label="Serial number / Model"
              placeholder="e.g. SN-84920492"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
            />
          </div>
        )}

        {/* Save button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={!isValid}
            className="h-[50px] w-full cursor-pointer rounded-full font-semibold text-[15px] text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--btn)',
            }}
          >
            Save appliance
          </button>
        </div>
      </form>

      {/* AI Extraction Bottom Sheet */}
      <AiExtractionSheet
        isOpen={isAiSheetOpen}
        data={aiSheetData}
        initialWarranty={warranty}
        initialServiceInterval={serviceInterval}
        smartSuggestion={
          aiSheetData
            ? getSmartSuggestion(aiSheetData.b, aiSheetData.c, existingAppliances, initialAppliance?.id)
            : null
        }
        onConfirm={handleAiConfirm}
        onEditAll={handleAiEditAll}
        onClose={() => setIsAiSheetOpen(false)}
      />
    </div>
  );
};
