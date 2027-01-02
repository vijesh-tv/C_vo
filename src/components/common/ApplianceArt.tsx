import React from 'react';
import { ApplianceCategoryKey } from '../../types/appliance';

/* One light, from the left: every body is enamel white with a shadow plane down its right side. */
const BODY = '#FBFCFF';
const SHADE = '#D5DBEF';
const EDGE = '#A9B3D3';
const INK = '#1B2550';
const PERI = '#B4C2FF';
const BLUE = '#6C80E8';
const GLASS = '#34427F';
const WARM = '#FFB26B';

const ART: Record<ApplianceCategoryKey, React.ReactNode> = {
  fridge: (
    <>
      <rect x="36" y="110" width="8" height="5" fill={INK} />
      <rect x="76" y="110" width="8" height="5" fill={INK} />
      <rect x="28" y="6" width="64" height="105" rx="8" fill={BODY} />
      <path d="M80 6h4a8 8 0 0 1 8 8v89a8 8 0 0 1-8 8h-4z" fill={SHADE} />
      <path d="M60 7v63M28 71h64" stroke={EDGE} strokeWidth="1.8" />
      <rect x="35" y="24" width="15" height="21" rx="3" fill={INK} />
      <rect x="38" y="27" width="9" height="5" rx="1.5" fill={PERI} />
      <path d="M55.5 24v33M64.5 24v33M44 80h32" stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  wm: (
    <>
      <rect x="28" y="108" width="10" height="5" fill={INK} />
      <rect x="82" y="108" width="10" height="5" fill={INK} />
      <rect x="18" y="12" width="84" height="97" rx="9" fill={BODY} />
      <path d="M89 12h4a9 9 0 0 1 9 9v79a9 9 0 0 1-9 9h-4z" fill={SHADE} />
      <path d="M18 34h84" stroke={EDGE} strokeWidth="1.8" />
      <rect x="27" y="19" width="26" height="8" rx="4" fill={INK} />
      <circle cx="80" cy="23" r="6" fill={PERI} />
      <circle cx="60" cy="71" r="30" fill={INK} />
      <circle cx="60" cy="71" r="22" fill={GLASS} />
      <path d="M38.4 75c7-6 14 4 22 0s14-4 21.3 0A22 22 0 0 1 38.4 75z" fill={PERI} />
      <path d="M46 62a17 17 0 0 1 10-8" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </>
  ),
  ac: (
    <>
      <rect x="6" y="28" width="108" height="42" rx="11" fill={BODY} />
      <path d="M6 55h108v4a11 11 0 0 1-11 11H17A11 11 0 0 1 6 59z" fill={SHADE} />
      <rect x="16" y="58" width="88" height="6" rx="3" fill={INK} />
      <rect x="84" y="38" width="18" height="8" rx="4" fill={INK} />
      <circle cx="89" cy="42" r="1.8" fill={PERI} />
      <path d="M30 80c-5 6 5 10 0 17M60 80c-5 8 5 13 0 22M90 80c-5 6 5 10 0 17" stroke={BLUE} strokeWidth="4" strokeLinecap="round" fill="none" />
    </>
  ),
  tv: (
    <>
      <path d="M44 88h32l6 14H38z" fill={SHADE} />
      <rect x="32" y="99" width="56" height="6" rx="3" fill={BODY} />
      <rect x="5" y="18" width="110" height="72" rx="6" fill={INK} />
      <rect x="10" y="23" width="100" height="61" rx="2" fill={BLUE} />
      <circle cx="82" cy="42" r="9" fill={WARM} />
      <path d="M10 70c18-20 32-20 50-4 12-12 30-14 50 2v14a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill={PERI} />
      <path d="M10 78c22-12 42-4 56-4s30-6 44 2v6a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z" fill={BODY} />
    </>
  ),
  wp: (
    <>
      <rect x="28" y="6" width="64" height="105" rx="10" fill={BODY} />
      <path d="M79 6h3a10 10 0 0 1 10 10v85a10 10 0 0 1-10 10h-3z" fill={SHADE} />
      <rect x="36" y="14" width="48" height="42" rx="6" fill={GLASS} />
      <path d="M36 32c8-5 14 4 24 0s16-4 24 0v18a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#7FD3EE" />
      <circle cx="74" cy="22" r="2.5" fill={PERI} />
      <rect x="36" y="64" width="48" height="39" rx="6" fill={INK} />
      <path d="M60 64v8" stroke={PERI} strokeWidth="7" strokeLinecap="round" />
      <path d="M51 83h18l-2.5 20h-13z" fill="#7FD3EE" />
      <path d="M51 83h18l-.7 5H51.700z" fill="#D9F3FC" />
    </>
  ),
  mw: (
    <>
      <rect x="18" y="94" width="12" height="5" fill={INK} />
      <rect x="90" y="94" width="12" height="5" fill={INK} />
      <rect x="5" y="26" width="110" height="69" rx="9" fill={BODY} />
      <path d="M84 26h22a9 9 0 0 1 9 9v51a9 9 0 0 1-9 9H84z" fill={SHADE} />
      <rect x="13" y="35" width="64" height="51" rx="6" fill={INK} />
      <rect x="19" y="41" width="52" height="39" rx="3" fill={WARM} />
      <path d="M31 62h28a14 11 0 0 1-28 0z" fill={BODY} />
      <path d="M25 76h40" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <rect x="90" y="35" width="19" height="10" rx="3" fill={INK} />
      <path d="M93 40h6M102 40h3" stroke={PERI} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="99.5" cy="66" r="9" fill={BODY} />
      <path d="M99.5 66v-6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  gy: (
    <>
      <path d="M46 88v22" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <path d="M74 88v22" stroke="#F2705C" strokeWidth="6" strokeLinecap="round" />
      <rect x="28" y="5" width="64" height="88" rx="24" fill={BODY} />
      <path d="M77 7.600A24 24 0 0 1 92 29v40a24 24 0 0 1-15 21.400z" fill={SHADE} />
      <path d="M28 30h64" stroke={EDGE} strokeWidth="1.8" />
      <circle cx="58" cy="58" r="15" fill={INK} />
      <path d="M58 49c5 5 8 8 8 12a8 8 0 0 1-16 0c0-3 2-4 3-6 1 2 2 2 3 2 1-3 0-5 2-8z" fill={WARM} />
      <circle cx="58" cy="19" r="3" fill="#F2705C" />
    </>
  ),
  other: (
    <>
      <path d="M60 78v14c0 10 10 14 20 12s18-2 20 8" stroke={BLUE} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M45 10v24M75 10v24" stroke={EDGE} strokeWidth="9" strokeLinecap="round" />
      <path d="M28 32h64v16a32 32 0 0 1-64 0z" fill={BODY} />
      <path d="M78 32h14v16a32 32 0 0 1-22 30.400c6-7 8-18 8-30.400z" fill={SHADE} />
      <rect x="24" y="28" width="72" height="9" rx="4.5" fill={INK} />
      <path d="M62 43l-9 13h8l-2 11 10-14h-8z" fill={WARM} />
    </>
  ),
};

/** Drawn appliance for a category. The same picture is used everywhere that appliance appears. */
export const ApplianceArt: React.FC<{ category: ApplianceCategoryKey; className?: string }> = ({
  category,
  className = 'h-10 w-10',
}) => (
  <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
    {ART[category] || ART.other}
  </svg>
);
