import React, { useState } from 'react';
import { FileText, MoreVertical, Trash2 } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { formatDate, formatPrice } from '../../services/statusEngine';

interface DocumentCardProps {
  fileName: string;
  appliance: Appliance;
  status: ApplianceStatus;
  onOpen: () => void;
  onRemove: () => void;
}

type DocKind = 'warranty' | 'invoice' | 'other';

function getDocKind(fileName: string): DocKind {
  if (/warranty|guarantee/i.test(fileName)) return 'warranty';
  if (/invoice|bill|receipt/i.test(fileName)) return 'invoice';
  return 'other';
}

/** One attached file. The small preview only shows details that are saved on the appliance. */
export const DocumentCard: React.FC<DocumentCardProps> = ({ fileName, appliance, status, onOpen, onRemove }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const kind = getDocKind(fileName);
  const extension = (fileName.split('.').pop() || 'file').slice(0, 4).toUpperCase();
  const isPdf = extension === 'PDF';
  const product = [appliance.b, CATEGORIES[appliance.c].name.toLowerCase()].filter(Boolean).join(' ');
  const isCovered = status.warrantyDays !== null && status.warrantyDays >= 0;

  return (
    <div className="group/doc rounded-[22px] bg-[#EEF2F6]/90 dark:bg-[#171C30] backdrop-blur-2xl border border-white/80 dark:border-white/[0.07] p-[12px] transition-all hover:bg-white/95 dark:hover:bg-[#1C223A] flex flex-col aspect-square w-full min-h-0 select-none gap-2 relative shadow-none">
      <div className="flex items-center justify-between gap-1.5 flex-none min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          <div
            className={`flex h-5 min-w-5 px-0.5 flex-none items-center justify-center rounded-[5px] text-white shadow-xs ${
              isPdf ? 'bg-[#EA4335]' : 'bg-[#4A6FA5]'
            }`}
          >
            <span className="text-[7.5px] font-black tracking-tight leading-none">{extension}</span>
          </div>
          <span
            className="text-[12.5px] sm:text-[13px] font-semibold text-slate-900 dark:text-[#F0F3FA] truncate"
            title={fileName}
          >
            {kind === 'warranty' ? 'Warranty card' : kind === 'invoice' ? 'Invoice' : fileName}
          </span>
        </div>

        <div className="relative flex-none">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex-none -mr-0.5 p-1 rounded-full text-slate-600 hover:text-slate-950 dark:text-[#A6AFC8] dark:hover:text-[#F0F3FA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={`Options for ${fileName}`}
            aria-expanded={menuOpen}
          >
            <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30 cursor-default" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1.5 w-32 rounded-[14px] bg-white dark:bg-[#171C30] border border-black/10 dark:border-white/[0.08] shadow-xl p-1 z-40 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRemove();
                  }}
                  className="flex w-full items-center gap-2 px-2.5 py-2 rounded-[10px] text-[12px] font-medium text-red-600 dark:text-[#FFA39B] hover:bg-red-50 dark:hover:bg-[rgba(255,125,115,.1)] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-500 dark:text-[#FFA39B]" />
                  <span>Remove</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${fileName}`}
        className="w-full flex-1 min-h-0 rounded-[12px] bg-white dark:bg-[#11162A] p-2 text-left shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-none border border-slate-200/80 dark:border-white/[0.08] text-[6.5px] leading-tight text-slate-600 dark:text-[#A6AFC8] font-sans overflow-hidden flex flex-col justify-between cursor-pointer active:scale-[0.98] transition-transform"
      >
        {kind === 'invoice' && (
          <>
            <div className="border-b border-slate-200 dark:border-white/[0.08] pb-1">
              <div className="font-extrabold text-[7px] sm:text-[7.5px] tracking-wide text-slate-900 dark:text-[#F0F3FA] uppercase">
                Invoice
              </div>
              {appliance.s && (
                <div className="text-[5.5px] sm:text-[6px] text-slate-500 dark:text-[#8E98B4]">{appliance.s}</div>
              )}
            </div>
            <div className="flex justify-between items-center text-[6px] sm:text-[6.5px]">
              <span className="font-medium text-slate-800 dark:text-[#C9D0E8] truncate pr-1">{product}</span>
              {appliance.p !== undefined && (
                <span className="font-bold text-slate-900 dark:text-[#F0F3FA] flex-none">{formatPrice(appliance.p)}</span>
              )}
            </div>
            <div className="pt-1 border-t border-dashed border-slate-200 dark:border-white/[0.08] text-[5.5px] sm:text-[6px] text-slate-500 dark:text-[#8E98B4]">
              {appliance.pd ? `Purchased ${formatDate(appliance.pd)}` : 'Purchase date not added'}
            </div>
          </>
        )}

        {kind === 'warranty' && (
          <>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] pb-1">
              <div className="font-extrabold text-[7px] sm:text-[7.5px] tracking-wide text-blue-900 dark:text-[#B4C2FF] uppercase">
                Warranty
              </div>
              {appliance.w !== undefined && (
                <div className="text-[5.5px] sm:text-[6px] font-bold text-amber-700 dark:text-[#F6C873] bg-amber-50 dark:bg-[rgba(245,194,107,.15)] px-1 py-0.5 rounded border border-amber-200/50 dark:border-transparent">
                  {appliance.w} months
                </div>
              )}
            </div>
            <div className="space-y-1 text-[6px] sm:text-[6.5px]">
              <div className="font-medium text-slate-800 dark:text-[#C9D0E8] truncate">{product}</div>
              {appliance.sn && (
                <div className="font-mono font-semibold text-slate-900 dark:text-[#F0F3FA] truncate">{appliance.sn}</div>
              )}
            </div>
            <div className="pt-1 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-[5.5px] sm:text-[6px]">
              <span className="text-slate-500 dark:text-[#8E98B4]">
                {status.expiryDate ? `Till ${formatDate(status.expiryDate)}` : 'End date not known'}
              </span>
              {status.expiryDate && (
                <span
                  className={`font-bold ${
                    isCovered ? 'text-[#4C7A5A] dark:text-[#86DBA8]' : 'text-[#B3402D] dark:text-[#FFA39B]'
                  }`}
                >
                  {isCovered ? 'Active' : 'Expired'}
                </span>
              )}
            </div>
          </>
        )}

        {kind === 'other' && (
          <span className="flex flex-1 items-center justify-center">
            <FileText className="h-8 w-8 text-slate-300 dark:text-[#6D7796]" strokeWidth={1.4} />
          </span>
        )}
      </button>
    </div>
  );
};
