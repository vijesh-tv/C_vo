import { Appliance, ApplianceStatus } from '../types/appliance';
import { BRAND_DEFAULTS, CATEGORIES } from '../constants/categories';

export const ONE_DAY_MS = 86_400_000;

export function getTodayOffsetString(daysOffset: number): string {
  const d = new Date(Date.now() + daysOffset * ONE_DAY_MS);
  return d.toISOString().slice(0, 10);
}

export function addMonths(dateStr: string, months: number): number {
  const x = new Date(dateStr);
  x.setMonth(x.getMonth() + months);
  return x.getTime();
}

export function formatDate(timestampOrStr: number | string): string {
  const d = new Date(timestampOrStr);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDaysDiff(timestamp: number): number {
  return Math.round((timestamp - Date.now()) / ONE_DAY_MS);
}

export function formatSpan(daysDiff: number): string {
  if (daysDiff > 60) {
    return `${Math.round(daysDiff / 30)} months`;
  }
  return `${daysDiff} days`;
}

export function calculateApplianceStatus(appliance: Appliance): ApplianceStatus {
  const now = Date.now();
  const expiryDate = appliance.pd && appliance.w ? addMonths(appliance.pd, appliance.w) : null;
  const baseServiceDate = appliance.ls || appliance.pd;
  const nextServiceDate =
    appliance.si && baseServiceDate
      ? addMonths(baseServiceDate, appliance.si)
      : null;

  if (!appliance.pd) {
    return {
      kind: 'gray',
      headline: 'Add purchase date to track warranty →',
      pillText: 'Incomplete',
      expiryDate,
      nextServiceDate,
      needsDetails: true,
    };
  }

  if (!appliance.w) {
    return {
      kind: 'gray',
      headline: 'Add warranty period →',
      pillText: 'Incomplete',
      expiryDate,
      nextServiceDate,
      needsDetails: true,
    };
  }

  if (expiryDate && expiryDate < now) {
    return {
      kind: 'red',
      headline: 'Warranty expired',
      pillText: 'Expired',
      expiryDate,
      nextServiceDate,
    };
  }

  if (nextServiceDate && nextServiceDate < now) {
    const overdueDays = -getDaysDiff(nextServiceDate);
    return {
      kind: 'red',
      headline: `Service overdue by ${formatSpan(overdueDays)}`,
      pillText: 'Overdue',
      expiryDate,
      nextServiceDate,
    };
  }

  if (expiryDate) {
    const daysLeft = getDaysDiff(expiryDate);
    if (daysLeft <= 30) {
      return {
        kind: 'yellow',
        headline: `Warranty ends in ${daysLeft} days`,
        pillText: `${daysLeft} days`,
        expiryDate,
        nextServiceDate,
      };
    }
  }

  if (nextServiceDate) {
    const daysLeft = getDaysDiff(nextServiceDate);
    if (daysLeft <= 7) {
      return {
        kind: 'yellow',
        headline: `Service due in ${daysLeft} days`,
        pillText: `${daysLeft} days`,
        expiryDate,
        nextServiceDate,
      };
    }
  }

  return {
    kind: 'green',
    headline: expiryDate ? `Warranty till ${formatDate(expiryDate)}` : 'Active',
    pillText: 'Valid',
    expiryDate,
    nextServiceDate,
  };
}

export function getSmartSuggestion(
  brand: string | undefined,
  categoryKey: string,
  existingAppliances: Appliance[],
  excludeId?: number | null
): { warrantyMonths: number; serviceMonths: number; source: string } | null {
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
