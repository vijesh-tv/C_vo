import { SystemStatusType } from '../../types/appliance';

interface StatusStyle {
  text: string;
  tag: string;
  /** Text colour on the navy field */
  onField: string;
}

/** The one place that decides which colour a status has. */
export const STATUS_STYLE: Record<SystemStatusType, StatusStyle> = {
  Overdue: { text: 'text-late', tag: 'bg-late-bg text-late', onField: 'text-field-late' },
  Expired: { text: 'text-late', tag: 'bg-late-bg text-late', onField: 'text-field-late' },
  'Due soon': { text: 'text-soon', tag: 'bg-soon-bg text-soon', onField: 'text-field-soon' },
  'All good': { text: 'text-good', tag: 'bg-good-bg text-good', onField: 'text-field-good' },
  Incomplete: { text: 'text-muted', tag: 'bg-fill-strong text-ink', onField: 'text-field-muted' },
};
