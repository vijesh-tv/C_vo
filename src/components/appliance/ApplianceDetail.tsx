import React, { useState } from 'react';
import { ArrowLeft, Edit3, Plus, ChevronDown, ChevronUp, FileText, Image as ImageIcon, Wrench, Calendar, CheckCircle2 } from 'lucide-react';
import { Appliance, ApplianceStatus, ServiceRecord } from '../../types/appliance';
import { CATEGORIES } from '../../constants/categories';
import { formatDate, getDaysDiff, getTodayOffsetString } from '../../services/statusEngine';
import { CategoryIcon } from '../common/CategoryIcon';
import { ScreenHeader } from '../common/ScreenHeader';
import { StatusBadge } from '../common/StatusBadge';
import { InputField } from '../common/InputField';

interface ApplianceDetailProps {
  appliance: Appliance;
  status: ApplianceStatus;
  onBack: () => void;
  onEdit: () => void;
  onMarkServiced: () => void;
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
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(false);
  const [showAddRecordForm, setShowAddRecordForm] = useState(false);
  const [recordDate, setRecordDate] = useState(getTodayOffsetString(0));
  const [recordNote, setRecordNote] = useState('');
  const [recordCost, setRecordCost] = useState<number | ''>('');
  const [recordTech, setRecordTech] = useState('');

