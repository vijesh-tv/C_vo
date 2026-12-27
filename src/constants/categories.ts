import { ApplianceCategoryKey, CategoryInfo } from '../types/appliance';

export const CATEGORIES: Record<ApplianceCategoryKey, CategoryInfo> = {
  ac: { icon: '❄️', name: 'Air conditioner', defaultServiceInterval: 6 },
  fridge: { icon: '🧊', name: 'Refrigerator', defaultServiceInterval: 12 },
  wm: { icon: '🫧', name: 'Washing machine', defaultServiceInterval: 12 },
  tv: { icon: '📺', name: 'Television', defaultServiceInterval: 0 },
  wp: { icon: '💧', name: 'Water purifier', defaultServiceInterval: 3 },
  mw: { icon: '📡', name: 'Microwave', defaultServiceInterval: 12 },
  gy: { icon: '🔥', name: 'Geyser', defaultServiceInterval: 12 },
  other: { icon: '🔧', name: 'Other', defaultServiceInterval: 0 },
};

// Known brand + category heuristics: [warranty months, service interval months]
// Warranty is the cover on the whole product, not longer part-only cover such as a compressor.
// 0 service months = no routine service, as for TVs.
export const BRAND_DEFAULTS: Record<string, [number, number]> = {
  'lg|ac': [12, 6],
  'voltas|ac': [12, 6],
  'daikin|ac': [12, 6],
  'samsung|fridge': [12, 12],
  'lg|fridge': [12, 12],
  'whirlpool|fridge': [12, 12],
  'kent|wp': [12, 3],
  'aquaguard|wp': [12, 3],
  'bosch|wm': [12, 12],
  'ifb|wm': [12, 12],
  'lg|wm': [12, 12],
  'samsung|wm': [12, 12],
  'sony|tv': [12, 0],
  'samsung|tv': [12, 0],
  'lg|tv': [12, 0],
};
