import React from 'react';
import { ChevronRight, X } from 'lucide-react';
import { AppNotification } from '../../types/settings';
import { SystemStatusType } from '../../types/appliance';
import { ApplianceArt } from '../common/ApplianceArt';
import { STATUS_STYLE } from '../common/statusStyle';

interface NotificationCardProps {
  notification: AppNotification;
  onClick: (notif: AppNotification) => void;
  onDismiss?: (id: string) => void;
}

// Used when a notification doesn't carry its own status
const STATUS_BY_TYPE: Record<AppNotification['type'], SystemStatusType> = {
  service_overdue: 'Overdue',
  service_due: 'Due soon',
  warranty_expiring: 'Due soon',
  warranty_expired: 'Expired',
  incomplete: 'Incomplete',
  system: 'All good',
};

/** One alert or to-do. New ones are tinted and carry a dot. */
export const NotificationCard: React.FC<NotificationCardProps> = ({ notification, onClick, onDismiss }) => {
  const status = notification.statusType || STATUS_BY_TYPE[notification.type];
  const isNew = !notification.isRead;

  return (
    <div className={`relative flex items-start transition-colors ${isNew ? 'bg-fill' : 'bg-ground'}`}>
      <button
        type="button"
        onClick={() => onClick(notification)}
        className="flex min-w-0 flex-1 items-start gap-3.5 py-4 pl-5 pr-14 text-left"
      >
        <span
          className="flex h-14 w-14 flex-none items-center justify-center rounded-full bg-tile"
        >
          <ApplianceArt category={notification.applianceCategory || 'other'} className="h-9 w-9" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`flex items-center gap-2 text-small font-semibold ${STATUS_STYLE[status].text}`}>
            {notification.title}
            {isNew && <span role="img" aria-label="Unread" className="h-2 w-2 flex-none rounded-full bg-link" />}
          </span>
          <b className="mt-0.5 block text-body font-semibold leading-snug text-ink break-words">
            {notification.applianceName}
          </b>
          <span className="mt-1 block text-small leading-relaxed text-muted">{notification.description}</span>
        </span>
      </button>

      {onDismiss ? (
        <button
          type="button"
          onClick={() => onDismiss(notification.id)}
          aria-label="Dismiss notification"
          className="absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full text-faint transition-colors hover:bg-fill-strong hover:text-ink"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      ) : (
        <ChevronRight className="pointer-events-none absolute right-5 top-8 h-5 w-5 text-faint" strokeWidth={2} />
      )}
    </div>
  );
};
