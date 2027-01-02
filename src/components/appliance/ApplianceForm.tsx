import React, { useState, useMemo } from 'react';
import { ChevronRight, FileText, LoaderCircle, Minus, Plus, ScanBarcode } from 'lucide-react';
import { Appliance, ApplianceCategoryKey } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { getSmartSuggestion, getTodayOffsetString } from '../../services/statusEngine';
import { toPositiveInt } from '../../utils/input';
import { ApplianceArt } from '../common/ApplianceArt';
import { ActionBar, Button } from '../common/Button';
import { InputField, TextAreaField } from '../common/InputField';
import { ScreenHeader } from '../common/ScreenHeader';
import { AiExtractionSheet, ExtractedBillData } from './AiExtractionSheet';
import { SuggestionButton } from './SuggestionButton';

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
    <div className="min-h-screen bg-ground pb-28">
      <ScreenHeader title={isEditing ? 'Edit appliance' : 'Add appliance'} onBack={onCancel} />

      <form onSubmit={handleFormSubmit} className="space-y-6 px-5 pt-2">
        <InputField
          label="Appliance name"
          required
          placeholder="e.g. Living room AC"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        {/* Category: one tap on the picture that matches */}
        <fieldset className="min-w-0">
          <legend className="mb-1.5 text-small font-semibold text-ink">
            Category<span className="text-late"> *</span>
          </legend>
          <div className="grid grid-cols-3 gap-2 min-[350px]:grid-cols-4">
            {(Object.keys(CATEGORIES) as ApplianceCategoryKey[]).map((key) => (
              <label key={key} className="relative block">
                <input
                  type="radio"
                  name="category"
                  value={key}
                  required
                  checked={category === key}
                  onChange={() => setCategory(key)}
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span className="flex h-full min-h-[104px] flex-col items-center gap-1.5 rounded-[16px] border-2 border-transparent bg-fill px-1 pb-2 pt-2.5 text-center text-caption font-medium leading-[1.15] text-muted transition peer-checked:border-link peer-checked:bg-fill-strong peer-checked:font-semibold peer-checked:text-ink">
                  <span className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-tile">
                    <ApplianceArt category={key} className="h-9 w-9" />
                  </span>
                  <span className="flex flex-1 items-center">{CATEGORIES[key].name}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Quick fill: upload an invoice or scan a barcode */}
        {!isEditing && (
          <div className="divide-y divide-line overflow-hidden rounded-[20px] bg-fill">
            <label className="flex min-h-[68px] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-fill-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-link">
              <FileText className="h-6 w-6 flex-none text-link" strokeWidth={1.9} />
              <span className="min-w-0 flex-1">
                <b className="block text-body font-semibold text-ink">Upload invoice</b>
                <span className="block text-small text-muted">Auto-fill details</span>
              </span>
              <ChevronRight className="h-5 w-5 flex-none text-faint" strokeWidth={2} />
              <input
                type="file"
                accept="image/*,.pdf"
                className="sr-only"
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
              className="flex min-h-[68px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-fill-strong"
            >
              <ScanBarcode className="h-6 w-6 flex-none text-link" strokeWidth={1.9} />
              <span className="min-w-0 flex-1">
                <b className="block text-body font-semibold text-ink">Scan barcode</b>
                <span className="block text-small text-muted">Lookup model</span>
              </span>
              <ChevronRight className="h-5 w-5 flex-none text-faint" strokeWidth={2} />
            </button>
          </div>
        )}

        {busyMessage && (
          <p role="status" className="flex items-center justify-center gap-2.5 text-small font-semibold text-ink">
            <LoaderCircle className="h-5 w-5 animate-spin text-link" strokeWidth={2.2} />
            {busyMessage}
          </p>
        )}

        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex h-11 items-center gap-2 text-body font-semibold text-link"
        >
          {isExpanded ? (
            <Minus className="h-5 w-5 flex-none" strokeWidth={2.2} />
          ) : (
            <Plus className="h-5 w-5 flex-none" strokeWidth={2.2} />
          )}
          {isExpanded ? 'Hide details' : 'Add more details'}
        </button>

        {isExpanded && (
          <div className="animate-fade space-y-5">
            {aiFilledKeys.size > 0 && (
              <p className="rounded-[14px] bg-soon-bg px-4 py-3 text-small font-medium text-soon">
                Sample details filled in. Change them to match yours.
              </p>
            )}

            <InputField
              label="Brand / Manufacturer"
              placeholder="e.g. LG, Samsung, Daikin"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />

            <InputField
              label="Purchase date"
              type="date"
              value={purchaseDate}
              max={getTodayOffsetString(0)}
              onChange={(e) => setPurchaseDate(e.target.value)}
              error={isFutureDate ? "The purchase date can't be in the future" : null}
            />

            <div>
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="Warranty (months)"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder="e.g. 24"
                  value={warranty}
                  onChange={(e) => setWarranty(toPositiveInt(e.target.value))}
                />
                <InputField
                  label="Service every (mo)"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  placeholder="e.g. 12"
                  value={serviceInterval}
                  onChange={(e) => setServiceInterval(toPositiveInt(e.target.value))}
                />
              </div>
              {smartSuggestion && warranty === '' && serviceInterval === '' && (
                <SuggestionButton suggestion={smartSuggestion} onClick={handleApplySuggestion} />
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <InputField
                label="Price (₹)"
                type="number"
                inputMode="numeric"
                min={0}
                placeholder="e.g. 32990"
                value={price}
                onChange={(e) => setPrice(toPositiveInt(e.target.value))}
              />
              <InputField
                label="Store / Vendor"
                placeholder="e.g. Croma"
                value={store}
                onChange={(e) => setStore(e.target.value)}
              />
            </div>

            <InputField
              label="Serial number / Model ID"
              placeholder="e.g. SN-84920492"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
            />

            <TextAreaField
              label="Notes"
              rows={3}
              placeholder="e.g. Extended warranty coverage, technician contact, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        )}

        <ActionBar>
          <Button type="submit" disabled={!canSave}>
            {isEditing ? 'Save changes' : 'Save appliance'}
          </Button>
        </ActionBar>
      </form>

      {/* Sample scan result */}
      {isAiSheetOpen && (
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
      )}
    </div>
  );
};