  const history = appliance.serviceHistory || [];

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordDate) return;

    const newRecord: ServiceRecord = {
      id: `sh-${Date.now()}`,
      date: recordDate,
      note: recordNote.trim() || undefined,
      cost: recordCost !== '' ? Number(recordCost) : undefined,
      technician: recordTech.trim() || undefined,
    };

    onAddServiceRecord(newRecord);
    setShowAddRecordForm(false);
    setRecordNote('');
    setRecordCost('');
    setRecordTech('');
    onShowToast('Service record logged ✓');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAddDocument(file.name);
      onShowToast(`Document "${file.name}" added ✓`);
    }
  };

  const getPillStyle = () => {
    switch (status.kind) {
      case 'red':
        return { backgroundColor: 'var(--rb)', color: 'var(--rt)' };
      case 'yellow':
        return { backgroundColor: 'var(--yb)', color: 'var(--yt)' };
      case 'green':
        return { backgroundColor: 'var(--gb)', color: 'var(--gt)' };
      default:
        return { backgroundColor: 'var(--nb)', color: 'var(--t2)' };
    }
  };

  const getIconBgStyle = () => {
    switch (status.kind) {
      case 'red':
        return { backgroundColor: 'var(--rb)' };
      case 'yellow':
        return { backgroundColor: 'var(--yb)' };
      case 'green':
        return { backgroundColor: 'var(--gb)' };
      default:
        return { backgroundColor: 'var(--nb)' };
    }
  };

  const renderKvRow = (label: string, value: string | undefined | null, isMissing = false) => (
    <div
      onClick={isMissing ? onEdit : undefined}
      className={`flex items-center justify-between border-b px-4 py-3 text-[13px] last:border-0 ${
        isMissing ? 'cursor-pointer transition-colors active:bg-black/5' : ''
      }`}
      style={{ borderColor: 'var(--bd)' }}
    >
      <span className="text-[12px] font-medium" style={{ color: 'var(--t2)' }}>
        {label}
      </span>
      {value ? (
        <b className="font-semibold text-right" style={{ color: 'var(--ink)' }}>
          {value}
        </b>
      ) : (
        <b className="font-semibold" style={{ color: 'var(--ac)' }}>
          Add →
        </b>
      )}
    </div>
  );

  return (
    <div className="pb-32">
      {/* Top Header */}
      <ScreenHeader
        title="Detail"
        onBack={onBack}
        rightElement={
          <button
            onClick={onEdit}
            aria-label="Edit"
            className="flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: 'var(--sf)',
              boxShadow: 'var(--sh)',
              color: 'var(--t2)',
            }}
          >
            <Edit3 className="h-[16px] w-[16px]" />
          </button>
        }
      />

      {/* Hero Card */}
      <div
        className="mx-5 mb-3.5 rounded-2xl p-6 text-center"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
        }}
      >
        <div
          className="mx-auto mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-[20px]"
          style={getIconBgStyle()}
        >
          <CategoryIcon
            category={appliance.c}
            className="h-9 w-9"
            style={{
              color:
                status.kind === 'red'
                  ? 'var(--rt)'
                  : status.kind === 'yellow'
                  ? 'var(--yt)'
                  : status.kind === 'green'
                  ? 'var(--gt)'
                  : 'var(--t2)',
            }}
          />
        </div>
        <h1 className="text-[20px] font-bold" style={{ color: 'var(--ink)' }}>
          {appliance.n}
        </h1>
        <p className="mt-1 text-[11px] font-medium" style={{ color: 'var(--t2)' }}>
          {appliance.b ? `${appliance.b} · ` : ''}
          {category.name}
        </p>
        <div className="mt-3">
          <StatusBadge
            kind={status.kind}
            size="md"
            label={status.kind === 'gray' ? 'Incomplete details' : status.headline}
          />
        </div>
      </div>

      {/* Spec Details Card */}
      <div
        className="mx-5 mb-3.5 divide-y overflow-hidden rounded-2xl"
        style={{
          backgroundColor: 'var(--sf)',
          boxShadow: 'var(--sh)',
          borderColor: 'var(--bd)',
        }}
      >
        {renderKvRow('Purchase date', appliance.pd ? formatDate(appliance.pd) : null, !appliance.pd)}
        {renderKvRow(
          'Warranty ends',
          status.expiryDate
            ? `${formatDate(status.expiryDate)} · ${
                getDaysDiff(status.expiryDate) < 0
                  ? 'expired'
                  : `${getDaysDiff(status.expiryDate)} days left`
              }`
            : null,
          !appliance.w
        )}
        {renderKvRow(
          'Last serviced',
          appliance.ls ? formatDate(appliance.ls) : null,
          !appliance.ls && !!appliance.si
        )}
        {renderKvRow(
          'Next service',
          status.nextServiceDate
            ? `${formatDate(status.nextServiceDate)}${
                getDaysDiff(status.nextServiceDate) < 0 ? ' · overdue' : ''
              }`
            : null,
          false
        )}
        {renderKvRow(
          'Price',
          appliance.p ? `₹${appliance.p.toLocaleString('en-IN')}` : null,
          !appliance.p
        )}
        {renderKvRow('Store', appliance.s, !appliance.s)}
        {renderKvRow('Serial number', appliance.sn, !appliance.sn)}
      </div>

      {/* Dedicated Expandable Service History Section */}
      <div className="mx-5 mb-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          <span className="flex items-center gap-1.5">
            <Wrench className="h-3.5 w-3.5" />
            Service History
          </span>
          <button
            onClick={() => setIsHistoryExpanded(!isHistoryExpanded)}
            className="flex items-center gap-1 text-[11px] font-semibold lowercase cursor-pointer"
            style={{ color: 'var(--ac)' }}
          >
            {isHistoryExpanded ? 'collapse' : `view history (${history.length})`}
            {isHistoryExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {isHistoryExpanded && (
          <div
            className="overflow-hidden rounded-2xl p-4 transition-all"
            style={{
              backgroundColor: 'var(--sf)',
              boxShadow: 'var(--sh)',
            }}
          >
            {history.length > 0 ? (
              <div className="divide-y" style={{ borderColor: 'var(--bd)' }}>
                {history.map((record) => (
                  <div key={record.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between text-[12px]">
                      <b className="font-semibold" style={{ color: 'var(--ink)' }}>
                        {formatDate(record.date)}
                      </b>
                      {record.cost && (
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          ₹{record.cost.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    {record.technician && (
                      <p className="mt-0.5 text-[11px] font-medium" style={{ color: 'var(--t2)' }}>
                        Provider: {record.technician}
                      </p>
                    )}
                    {record.note && (
                      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--t2)' }}>
                        {record.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-[12px] font-medium py-2" style={{ color: 'var(--t2)' }}>
                No past service records logged yet.
              </p>
            )}

            {/* Log record trigger / form */}
            {!showAddRecordForm ? (
              <button
                type="button"
                onClick={() => setShowAddRecordForm(true)}
                className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed py-2.5 text-[12px] font-semibold transition-colors active:scale-[0.99]"
                style={{
                  borderColor: 'var(--ac)',
                  color: 'var(--ac)',
                  backgroundColor: 'var(--acb)',
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                Add past service record
              </button>
            ) : (
              <form onSubmit={handleCreateRecord} className="mt-3 space-y-2.5 rounded-xl p-3 border" style={{ borderColor: 'var(--bd)', backgroundColor: 'var(--nb)' }}>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span style={{ color: 'var(--ink)' }}>New Service Entry</span>
                  <button
                    type="button"
                    onClick={() => setShowAddRecordForm(false)}
                    className="text-[11px] font-medium cursor-pointer"
                    style={{ color: 'var(--t2)' }}
                  >
                    Cancel
                  </button>
                </div>
                <InputField
                  label="Date"
                  type="date"
                  required
                  value={recordDate}
                  onChange={(e) => setRecordDate(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <InputField
                    label="Cost (₹)"
                    type="number"
                    placeholder="e.g. 800"
                    value={recordCost}
                    onChange={(e) => setRecordCost(e.target.value ? Number(e.target.value) : '')}
                  />
                  <InputField
                    label="Technician / Store"
                    placeholder="e.g. Urban Company"
                    value={recordTech}
                    onChange={(e) => setRecordTech(e.target.value)}
                  />
                </div>
                <InputField
                  label="Notes / Work done"
                  placeholder="e.g. Filter replaced, gas recharged"
                  value={recordNote}
                  onChange={(e) => setRecordNote(e.target.value)}
                />
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-lg py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--btn)' }}
                >
                  Save record
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Documents Section */}
      <div className="mx-5 mb-5">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--t2)' }}>
          <span>Documents</span>
          <label
            className="cursor-pointer text-[11px] font-semibold capitalize"
            style={{ color: 'var(--ac)' }}
          >
            + Add
            <input
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={handleFileUpload}
            />
          </label>
        </div>

        <div
          className="divide-y overflow-hidden rounded-2xl"
          style={{
            backgroundColor: 'var(--sf)',
            boxShadow: 'var(--sh)',
            borderColor: 'var(--bd)',
          }}
        >
          {appliance.docs && appliance.docs.length > 0 ? (
            <>
              {appliance.docs.map((docName, i) => {
                const isImage = /\.(png|jpe?g|webp|heic)$/i.test(docName);
                return (
                  <div
                    key={i}
                    onClick={() => onShowToast(`Viewing "${docName}" (simulated)`)}
                    className="flex cursor-pointer items-center gap-3 px-4 py-3 text-[13px] transition-colors active:bg-black/5"
                  >
                    <div
                      className="flex h-9 w-9 flex-none items-center justify-center rounded-lg"
                      style={{ backgroundColor: 'var(--nb)' }}
                    >
                      {isImage ? (
                        <ImageIcon className="h-4 w-4" style={{ color: 'var(--t2)' }} />
                      ) : (
                        <FileText className="h-4 w-4" style={{ color: 'var(--t2)' }} />
                      )}
                    </div>
                    <span className="flex-1 truncate font-medium" style={{ color: 'var(--ink)' }}>
                      {docName}
                    </span>
                    <span style={{ color: 'var(--t3)' }}>›</span>
                  </div>
                );
              })}
              <div
                onClick={() => onShowToast('All documents exported to zip! ✓')}
                className="cursor-pointer py-3 text-center text-[13px] font-semibold transition-colors"
                style={{ color: 'var(--ac)' }}
              >
                ⬇ Export all documents
              </div>
            </>
          ) : (
            <div className="px-4 py-4 text-center text-[13px] font-medium" style={{ color: 'var(--t2)' }}>
              No documents yet. Add the invoice or warranty card.
            </div>
          )}
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="mx-5">
        {status.kind === 'gray' ? (
          <button
            onClick={onEdit}
            className="h-[50px] w-full cursor-pointer rounded-full font-semibold text-[15px] text-white transition-transform active:scale-[0.98]"
            style={{ backgroundColor: 'var(--btn)' }}
          >
            Fill missing details
          </button>
        ) : (
          <button
            onClick={onMarkServiced}
            className="flex h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-full font-semibold text-[15px] text-white transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: status.kind === 'red' ? 'var(--r)' : status.kind === 'yellow' ? 'var(--y)' : 'var(--g)',
              color: status.kind === 'yellow' ? '#1A2240' : '#FFFFFF',
            }}
          >
            <CheckCircle2 className="h-5 w-5" />
            Mark serviced today
          </button>
        )}
      </div>
    </div>
  );
};
