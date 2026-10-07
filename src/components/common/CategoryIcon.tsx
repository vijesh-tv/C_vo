import React from 'react';
import {
  AirVent,
  Refrigerator,
  WashingMachine,
  Tv,
  Droplets,
  Microwave,
  Flame,
  Wrench,
  LucideProps,
} from 'lucide-react';
import { ApplianceCategoryKey } from '../../types/appliance';

interface CategoryIconProps extends LucideProps {
  category: ApplianceCategoryKey;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  className = 'h-5 w-5',
  strokeWidth = 2,
  ...props
}) => {
  switch (category) {
    case 'ac':
      return <AirVent className={className} strokeWidth={strokeWidth} {...props} />;
    case 'fridge':
      return <Refrigerator className={className} strokeWidth={strokeWidth} {...props} />;
    case 'wm':
      return <WashingMachine className={className} strokeWidth={strokeWidth} {...props} />;
    case 'tv':
      return <Tv className={className} strokeWidth={strokeWidth} {...props} />;
    case 'wp':
      return <Droplets className={className} strokeWidth={strokeWidth} {...props} />;
    case 'mw':
      return <Microwave className={className} strokeWidth={strokeWidth} {...props} />;
    case 'gy':
      return <Flame className={className} strokeWidth={strokeWidth} {...props} />;
    case 'other':
    default:
      return <Wrench className={className} strokeWidth={strokeWidth} {...props} />;
  }
};
