import React from 'react';

interface CoverlyLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'filled' | 'monochrome';
}

/**
 * Official App Brand Logo:
 * Solid squircle with integrated lightning-bolt cutout and rightward horizontal channel forming a stylized 'C'.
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
      aria-label="App logo"
    >
      <path
        d="M 64 26
           C 100 26, 136 26, 156 38
           C 176 50, 184 72, 184 100
           C 184 128, 176 150, 156 162
           C 136 174, 100 174, 64 174
           C 28 174, 16 154, 16 100
           C 16 46, 28 26, 64 26 Z
           M 112 56
           L 68 114
           H 98
           L 88 160
           L 122 114
           H 186
           V 100
           H 108
           L 112 56 Z"
        className={isMono ? 'fill-current' : 'fill-slate-900 dark:fill-white'}
        fillRule="evenodd"
      />
    </svg>
  );
};
