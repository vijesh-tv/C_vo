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

    // 1. Overdue: Service date has passed
    if (st.statusType === 'Overdue' && st.nextServiceDate) {
      const daysOverdue = -getDaysDiff(st.nextServiceDate);
      const id = `notif-overdue-${appliance.id}-${appliance.ls || 'none'}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        applianceName: appliance.n,
        applianceCategory: appliance.c,
        statusType: 'Overdue',
        type: 'service_overdue',
        title: 'Service overdue',
        description: `Service date has passed by ${formatSpan(daysOverdue)}. Schedule maintenance to keep your appliance running smoothly.`,
        timeAgo: 'now',
        isRead: readIds.has(id),
        priority: 'urgent',
        actionLabel: 'Mark serviced',
      });
    }

    // 2. Due soon: Warranty ends or service is due within 30 days
    else if (st.statusType === 'Due soon') {
      const warDays = st.expiryDate ? getDaysDiff(st.expiryDate) : null;
      const svcDays = st.nextServiceDate ? getDaysDiff(st.nextServiceDate) : null;

      const isWarSoon = warDays !== null && warDays >= 0 && warDays <= 30;
      const isSvcSoon = svcDays !== null && svcDays >= 0 && svcDays <= 30;

      const id = `notif-duesoon-${appliance.id}`;

      let title = 'Due soon';
      let description = 'Warranty ends or service is due within 30 days.';
      let actionLabel = 'View details';

      if (isWarSoon && isSvcSoon) {
        title = `Warranty (${warDays}d) & Service (${svcDays}d) due soon`;
        description = `Warranty expires in ${warDays} days and scheduled service is due in ${svcDays} days.`;
        actionLabel = 'Check appliance';
      } else if (isWarSoon) {
        title = `Warranty ending in ${warDays} days`;
        description = `Standard coverage closes soon. Review warranty card or book pre-expiry inspection.`;
        actionLabel = 'Check warranty';
      } else if (isSvcSoon) {
        title = `Service due in ${svcDays} days`;
        description = `Periodic maintenance check is approaching within 30 days.`;
        actionLabel = 'Mark serviced';
      }

      notifs.push({
        id,
        applianceId: appliance.id,
        applianceName: appliance.n,
        applianceCategory: appliance.c,
        statusType: 'Due soon',
        type: isSvcSoon ? 'service_due' : 'warranty_expiring',
        title,
        description,
        timeAgo: 'now',
        isRead: readIds.has(id),
        priority: 'warning',
        actionLabel,
      });
    }

    // 3. Expired: Warranty has ended and nothing is overdue
    else if (st.statusType === 'Expired') {
      const id = `notif-expired-${appliance.id}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        applianceName: appliance.n,
        applianceCategory: appliance.c,
        statusType: 'Expired',
        type: 'warranty_expired',
        title: 'Warranty expired',
        description: 'Warranty has ended and nothing is overdue. Consider extended warranty or AMC.',
        timeAgo: 'now',
        isRead: readIds.has(id),
        priority: 'urgent',
        actionLabel: 'View details',
      });
    }

    // 4. Incomplete: Date or warranty missing
    else if (st.statusType === 'Incomplete') {
      const id = `notif-setup-${appliance.id}`;
      notifs.push({
        id,
        applianceId: appliance.id,
        applianceName: appliance.n,
        applianceCategory: appliance.c,
        statusType: 'Incomplete',
        type: 'incomplete',
        title: 'Incomplete details',
        description: !appliance.pd
          ? 'Purchase date missing. Add purchase date to start tracking coverage.'
          : 'Warranty period missing. Add warranty months to track expiry.',
        timeAgo: 'now',
        isRead: readIds.has(id),
        priority: 'info',
        actionLabel: 'Complete setup',
      });
    }
  });

  // 5. All Good Digest / System Shield notification
  const digestId = 'notif-system-digest';
  const totalAllGood = appliances.filter((a) => statuses.get(a.id)?.statusType === 'All good').length;
  notifs.push({
    id: digestId,
    type: 'system',
    applianceName: 'All Household Appliances',
    applianceCategory: 'other',
    statusType: 'All good',
    title: 'All good',
    description: `${totalAllGood} of ${appliances.length} appliances are in good standing with active warranty and up-to-date service.`,
    timeAgo: 'now',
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
