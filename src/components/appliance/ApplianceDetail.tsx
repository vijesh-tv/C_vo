import React, { useState } from 'react';
import {
  ArrowLeft,
  Edit3,
  Upload,
  ChevronDown,
  ChevronUp,
  FileText,
  Image as ImageIcon,
  Wrench,
  MoreVertical,
  ExternalLink,
  ArrowUpRight,
  Eye,
  Download,
  Trash2,
  X,
  Calendar,
} from 'lucide-react';
import { Appliance, ApplianceStatus, ServiceRecord } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { formatDate, getDaysDiff, getTodayOffsetString } from '../../services/statusEngine';
import { CategoryIcon } from '../common/CategoryIcon';
import { SamsungFridgeIllustration } from './SamsungFridgeIllustration';

interface ApplianceDetailProps {
  appliance: Appliance;
  status: ApplianceStatus;
  onBack: () => void;
  onEdit: () => void;
  onMarkServiced: (date?: string, note?: string) => void;
  onAddServiceRecord: (record: ServiceRecord) => void;
  onAddDocument: (fileName: string) => void;
  onShowToast: (msg: string) => void;
}

export const ApplianceDetail: React.FC<ApplianceDetailProps> = ({
  appliance,
  status,
  onBack,
  onEdit,
  onMarkServiced,
  onAddServiceRecord,
  onAddDocument,
  onShowToast,
}) => {
  const category = CATEGORIES[appliance.c] || CATEGORIES.other;
  const isSamsungFridge =
    appliance.c === 'fridge' ||
    (appliance.b && appliance.b.toLowerCase().includes('samsung')) ||
    appliance.n.toLowerCase().includes('samsung');

  const [activeDocMenu, setActiveDocMenu] = useState<'invoice' | 'warranty' | null>(null);
  const [deletedDocs, setDeletedDocs] = useState<string[]>([]);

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

  const handleFinalConfirm = () => {
    const isoDate = formatDayToIso(pickerYear, pickerMonth, safePickerDay);
    onMarkServiced(isoDate, serviceNote.trim() || undefined);
    setIsDatePickerOpen(false);
  };

  const handleDocAction = (action: 'view' | 'download' | 'delete', docType: 'invoice' | 'warranty') => {
    setActiveDocMenu(null);
    const docTitle = docType === 'invoice' ? 'invoice.pdf' : 'warranty card.pdf';
    if (action === 'view') {
      onShowToast(`Viewing ${docTitle}`);
    } else if (action === 'download') {
      onShowToast(`Downloading ${docTitle}`);
    } else if (action === 'delete') {
      setDeletedDocs((prev) => [...prev, docType]);
      onShowToast(`Deleted ${docTitle}`);
    }
  };

  const history = appliance.serviceHistory || [];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddDocument(file.name);
      onShowToast(`Document "${file.name}" added ✓`);
    }
  };

  // Helper for warranty days remaining
  const warrantyDays = status.expiryDate ? getDaysDiff(status.expiryDate) : null;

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

        <h1 className="text-[17px] font-bold tracking-tight text-slate-900 dark:text-[#F0F3FA]">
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
          <h1 className="text-[22px] sm:text-[24px] font-extrabold tracking-tight text-slate-950 dark:text-[#F0F3FA] leading-tight">
            {isSamsungFridge ? '253L Double Door' : appliance.n}
          </h1>

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <p className="text-[14px] font-semibold text-slate-700 dark:text-[#A6AFC8]">
              {category.name} , {appliance.b || 'Samsung'}
            </p>

            {/* System Status Tag */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide shrink-0 border ${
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
        <div className="mt-5 text-[15px] text-slate-900 dark:text-[#A6AFC8] font-normal">
          Warranty till{' '}
          <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
            {status.expiryDate ? formatDate(status.expiryDate) : '11 Apr 2029'}
          </span>
          <span className="text-slate-600 dark:text-[#8E98B4] font-medium">
            {warrantyDays !== null ? (
              warrantyDays < 0 ? (
                ', Expired'
              ) : (
                `, ${warrantyDays} days left`
              )
            ) : (
              ', 914 days left'
            )}
          </span>
        </div>

        {/* Two-Column Middle Section: Appliance Product Visual (Left) & Service Milestones (Right) */}
        <div className="mt-7 grid grid-cols-12 gap-5 items-start">
          {/* Left Column: Appliance Visual Card */}
          <div className="col-span-6 sm:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[190px] px-1 py-2 flex items-center justify-center">
              {isSamsungFridge ? (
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
              <div className="text-[13.5px] font-normal text-slate-600 dark:text-[#8E98B4]">
                Next service:
              </div>
              <div className="text-[15px] font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {status.nextServiceDate ? formatDate(status.nextServiceDate) : '10 Apr 2029'}
              </div>
            </div>

            {/* Last Serviced Date */}
            <div>
              <div className="text-[13.5px] font-normal text-slate-600 dark:text-[#8E98B4]">
                Last serviced:
              </div>
              <div className="text-[15px] font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {appliance.ls ? formatDate(appliance.ls) : '10 Apr 2029'}
              </div>
            </div>

            {/* Purchased Date */}
            <div>
              <div className="text-[13.5px] font-normal text-slate-600 dark:text-[#8E98B4]">
                Purchased:
              </div>
              <div className="text-[15px] font-bold text-slate-950 dark:text-[#F0F3FA] mt-0.5 leading-snug">
                {appliance.pd ? formatDate(appliance.pd) : '10 Apr 2029'}
              </div>
            </div>
          </div>
        </div>

        {/* Specifications List (Clean layout matching screenshot) */}
        <div className="mt-8 space-y-3.5 text-[15px]">
          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Price: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.p ? appliance.p.toLocaleString('en-IN') : '34555'}
            </span>
          </div>

          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Serial number: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.sn || 'FGGT4456FF'}
            </span>
          </div>

          <div>
            <span className="text-slate-700 dark:text-[#A6AFC8] font-normal">Store/Seller: </span>
            <span className="font-bold text-slate-950 dark:text-[#F0F3FA]">
              {appliance.s || 'Reliance'}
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
              <h2 className="text-[18px] sm:text-[20px] font-bold text-slate-950 dark:text-[#F0F3FA] tracking-tight leading-tight">
                Documents
              </h2>
              <p className="text-[12px] font-medium text-slate-500 dark:text-[#8E98B4] mt-0.5">
                Invoices, warranties & manuals
              </p>
            </div>

            <label className="cursor-pointer inline-flex">
              <div className="inline-flex items-center gap-1.5 h-[32px] sm:h-[34px] px-3.5 rounded-full font-bold text-[13px] tracking-tight text-white dark:text-[#0D111E] bg-[#1F2A44] hover:bg-[#151D30] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] shadow-[0_2px_10px_rgba(31,42,68,0.18)] dark:shadow-[0_2px_12px_rgba(180,194,255,0.22)] transition-all active:scale-95 cursor-pointer">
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

          {/* Google Drive UI styled Liquid Glass Document Cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-3.5">
            {/* Card 1: invoice (Google Drive Liquid Glass square style) */}
            {!deletedDocs.includes('invoice') && (
              <div
                onClick={() => onShowToast('Opening invoice.pdf')}
                className="group/doc cursor-pointer rounded-[22px] bg-[#EEF2F6]/90 dark:bg-[#171C30] backdrop-blur-2xl border border-white/80 dark:border-white/[0.07] p-2 transition-all hover:bg-white/95 dark:hover:bg-[#1C223A] active:scale-[0.98] flex flex-col aspect-square w-full min-h-0 select-none gap-2 relative shadow-none"
              >
                {/* Top Header: Solid Red Square PDF Badge, Title 'invoice', 3-dots menu */}
                <div className="flex items-center justify-between gap-1.5 flex-none min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                    {/* Google Drive Red PDF badge */}
                    <div className="flex h-5 w-5 flex-none items-center justify-center rounded-[5px] bg-[#EA4335] text-white shadow-xs">
                      <span className="text-[7.5px] font-black tracking-tight leading-none">PDF</span>
                    </div>
                    <span className="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 dark:text-[#F0F3FA] truncate">
                      invoice
                    </span>
                  </div>

                  {/* 3-dots Menu Button & Dropdown */}
                  <div className="relative flex-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDocMenu(activeDocMenu === 'invoice' ? null : 'invoice');
                      }}
                      className="flex-none -mr-0.5 p-1 rounded-full text-slate-600 hover:text-slate-950 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      aria-label="Document options"
                    >
                      <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>

                    {activeDocMenu === 'invoice' && (
                      <>
                        <div
                          className="fixed inset-0 z-30 cursor-default"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDocMenu(null);
                          }}
                        />
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-1.5 w-32 rounded-[14px] bg-white dark:bg-[#171C30] border border-black/10 dark:border-white/[0.08] shadow-xl p-1 z-40 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            type="button"
                            onClick={() => handleDocAction('view', 'invoice')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-slate-800 dark:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-[#252C47] transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-[#A6AFC8]" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDocAction('download', 'invoice')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-slate-800 dark:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-[#252C47] transition-colors cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-slate-500 dark:text-[#A6AFC8]" />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDocAction('delete', 'invoice')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-red-600 dark:text-[#FFA39B] hover:bg-red-50 dark:hover:bg-[rgba(255,125,115,.1)] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-500 dark:text-[#FFA39B]" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Realistic Miniature Invoice Document Preview */}
                <div className="w-full flex-1 min-h-0 rounded-[12px] bg-white dark:bg-[#11162A] p-2 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-none border border-slate-200/80 dark:border-white/[0.08] text-[6.5px] leading-tight text-slate-600 dark:text-[#A6AFC8] font-sans overflow-hidden flex flex-col justify-between">
                  {/* Invoice Top Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1">
                    <div>
                      <div className="font-extrabold text-[7px] sm:text-[7.5px] tracking-wide text-slate-900 dark:text-[#F0F3FA] uppercase">
                        TAX INVOICE
                      </div>
                      <div className="text-[5.5px] sm:text-[6px] text-slate-500 dark:text-[#8E98B4]">#INV-84920</div>
                    </div>
                    <div className="text-[5.5px] sm:text-[6px] font-semibold text-emerald-600 dark:text-[#86DBA8] bg-emerald-50 dark:bg-[rgba(120,214,160,.14)] px-1 py-0.5 rounded">
                      PAID
                    </div>
                  </div>

                  {/* Invoice Items summary */}
                  <div className="space-y-1 py-0.5">
                    <div className="flex justify-between items-center text-[6px] sm:text-[6.5px]">
                      <span className="font-medium text-slate-800 dark:text-[#C9D0E8] truncate pr-1">
                        {appliance.n || 'Appliance Unit'}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-[#F0F3FA] flex-none">
                        {appliance.p ? `₹${appliance.p.toLocaleString()}` : '₹34,990'}
                      </span>
                    </div>
                    <div className="flex justify-between text-[5.5px] text-slate-500 dark:text-[#8E98B4]">
                      <span>Store: {appliance.s || 'Authorized Dealer'}</span>
                      <span>Qty: 1</span>
                    </div>
                  </div>

                  {/* Total & Barcode bottom footer */}
                  <div className="pt-1 border-t border-dashed border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                    <div className="flex gap-0.5 items-end h-2.5">
                      <span className="w-[1.5px] h-2.5 bg-slate-800 dark:bg-slate-300 inline-block" />
                      <span className="w-[1px] h-2 bg-slate-800 dark:bg-slate-300 inline-block" />
                      <span className="w-[2px] h-2.5 bg-slate-800 dark:bg-slate-300 inline-block" />
                      <span className="w-[1px] h-1.5 bg-slate-800 dark:bg-slate-300 inline-block" />
                      <span className="w-[1.5px] h-2 bg-slate-800 dark:bg-slate-300 inline-block" />
                      <span className="w-[2px] h-2.5 bg-slate-800 dark:bg-slate-300 inline-block" />
                    </div>
                    <span className="font-extrabold text-[6.5px] sm:text-[7px] text-slate-950 dark:text-[#F0F3FA]">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Card 2: warranty card (Google Drive Liquid Glass square style) */}
            {!deletedDocs.includes('warranty') && (
              <div
                onClick={() => onShowToast('Opening warranty card.pdf')}
                className="group/doc cursor-pointer rounded-[22px] bg-[#EEF2F6]/90 dark:bg-[#171C30] backdrop-blur-2xl border border-white/80 dark:border-white/[0.07] p-2 transition-all hover:bg-white/95 dark:hover:bg-[#1C223A] active:scale-[0.98] flex flex-col aspect-square w-full min-h-0 select-none gap-2 relative shadow-none"
              >
                {/* Top Header: Solid Red Square PDF Badge, Title 'warranty card', 3-dots menu */}
                <div className="flex items-center justify-between gap-1.5 flex-none min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
                    {/* Google Drive Red PDF badge */}
                    <div className="flex h-5 w-5 flex-none items-center justify-center rounded-[5px] bg-[#EA4335] text-white shadow-xs">
                      <span className="text-[7.5px] font-black tracking-tight leading-none">PDF</span>
                    </div>
                    <span className="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 dark:text-[#F0F3FA] truncate">
                      warranty card
                    </span>
                  </div>

                  {/* 3-dots Menu Button & Dropdown */}
                  <div className="relative flex-none">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDocMenu(activeDocMenu === 'warranty' ? null : 'warranty');
                      }}
                      className="flex-none -mr-0.5 p-1 rounded-full text-slate-600 hover:text-slate-950 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                      aria-label="Document options"
                    >
                      <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </button>

                    {activeDocMenu === 'warranty' && (
                      <>
                        <div
                          className="fixed inset-0 z-30 cursor-default"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDocMenu(null);
                          }}
                        />
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 top-full mt-1.5 w-32 rounded-[14px] bg-white dark:bg-[#171C30] border border-black/10 dark:border-white/[0.08] shadow-xl p-1 z-40 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100"
                        >
                          <button
                            type="button"
                            onClick={() => handleDocAction('view', 'warranty')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-slate-800 dark:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-[#252C47] transition-colors cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500 dark:text-[#A6AFC8]" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDocAction('download', 'warranty')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-slate-800 dark:text-[#F0F3FA] hover:bg-slate-100 dark:hover:bg-[#252C47] transition-colors cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-slate-500 dark:text-[#A6AFC8]" />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDocAction('delete', 'warranty')}
                            className="flex w-full items-center gap-2 px-2.5 py-1.5 rounded-[10px] text-[12px] font-medium text-red-600 dark:text-[#FFA39B] hover:bg-red-50 dark:hover:bg-[rgba(255,125,115,.1)] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-500 dark:text-[#FFA39B]" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Realistic Miniature Warranty Certificate Document Preview */}
                <div className="w-full flex-1 min-h-0 rounded-[12px] bg-white dark:bg-[#11162A] p-2 shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-none border border-slate-200/80 dark:border-white/[0.08] text-[6.5px] leading-tight text-slate-600 dark:text-[#A6AFC8] font-sans overflow-hidden flex flex-col justify-between">
                  {/* Warranty Top Header */}
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1">
                    <div>
                      <div className="font-extrabold text-[7px] sm:text-[7.5px] tracking-wide text-blue-900 dark:text-[#B4C2FF] uppercase">
                        WARRANTY
                      </div>
                      <div className="text-[5.5px] sm:text-[6px] text-slate-500 dark:text-[#8E98B4]">Certificate of Cover</div>
                    </div>
                    <div className="text-[5.5px] sm:text-[6px] font-bold text-amber-700 dark:text-[#F6C873] bg-amber-50 dark:bg-[rgba(245,194,107,.15)] px-1 py-0.5 rounded border border-amber-200/50 dark:border-transparent">
                      {appliance.w ? `${appliance.w} Mo` : '24 Mo'}
                    </div>
                  </div>

                  {/* Serial & Coverage Details */}
                  <div className="space-y-1 py-0.5">
                    <div className="flex justify-between items-center text-[6px] sm:text-[6.5px]">
                      <span className="font-medium text-slate-700 dark:text-[#C9D0E8]">Model ID:</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-[#F0F3FA] truncate pl-1">
                        {appliance.sn || 'SN-7840192A'}
                      </span>
                    </div>
                    <div className="text-[5.5px] text-slate-500 dark:text-[#8E98B4] truncate">
                      Comprehensive parts & labor warranty
                    </div>
                  </div>

                  {/* Official Stamp & Security Seal */}
                  <div className="pt-1 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                    <span className="text-[5.5px] text-slate-500 dark:text-[#8E98B4] uppercase font-semibold">
                      Authorized Seal
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full border border-blue-600 dark:border-[#B4C2FF] flex items-center justify-center text-[4px] font-black text-blue-600 dark:text-[#B4C2FF]">
                        ✓
                      </span>
                      <span className="font-bold text-[6px] text-blue-700 dark:text-[#B4C2FF]">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Empty state if both documents are deleted */}
            {deletedDocs.includes('invoice') && deletedDocs.includes('warranty') && (
              <div className="col-span-2 py-6 px-4 text-center rounded-[20px] bg-[#EEF2F6]/60 dark:bg-[#171C30]/60 border border-dashed border-slate-300 dark:border-white/10">
                <p className="text-[13px] font-semibold text-slate-600 dark:text-[#A6AFC8]">
                  No documents attached
                </p>
                <p className="text-[11px] text-slate-400 dark:text-[#6D7796] mt-0.5">
                  Tap the + button above to upload an invoice or warranty card
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Service History Header & List */}
        <div className="mt-10 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] sm:text-[20px] font-bold text-slate-950 dark:text-[#F0F3FA] tracking-tight">
              Service history
            </h2>
          </div>

          {/* Service History Content - Permanently Opened */}
          <div className="mt-4 rounded-[24px] bg-white/75 dark:bg-[#171C30] backdrop-blur-2xl border border-white/85 dark:border-white/[0.07] p-4.5 space-y-3.5 shadow-none">
            {history.length > 0 ? (
              <div className="divide-y divide-black/5 dark:divide-white/[0.07]">
                {history.map((record) => (
                  <div key={record.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-[13.5px]">
                      <b className="font-bold text-slate-900 dark:text-[#F0F3FA]">
                        {formatDate(record.date)}
                      </b>
                      {record.cost && (
                        <span className="font-bold text-[#4C7A5A] dark:text-[#86DBA8]">
                          ₹{record.cost.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    {record.technician && (
                      <p className="mt-0.5 text-[12px] font-medium text-slate-600 dark:text-[#A6AFC8]">
                        Technician: {record.technician}
                      </p>
                    )}
                    {record.note && record.note.trim().length > 0 && (
                      <p
                        className="mt-0.5 text-[12px] text-slate-500 dark:text-[#8E98B4] truncate"
                        title={record.note}
                      >
                        {record.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-[12.5px] font-medium text-slate-500 dark:text-[#A6AFC8] py-3">
                No previous service records logged yet.
              </p>
            )}
          </div>
        </div>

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
            className="flex h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-[14.5px] tracking-tight transition-all active:scale-[0.98] bg-[#1F2A44] hover:bg-[#182136] text-white dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] border-0"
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
                    <h3 className="text-left font-bold text-[17px] text-slate-900 dark:text-[#F0F3FA] leading-tight">
                      Service date
                    </h3>
                    <p className="text-left text-[12px] text-slate-500 dark:text-[#A6AFC8] mt-0.5">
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
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {pickerYear - 1}
                      </button>

                      <div className="h-12 flex items-center justify-center text-[21px] font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {pickerYear}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPickerYear((y) => y + 1)}
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {pickerYear + 1}
                      </button>
                    </div>

                    {/* Column 2: Month */}
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setPickerMonth((m) => (m + 11) % 12)}
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {MONTHS_SHORT[(pickerMonth + 11) % 12]}
                      </button>

                      <div className="h-12 flex items-center justify-center text-[21px] font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {MONTHS_SHORT[pickerMonth]}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPickerMonth((m) => (m + 1) % 12)}
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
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
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {safePickerDay > 1 ? safePickerDay - 1 : maxDaysInPickerMonth}
                      </button>

                      <div className="h-12 flex items-center justify-center text-[21px] font-bold text-slate-900 dark:text-[#F0F3FA] select-none">
                        {safePickerDay}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPickerDay((d) => (d < maxDaysInPickerMonth ? d + 1 : 1))
                        }
                        className="h-10 flex items-center justify-center text-[15px] font-semibold text-slate-300 dark:text-[#6D7796] hover:text-slate-500 dark:hover:text-[#A6AFC8] transition-colors cursor-pointer select-none"
                      >
                        {safePickerDay < maxDaysInPickerMonth ? safePickerDay + 1 : 1}
                      </button>
                    </div>
                  </div>
                </div>

                {/* OK Action Button */}
                <button
                  type="button"
                  onClick={() => setSheetStep('notes')}
                  className="flex h-[44px] w-full items-center justify-center rounded-full font-bold text-[14.5px] tracking-tight text-white bg-[#1F2A44] hover:bg-[#182136] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] transition-all active:scale-[0.98] cursor-pointer mt-6 border-0"
                >
                  OK
                </button>

                {/* Cancel Link */}
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(false)}
                  className="w-full text-center text-[13.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] pt-3 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              /* Step 2: Show Selected Date & Optional Notes */
              <div className="animate-in fade-in duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/[0.08]">
                  <div>
                    <h3 className="font-bold text-[17px] text-slate-900 dark:text-[#F0F3FA] leading-tight">
                      Service details
                    </h3>
                    <p className="text-[12px] text-slate-500 dark:text-[#A6AFC8] mt-0.5">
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
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Service Date
                  </label>
                  <div
                    onClick={() => setSheetStep('date')}
                    className="flex h-[46px] w-full items-center justify-between rounded-[14px] border px-3.5 bg-white dark:bg-[#11162A] border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#F0F3FA] cursor-pointer hover:border-slate-300 dark:hover:border-white/20 transition-all shadow-xs"
                  >
                    <span className="text-[14px] font-semibold text-slate-900 dark:text-[#F0F3FA]">
                      {formatDate(formatDayToIso(pickerYear, pickerMonth, safePickerDay))}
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
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A6AFC8]">
                    Notes <span className="font-normal normal-case tracking-normal text-slate-400 dark:text-[#8E98B4]">(Optional)</span>
                  </label>
                  <textarea
                    value={serviceNote}
                    onChange={(e) => setServiceNote(e.target.value)}
                    placeholder="e.g. Filter cleaned, refrigerant check, regular maintenance..."
                    rows={3}
                    className="w-full resize-none rounded-[14px] p-3.5 text-[14px] font-medium border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162A] text-slate-900 dark:text-[#F0F3FA] placeholder:text-slate-400 dark:placeholder:text-[#6D7796] focus:outline-none focus:ring-2 focus:ring-[#1F2A44]/20 dark:focus:ring-[#B4C2FF]/30 transition-all"
                  />
                </div>

                {/* Save Service Details Action Button */}
                <button
                  type="button"
                  onClick={handleFinalConfirm}
                  className="flex h-[44px] w-full rounded-full font-bold text-[14.5px] tracking-tight text-white bg-[#1F2A44] hover:bg-[#182136] dark:bg-[#B4C2FF] dark:hover:bg-[#C2CEFF] dark:text-[#0D111E] shadow-[0_4px_16px_rgba(31,42,68,0.2)] dark:shadow-[0_4px_16px_rgba(180,194,255,0.2)] transition-all active:scale-[0.98] items-center justify-center cursor-pointer mt-5 border-0"
                >
                  <span>Save service details</span>
                </button>

                {/* Cancel / Back Link */}
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(false)}
                  className="w-full text-center text-[13.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] pt-2.5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
