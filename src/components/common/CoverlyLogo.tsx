import React from 'react';

interface CoverlyLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'filled' | 'monochrome';
}

/**
 * Official Coverly Brand Logo:
 * Shield with inner home roof chevron and rounded appliance squircle foundation.
 */
export const CoverlyLogo: React.FC<CoverlyLogoProps> = ({
  className = 'h-8 w-8',
  size,
  variant = 'filled',
}) => {
  const isMono = variant === 'monochrome';

  return (
    <svg
      viewBox="0 0 100 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      aria-label="Coverly logo"
    >
      {/* Outer Shield Container */}
      <path
        d="M50 4 C78 12 88 20 88 44 C88 74 65 96 50 104 C35 96 12 74 12 44 C12 20 22 12 50 4 Z"
        className={isMono ? 'fill-current' : 'fill-[#1F2A44] dark:fill-white'}
      />
      {/* Inner Roof Chevron */}
      <path
        d="M26 48 L46.5 28.5 C48.4 26.6 51.6 26.6 53.5 28.5 L74 48"
        className={isMono ? 'stroke-current' : 'stroke-white dark:stroke-[#1F2A44]'}
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner Rounded Squircle */}
      <rect
        x="37"
        y="54"
        width="26"
        height="22"
        rx="7"
        className={isMono ? 'fill-current' : 'fill-white dark:fill-[#1F2A44]'}
      />
    </svg>
  );
};
