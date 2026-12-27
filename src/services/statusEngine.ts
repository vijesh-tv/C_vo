import { Appliance, ApplianceStatus } from '../types/appliance';
import { BRAND_DEFAULTS, CATEGORIES } from '../constants/categories';

export const ONE_DAY_MS = 86_400_000;

/** Warranty or service this many days away (or fewer) counts as "Due soon". */
export const DUE_SOON_DAYS = 30;

/* --------------------------------------------------------------------------
   Dates. Everything is a whole calendar day in the user's own time zone, so
   "due today" is never shown as overdue and counts don't drift by a day.
   -------------------------------------------------------------------------- */

function startOfDay(value: number | string | Date): Date {
  if (typeof value === 'string') {
    const [y, m, d] = value.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const x = new Date(value);
  return new Date(x.getFullYear(), x.getMonth(), x.getDate());
}

export function toIsoDate(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function getTodayOffsetString(daysOffset: number): string {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() + daysOffset);
  return toIsoDate(d);
}

/** Adds calendar months, keeping to the last day of shorter months (31 Jan + 1 = 28 Feb). */
export function addMonths(dateStr: string, months: number): number {
  const base = startOfDay(dateStr);
  const target = new Date(base.getFullYear(), base.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(base.getDate(), lastDay));
  return target.getTime();
}

export function formatDate(timestampOrStr: number | string): string {
  return startOfDay(timestampOrStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Day and month only, for lines where the year is obvious. */
export function formatShortDate(timestamp: number): string {
  return startOfDay(timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Whole days from today: 0 = today, negative = past. */
export function getDaysDiff(timestamp: number): number {
  return Math.round((startOfDay(timestamp).getTime() - startOfDay(new Date()).getTime()) / ONE_DAY_MS);
}

export function formatSpan(days: number): string {
  const n = Math.abs(days);
  if (n > 60) return `${Math.round(n / 30.44)} months`;
  return n === 1 ? '1 day' : `${n} days`;
}

export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/* --------------------------------------------------------------------------
   Status
   -------------------------------------------------------------------------- */

/** Most recent service, taken from the history so the two can't disagree. */
export function getLastServiceDate(appliance: Appliance): string | null {
  const dates = (appliance.serviceHistory || []).map((r) => r.date);
  if (appliance.ls) dates.push(appliance.ls);
  return dates.length > 0 ? dates.sort()[dates.length - 1] : null;
}

/**
 * Each appliance gets exactly one status, the most pressing first:
 * Overdue > Due soon > Incomplete > Expired > All good.
 */
export function calculateApplianceStatus(appliance: Appliance): ApplianceStatus {
  const expiryDate = appliance.pd && appliance.w ? addMonths(appliance.pd, appliance.w) : null;
  const lastServiceDate = getLastServiceDate(appliance);
  const serviceBase = lastServiceDate || appliance.pd;
  const nextServiceDate = appliance.si && serviceBase ? addMonths(serviceBase, appliance.si) : null;

  const warrantyDays = expiryDate !== null ? getDaysDiff(expiryDate) : null;
  const serviceDays = nextServiceDate !== null ? getDaysDiff(nextServiceDate) : null;
  const needsDetails = !appliance.pd || !appliance.w;

  const common = {
    expiryDate,
    nextServiceDate,
    lastServiceDate,
    warrantyDays,
    serviceDays,
    focus: null,
    needsDetails,
  };

  // 1. Overdue: the service date has passed
  if (serviceDays !== null && serviceDays < 0) {
    return {
      ...common,
      focus: 'service',
      kind: 'red',
      statusType: 'Overdue',
      pillText: 'Overdue',
      detail: `Service ${formatSpan(serviceDays)} late`,
    };
  }

  // 2. Due soon: service or warranty end is within DUE_SOON_DAYS
  const serviceSoon = serviceDays !== null && serviceDays <= DUE_SOON_DAYS;
  const warrantySoon = warrantyDays !== null && warrantyDays >= 0 && warrantyDays <= DUE_SOON_DAYS;
  if (serviceSoon || warrantySoon) {
    const serviceFirst = serviceSoon && (!warrantySoon || serviceDays! <= warrantyDays!);
    return {
      ...common,
      focus: serviceFirst ? 'service' : 'warranty',
      kind: 'yellow',
      statusType: 'Due soon',
      pillText: 'Due soon',
      detail: serviceFirst
        ? serviceDays === 0
          ? 'Service due today'
          : `Service in ${formatSpan(serviceDays!)}`
        : warrantyDays === 0
        ? 'Warranty ends today'
        : `Warranty ends in ${formatSpan(warrantyDays!)}`,
    };
  }

  // 3. Incomplete: not enough details to track the warranty
  if (needsDetails) {
    return {
      ...common,
      kind: 'gray',
      statusType: 'Incomplete',
      pillText: 'Incomplete',
      detail: !appliance.pd ? 'Add purchase date' : 'Add warranty period',
    };
  }

  // 4. Expired: the warranty has ended
  if (warrantyDays !== null && warrantyDays < 0) {
    return {
      ...common,
      kind: 'red',
      statusType: 'Expired',
      pillText: 'Expired',
      detail: `Warranty ended ${formatDate(expiryDate!)}`,
    };
  }

  // 5. All good
  return {
    ...common,
    kind: 'green',
    statusType: 'All good',
    pillText: 'All good',
    detail: `Warranty till ${formatDate(expiryDate!)}`,
  };
}

/* --------------------------------------------------------------------------
   Suggestions
   -------------------------------------------------------------------------- */

export interface SmartSuggestion {
  warrantyMonths: number;
  serviceMonths: number;
  source: string;
}

export function getSmartSuggestion(
  brand: string | undefined,
  categoryKey: string,
  existingAppliances: Appliance[],
  excludeId?: number | null
): SmartSuggestion | null {
  if (!categoryKey) return null;
  const b = (brand || '').trim().toLowerCase();

  // 1. Check user history
  if (b) {
    const historical = [...existingAppliances]
      .reverse()
      .find(
        (a) =>
          a.c === categoryKey &&
          (a.b || '').trim().toLowerCase() === b &&
          a.w &&
          a.id !== excludeId
      );
    if (historical && historical.w) {
      return {
        warrantyMonths: historical.w,
        serviceMonths: historical.si || 0,
        source: `your last ${historical.b} ${CATEGORIES[historical.c]?.name.toLowerCase()}`,
      };
    }
  }

  // 2. Check brand heuristics
  const key = `${b}|${categoryKey}`;
  const def = BRAND_DEFAULTS[key];
  if (def) {
    return {
      warrantyMonths: def[0],
      serviceMonths: def[1],
      source: `typical for ${brand} ${CATEGORIES[categoryKey as keyof typeof CATEGORIES]?.name.toLowerCase()}s`,
    };
  }

  // 3. Fallback to category standard
  const cat = CATEGORIES[categoryKey as keyof typeof CATEGORIES];
  if (cat && cat.defaultServiceInterval > 0) {
    return {
      warrantyMonths: 0,
      serviceMonths: cat.defaultServiceInterval,
      source: `usual for a ${cat.name.toLowerCase()}`,
    };
  }

  return null;
}

/** Says everything the suggestion will fill in, e.g. "Typical: 12-month warranty, service every 6 months". */
export function describeSuggestion(s: SmartSuggestion): string {
  const parts: string[] = [];
  if (s.warrantyMonths > 0) parts.push(`${s.warrantyMonths}-month warranty`);
  if (s.serviceMonths > 0) parts.push(`service every ${s.serviceMonths} months`);
  return `Typical: ${parts.join(', ')}. Tap to fill in`;
}
