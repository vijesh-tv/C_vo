import { Appliance, ApplianceStatus } from '../types/appliance';
import { AppNotification } from '../types/settings';
import { DUE_SOON_DAYS, formatDate, formatShortDate, formatSpan, toIsoDate } from './statusEngine';

const STORAGE_KEY_READ_NOTIFS = 'homeguard_read_notif_ids';

export function getReadNotificationIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_READ_NOTIFS);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveReadNotificationIds(ids: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY_READ_NOTIFS, JSON.stringify(Array.from(ids)));
  } catch (err) {
    console.error('Failed to save read notifications', err);
  }
}

/**
 * One alert per thing that needs attention. An appliance can have two at once,
 * for example a late service and a warranty that is about to end.
 */
export function generateNotifications(
  appliances: Appliance[],
  statuses: Map<number, ApplianceStatus>,
  readIds: Set<string>
): AppNotification[] {
  const notifs: AppNotification[] = [];

  appliances.forEach((appliance) => {
    const st = statuses.get(appliance.id);
    if (!st) return;

    const add = (n: Omit<AppNotification, 'applianceId' | 'applianceName' | 'applianceCategory' | 'isRead'>) =>
      notifs.push({
        ...n,
        applianceId: appliance.id,
        applianceName: appliance.n,
        applianceCategory: appliance.c,
        isRead: readIds.has(n.id),
      });

    // The due date is part of the id, so the next service or warranty raises a new, unread alert
    const key = (ts: number) => `${appliance.id}-${toIsoDate(new Date(ts))}`;

    // 1. Service
    if (st.nextServiceDate !== null && st.serviceDays !== null) {
      const due = formatDate(st.nextServiceDate);
      if (st.serviceDays < 0) {
        add({
          id: `service-late-${key(st.nextServiceDate)}`,
          statusType: 'Overdue',
          type: 'service_overdue',
          title: 'Service overdue',
          summary: `Was due ${formatShortDate(st.nextServiceDate)}, ${formatSpan(st.serviceDays)} late`,
          description: `This was due on ${due}, ${formatSpan(st.serviceDays)} ago. Book a service to keep it running well.`,
          priority: 'urgent',
          actionLabel: 'Mark serviced',
        });
      } else if (st.serviceDays <= DUE_SOON_DAYS) {
        const when = st.serviceDays === 0 ? 'today' : `in ${formatSpan(st.serviceDays)}`;
        add({
          id: `service-due-${key(st.nextServiceDate)}`,
          statusType: 'Due soon',
          type: 'service_due',
          title: `Service due ${when}`,
          summary: `Due on ${due}`,
          description: `The next service is due on ${due}.`,
          priority: 'warning',
          actionLabel: 'Mark serviced',
        });
      }
    }

    // 2. Warranty
    if (st.expiryDate !== null && st.warrantyDays !== null) {
      const ends = formatDate(st.expiryDate);
      if (st.warrantyDays < 0) {
        add({
          id: `warranty-ended-${key(st.expiryDate)}`,
          statusType: 'Expired',
          type: 'warranty_expired',
          title: 'Warranty ended',
          summary: `Ended on ${ends}`,
          description: `Cover ended on ${ends}. Consider an extended warranty or an AMC.`,
          priority: 'info',
          actionLabel: 'View details',
        });
      } else if (st.warrantyDays <= DUE_SOON_DAYS) {
        const when = st.warrantyDays === 0 ? 'today' : `in ${formatSpan(st.warrantyDays)}`;
        add({
          id: `warranty-ending-${key(st.expiryDate)}`,
          statusType: 'Due soon',
          type: 'warranty_expiring',
          title: `Warranty ends ${when}`,
          summary: `Covered until ${ends}`,
          description: `Cover ends on ${ends}. If anything needs fixing, claim it before then.`,
          priority: 'warning',
          actionLabel: 'Check warranty',
        });
      }
    }

    // 3. Missing details
    if (st.needsDetails) {
      const missing = [!appliance.pd && 'purchase date', !appliance.w && 'warranty period'].filter(Boolean).join(' and ');
      add({
        id: `details-${appliance.id}-${missing.replace(/ /g, '-')}`,
        statusType: 'Incomplete',
        type: 'incomplete',
        title: 'Details missing',
        summary: `Add ${missing}`,
        description: `Add the ${missing} to track when the warranty ends.`,
        priority: 'info',
        actionLabel: 'Add details',
      });
    }
  });

  // Most urgent first, then unread before read
  const weight = { urgent: 0, warning: 1, info: 2 };
  return notifs.sort(
    (a, b) => weight[a.priority] - weight[b.priority] || Number(a.isRead) - Number(b.isRead)
  );
}
