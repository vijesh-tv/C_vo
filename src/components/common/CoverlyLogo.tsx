import React from 'react';

interface CoverlyLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'filled' | 'monochrome';
}

/**
 * Official App Brand Logo:
 * An appliance front whose door is the letter C, with a control bar and indicator light.
 * Inlined (not an <img>) so its colors follow the app's light / dark theme.
 */
export const CoverlyLogo: React.FC<CoverlyLogoProps> = ({
  className = 'h-8 w-8',
  size,
  variant = 'filled',
}) => {
  const isMono = variant === 'monochrome';

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      role="img"
      aria-label="Coverly"
    >
      {/* Body, with the C door and control bar cut out */}
      <path
        d="M64 16H136A38 38 0 0 1 174 54V146A38 38 0 0 1 136 184H64A38 38 0 0 1 26 146V54A38 38 0 0 1 64 16ZM135.61 149.39A49.5 49.5 0 1 1 135.61 80.61A11.5 11.5 0 0 1 119.06 96.59A26.5 26.5 0 1 0 119.06 133.41A11.5 11.5 0 0 1 135.61 149.39ZM61 37H89A7 7 0 0 1 89 51H61A7 7 0 0 1 61 37Z"
        className={isMono ? 'fill-current' : 'fill-[#1F2A44] dark:fill-[#F0F3FA]'}
        fillRule="evenodd"
      />
      {/* Indicator light */}
      <circle
        cx="138"
        cy="44"
        r="10"
        className={isMono ? 'fill-current opacity-40' : 'fill-[#B4C2FF] dark:fill-[#4A6FA5]'}
      />
    </svg>
  );
};
