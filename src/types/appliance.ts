export type ApplianceCategoryKey =
  | 'ac'
  | 'fridge'
  | 'wm'
  | 'tv'
  | 'wp'
  | 'mw'
  | 'gy'
  | 'other';

export interface CategoryInfo {
  icon: string;
  name: string;
  defaultServiceInterval: number; // months (0 if no regular service needed)
}

export interface ServiceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  note?: string;
  cost?: number;
  technician?: string;
}

export interface Appliance {
  id: number;
  n: string; // Appliance name
  c: ApplianceCategoryKey; // Category
  b?: string; // Brand
  pd?: string; // Purchase date (YYYY-MM-DD)
  w?: number; // Warranty in months
  si?: number; // Service interval in months
  ls?: string; // Last serviced date (YYYY-MM-DD)
  serviceHistory?: ServiceRecord[]; // List of past service records
  p?: number; // Price (₹)
  s?: string; // Store / Vendor
  sn?: string; // Serial / Model number
  docs?: string[]; // Uploaded documents / invoices
  notes?: string; // Additional notes
}

export type StatusKind = 'green' | 'yellow' | 'red' | 'gray';

export type SystemStatusType =
  | 'Overdue'
  | 'Due soon'
  | 'Expired'
  | 'Incomplete'
  | 'All good';

export interface ApplianceStatus {
  kind: StatusKind;
  statusType: SystemStatusType;
  pillText: SystemStatusType;
  detail: string; // One short line that explains the status, used on every screen
  expiryDate: number | null; // epoch ms
  nextServiceDate: number | null; // epoch ms
  lastServiceDate: string | null; // YYYY-MM-DD
  warrantyDays: number | null; // days until the warranty ends (negative = ended)
  serviceDays: number | null; // days until the next service (negative = late)
  focus: 'service' | 'warranty' | null; // What makes it Overdue or Due soon
  needsDetails: boolean; // purchase date or warranty period is missing
}
