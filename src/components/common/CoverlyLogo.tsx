import React from 'react';

interface CoverlyLogoProps {
  className?: string;
  size?: number | string;
  withWordmark?: boolean;
  forceTheme?: 'light' | 'dark';
  src?: string;
  lightSrc?: string;
  darkSrc?: string;
}

export const CoverlyLogo: React.FC<CoverlyLogoProps> = ({
  className = 'h-8 w-8',
  size,
  withWordmark = false,
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={size ? { width: size, height: size } : undefined}
      aria-label="Coverly logo"
    >
      {withWordmark ? (
        <div className="flex flex-col items-center w-full h-full">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <path fillRule="evenodd" className="fill-[#1F2A44] dark:fill-[#F0F3FA]" d="M64 16H136A38 38 0 0 1 174 54V146A38 38 0 0 1 136 184H64A38 38 0 0 1 26 146V54A38 38 0 0 1 64 16ZM135.61 149.39A49.5 49.5 0 1 1 135.61 80.61A11.5 11.5 0 0 1 119.06 96.59A26.5 26.5 0 1 0 119.06 133.41A11.5 11.5 0 0 1 135.61 149.39ZM61 37H89A7 7 0 0 1 89 51H61A7 7 0 0 1 61 37Z" /><circle cx="138" cy="44" r="10" className="fill-[#B4C2FF] dark:fill-[#4A6FA5]" />
          </svg>
          <span className="mt-1 text-[16px] font-extrabold tracking-tight text-[#1F2A44] dark:text-[#F0F3FA]">
            coverly
          </span>
        </div>
      ) : (
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <path fillRule="evenodd" className="fill-[#1F2A44] dark:fill-[#F0F3FA]" d="M64 16H136A38 38 0 0 1 174 54V146A38 38 0 0 1 136 184H64A38 38 0 0 1 26 146V54A38 38 0 0 1 64 16ZM135.61 149.39A49.5 49.5 0 1 1 135.61 80.61A11.5 11.5 0 0 1 119.06 96.59A26.5 26.5 0 1 0 119.06 133.41A11.5 11.5 0 0 1 135.61 149.39ZM61 37H89A7 7 0 0 1 89 51H61A7 7 0 0 1 61 37Z" /><circle cx="138" cy="44" r="10" className="fill-[#B4C2FF] dark:fill-[#4A6FA5]" />
        </svg>
      )}
    </div>
  );
};
