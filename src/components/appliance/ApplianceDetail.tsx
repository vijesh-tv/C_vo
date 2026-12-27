import React, { useState } from 'react';
import { ArrowLeft, Calendar, Edit3, Trash2, Upload, X } from 'lucide-react';
import { Appliance, ApplianceStatus, ServiceRecord } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { formatDate, formatPrice, formatSpan, getTodayOffsetString } from '../../services/statusEngine';
import { ModalShell } from '../common/ModalShell';
import { CategoryIcon } from '../common/CategoryIcon';
import { SamsungFridgeIllustration } from './SamsungFridgeIllustration';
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
  const renderMissing = (label = 'Not added') => (
    <button
      type="button"
      onClick={onEdit}
      className="font-semibold text-[#4A6FA5] dark:text-[#B4C2FF] underline underline-offset-2 decoration-dotted cursor-pointer"
    >
      {label}
    </button>
  );

  return (
    <div className="relative min-h-screen pb-32 bg-[#F4F3F0] dark:bg-[#0D111E] overflow-hidden font-sans">
      {/* Ambient Lighting Blooms (light mode only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0 dark:hidden">
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#EAE8E2]/60 to-[#E1DED8]/30 blur-3xl" />
        <div className="absolute top-96 -left-20 w-72 h-72 rounded-full bg-gradient-to-tr from-[#E6E4DE]/50 to-[#EAE9E4]/30 blur-3xl" />
      </div>

      {/* Dark mode exact Warm Lamp Light ambient background */}
      <div
        className="absolute inset-0 pointer-events-none select-none z-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(ellipse 480px 360px at 15% 0, rgba(227, 169, 63, 0.12), rgba(227, 169, 63, 0)), #0D111E',
        }}
      />

      {/* Top Navigation Bar with Back and Edit */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 pt-5 pb-3 backdrop-blur-xl bg-[#F4F3F0]/80 dark:bg-[#0D111E]/90 border-b border-black/5 dark:border-white/[0.07] transition-colors">
        <button
          onClick={onBack}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.08] shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} />
        </button>

        <h1 className="text-title font-bold tracking-tight text-slate-900 dark:text-[#F0F3FA]">
          Appliance details
        </h1>

        <button
          onClick={onEdit}
          aria-label="Edit appliance"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 dark:bg-[#171C30] backdrop-blur-xl border border-white/85 dark:border-white/[0.08] shadow-[0_4px_16px_rgba(35,28,20,0.06)] dark:shadow-none text-slate-800 dark:text-[#F0F3FA] hover:bg-white dark:hover:bg-[#1C223A] transition-all active:scale-95 cursor-pointer"
        >
          <Edit3 className="h-4.5 w-4.5" strokeWidth={2} />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="relative z-10 px-6 pt-5">
        {/* Title & Brand Header with Status Chip */}
        <div>
          <h1 className="text-heading font-extrabold tracking-tight text-slate-950 dark:text-[#F0F3FA] leading-tight">
            {appliance.n}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <p className="text-body font-semibold text-slate-700 dark:text-[#A6AFC8]">
              {appliance.b ? `${appliance.b} · ${category.name}` : category.name}
            </p>

            {/* System Status Tag */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-caption font-bold tracking-wide shrink-0 border ${
                status.statusType === 'Overdue' || status.statusType === 'Expired'
                  ? 'bg-[#F7E0D9] dark:bg-[rgba(255,125,115,.16)] text-[#B3402D] dark:text-[#FFA39B] border-[#B3402D]/25 dark:border-transparent'
                  : status.statusType === 'Due soon'
                  ? 'bg-[#F6EAD0] dark:bg-[rgba(245,194,107,.15)] text-[#9A6417] dark:text-[#F6C873] border-[#9A6417]/25 dark:border-transparent'
                  : status.statusType === 'All good'
                  ? 'bg-[#E7EFE4] dark:bg-[rgba(120,214,160,.14)] text-[#4C7A5A] dark:text-[#86DBA8] border-[#4C7A5A]/25 dark:border-transparent'
                  : 'bg-[#E4E8F0] dark:bg-[#252C47] text-slate-700 dark:text-[#C9D0E8] border-slate-300/80 dark:border-transparent'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  status.statusType === 'Overdue' || status.statusType === 'Expired'
                    ? 'bg-[#B3402D] dark:bg-[#FFA39B]'
                    : status.statusType === 'Due soon'
                    ? 'bg-[#9A6417] dark:bg-[#F6C873]'
                    : status.statusType === 'All good'
                    ? 'bg-[#4C7A5A] dark:bg-[#86DBA8]'
                    : 'bg-slate-500 dark:bg-[#C9D0E8]'
                }`}
              />
              <span>{status.statusType}</span>
            </span>
          </div>
        </div>

        {/* Warranty Status Row (Text kept together) */}
        <div className="mt-5 text-body text-slate-900 dark:text-[#A6AFC8] font-normal">
          {status.expiryDate === null || status.warrantyDays === null ? (
            <>Warranty: {renderMissing(appliance.pd ? 'Add warranty period' : 'Add purchase date')}</>
          ) : (
            <>
              {status.warrantyDays < 0 ? 'Warranty ended ' : 'Warranty till '}
              <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">{formatDate(status.expiryDate)}</span>
              <span className="text-slate-600 dark:text-[#8E98B4] font-medium">
                {status.warrantyDays < 0
                  ? `, ${formatSpan(status.warrantyDays)} ago`
                  : status.warrantyDays === 0
                  ? ', ends today'
                  : `, ${formatSpan(status.warrantyDays)} left`}
              </span>
            </>
          )}
        </div>

        {/* Two-Column Middle Section: Appliance Product Visual (Left) & Service Milestones (Right) */}
        <div className="mt-7 grid grid-cols-12 gap-5 items-start">
          {/* Left Column: Appliance Visual Card */}
          <div className="col-span-6 sm:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[190px] px-1 py-2 flex items-center justify-center">
              {appliance.c === 'fridge' ? (
                <SamsungFridgeIllustration className="w-full h-auto drop-shadow-[0_16px_28px_rgba(0,0,0,0.18)]" />
              ) : (
                <div className="flex h-44 w-full items-center justify-center rounded-[24px] bg-[#EAE7DF] dark:bg-[#252C47] border border-[#DEDACF]/70 dark:border-transparent text-slate-900 dark:text-[#C9D0E8] shadow-inner">
                  <CategoryIcon category={appliance.c} className="h-16 w-16" strokeWidth={1.6} />
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Timeline Dates */}
          <div className="col-span-6 sm:col-span-7 flex flex-col justify-center pl-1 sm:pl-4 space-y-5 pt-1">
            {/* Next Service Date */}
            <div>
              <div className="text-small font-normal text-slate-600 dark:text-[#8E98B4]">
                Next service:
              </div>
              <div className="text-body font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {status.nextServiceDate !== null ? formatDate(status.nextServiceDate) : renderMissing('Set interval')}
              </div>
              {status.serviceDays !== null && (
                <div
                  className={`text-small font-medium mt-0.5 ${
                    status.serviceDays < 0
                      ? 'text-[#B3402D] dark:text-[#FFA39B]'
                      : 'text-slate-500 dark:text-[#8E98B4]'
                  }`}
                >
                  {status.serviceDays < 0
                    ? `${formatSpan(status.serviceDays)} late`
                    : status.serviceDays === 0
                    ? 'Due today'
                    : `In ${formatSpan(status.serviceDays)}`}
                </div>
              )}
            </div>

            {/* Last Serviced Date */}
            <div>
              <div className="text-small font-normal text-slate-600 dark:text-[#8E98B4]">
                Last serviced:
              </div>
              <div className="text-body font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {status.lastServiceDate ? formatDate(status.lastServiceDate) : 'Not yet'}
              </div>
            </div>

            {/* Purchased Date */}
            <div>
              <div className="text-small font-normal text-slate-600 dark:text-[#8E98B4]">
                Purchased:
              </div>
              <div className="text-body font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {appliance.pd ? formatDate(appliance.pd) : renderMissing()}
              </div>
            </div>
          </div>
        </div>

        {/* Specifications List (Clean layout matching screenshot) */}
        <div className="mt-8 space-y-3.5 text-body">
          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Price: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.p !== undefined ? formatPrice(appliance.p) : renderMissing()}
            </span>
          </div>

          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Serial number: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.sn || renderMissing()}
            </span>
          </div>

          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Store/Seller: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.s || renderMissing()}
            </span>
          </div>

          {appliance.notes && (
            <div>
              <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Notes: </span>
              <span className="font-medium text-slate-900 dark:text-[#F0F3FA]">
                {appliance.notes}
              </span>
            </div>
          )}
        </div>

        {/* Documents Section Header & Add Action */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-title font-bold text-slate-950 dark:text-[#F0F3FA] tracking-tight leading-tight">
                Documents
              </h2>
              <p className="text-caption font-medium text-slate-500 dark:text-[#8E98B4] mt-0.5">
                Invoices, warranties & manuals
              </p>
            </div>

            <label className="cursor-pointer inline-flex">
              <div className="inline-flex items-center gap-1.5 h-[32px] sm:h-[34px] px-3.5 rounded-full font-bold text-small tracking-tight text-white dark:text-[#0D111E] bg-[#1F2A44] hover:bg-[#151D30] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] shadow-[0_2px_10px_rgba(31,42,68,0.18)] dark:shadow-[0_2px_12px_rgba(180,194,255,0.22)] transition-all active:scale-95 cursor-pointer">
                <Upload className="h-3.5 w-3.5" strokeWidth={2.4} />
                <span>Upload</span>
              </div>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-3.5">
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

            {docs.length === 0 && (
              <div className="col-span-2 py-6 px-4 text-center rounded-[20px] bg-[#EEF2F6]/60 dark:bg-[#171C30]/60 border border-dashed border-slate-300 dark:border-white/10">
                <p className="text-small font-semibold text-slate-600 dark:text-[#A6AFC8]">No documents yet</p>
                <p className="text-caption text-slate-500 dark:text-[#8E98B4] mt-0.5">
                  Tap Upload to add an invoice or warranty card
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Service History Header & List */}
        <div className="mt-10 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-title font-bold text-slate-950 dark:text-[#F0F3FA] tracking-tight">
              Service history
            </h2>
          </div>

          {/* Service History Content - Permanently Opened */}
          <div className="mt-4 rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] p-4.5 space-y-3.5 shadow-none">
            {history.length > 0 ? (
              <div className="divide-y divide-black/5 dark:divide-white/[0.07]">
                {history.map((record) => (
                  <div key={record.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-small">
                      <b className="font-bold text-slate-900 dark:text-[#F0F3FA]">
                        {formatDate(record.date)}
                      </b>
                      {record.cost ? (
                        <span className="font-bold text-[#4C7A5A] dark:text-[#86DBA8]">
                          {formatPrice(record.cost)}
                        </span>
                      ) : null}
                    </div>
                    {record.technician && (
                      <p className="mt-0.5 text-caption font-medium text-slate-600 dark:text-[#A6AFC8]">
                        Technician: {record.technician}
                      </p>
                    )}
                    {record.note && record.note.trim().length > 0 && (
                      <p
                        className="mt-0.5 text-caption text-slate-500 dark:text-[#8E98B4] truncate"
                        title={record.note}
                      >
                        {record.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-small font-medium text-slate-500 dark:text-[#A6AFC8] py-3">
                No services recorded yet.
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsDeleteOpen(true)}
          className="mx-auto flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-small font-bold text-[#B3402D] dark:text-[#FFA39B] hover:bg-[#F7E0D9]/60 dark:hover:bg-[rgba(255,125,115,.1)] transition-colors"
        >
          <Trash2 className="h-4 w-4" strokeWidth={2} />
          Delete appliance
        </button>

        {/* Fixed Bottom Bar / Sticky CTA Add service details Button */}
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-md px-6 pt-3 pb-5 bg-gradient-to-t from-[#F4F3F0] via-[#F4F3F0]/95 to-transparent dark:from-[#0D111E] dark:via-[#0D111E]/95 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              const today = new Date();
              setPickerYear(today.getFullYear());
              setPickerMonth(today.getMonth());
              setPickerDay(today.getDate());
              setServiceNote('');
              setSheetStep('date');
              setIsDatePickerOpen(true);
            }}
            className="flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-body tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
          >
            <span>Add service details</span>
          </button>
        </div>
      </div>

      {/* Date Picker & Service Notes Bottom Sheet */}
      {isDatePickerOpen && (
        <>
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs animate-in fade-in duration-200 cursor-pointer"
            onClick={() => setIsDatePickerOpen(false)}
          />

          {/* Compact Bottom sheet content - fits snugly in app width */}
          <div className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md rounded-t-[32px] bg-white dark:bg-[#171C30] border-t border-black/10 dark:border-white/[0.08] shadow-[0_-12px_40px_rgba(0,0,0,0.25)] p-6 pt-4 pb-7 animate-in slide-in-from-bottom duration-300">
            {/* Grab handle indicator */}
            <div className="mx-auto mb-3.5 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-[#252C47]" />

            {sheetStep === 'date' ? (
              /* Step 1: Roller Wheel Date Picker */
              <div className="animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/5 dark:border-white/[0.08]">
                  <div>
                    <h3 className="text-left font-bold text-title text-slate-900 dark:text-[#F0F3FA] leading-tight">
                      Service date
                    </h3>
                    <p className="text-left text-caption text-slate-500 dark:text-[#A6AFC8] mt-0.5">
                      Select the date service was performed
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-[#252C47] dark:hover:text-[#F0F3FA] transition-colors cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* 3-Column Roller Picker (Year | Month | Day) */}
                <div className="relative py-1">
                  {/* Subtle highlight row background across the 3 columns */}
                  <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-12 rounded-xl bg-slate-100/70 dark:bg-[#252C47] pointer-events-none border-y border-slate-200/80 dark:border-white/[0.07]" />

                  <div className="grid grid-cols-3 gap-2 relative z-10 text-center">
                    {/* Column 1: Year */}
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setPickerYear((y) => y - 1)}
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {pickerYear - 1}
                      </button>

                      <div className="h-12 flex items-center justify-center text-heading font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {pickerYear}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPickerYear((y) => y + 1)}
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {pickerYear + 1}
                      </button>
                    </div>

                    {/* Column 2: Month */}
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setPickerMonth((m) => (m + 11) % 12)}
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {MONTHS_SHORT[(pickerMonth + 11) % 12]}
                      </button>

                      <div className="h-12 flex items-center justify-center text-heading font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {MONTHS_SHORT[pickerMonth]}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPickerMonth((m) => (m + 1) % 12)}
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {MONTHS_SHORT[(pickerMonth + 1) % 12]}
                      </button>
                    </div>

                    {/* Column 3: Day */}
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() =>
                          setPickerDay((d) => (d > 1 ? d - 1 : maxDaysInPickerMonth))
                        }
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {safePickerDay > 1 ? safePickerDay - 1 : maxDaysInPickerMonth}
                      </button>

                      <div className="h-12 flex items-center justify-center text-heading font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {safePickerDay}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPickerDay((d) => (d < maxDaysInPickerMonth ? d + 1 : 1))
                        }
                        className="h-10 flex items-center justify-center text-body font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {safePickerDay < maxDaysInPickerMonth ? safePickerDay + 1 : 1}
                      </button>
                    </div>
                  </div>
                </div>

                {pickerError && (
                  <p role="alert" className="mt-3 text-center text-small font-semibold text-[#B3402D] dark:text-[#FFA39B]">
                    {pickerError}
                  </p>
                )}

                {/* OK Action Button */}
                <button
                  type="button"
                  disabled={pickerError !== null}
                  onClick={() => setSheetStep('notes')}
                  className="flex h-[44px] w-full items-center justify-center rounded-full font-bold text-body tracking-tight text-white bg-[#1F2A44] hover:bg-[#182136] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed mt-6 border-0"
                >
                  OK
                </button>

                {/* Cancel Link */}
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(false)}
                  className="w-full text-center text-small font-semibold text-slate-500 hover:text-slate-800 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] pt-3 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              /* Step 2: Show Selected Date & Optional Notes */
              <div className="animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/[0.08]">
                  <div>
                    <h3 className="font-bold text-title text-slate-900 dark:text-[#F0F3FA] leading-tight">
                      Service details
                    </h3>
                    <p className="text-caption text-slate-500 dark:text-[#A6AFC8] mt-0.5">
                      Review date and add optional notes
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-[#252C47] dark:hover:text-[#F0F3FA] transition-colors cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Selected Date Input Field */}
                <div className="mt-4 space-y-1.5">
                  <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Service Date
                  </label>
                  <div
                    onClick={() => setSheetStep('date')}
                    className="flex h-[46px] w-full items-center justify-between rounded-[14px] border px-3.5 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] cursor-pointer hover:border-slate-300 dark:hover:border-white/20 transition-all shadow-xs"
                  >
                    <span className="text-body font-semibold text-slate-900 dark:text-[#F0F3FA]">
                      {formatDate(pickedDate)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSheetStep('date');
                      }}
                      aria-label="Change date"
                      title="Change date"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:text-slate-900 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Calendar className="h-4.5 w-4.5" strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                {/* Optional Service Notes */}
                <div className="mt-4 space-y-1.5">
                  <label className="block text-caption font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Notes <span className="font-normal normal-case tracking-normal text-slate-400 dark:text-[#8E98B4]">(Optional)</span>
                  </label>
                  <textarea
                    value={serviceNote}
                    onChange={(e) => setServiceNote(e.target.value)}
                    placeholder="e.g. Filter cleaned, refrigerant check, regular maintenance..."
                    rows={3}
                    className="w-full resize-none rounded-[14px] p-3.5 text-body font-medium border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162A] text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796] focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 transition-all"
                  />
                </div>

                {/* Save Service Details Action Button */}
                <button
                  type="button"
                  onClick={handleFinalConfirm}
                  className="flex h-[44px] w-full rounded-full font-bold text-body tracking-tight text-white bg-[#1F2A44] hover:bg-[#182136] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] transition-all active:scale-[0.98] items-center justify-center cursor-pointer mt-5 border-0"
                >
                  <span>Save service details</span>
                </button>

                {/* Cancel / Back Link */}
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(false)}
                  className="w-full text-center text-small font-semibold text-slate-500 hover:text-slate-800 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] pt-2.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </>
      )}

      <ModalShell
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        maxWidth="max-w-[390px]"
        title={`Delete ${appliance.n}?`}
      >
        <p className="-mt-2 text-small leading-relaxed text-slate-600 dark:text-[#A6AFC8]">
          {alsoDeleted ? `This also deletes its ${alsoDeleted}.` : 'This removes it from your appliances.'}
        </p>
        <button
          type="button"
          onClick={onDelete}
          className="mt-5 flex h-[44px] w-full cursor-pointer items-center justify-center rounded-full border-0 text-body font-bold tracking-tight transition-all active:scale-[0.98] bg-[#B3402D] hover:bg-[#9A3525] text-white dark:bg-[#FFA39B] dark:hover:bg-[#FFB5AE] dark:text-[#0D111E]"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={() => setIsDeleteOpen(false)}
          className="mt-1 h-11 w-full cursor-pointer text-small font-semibold text-slate-600 hover:text-slate-900 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA]"
        >
          Keep it
        </button>
      </ModalShell>
    </div>
  );
};
