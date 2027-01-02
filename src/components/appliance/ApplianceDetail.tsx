import React, { useState } from 'react';
import { ArrowLeft, Calendar, Edit3, Trash2, Upload } from 'lucide-react';
import { Appliance, ApplianceStatus, ServiceRecord } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { formatDate, formatPrice, formatSpan, getTodayOffsetString } from '../../services/statusEngine';
import { ActionBar, Button, IconButton } from '../common/Button';
import { CoverRing } from '../common/CoverRing';
import { TextAreaField } from '../common/InputField';
import { ModalShell } from '../common/ModalShell';
import { OverflowMenu } from '../common/OverflowMenu';
import { StatusBadge } from '../common/StatusBadge';
import { DocumentCard } from './DocumentCard';

interface ApplianceDetailProps {
  appliance: Appliance;
  status: ApplianceStatus;
  onBack: () => void;
  onEdit: () => void;
  onMarkServiced: (date?: string, note?: string) => void;
  onAddServiceRecord: (record: ServiceRecord) => void;
  onAddDocument: (fileName: string) => void;
  onRemoveDocument: (fileName: string) => void;
  onDelete: () => void;
  onShowToast: (msg: string) => void;
}

export const ApplianceDetail: React.FC<ApplianceDetailProps> = ({
  appliance,
  status,
  onBack,
  onEdit,
  onMarkServiced,
  onAddServiceRecord: _onAddServiceRecord,
  onAddDocument,
  onRemoveDocument,
  onDelete,
  onShowToast,
}) => {
  const category = CATEGORIES[appliance.c] || CATEGORIES.other;
  const docs = appliance.docs || [];
  const isServiceLate = status.serviceDays !== null && status.serviceDays < 0;

  // Wheel roller date picker & notes bottom sheet state
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [sheetStep, setSheetStep] = useState<'date' | 'notes'>('date');
  const [pickerYear, setPickerYear] = useState<number>(() => new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState<number>(() => new Date().getMonth());
  const [pickerDay, setPickerDay] = useState<number>(() => new Date().getDate());
  const [serviceNote, setServiceNote] = useState<string>('');

  const MONTHS_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const maxDaysInPickerMonth = new Date(pickerYear, pickerMonth + 1, 0).getDate();
  const safePickerDay = Math.min(pickerDay, maxDaysInPickerMonth);

  const formatDayToIso = (year: number, monthIndex: number, day: number) => {
    const mm = String(monthIndex + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  };

  const pickedDate = formatDayToIso(pickerYear, pickerMonth, safePickerDay);
  const pickerError =
    pickedDate > getTodayOffsetString(0)
      ? "A completed service can't be in the future"
      : appliance.pd && pickedDate < appliance.pd
      ? `This is before you bought it (${formatDate(appliance.pd)})`
      : null;

  const handleFinalConfirm = () => {
    const isoDate = pickedDate;
    onMarkServiced(isoDate, serviceNote.trim() || undefined);
    setIsDatePickerOpen(false);
  };

  const history = appliance.serviceHistory || [];

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const alsoDeleted = [
    history.length > 0 && `${history.length} service ${history.length === 1 ? 'record' : 'records'}`,
    docs.length > 0 && `${docs.length} ${docs.length === 1 ? 'document' : 'documents'}`,
  ]
    .filter(Boolean)
    .join(' and ');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again after removing it
    if (!file) return;
    if (docs.includes(file.name)) {
      onShowToast(`${file.name} is already here`);
      return;
    }
    onAddDocument(file.name);
    onShowToast(`${file.name} added ✓`);
  };

  // Shown wherever a detail hasn't been added. Tapping it opens the edit form.
  const renderMissing = (label = 'Not added', onField = false) => (
    <button
      type="button"
      onClick={onEdit}
      className={`relative font-semibold underline underline-offset-4 after:absolute after:-inset-3 ${onField ? 'text-peri' : 'text-link'}`}
    >
      {label}
    </button>
  );

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: 'Purchased', value: appliance.pd ? formatDate(appliance.pd) : renderMissing() },
    { label: 'Price', value: appliance.p !== undefined ? formatPrice(appliance.p) : renderMissing() },
    { label: 'Serial number', value: appliance.sn || renderMissing() },
    { label: 'Store/Seller', value: appliance.s || renderMissing() },
  ];
  if (appliance.notes) facts.push({ label: 'Notes', value: appliance.notes });

  // One column of the date wheel: the value before, the chosen one, and the value after
  const renderWheel = (
    label: string,
    [before, chosen, after]: (string | number)[],
    onBefore: () => void,
    onAfter: () => void
  ) => {
    const step = 'flex h-12 w-full items-center justify-center text-body font-medium text-faint transition-colors hover:text-ink';
    return (
      <div role="group" aria-label={label} className="relative select-none text-center tabular-nums">
        <button type="button" onClick={onBefore} className={step}>
          {before}
        </button>
        <div className="flex h-14 items-center justify-center text-heading font-bold text-ink">{chosen}</div>
        <button type="button" onClick={onAfter} className={step}>
          {after}
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-ground pb-28">
      <div className="bg-field">
        <header className="flex items-center justify-between px-5 pt-4">
          <IconButton onField onClick={onBack} aria-label="Back">
            <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
          </IconButton>
          <OverflowMenu
            onField
            label="Appliance options"
            items={[
              { label: 'Edit', icon: Edit3, onSelect: onEdit },
              { label: 'Delete', icon: Trash2, onSelect: () => setIsDeleteOpen(true), destructive: true },
            ]}
          />
        </header>

        {/* The ring shows how much of the warranty is left */}
        <div className="-mt-5 flex flex-col items-center px-5 pb-7 text-center">
          <CoverRing appliance={appliance} status={status} size={196} strokeWidth={10} onField />
          <h1 className="mt-4 max-w-full text-display font-bold leading-tight tracking-tight text-field-ink break-words">
            {appliance.n}
          </h1>
          <p className="mt-0.5 text-body text-field-muted">
            {appliance.b ? `${appliance.b} · ${category.name}` : category.name}
          </p>
          <StatusBadge status={status.statusType} className="mt-3" />
          <p className="mt-3 text-body text-field-muted">
            {status.expiryDate === null || status.warrantyDays === null ? (
              <>Warranty: {renderMissing(appliance.pd ? 'Add warranty period' : 'Add purchase date', true)}</>
            ) : (
              <>
                {status.warrantyDays < 0 ? 'Warranty ended ' : 'Warranty till '}
                <b className="font-semibold text-field-ink">{formatDate(status.expiryDate)}</b>
                {status.warrantyDays < 0
                  ? `, ${formatSpan(status.warrantyDays)} ago`
                  : status.warrantyDays === 0
                  ? ', ends today'
                  : `, ${formatSpan(status.warrantyDays)} left`}
              </>
            )}
          </p>
        </div>
      </div>

      <div className="space-y-9 px-5 pt-6">
        <div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className={`rounded-[20px] p-4 ${isServiceLate ? 'bg-late-bg' : 'bg-fill'}`}>
              <p className="text-small text-muted">Next service</p>
              <p className="mt-1 text-title font-bold leading-snug text-ink">
                {status.nextServiceDate !== null ? formatDate(status.nextServiceDate) : renderMissing('Set interval')}
              </p>
              {status.serviceDays !== null && (
                <p className={`text-small font-semibold ${isServiceLate ? 'text-late' : 'text-muted'}`}>
                  {status.serviceDays < 0
                    ? `${formatSpan(status.serviceDays)} late`
                    : status.serviceDays === 0
                    ? 'Due today'
                    : `In ${formatSpan(status.serviceDays)}`}
                </p>
              )}
            </div>
            <div className="rounded-[20px] bg-fill p-4">
              <p className="text-small text-muted">Last serviced</p>
              <p className="mt-1 text-title font-bold leading-snug text-ink">
                {status.lastServiceDate ? formatDate(status.lastServiceDate) : 'Not yet'}
              </p>
            </div>
          </div>

          <dl className="mt-3 divide-y divide-line">
            {facts.map(({ label, value }) => (
              <div key={label} className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="flex-none text-body text-muted">{label}</dt>
                <dd className="min-w-0 text-right text-body font-semibold text-ink break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <section>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-title font-bold text-ink">Documents</h2>
              <p className="text-small text-muted">Invoices, warranties & manuals</p>
            </div>
            <label className="inline-flex h-11 flex-none items-center gap-2 rounded-full bg-fill px-4 text-small font-semibold text-ink transition hover:bg-fill-strong active:scale-95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-link">
              <Upload className="h-4 w-4" strokeWidth={2.2} />
              Upload
              <input type="file" accept="image/*,.pdf" className="sr-only" onChange={handleFileUpload} />
            </label>
          </div>

          {docs.length > 0 ? (
            <div className="mt-3.5 divide-y divide-line rounded-[20px] bg-fill">
              {docs.map((doc) => (
                <DocumentCard
                  key={doc}
                  fileName={doc}
                  appliance={appliance}
                  status={status}
                  onOpen={() => onShowToast('Only the file name is saved in this demo')}
                  onRemove={() => {
                    onRemoveDocument(doc);
                    onShowToast(`Removed ${doc}`);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-3.5 rounded-[20px] border-2 border-dashed border-line px-4 py-6 text-center">
              <p className="text-body font-semibold text-ink">No documents yet</p>
              <p className="mt-0.5 text-small text-muted">Tap Upload to add an invoice or warranty card</p>
            </div>
          )}
        </section>

        <section>
          <h2 className="text-title font-bold text-ink">Service history</h2>
          {history.length > 0 ? (
            <ol className="mt-4">
              {history.map((record, i) => (
                <li key={record.id} className="relative pb-6 pl-7 last:pb-0">
                  {/* A line joins each service to the one before it */}
                  {i < history.length - 1 && <span className="absolute -bottom-1 left-[6px] top-3 w-0.5 bg-line" />}
                  <span className="absolute left-0 top-[5px] h-3.5 w-3.5 rounded-full border-[3px] border-link bg-ground" />
                  <div className="flex items-baseline justify-between gap-3">
                    <b className="text-body font-semibold text-ink">{formatDate(record.date)}</b>
                    {record.cost ? <span className="text-body font-semibold text-ink">{formatPrice(record.cost)}</span> : null}
                  </div>
                  {record.technician && <p className="text-small text-muted">Technician: {record.technician}</p>}
                  {record.note && record.note.trim().length > 0 && (
                    <p className="text-small leading-relaxed text-muted break-words">{record.note}</p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-body text-muted">No services recorded yet.</p>
          )}
        </section>
      </div>

      <ActionBar>
        <Button
          onClick={() => {
            const today = new Date();
            setPickerYear(today.getFullYear());
            setPickerMonth(today.getMonth());
            setPickerDay(today.getDate());
            setServiceNote('');
            setSheetStep('date');
            setIsDatePickerOpen(true);
          }}
        >
          Add service details
        </Button>
      </ActionBar>

      {/* Two steps: pick the date, then check it and add a note */}
      <ModalShell
        isOpen={isDatePickerOpen}
        onClose={() => setIsDatePickerOpen(false)}
        type="drawer"
        title={sheetStep === 'date' ? 'Service date' : 'Service details'}
        subtitle={sheetStep === 'date' ? 'Select the date service was performed' : 'Review date and add optional notes'}
      >
        {sheetStep === 'date' ? (
          <>
            <div className="relative">
              <div className="absolute inset-x-0 top-12 h-14 rounded-[16px] bg-fill-strong" />
              <div className="grid grid-cols-3">
                {renderWheel(
                  'Year',
                  [pickerYear - 1, pickerYear, pickerYear + 1],
                  () => setPickerYear((y) => y - 1),
                  () => setPickerYear((y) => y + 1)
                )}
                {renderWheel(
                  'Month',
                  [MONTHS_SHORT[(pickerMonth + 11) % 12], MONTHS_SHORT[pickerMonth], MONTHS_SHORT[(pickerMonth + 1) % 12]],
                  () => setPickerMonth((m) => (m + 11) % 12),
                  () => setPickerMonth((m) => (m + 1) % 12)
                )}
                {renderWheel(
                  'Day',
                  [
                    safePickerDay > 1 ? safePickerDay - 1 : maxDaysInPickerMonth,
                    safePickerDay,
                    safePickerDay < maxDaysInPickerMonth ? safePickerDay + 1 : 1,
                  ],
                  () => setPickerDay((d) => (d > 1 ? d - 1 : maxDaysInPickerMonth)),
                  () => setPickerDay((d) => (d < maxDaysInPickerMonth ? d + 1 : 1))
                )}
              </div>
            </div>
            {pickerError && (
              <p role="alert" className="mt-3 text-center text-small font-semibold text-late">
                {pickerError}
              </p>
            )}
            <Button disabled={pickerError !== null} onClick={() => setSheetStep('notes')} className="mt-5">
              OK
            </Button>
          </>
        ) : (
          <>
            <p className="mb-1.5 text-small font-semibold text-ink">Service date</p>
            <button
              type="button"
              onClick={() => setSheetStep('date')}
              aria-label={`Change date, ${formatDate(pickedDate)}`}
              className="mb-4 flex h-[52px] w-full items-center justify-between rounded-[14px] bg-fill px-4 text-body font-semibold text-ink"
            >
              {formatDate(pickedDate)}
              <Calendar className="h-5 w-5 text-link" strokeWidth={2} />
            </button>
            <TextAreaField
              label="Notes (optional)"
              value={serviceNote}
              onChange={(e) => setServiceNote(e.target.value)}
              placeholder="e.g. Filter cleaned, refrigerant check, regular maintenance..."
              rows={3}
            />
            <Button onClick={handleFinalConfirm} className="mt-5">
              Save service details
            </Button>
          </>
        )}
        <Button variant="text" onClick={() => setIsDatePickerOpen(false)} className="mt-1">
          Cancel
        </Button>
      </ModalShell>

      <ModalShell
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title={`Delete ${appliance.n}?`}
        subtitle={alsoDeleted ? `This also deletes its ${alsoDeleted}.` : 'This removes it from your appliances.'}
      >
        <Button variant="danger" onClick={onDelete}>
          Delete
        </Button>
        <Button variant="text" onClick={() => setIsDeleteOpen(false)} className="mt-1">
          Keep it
        </Button>
      </ModalShell>
    </div>
  );
};
