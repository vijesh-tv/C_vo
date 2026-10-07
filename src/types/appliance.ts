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
}

export type StatusKind = 'green' | 'yellow' | 'red' | 'gray';

export interface ApplianceStatus {
  kind: StatusKind;
  headline: string;
  pillText: string;
  expiryDate: number | null; // epoch ms
  nextServiceDate: number | null; // epoch ms
  needsDetails?: boolean;
}
