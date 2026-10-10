import React, { useState, useMemo } from 'react';
import { ArrowLeft, FileText, Camera, Sparkles, ChevronDown, Check, ShieldAlert } from 'lucide-react';
import { Appliance, ApplianceCategoryKey } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { getSmartSuggestion, getTodayOffsetString } from '../../services/statusEngine';
import { AiExtractionSheet, ExtractedBillData } from './AiExtractionSheet';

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
  const [notes, setNotes] = useState(initialAppliance?.notes || '');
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
      notes: notes.trim() || undefined,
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
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-slate-950 overflow-hidden">
      {/* Ambient Lighting Blooms */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl dark:from-slate-800/15 dark:to-transparent" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl dark:from-slate-800/10 dark:to-slate-900/10" />
      </div>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-slate-950/80 border-b border-black/5 dark:border-white/10 transition-colors">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} />
        </button>

        <h1 className="text-[17px] font-bold text-slate-900 dark:text-white truncate">
          {isEditing ? 'Edit Appliance' : 'Add Appliance'}
        </h1>

        <div className="w-10" />
      </header>

      <form onSubmit={handleFormSubmit} className="relative z-10 space-y-4 px-5 pt-4">
        {/* Core Details Glass Card */}
        <div
          className="rounded-[28px] p-5 space-y-4 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15"
          style={{
            boxShadow:
              '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
          }}
        >
          {/* Appliance Name */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Appliance Name <span className="text-[#B3402D]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Living room AC"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Category <span className="text-[#B3402D]">*</span>
            </label>

            <div className="relative">
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value as ApplianceCategoryKey)}
                className="h-[48px] w-full appearance-none rounded-[16px] border px-3.5 pr-10 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 cursor-pointer bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white"
              >
                <option value="" disabled className="text-slate-400">
                  Select category...
                </option>
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <option key={key} value={key} className="text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900">
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <ChevronDown className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick AI Capture Cards (Placed below core text fields) */}
        {!isEditing && (
          <div className="grid grid-cols-2 gap-3">
            <label
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] p-4 text-center bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-white/85 dark:border-white/15 transition-all hover:bg-white dark:hover:bg-slate-900 active:scale-[0.98]"
              style={{
                boxShadow:
                  '0 12px 28px -4px rgba(35, 28, 20, 0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
              }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-inner">
                <FileText className="h-5 w-5 text-slate-800 dark:text-slate-200" strokeWidth={2} />
              </div>
              <span className="text-[12px] font-bold leading-tight text-slate-900 dark:text-white">
                Upload Invoice
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-0.5">
                Auto-fill details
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
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] p-4 text-center bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-white/85 dark:border-white/15 transition-all hover:bg-white dark:hover:bg-slate-900 active:scale-[0.98]"
              style={{
                boxShadow:
                  '0 12px 28px -4px rgba(35, 28, 20, 0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)',
              }}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[15px] bg-[#EAE7DF] dark:bg-slate-800/80 border border-[#DEDACF]/70 dark:border-white/10 text-slate-900 dark:text-slate-100 shadow-inner">
                <Camera className="h-5 w-5 text-slate-800 dark:text-slate-200" strokeWidth={2} />
              </div>
              <span className="text-[12px] font-bold leading-tight text-slate-900 dark:text-white">
                Scan Barcode
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 -mt-0.5">
                Lookup model
              </span>
            </button>
          </div>
        )}

        {/* AI Busy message */}
        {busyMessage && (
          <div className="flex items-center justify-center gap-2 p-3 rounded-[18px] bg-[#E4E8F0] dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[12px] font-semibold animate-pulse border border-slate-300/80 dark:border-slate-700">
            <Sparkles className="h-4 w-4 text-[#1F2A44] dark:text-white" />
            <span>{busyMessage}</span>
          </div>
        )}

        {/* Toggle Extra Details Button */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-800/70 border border-slate-300/80 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 transition-all active:scale-95"
          >
            <span>{isExpanded ? 'Hide details' : '+ Add more details'}</span>
          </button>
        </div>

        {/* Extended Details Card */}
        {isExpanded && (
          <div
            className="rounded-[28px] p-5 space-y-4 bg-white/75 dark:bg-slate-900/75 backdrop-blur-2xl border border-white/85 dark:border-white/15 animate-in fade-in duration-200"
            style={{
              boxShadow:
                '0 18px 38px -6px rgba(35,28,20,0.08), 0 4px 14px rgba(35,28,20,0.03), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 2px 0 rgba(255, 255, 255, 0.3)',
            }}
          >
            {aiFilledKeys.size > 0 && (
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#1F2A44] dark:text-slate-200 px-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Information extracted from document — verify below.</span>
              </div>
            )}

            {/* Brand */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Brand / Manufacturer
              </label>
              <input
                type="text"
                placeholder="e.g. LG, Samsung, Daikin"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            {/* Purchase Date */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white"
              />
            </div>

            {/* Warranty & Service Intervals */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Warranty (months)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 24"
                    value={warranty}
                    onChange={(e) => setWarranty(e.target.value ? Number(e.target.value) : '')}
                    className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Service Interval (mo)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="e.g. 12"
                    value={serviceInterval}
                    onChange={(e) => setServiceInterval(e.target.value ? Number(e.target.value) : '')}
                    className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Heuristic Suggestion Pill */}
              {smartSuggestion && (!warranty || !serviceInterval) && (
                <button
                  type="button"
                  onClick={handleApplySuggestion}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-[16px] p-3 text-left text-[11.5px] font-semibold bg-[#E4E8F0] dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-200 transition-all hover:bg-[#d8dde8] active:scale-[0.99]"
                >
                  <span className="flex-none">💡</span>
                  <span className="flex-1 truncate">
                    {smartSuggestion.serviceMonths > 0
                      ? `Usually service is every ${smartSuggestion.serviceMonths} months. Tap to apply`
                      : smartSuggestion.warrantyMonths > 0
                      ? `Usually warranty is ${smartSuggestion.warrantyMonths} months. Tap to apply`
                      : 'Apply typical suggestion. Tap to apply'}
                  </span>
                </button>
              )}
            </div>

            {/* Price & Store */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Price (₹)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 35000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value ? Number(e.target.value) : '')}
                  className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Store / Vendor
                </label>
                <input
                  type="text"
                  placeholder="e.g. Croma, Amazon"
                  value={store}
                  onChange={(e) => setStore(e.target.value)}
                  className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Serial Number */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Serial Number / Model ID
              </label>
              <input
                type="text"
                placeholder="e.g. SN-84920492"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="h-[48px] w-full rounded-[16px] border px-3.5 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Notes
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Extended warranty coverage, technician contact, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-[16px] border px-3.5 py-3 text-[14px] font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-white/20 bg-white dark:bg-slate-800/90 border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white placeholder:text-slate-400 resize-none"
              />
            </div>
          </div>
        )}

        {/* Primary Save Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={!isValid}
            className="flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-[15px] text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] bg-[#1F2A44] dark:bg-white dark:text-[#1F2A44] shadow-[0_8px_20px_rgba(31,42,68,0.25)]"
          >
            <span>{isEditing ? 'Save Changes' : 'Save Appliance'}</span>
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
