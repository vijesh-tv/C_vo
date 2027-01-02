import React from 'react';

interface CoverlyLogoProps {
  size?: number;
  /** White on the navy field, whatever the theme */
  onField?: boolean;
}

/** The "Front loader" mark: a washing machine whose door is a C. */
export const CoverlyLogo: React.FC<CoverlyLogoProps> = ({ size = 32, onField }) => (
  <svg viewBox="22 12 156 176" width={size} height={size} fill="none" role="img" aria-label="Coverly logo" className="flex-none">
    <path
      fillRule="evenodd"
      className={onField ? 'fill-field-ink' : 'fill-ink'}
      d="M64 16H136A38 38 0 0 1 174 54V146A38 38 0 0 1 136 184H64A38 38 0 0 1 26 146V54A38 38 0 0 1 64 16ZM135.61 149.39A49.5 49.5 0 1 1 135.61 80.61A11.5 11.5 0 0 1 119.06 96.59A26.5 26.5 0 1 0 119.06 133.41A11.5 11.5 0 0 1 135.61 149.39ZM61 37H89A7 7 0 0 1 89 51H61A7 7 0 0 1 61 37Z"
    />
    <circle cx="138" cy="44" r="10" className="fill-[#6C80E8]" />
  </svg>
);
