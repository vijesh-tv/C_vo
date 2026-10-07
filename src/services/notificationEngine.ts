import { Appliance, ApplianceStatus } from '../types/appliance';
import { AppNotification } from '../types/settings';
import { getDaysDiff, formatSpan } from './statusEngine';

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

export function generateNotifications(
  appliances: Appliance[],
  statuses: Map<number, ApplianceStatus>,
  readIds: Set<string>
): AppNotification[] {
  const notifs: AppNotification[] = [];

  appliances.forEach((appliance) => {
    const st = statuses.get(appliance.id);
    if (!st) return;

    // 1. Service Overdue
    if (st.nextServiceDate && st.nextServiceDate < Date.now()) {
      const daysOverdue = -getDaysDiff(st.nextServiceDate);
      const id = `notif-overdue-${appliance.id}-${appliance.ls || 'none'}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        type: 'service_overdue',
        title: `Service overdue: ${appliance.n}`,
        description: `Preventative maintenance is overdue by ${formatSpan(daysOverdue)}. Routine servicing protects motor efficiency.`,
        timeAgo: 'Today',
        isRead: readIds.has(id),
        priority: 'urgent',
        actionLabel: 'Mark serviced',
      });
    }

    // 2. Warranty Expired
    else if (st.expiryDate && st.expiryDate < Date.now()) {
      const id = `notif-expired-${appliance.id}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        type: 'warranty_expired',
        title: `Warranty expired: ${appliance.n}`,
        description: `Standard manufacturer coverage has ended. Consider logging any recent repairs.`,
        timeAgo: 'Yesterday',
        isRead: readIds.has(id),
        priority: 'urgent',
        actionLabel: 'View details',
      });
    }

    // 3. Warranty Expiring Soon (<= 30 days)
    else if (st.expiryDate) {
      const daysLeft = getDaysDiff(st.expiryDate);
      if (daysLeft <= 30 && daysLeft >= 0) {
        const id = `notif-war-warn-${appliance.id}`;
        notifs.push({
          id,
          applianceId: appliance.id,
          type: 'warranty_expiring',
          title: `Warranty ending in ${daysLeft} days: ${appliance.n}`,
          description: `Check for any rattling, noise, or cooling issues before your free coverage window closes.`,
          timeAgo: '2h ago',
          isRead: readIds.has(id),
          priority: 'warning',
          actionLabel: 'Check warranty',
        });
      }
    }

    // 4. Service Due Soon (<= 7 days)
    if (st.nextServiceDate) {
      const daysLeft = getDaysDiff(st.nextServiceDate);
      if (daysLeft <= 7 && daysLeft > 0) {
        const id = `notif-svc-warn-${appliance.id}`;
        notifs.push({
          id,
          applianceId: appliance.id,
          type: 'service_due',
          title: `Service due in ${daysLeft} days: ${appliance.n}`,
          description: `Periodic filter cleaning and maintenance check scheduled soon.`,
          timeAgo: '5h ago',
          isRead: readIds.has(id),
          priority: 'warning',
          actionLabel: 'View schedule',
        });
      }
    }

    // 5. Incomplete Setup (Gray)
    if (st.kind === 'gray') {
      const id = `notif-setup-${appliance.id}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        type: 'incomplete',
        title: `Finish setup for ${appliance.n}`,
        description: `Add purchase date or warranty duration to enable automated reminders and warranty tracking.`,
        timeAgo: '3 days ago',
        isRead: readIds.has(id),
        priority: 'info',
        actionLabel: 'Complete setup',
      });
    }
  });

  // 6. Routine System / Protection Digest
  const digestId = 'notif-system-digest';
  const totalProtected = appliances.filter((a) => statuses.get(a.id)?.kind === 'green').length;
  notifs.push({
    id: digestId,
    type: 'system',
    title: 'Household Warranty Shield Active',
    description: `${totalProtected} of ${appliances.length} appliances have active manufacturer warranties in Coverly.`,
    timeAgo: '4 days ago',
    isRead: readIds.has(digestId),
    priority: 'info',
  });

  // Sort by priority (urgent > warning > info) then unread status
  return notifs.sort((a, b) => {
    const pWeight = { urgent: 0, warning: 1, info: 2 };
    if (pWeight[a.priority] !== pWeight[b.priority]) {
      return pWeight[a.priority] - pWeight[b.priority];
    }
    return (a.isRead ? 1 : 0) - (b.isRead ? 1 : 0);
  });
}
