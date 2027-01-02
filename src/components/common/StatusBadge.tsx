import React from 'react';
import { SystemStatusType } from '../../types/appliance';
import { STATUS_STYLE } from './statusStyle';

export const StatusBadge: React.FC<{ status: SystemStatusType; className?: string }> = ({ status, className = '' }) => (
  <span
    className={`inline-flex flex-none items-center rounded-full px-2.5 py-1 text-caption font-semibold leading-none whitespace-nowrap ${STATUS_STYLE[status].tag} ${className}`}
  >
    {status}
  </span>
);
