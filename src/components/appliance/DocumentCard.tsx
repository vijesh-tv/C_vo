import React from 'react';
import { Trash2 } from 'lucide-react';
import { Appliance, ApplianceStatus } from '../../types/appliance';
import { formatDate, formatPrice } from '../../services/statusEngine';
import { OverflowMenu } from '../common/OverflowMenu';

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

/** One attached file. The second line only shows details that are saved on the appliance. */
export const DocumentCard: React.FC<DocumentCardProps> = ({ fileName, appliance, status, onOpen, onRemove }) => {
  const kind = getDocKind(fileName);
  const extension = (fileName.split('.').pop() || 'file').slice(0, 4).toUpperCase();
  const isCovered = status.warrantyDays !== null && status.warrantyDays >= 0;

  const details =
    kind === 'invoice'
      ? [appliance.s, appliance.p !== undefined && formatPrice(appliance.p)].filter(Boolean).join(', ') ||
        (appliance.pd ? `Purchased ${formatDate(appliance.pd)}` : 'Purchase date not added')
      : kind === 'warranty'
      ? status.expiryDate
        ? `${isCovered ? 'Active till' : 'Expired on'} ${formatDate(status.expiryDate)}`
        : 'End date not known'
      : null;

  return (
    <div className="flex items-center pr-1">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${fileName}`}
        className="flex min-w-0 flex-1 items-center gap-3.5 py-3 pl-4 text-left"
      >
        {/* A page with its corner folded */}
        <span className="relative flex h-12 w-10 flex-none items-end justify-center rounded-[6px] rounded-tr-[14px] bg-link pb-1.5 text-[11px] font-bold leading-none text-ground">
          <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-bl-[5px] bg-peri dark:bg-field-raised" />
          {extension}
        </span>
        <span className="min-w-0 flex-1">
          <b className="block truncate text-body font-semibold text-ink">
            {kind === 'warranty' ? 'Warranty' : kind === 'invoice' ? 'Invoice' : fileName}
          </b>
          {details && <span className="block truncate text-small text-muted">{details}</span>}
        </span>
      </button>
      <OverflowMenu
        label={`Options for ${fileName}`}
        isSmall
        items={[{ label: 'Remove', icon: Trash2, onSelect: onRemove, destructive: true }]}
      />
    </div>
  );
};
