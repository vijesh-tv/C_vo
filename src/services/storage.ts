import { Appliance } from '../types/appliance';
import { UserSettings } from '../types/settings';
import { getTodayOffsetString } from './statusEngine';

const STORAGE_KEY_APPLIANCES = 'homeguard_appliances';
const STORAGE_KEY_SETTINGS = 'homeguard_settings';

export const INITIAL_APPLIANCES: Appliance[] = [
  // 1. Normal / Active Protection (Green)
  {
    id: 1,
    n: 'Samsung 253L Double Door Refrigerator',
    c: 'fridge',
    b: 'Samsung',
    pd: '2026-04-10',
    w: 36,
    si: 12,
    ls: '2026-04-10',
    p: 34555,
    s: 'Reliance',
    sn: 'FGGT4456FF',
    docs: ['dyson_vaccum_cleaner_tax_invoice.pdf', 'invoice.pdf'],
  },
  // 2. Warranty Expiring Soon (Yellow - ends in ~15 days)
  {
    id: 2,
    n: 'LG 1.5 Ton 5 Star Split AC',
    c: 'ac',
    b: 'LG',
    pd: getTodayOffsetString(-350),
    w: 12,
    si: 6,
    ls: getTodayOffsetString(-120),
    p: 44500,
    s: 'Croma',
    sn: 'MS-Q18YNZA',
    docs: ['LG_AC_TaxInvoice.pdf'],
  },
  // 3. Service Due / Overdue (Red - filter service overdue by 1 month)
  {
    id: 3,
    n: 'Kent Grand Plus RO Water Purifier',
    c: 'wp',
    b: 'Kent',
    pd: getTodayOffsetString(-240),
    w: 24,
    si: 3,
    ls: getTodayOffsetString(-120),
    p: 18500,
    s: 'Amazon Retail',
    sn: 'KNT-RO-94812',
    docs: ['Installation_Receipt.pdf'],
  },
  // 4. Warranty Expired (Red - 2-year warranty expired)
  {
    id: 4,
    n: 'Bosch Serie 6 Front Load Washing Machine',
    c: 'wm',
    b: 'Bosch',
    pd: getTodayOffsetString(-850),
    w: 24,
    si: 12,
    ls: getTodayOffsetString(-300),
    p: 38990,
    s: 'Vijay Sales',
    sn: 'WAT28461IN',
    docs: ['VijaySales_Invoice.pdf'],
  },
  // 5. No Warranty Details Added (Gray - incomplete setup)
  {
    id: 5,
    n: 'IFB 30L Convection Microwave',
    c: 'mw',
    b: 'IFB',
    pd: getTodayOffsetString(-45),
    si: 12,
    p: 15400,
    s: 'Flipkart',
    docs: [],
  },
];

export const INITIAL_SETTINGS: UserSettings = {
  isOnboarded: true,
  isGuest: true,
  userName: 'Guest',
  userEmail: '',
  w1: 30,
  w2: 7,
  sr: 14,
  rcp: '',
  quiet: true,
  cal: false,
  theme: 'dark',
};

export function loadAppliances(): Appliance[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_APPLIANCES);
    if (!raw) {
      saveAppliances(INITIAL_APPLIANCES);
      return INITIAL_APPLIANCES;
    }
    const parsed = JSON.parse(raw);
    // If the array has at least 5 appliances, use it
    if (Array.isArray(parsed) && parsed.length >= 5) {
      return parsed;
    }
    // If fewer than 5 items or corrupted, replenish with all 5 demo appliances
    saveAppliances(INITIAL_APPLIANCES);
    return INITIAL_APPLIANCES;
  } catch (err) {
    console.error('Failed to load appliances from localStorage', err);
    return INITIAL_APPLIANCES;
  }
}

export function saveAppliances(appliances: Appliance[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_APPLIANCES, JSON.stringify(appliances));
  } catch (err) {
    console.error('Failed to save appliances to localStorage', err);
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return INITIAL_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...INITIAL_SETTINGS,
      theme: 'dark',
      ...parsed,
      isOnboarded: true,
      isGuest: true,
      userName: 'Guest',
      userEmail: 'guest@email.com',
    };
  } catch (err) {
    console.error('Failed to load settings from localStorage', err);
    return INITIAL_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    localStorage.setItem('hgs', JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings to localStorage', err);
  }
}
