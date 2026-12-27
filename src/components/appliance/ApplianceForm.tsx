import React, { useState, useMemo } from 'react';
import { ArrowLeft, FileText, Camera, Sparkles, ChevronDown, Check, ShieldAlert, Plus, Minus } from 'lucide-react';
import { Appliance, ApplianceCategoryKey } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { describeSuggestion, getSmartSuggestion, getTodayOffsetString } from '../../services/statusEngine';
import { toPositiveInt } from '../../utils/input';
import { AiExtractionSheet, ExtractedBillData } from './AiExtractionSheet';

interface ApplianceFormProps {
  initialAppliance?: Appliance | null;
  existingAppliances: Appliance[];
  onSave: (appliance: Appliance, toastMessage: string) => void;
  onCancel: () => void;
}

// Scanning isn't built yet: these are example results, and the screens label them as samples.
const SAMPLE_SCAN: Record<'bill' | 'scan', ExtractedBillData> = {
  bill: {
    n: 'Living room TV',
    b: 'Sony',
    c: 'tv',
    pd: getTodayOffsetString(-20),
    p: 54990,
    s: 'Vijay Sales',
  },
  scan: {
    n: 'Bathroom geyser',
    b: 'AO Smith',
    c: 'gy',
    sn: 'HSE-SDS-15',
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

  const isFutureDate = purchaseDate > getTodayOffsetString(0);

  // When editing, Save also waits until something has changed
  const hasChanges =
    !initialAppliance ||
    name.trim() !== initialAppliance.n ||
    category !== initialAppliance.c ||
    brand.trim() !== (initialAppliance.b || '') ||
    purchaseDate !== (initialAppliance.pd || '') ||
    warranty !== (initialAppliance.w ?? '') ||
    serviceInterval !== (initialAppliance.si ?? '') ||
    price !== (initialAppliance.p ?? '') ||
    store.trim() !== (initialAppliance.s || '') ||
    serialNumber.trim() !== (initialAppliance.sn || '') ||
    notes.trim() !== (initialAppliance.notes || '');

  const canSave = name.trim().length > 0 && category !== '' && !isFutureDate && hasChanges;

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
    setBusyMessage('Loading a sample result…');

    setTimeout(() => {
      setBusyMessage(null);
      const sample = SAMPLE_SCAN[type];
      // Anything already typed wins, so the sheet shows exactly what will be saved
      setAiSheetData({
        n: name.trim() || sample.n,
        c: category || sample.c,
        b: brand.trim() || sample.b,
        pd: purchaseDate || sample.pd,
        p: price || sample.p,
        s: store.trim() || sample.s,
        sn: serialNumber.trim() || sample.sn,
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
      notes: notes.trim() || undefined,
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
    if (!canSave) return;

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
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden">
      {/* Ambient Lighting Blooms (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Top Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-[#0D111E]/90 border-b border-black/5 dark:border-white/[0.07] transition-colors">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Back"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/10 shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} />
        </button>

        <h1 className="text-title font-bold text-slate-900 dark:text-[#F0F3FA] truncate">
          {isEditing ? 'Edit Appliance' : 'Add Appliance'}
        </h1>

        <div className="w-11" />
      </header>

      <form onSubmit={handleFormSubmit} className="relative z-10 space-y-4 px-5 pt-4">
        {/* Core Details Glass Card */}
        <div
          className="rounded-[24px] p-5 space-y-4 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] shadow-none"
        >
          {/* Appliance Name */}
          <div className="space-y-1.5">
            <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              Appliance Name <span className="text-[#FFA39B]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Living room AC"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
            />
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
              Category <span className="text-[#FFA39B]">*</span>
            </label>

            <div className="relative">
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value as ApplianceCategoryKey)}
                className="h-[48px] w-full appearance-none rounded-[14px] border px-3.5 pr-10 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 cursor-pointer bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
              >
                <option value="" disabled className="text-slate-400">
                  Select category...
                </option>
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <option key={key} value={key} className="text-slate-900 dark:text-[#F0F3FA] bg-white dark:bg-[#11162A]">
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#A6AFC8]">
                <ChevronDown className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick AI Capture Cards (Upload Invoice / Scan Barcode) */}
        {!isEditing && (
          <div className="grid grid-cols-2 gap-3">
            <label
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] p-4 text-center bg-white/75 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.07] transition-all hover:bg-white dark:hover:bg-[#1C223A] active:scale-[0.98] shadow-none"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-900 dark:text-[#C9D0E8] shadow-inner">
                <FileText className="h-5 w-5 text-slate-800 dark:text-[#C9D0E8]" strokeWidth={2} />
              </div>
              <span className="text-small font-bold leading-tight text-slate-900 dark:text-[#F0F3FA]">
                Upload Invoice
              </span>
              <span className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8] -mt-0.5">
                Auto-fill details
              </span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                disabled={busyMessage !== null}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = ''; // lets the same file be picked again
                  if (file) handleSimulateAi('bill', file.name);
                }}
              />
            </label>

            <button
              type="button"
              disabled={busyMessage !== null}
              onClick={() => handleSimulateAi('scan')}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[22px] p-4 text-center bg-white/75 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.07] transition-all hover:bg-white dark:hover:bg-[#1C223A] active:scale-[0.98] shadow-none"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-900 dark:text-[#C9D0E8] shadow-inner">
                <Camera className="h-5 w-5 text-slate-800 dark:text-[#C9D0E8]" strokeWidth={2} />
              </div>
              <span className="text-small font-bold leading-tight text-slate-900 dark:text-[#F0F3FA]">
                Scan Barcode
              </span>
              <span className="text-caption font-medium text-slate-500 dark:text-[#A6AFC8] -mt-0.5">
                Lookup model
              </span>
            </button>
          </div>
        )}

        {/* AI Busy message */}
        {busyMessage && (
          <div className="flex items-center justify-center gap-2 p-3 rounded-[18px] bg-[#E4E8F0] dark:bg-[#171C30] text-slate-800 dark:text-[#F0F3FA] text-caption font-semibold animate-pulse border border-slate-300/80 dark:border-white/10">
            <Sparkles className="h-4 w-4 text-[#1F2A44] dark:text-[#B4C2FF]" />
            <span>{busyMessage}</span>
          </div>
        )}

        {/* Toggle Extra Details Button */}
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 rounded-full text-small font-bold text-slate-700 dark:text-[#F0F3FA] bg-white/70 dark:bg-[#171C30] border border-slate-300/80 dark:border-white/10 hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 shadow-none"
          >
            {isExpanded ? (
              <>
                <Minus className="h-3.5 w-3.5 flex-none text-slate-500 dark:text-[#A6AFC8]" strokeWidth={2.5} />
                <span>Hide details</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5 flex-none text-slate-500 dark:text-[#A6AFC8]" strokeWidth={2.5} />
                <span>Add more details</span>
              </>
            )}
          </button>
        </div>

        {/* Extended Details Card */}
        {isExpanded && (
          <div
            className="rounded-[24px] p-5 space-y-4 bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] animate-in fade-in duration-200 shadow-none"
          >
            {aiFilledKeys.size > 0 && (
              <div className="flex items-center gap-1.5 text-caption font-semibold text-[#1F2A44] dark:text-[#B4C2FF] px-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Sample details filled in. Change them to match yours.</span>
              </div>
            )}

            {/* Brand */}
            <div className="space-y-1.5">
              <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                Brand / Manufacturer
              </label>
              <input
                type="text"
                placeholder="e.g. LG, Samsung, Daikin"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
              />
            </div>

            {/* Purchase Date */}
            <div className="space-y-1.5">
              <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                max={getTodayOffsetString(0)}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA]"
              />
              {isFutureDate && (
                <p role="alert" className="text-caption font-semibold text-[#B3402D] dark:text-[#FFA39B]">
                  The purchase date can't be in the future
                </p>
              )}
            </div>

            {/* Warranty & Service Intervals */}
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Warranty (months)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    placeholder="e.g. 24"
                    value={warranty}
                    onChange={(e) => setWarranty(toPositiveInt(e.target.value))}
                    className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Service every (mo)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    placeholder="e.g. 12"
                    value={serviceInterval}
                    onChange={(e) => setServiceInterval(toPositiveInt(e.target.value))}
                    className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                  />
                </div>
              </div>

              {/* Heuristic Suggestion Pill */}
              {smartSuggestion && (warranty === '' && serviceInterval === '') && (
                <button
                  type="button"
                  onClick={handleApplySuggestion}
                  className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-[16px] p-3 text-left text-caption font-semibold bg-[#E4E8F0] dark:bg-[#252C47] border border-slate-300/80 dark:border-transparent text-slate-800 dark:text-[#C9D0E8] transition-all hover:bg-[#d8dde8] active:scale-[0.99]"
                >
                  <span className="flex-none">💡</span>
                  <span className="flex-1 truncate">
                    {describeSuggestion(smartSuggestion)}
                  </span>
                </button>
              )}
            </div>

            {/* Price & Store */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Price (₹)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  placeholder="e.g. 32990"
                  value={price}
                  onChange={(e) => setPrice(toPositiveInt(e.target.value))}
                  className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                  Store / Vendor
                </label>
                <input
                  type="text"
                  placeholder="e.g. Croma"
                  value={store}
                  onChange={(e) => setStore(e.target.value)}
                  className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
                />
              </div>
            </div>

            {/* Serial Number */}
            <div className="space-y-1.5">
              <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                Serial Number / Model ID
              </label>
              <input
                type="text"
                placeholder="e.g. SN-84920492"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="h-[48px] w-full rounded-[14px] border px-3.5 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796]"
              />
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                Notes
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Extended warranty coverage, technician contact, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-[14px] border px-3.5 py-3 text-body font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796] resize-none"
              />
            </div>
          </div>
        )}

        {/* Fixed Bottom Bar / Sticky CTA Save Button matching primary button design system */}
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[440px] px-6 pt-3 pb-5 bg-gradient-to-t from-[#F4F3F0] via-[#F4F3F0]/95 to-transparent dark:from-[#0D111E] dark:via-[#0D111E]/95 backdrop-blur-md">
          <button
            type="submit"
            disabled={!canSave}
            className="disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:active:scale-100 flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-body tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
          >
            <Check className="h-4 w-4" strokeWidth={2.4} />
            <span>{isEditing ? 'Save changes' : 'Save appliance'}</span>
          </button>
        </div>
      </form>

      {/* AI Extraction Bottom Sheet */}
      {isAiSheetOpen && <AiExtractionSheet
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
      />}
    </div>
  );
};
