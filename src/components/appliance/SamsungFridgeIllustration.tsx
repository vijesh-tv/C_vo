import React from 'react';

export const SamsungFridgeIllustration: React.FC<{ className?: string }> = ({
  className = 'w-full h-auto',
}) => {
  return (
    <svg
      viewBox="0 0 240 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        {/* Soft shadow under fridge */}
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1E232F" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#1E232F" stopOpacity="0" />
        </radialGradient>

        {/* Stainless steel body gradients */}
        <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C9CCD4" />
          <stop offset="25%" stopColor="#E2E5EC" />
          <stop offset="50%" stopColor="#D2D6DF" />
          <stop offset="85%" stopColor="#BCC0CA" />
          <stop offset="100%" stopColor="#A8ACB6" />
        </linearGradient>

        {/* French door left highlight */}
        <linearGradient id="doorLeftGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C8CCD6" />
          <stop offset="15%" stopColor="#E6E9F0" />
          <stop offset="50%" stopColor="#D4D8E2" />
          <stop offset="95%" stopColor="#C0C5CE" />
          <stop offset="100%" stopColor="#9CA1AA" />
        </linearGradient>

        {/* French door right highlight */}
        <linearGradient id="doorRightGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#BFC4CD" />
          <stop offset="15%" stopColor="#DFE2EA" />
          <stop offset="70%" stopColor="#CCD0D9" />
          <stop offset="100%" stopColor="#ACB0BA" />
        </linearGradient>

        {/* Bottom freezer drawer */}
        <linearGradient id="bottomDrawerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C0C4CE" />
          <stop offset="30%" stopColor="#DEE2EA" />
          <stop offset="70%" stopColor="#C8CCD6" />
          <stop offset="100%" stopColor="#A6AA8E" />
        </linearGradient>

        {/* Tubular handle metallic gradient */}
        <linearGradient id="handleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8E939D" />
          <stop offset="35%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E4E7EE" />
          <stop offset="100%" stopColor="#7E838D" />
        </linearGradient>

        {/* Water dispenser recess */}
        <linearGradient id="dispenserRecess" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1E232A" />
          <stop offset="100%" stopColor="#2D333D" />
        </linearGradient>

        {/* Digital display LED glow */}
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#15191E" />
          <stop offset="100%" stopColor="#1F252E" />
        </linearGradient>
      </defs>

      {/* Ground cast shadow */}
      <ellipse cx="120" cy="385" rx="90" ry="8" fill="url(#shadow)" />

      {/* Refrigerator Base Cabinet Structure */}
      <rect x="34" y="24" width="172" height="348" rx="8" fill="url(#bodyGrad)" stroke="#8A8E98" strokeWidth="1.5" />

      {/* Feet / Stands */}
      <rect x="42" y="368" width="14" height="12" rx="2" fill="#3D4148" />
      <rect x="184" y="368" width="14" height="12" rx="2" fill="#3D4148" />
      <rect x="44" y="378" width="10" height="3" fill="#696D76" />
      <rect x="186" y="378" width="10" height="3" fill="#696D76" />

      {/* TOP HINGE & CASING ACCENTS */}
      <rect x="44" y="22" width="22" height="4" rx="1.5" fill="#5A5E66" />
      <rect x="174" y="22" width="22" height="4" rx="1.5" fill="#5A5E66" />

      {/* ================= UPPER SECTION: FRENCH DOORS ================= */}
      {/* Left Upper French Door */}
      <rect x="36" y="26" width="82.5" height="206" rx="4" fill="url(#doorLeftGrad)" />
      {/* Left door top specular highlight */}
      <line x1="40" y1="28" x2="114" y2="28" stroke="white" strokeOpacity="0.6" strokeWidth="1" />

      {/* Right Upper French Door */}
      <rect x="121.5" y="26" width="82.5" height="206" rx="4" fill="url(#doorRightGrad)" />
      {/* Right door top specular highlight */}
      <line x1="126" y1="28" x2="200" y2="28" stroke="white" strokeOpacity="0.5" strokeWidth="1" />

      {/* Center Door Gap / Shadow seam */}
      <line x1="120" y1="26" x2="120" y2="232" stroke="#484B52" strokeWidth="2.5" />
      <line x1="118.8" y1="26" x2="118.8" y2="232" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="0.8" />

      {/* Samsung Badge / Energy Rating subtle top right */}
      <rect x="178" y="35" width="16" height="5.5" rx="1" fill="#757B85" fillOpacity="0.5" stroke="#FFFFFF" strokeWidth="0.5" strokeOpacity="0.4" />
      <circle cx="182" cy="37.8" r="1.2" fill="#FFFFFF" fillOpacity="0.7" />

      {/* ================= WATER & ICE DISPENSER (Left door) ================= */}
      <rect x="46" y="70" width="36" height="74" rx="4" fill="url(#dispenserRecess)" stroke="#1F2329" strokeWidth="1.2" />
      {/* Dispenser inner wall highlight */}
      <rect x="48" y="72" width="32" height="70" rx="3" fill="#23272F" />

      {/* Digital touch panel display on dispenser */}
      <rect x="48" y="72" width="32" height="24" rx="2" fill="url(#screenGrad)" />
      {/* LED indicators */}
      <rect x="52" y="77" width="7" height="2.5" rx="0.5" fill="#4ADE80" fillOpacity="0.9" />
      <circle cx="68" cy="78" r="1.2" fill="#38BDF8" fillOpacity="0.9" />
      <circle cx="74" cy="78" r="1.2" fill="#38BDF8" fillOpacity="0.5" />
      <rect x="52" y="84" width="24" height="1" fill="#FFFFFF" fillOpacity="0.25" />
      <rect x="52" y="88" width="16" height="1" fill="#FFFFFF" fillOpacity="0.25" />

      {/* Dispenser Paddle / Lever */}
      <rect x="58" y="98" width="12" height="34" rx="2" fill="#181B20" stroke="#323741" strokeWidth="0.8" />
      <line x1="64" y1="102" x2="64" y2="128" stroke="#484E5A" strokeWidth="1.5" strokeLinecap="round" />

      {/* Tray grid at bottom of dispenser */}
      <rect x="49" y="137" width="30" height="4" rx="1" fill="#16181D" />
      <line x1="53" y1="139" x2="75" y2="139" stroke="#3A3F4B" strokeWidth="1" strokeDasharray="2 2" />

      {/* ================= VERTICAL TUBULAR HANDLES ================= */}
      {/* Left French Door Handle */}
      <rect x="109" y="44" width="5.5" height="162" rx="2.5" fill="url(#handleGrad)" stroke="#585B62" strokeWidth="0.8" />
      <rect x="110.5" y="48" width="1.2" height="154" fill="#FFFFFF" fillOpacity="0.7" />
      {/* Top and bottom handle brackets */}
      <rect x="108" y="48" width="7.5" height="6" rx="1.5" fill="#50545C" />
      <rect x="108" y="196" width="7.5" height="6" rx="1.5" fill="#50545C" />

      {/* Right French Door Handle */}
      <rect x="125.5" y="44" width="5.5" height="162" rx="2.5" fill="url(#handleGrad)" stroke="#585B62" strokeWidth="0.8" />
      <rect x="127" y="48" width="1.2" height="154" fill="#FFFFFF" fillOpacity="0.7" />
      {/* Top and bottom handle brackets */}
      <rect x="124.5" y="48" width="7.5" height="6" rx="1.5" fill="#50545C" />
      <rect x="124.5" y="196" width="7.5" height="6" rx="1.5" fill="#50545C" />

      {/* Horizontal Divider between upper doors and bottom freezer */}
      <rect x="34" y="232" width="172" height="7" fill="#4B4F57" />
      <line x1="34" y1="233" x2="206" y2="233" stroke="#2B2D33" strokeWidth="1" />
      <line x1="34" y1="238" x2="206" y2="238" stroke="#8A8E98" strokeWidth="0.8" />

      {/* ================= BOTTOM FREEZER DRAWER ================= */}
      <rect x="36" y="239" width="168" height="126" rx="4" fill="url(#bottomDrawerGrad)" stroke="#9296A0" strokeWidth="1" />
      {/* Freezer drawer top specular highlight */}
      <line x1="40" y1="242" x2="200" y2="242" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" />

      {/* Freezer Drawer Horizontal Handle */}
      <rect x="52" y="254" width="136" height="6" rx="3" fill="url(#handleGrad)" stroke="#585B62" strokeWidth="0.8" />
      <line x1="56" y1="255.5" x2="184" y2="255.5" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1" />
      {/* Handle brackets */}
      <rect x="50" y="253" width="7" height="8" rx="1.5" fill="#50545C" />
      <rect x="183" y="253" width="7" height="8" rx="1.5" fill="#50545C" />

      {/* Subtle stainless steel brushed texture lines */}
      <line x1="42" y1="290" x2="198" y2="290" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="1" />
      <line x1="42" y1="330" x2="198" y2="330" stroke="#000000" strokeOpacity="0.08" strokeWidth="1" />
    </svg>
  );
};
