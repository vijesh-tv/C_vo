import { ApplianceCategoryKey, SystemStatusType } from './appliance';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface UserSettings {
  isOnboarded: boolean; // whether onboarding has been completed
  isGuest: boolean; // whether user is using app as guest
  userName: string;
  userEmail: string;
  w1: number; // Days before warranty expiry for 1st reminder
  w2: number; // Days before warranty expiry for 2nd reminder
  sr: number; // Days before service due for reminder
  rcp: string; // Additional recipient email
  quiet: boolean; // Quiet hours toggle (10 PM – 7 AM)
  cal: boolean; // Calendar sync enabled
  theme: ThemeMode; // Visual theme
}

export type ActivePage = 'home' | 'form' | 'detail' | 'profile' | 'sub' | 'notifications' | 'login';
export type SubPageKey = 'rem' | 'cal' | 'app' | 'setup' | 'help';

export interface AppNotification {
  id: string;
  applianceId?: number;
  applianceName?: string;
  applianceCategory?: ApplianceCategoryKey;
  statusType?: SystemStatusType;
  type: 'service_overdue' | 'service_due' | 'warranty_expiring' | 'warranty_expired' | 'incomplete' | 'system';
  title: string;
  description: string;
  summary?: string; // Short version for the home card, where only one line fits
  timeAgo?: string;
  isRead: boolean;
  priority: 'urgent' | 'warning' | 'info';
  actionLabel?: string;
}


