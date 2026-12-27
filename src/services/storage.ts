import { Appliance } from '../types/appliance';
import { UserSettings } from '../types/settings';
import { getTodayOffsetString } from './statusEngine';

const STORAGE_KEY_APPLIANCES = 'homeguard_appliances';
const STORAGE_KEY_SETTINGS = 'homeguard_settings';
const STORAGE_KEY_VERSION = 'coverly_data_version';
const DATA_VERSION = '2';

/**
 * Sample home shown on first use: one appliance in each status.
 * Dates are relative to today so the statuses are right whenever it is opened.
 */
export const INITIAL_APPLIANCES: Appliance[] = [
  // All good
  {
    id: 1,
    n: 'Kitchen fridge',
    c: 'fridge',
    b: 'Samsung',
    pd: getTodayOffsetString(-200),
    w: 24,
    si: 12,
    p: 78990,
    s: 'Reliance Digital',
    sn: 'RF-FD-58014',
    docs: ['fridge-invoice.pdf', 'fridge-warranty-card.pdf'],
    notes: '580 L, French door',
  },
  // Due soon: warranty ends in about two weeks
  {
    id: 2,
    n: 'Bedroom AC',
    c: 'ac',
    b: 'LG',
    pd: getTodayOffsetString(-350),
    w: 12,
    si: 6,
    ls: getTodayOffsetString(-120),
    serviceHistory: [
      { id: 'demo-ac-1', date: getTodayOffsetString(-120), note: 'Filters cleaned, gas pressure checked', cost: 599 },
    ],
    p: 44500,
    s: 'Croma',
    sn: 'MS-Q18YNZA',
    docs: ['ac-invoice.pdf', 'ac-warranty-card.pdf'],
    notes: '1.5 ton, 5 star, split',
  },
  // Overdue: filter service is about a month late
  {
    id: 3,
    n: 'Water purifier',
    c: 'wp',
    b: 'Kent',
    pd: getTodayOffsetString(-240),
    w: 12,
    si: 3,
    ls: getTodayOffsetString(-120),
    serviceHistory: [
      { id: 'demo-wp-1', date: getTodayOffsetString(-120), note: 'Sediment and carbon filters replaced', cost: 1450 },
    ],
    p: 18500,
    s: 'Amazon',
    sn: 'KNT-RO-94812',
    docs: ['purifier-invoice.pdf'],
  },
  // Expired: two-year warranty has ended, service is up to date
  {
    id: 4,
    n: 'Washing machine',
    c: 'wm',
    b: 'Bosch',
    pd: getTodayOffsetString(-850),
    w: 24,
    si: 12,
    ls: getTodayOffsetString(-300),
    serviceHistory: [
      { id: 'demo-wm-2', date: getTodayOffsetString(-300), note: 'Drum cleaned, inlet filter checked', cost: 850 },
      { id: 'demo-wm-1', date: getTodayOffsetString(-660), note: 'First yearly service' },
    ],
    p: 38990,
    s: 'Vijay Sales',
    sn: 'WAT28461IN',
    docs: ['washer-invoice.pdf', 'washer-warranty-card.pdf'],
    notes: '8 kg, front load',
  },
  // Incomplete: no warranty period yet
  {
    id: 5,
    n: 'Microwave',
    c: 'mw',
    b: 'IFB',
    pd: getTodayOffsetString(-45),
    si: 12,
    p: 15400,
    s: 'Flipkart',
    docs: [],
    notes: '30 L, convection',
  },
];

/** Names the first version of the sample data used, so saved copies can be refreshed. */
const OLD_SAMPLE_NAMES: Record<number, string> = {
  1: 'Samsung 253L Double Door Refrigerator',
  2: 'LG 1.5 Ton 5 Star Split AC',
  3: 'Kent Grand Plus RO Water Purifier',
  4: 'Bosch Serie 6 Front Load Washing Machine',
  5: 'IFB 30L Convection Microwave',
};

/** Refreshes old sample appliances and leaves everything the user added alone. */
function migrateAppliances(saved: Appliance[]): Appliance[] {
  return saved.map((a) => {
    const sample = OLD_SAMPLE_NAMES[a.id] === a.n ? INITIAL_APPLIANCES.find((x) => x.id === a.id) : null;
    if (sample) return sample;
    if (a.ls && !(a.serviceHistory && a.serviceHistory.length > 0)) {
      return { ...a, serviceHistory: [{ id: `sh-${a.id}`, date: a.ls, note: 'Service recorded' }] };
    }
    return a;
  });
}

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
    const parsed = raw ? JSON.parse(raw) : null;

    // First visit (or unreadable data): start with the sample home
    if (!Array.isArray(parsed)) {
      saveAppliances(INITIAL_APPLIANCES);
      return INITIAL_APPLIANCES;
    }

    if (localStorage.getItem(STORAGE_KEY_VERSION) !== DATA_VERSION) {
      const migrated = migrateAppliances(parsed);
      saveAppliances(migrated);
      return migrated;
    }

    // Otherwise show exactly what the user has, even if that is nothing
    return parsed;
  } catch (err) {
    console.error('Failed to load appliances from localStorage', err);
    return INITIAL_APPLIANCES;
  }
}

export function saveAppliances(appliances: Appliance[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_APPLIANCES, JSON.stringify(appliances));
    localStorage.setItem(STORAGE_KEY_VERSION, DATA_VERSION);
  } catch (err) {
    console.error('Failed to save appliances to localStorage', err);
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (!raw) return INITIAL_SETTINGS;
    const parsed = JSON.parse(raw);
    const merged: UserSettings = { ...INITIAL_SETTINGS, ...parsed, isOnboarded: true };

    // Someone is a guest until they have saved both a name and an email.
    // 'guest@email.com' was a made-up placeholder in earlier versions.
    const hasProfile =
      !merged.isGuest && Boolean(merged.userName) && Boolean(merged.userEmail) && merged.userEmail !== 'guest@email.com';
    return hasProfile ? merged : { ...merged, isGuest: true, userName: 'Guest', userEmail: '' };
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
