import React, { useId } from "react";

function GroundShadow({
  cx = 24,
  cy = 42.2,
  rx = 13,
  ry = 2.4,
  opacity = 0.22,
}: {
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  opacity?: number;
}) {
  return (
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#0F172A" fillOpacity={opacity} />
  );
}

function renderWave(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-skin`} x1="12" y1="8" x2="34" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="48%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-cuff`} x1="14" y1="33" x2="29" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={12} ry={2.3} />
      {/* High-contrast double motion arcs */}
      <path
        d="M 10.5 19.5 C 9.8 14.5 12.2 10.5 16.2 9"
        stroke="#451A03"
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeOpacity={0.45}
      />
      <path
        d="M 10.5 19.5 C 9.8 14.5 12.2 10.5 16.2 9"
        stroke="#FEF08A"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d="M 38.2 17.5 C 39.6 21.8 38.4 26.2 35.8 28.8"
        stroke="#451A03"
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeOpacity={0.45}
      />
      <path
        d="M 38.2 17.5 C 39.6 21.8 38.4 26.2 35.8 28.8"
        stroke="#FEF08A"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <g transform="rotate(-8 24 25)">
        <path
          d="M 14.8 24 L 12.8 15.5 C 12.4 13.7 15.2 13 15.8 14.7 L 17.9 22.3 L 18.1 10.7 C 18.1 8.8 21.1 8.8 21.2 10.7 L 21.8 21.4 L 23.5 9.7 C 23.8 7.9 26.8 8.2 26.6 10.1 L 25.6 21.7 L 28.8 12.5 C 29.4 10.8 32.2 11.8 31.6 13.5 L 28.5 23.7 L 32.5 20.6 C 34 19.4 35.9 21.7 34.4 23.2 L 28.7 31.6 C 26.6 34.6 23.4 36.2 19.7 36 C 15.7 35.8 13.7 32.6 13.9 28.5 Z"
          fill={`url(#${uid}-skin)`}
          stroke="#451A03"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        {/* Inner palm shading & crease */}
        <path
          d="M 27.2 25.2 C 27 29.5 24.4 33.2 20.4 34.2 C 23.5 34.6 26.2 33 28 30.2 L 31.4 24.8 Z"
          fill="#B45309"
          fillOpacity={0.28}
        />
        <path
          d="M 18.2 28.2 C 20.4 26.2 23.8 26.2 25.8 27.7"
          stroke="#78350F"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        {/* Specular fingertip highlights */}
        <path
          d="M 19.3 11.5 V 15.5 M 24.8 10.6 L 24.5 14.8 M 14.4 16 L 15.3 19.4"
          stroke="#FFFBEB"
          strokeWidth={1.2}
          strokeLinecap="round"
          strokeOpacity={0.8}
        />
        {/* Teal wrist band */}
        <rect
          x={15.2}
          y={33.8}
          width={12.4}
          height={4.4}
          rx={2.1}
          fill={`url(#${uid}-cuff)`}
          stroke="#0F172A"
          strokeWidth={1.5}
        />
      </g>
    </>
  );
}

function renderIdCard(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-card`} x1="6" y1="11" x2="42" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={`${uid}-head`} x1="6" y1="11" x2="42" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id={`${uid}-photo`} x1="9.5" y1="20" x2="21" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CCFBF1" />
          <stop offset="100%" stopColor="#99F6E4" />
        </linearGradient>
        <linearGradient id={`${uid}-seal`} x1="33" y1="27" x2="41" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <GroundShadow cy={41.4} rx={16.5} ry={2.3} />
      {/* Lanyard slot clip */}
      <rect x={20.5} y={7.5} width={7} height={4.5} rx={1.6} fill="#CBD5E1" stroke="#0F172A" strokeWidth={1.4} />
      {/* PVC Card Base */}
      <rect
        x={5.5}
        y={10.5}
        width={37}
        height={27.5}
        rx={4.8}
        fill={`url(#${uid}-card)`}
        stroke="#0F172A"
        strokeWidth={1.75}
      />
      {/* Top Cobalt Banner */}
      <path
        d="M 6.2 15.2 C 6.2 12.8 8 11.2 10.4 11.2 H 37.6 C 40 11.2 41.8 12.8 41.8 15.2 V 17.8 H 6.2 Z"
        fill={`url(#${uid}-head)`}
        stroke="#0F172A"
        strokeWidth={1.25}
      />
      <rect x={10} y={13.3} width={11.5} height={2.3} rx={1.15} fill="#FFFFFF" fillOpacity={0.92} />
      <rect x={31} y={13.5} width={7} height={1.9} rx={0.95} fill="#93C5FD" fillOpacity={0.8} />
      {/* Framed Portrait Window */}
      <rect
        x={9.5}
        y={20.4}
        width={11.5}
        height={13.6}
        rx={2.6}
        fill={`url(#${uid}-photo)`}
        stroke="#0F766E"
        strokeWidth={1.3}
      />
      <circle cx={15.25} cy={25} r={2.5} fill="#0F766E" />
      <path
        d="M 11.1 33.2 C 11.6 30 13.1 28.6 15.25 28.6 C 17.4 28.6 18.9 30 19.4 33.2 Z"
        fill="#0D9488"
      />
      {/* Text Lines */}
      <rect x={23.8} y={21.4} width={14.5} height={2.8} rx={1.4} fill="#1D4ED8" />
      <rect x={23.8} y={26.2} width={10.5} height={2.3} rx={1.15} fill="#64748B" />
      <rect x={23.8} y={30.6} width={7.5} height={2.3} rx={1.15} fill="#94A3B8" />
      {/* Verified Gold Seal */}
      <circle
        cx={37.5}
        cy={32}
        r={4.2}
        fill={`url(#${uid}-seal)`}
        stroke="#451A03"
        strokeWidth={1.4}
      />
      <path
        d="M 35.6 32 L 37 33.3 L 39.6 30.6"
        stroke="#FFFFFF"
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function renderChat(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-back`} x1="16" y1="8" x2="42" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id={`${uid}-front`} x1="6" y1="16" x2="34" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="45%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.8} rx={13} ry={2.2} />
      {/* Back White-Sky Bubble */}
      <path
        d="M 21 7.5 H 36.5 C 39.8 7.5 42.5 10.2 42.5 13.5 V 21 C 42.5 24.3 39.8 27 36.5 27 H 35 L 38.4 31.6 L 30.8 27 H 21 C 17.7 27 15 24.3 15 21 V 13.5 C 15 10.2 17.7 7.5 21 7.5 Z"
        fill={`url(#${uid}-back)`}
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <rect x={21.5} y={13.5} width={14.5} height={2.5} rx={1.25} fill="#2563EB" />
      <rect x={25} y={18.2} width={11} height={2.2} rx={1.1} fill="#60A5FA" />
      {/* Front Emerald Bubble */}
      <path
        d="M 11.5 16 H 28.5 C 32.1 16 35 18.9 35 22.5 V 30.2 C 35 33.8 32.1 36.7 28.5 36.7 H 16.2 L 9 41.4 L 11.5 36.7 C 8 36.4 5.5 33.6 5.5 30.2 V 22.5 C 5.5 18.9 8.2 16 11.5 16 Z"
        fill={`url(#${uid}-front)`}
        stroke="#0F172A"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Top inner highlight rim */}
      <path
        d="M 11.5 18 H 28.2 C 30.6 18 32.4 19.3 32.8 21"
        stroke="#FFFFFF"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeOpacity={0.55}
      />
      {/* Three dimensional speech dots */}
      {[13.8, 20.25, 26.7].map((cx) => (
        <React.Fragment key={cx}>
          <circle cx={cx} cy={27.2} r={2.25} fill="#064E3B" fillOpacity={0.35} />
          <circle cx={cx} cy={26.5} r={2.2} fill="#FFFFFF" />
        </React.Fragment>
      ))}
    </>
  );
}

function renderTrophy(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cup`} x1="13" y1="8" x2="35" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="30%" stopColor="#FACC15" />
          <stop offset="75%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`${uid}-plinth`} x1="13" y1="35" x2="35" y2="43" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d="M 13.2 8.5 H 34.8 L 33.2 21 C 32.3 26.3 28.7 29.5 24 29.5 C 19.3 29.5 15.7 26.3 14.8 21 Z" />
        </clipPath>
      </defs>
      <GroundShadow cy={43.5} rx={13.5} ry={2.2} />
      {/* Sculpted Handles */}
      <path
        d="M 14.5 11.8 H 9.8 C 7.6 11.8 6.5 13.7 7.1 16.6 C 7.9 21 11.2 23.6 15.6 24.2"
        stroke="#451A03"
        strokeWidth={4.4}
        strokeLinecap="round"
      />
      <path
        d="M 14.5 11.8 H 9.8 C 7.6 11.8 6.5 13.7 7.1 16.6 C 7.9 21 11.2 23.6 15.6 24.2"
        stroke="#F59E0B"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path
        d="M 33.5 11.8 H 38.2 C 40.4 11.8 41.5 13.7 40.9 16.6 C 40.1 21 36.8 23.6 32.4 24.2"
        stroke="#451A03"
        strokeWidth={4.4}
        strokeLinecap="round"
      />
      <path
        d="M 33.5 11.8 H 38.2 C 40.4 11.8 41.5 13.7 40.9 16.6 C 40.1 21 36.8 23.6 32.4 24.2"
        stroke="#D97706"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Stem & Collar */}
      <rect x={21.2} y={27.5} width={5.6} height={8} fill="#D97706" stroke="#451A03" strokeWidth={1.5} />
      <rect x={19.5} y={29.2} width={9} height={2.5} rx={1.2} fill="#FACC15" stroke="#451A03" strokeWidth={1.3} />
      {/* Chalice Body */}
      <g clipPath={`url(#${uid}-clip)`}>
        <rect x={12} y={8} width={24} height={23} fill={`url(#${uid}-cup)`} />
        <path d="M 27 8.5 H 35 L 33 29.5 H 25.5 C 27.8 25 28.5 17 27 8.5 Z" fill="#92400E" fillOpacity={0.32} />
        <path d="M 16.2 10.5 L 17.5 23.5" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeOpacity={0.68} />
      </g>
      <path
        d="M 13.2 8.5 H 34.8 L 33.2 21 C 32.3 26.3 28.7 29.5 24 29.5 C 19.3 29.5 15.7 26.3 14.8 21 Z"
        stroke="#451A03"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Top Rim Highlight */}
      <line x1={14.5} y1={10.2} x2={33.5} y2={10.2} stroke="#FFFBEB" strokeWidth={1.2} strokeLinecap="round" strokeOpacity={0.7} />
      {/* Embossed Center Star */}
      <path
        d="M 24 13.5 L 25.4 16.5 L 28.6 17 L 26.3 19.2 L 26.9 22.4 L 24 20.8 L 21.1 22.4 L 21.7 19.2 L 19.4 17 L 22.6 16.5 Z"
        fill="#FFFBEB"
        stroke="#92400E"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      {/* Tiered Walnut Plinth */}
      <rect x={15.2} y={35} width={17.6} height={3.6} rx={1.4} fill="#F59E0B" stroke="#451A03" strokeWidth={1.5} />
      <rect x={12.5} y={38.2} width={23} height={4.6} rx={1.8} fill={`url(#${uid}-plinth)`} stroke="#290F02" strokeWidth={1.6} />
      <rect x={18.5} y={39.6} width={11} height={1.8} rx={0.9} fill="#FACC15" />
    </>
  );
}

function renderCoffee(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cup`} x1="10" y1="19" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={`${uid}-band`} x1="11" y1="25" x2="33" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <radialGradient id={`${uid}-brew`} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#451A03" />
        </radialGradient>
      </defs>
      <GroundShadow cx={22} cy={41.8} rx={15.5} ry={2.4} />
      {/* Double-contrast steam wisps */}
      <path d="M 18 14 C 16.4 11.4 19.6 9.4 18 6.8" stroke="#451A03" strokeWidth={3.2} strokeLinecap="round" strokeOpacity={0.35} />
      <path d="M 18 14 C 16.4 11.4 19.6 9.4 18 6.8" stroke="#FFFBEB" strokeWidth={1.9} strokeLinecap="round" />
      <path d="M 25 13 C 23.4 10.4 26.6 8.4 25 5.8" stroke="#451A03" strokeWidth={3.2} strokeLinecap="round" strokeOpacity={0.35} />
      <path d="M 25 13 C 23.4 10.4 26.6 8.4 25 5.8" stroke="#FFFBEB" strokeWidth={1.9} strokeLinecap="round" />
      {/* Saucer */}
      <ellipse cx={22} cy={38} rx={15.5} ry={4} fill={`url(#${uid}-cup)`} stroke="#0F172A" strokeWidth={1.65} />
      <ellipse cx={22} cy={37.2} rx={10} ry={2.1} fill="#94A3B8" fillOpacity={0.4} />
      {/* Mug Handle */}
      <path
        d="M 33.5 22.8 H 37.5 C 40.2 22.8 41.6 24.8 41.2 27.6 C 40.8 30.4 38.4 32 35.4 32 H 32.5"
        stroke="#0F172A"
        strokeWidth={4.6}
        strokeLinecap="round"
      />
      <path
        d="M 33.5 22.8 H 37.5 C 40.2 22.8 41.6 24.8 41.2 27.6 C 40.8 30.4 38.4 32 35.4 32 H 32.5"
        stroke="#F1F5F9"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Ceramic Mug Body */}
      <path
        d="M 10 19.5 H 34 L 32.8 30.5 C 32 34.8 27.8 37.5 22 37.5 C 16.2 37.5 12 34.8 11.2 30.5 Z"
        fill={`url(#${uid}-cup)`}
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Teal Band */}
      <path d="M 10.8 25.4 H 33.2 L 32.8 29 H 11.2 Z" fill={`url(#${uid}-band)`} stroke="#0F172A" strokeWidth={1.1} />
      {/* Ceramic Specular Glint */}
      <path d="M 13.4 23.2 L 14.1 32" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeOpacity={0.85} />
      {/* Mug Rim & Coffee Crema */}
      <ellipse cx={22} cy={19.5} rx={12} ry={3.5} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.55} />
      <ellipse cx={22} cy={19.7} rx={9.6} ry={2.3} fill={`url(#${uid}-brew)`} />
      <path
        d="M 17 19.6 C 19 18.6 22 20.5 25.5 19.3"
        stroke="#FDE68A"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeOpacity={0.85}
      />
    </>
  );
}

function renderClock(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bezel`} x1="10" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="50%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id={`${uid}-face`} x1="12" y1="12" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      <GroundShadow cy={43} rx={12.8} ry={2.2} />
      {/* Top Crown Button */}
      <rect x={22.2} y={5} width={3.6} height={3.5} fill="#D97706" stroke="#451A03" strokeWidth={1.3} />
      <rect x={20.2} y={3.8} width={7.6} height={2.8} rx={1.4} fill="#FDE047" stroke="#451A03" strokeWidth={1.4} />
      {/* Outer Bezel */}
      <circle cx={24} cy={25} r={17} fill={`url(#${uid}-bezel)`} stroke="#4C0519" strokeWidth={1.8} />
      {/* Inner Bezel Rim */}
      <circle cx={24} cy={25} r={13.4} fill={`url(#${uid}-face)`} stroke="#4C0519" strokeWidth={1.3} />
      {/* Top inner shadow arc */}
      <path d="M 12.2 24 A 12 12 0 0 1 35.8 24" stroke="#94A3B8" strokeWidth={1.4} strokeOpacity={0.45} />
      {/* Cardinal Ticks */}
      <rect x={23.2} y={13} width={1.6} height={2.8} rx={0.8} fill="#334155" />
      <rect x={23.2} y={34.2} width={1.6} height={2.8} rx={0.8} fill="#334155" />
      <rect x={12} y={24.2} width={2.8} height={1.6} rx={0.8} fill="#334155" />
      <rect x={33.2} y={24.2} width={2.8} height={1.6} rx={0.8} fill="#334155" />
      {/* Hands */}
      <line x1={24} y1={25} x2={18} y2={20.4} stroke="#0F172A" strokeWidth={2.8} strokeLinecap="round" />
      <line x1={24} y1={25} x2={30.8} y2={17.8} stroke="#0F172A" strokeWidth={2.2} strokeLinecap="round" />
      <line x1={24} y1={25} x2={28.5} y2={31.2} stroke="#E11D48" strokeWidth={1.3} strokeLinecap="round" />
      <circle cx={24} cy={25} r={2.3} fill="#FACC15" stroke="#0F172A" strokeWidth={1.2} />
      {/* Glass Specular Sheen */}
      <path d="M 14.5 18.5 A 11.2 11.2 0 0 1 25 13.6" stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.7} />
    </>
  );
}

function renderRestaurant(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-dome`} x1="13" y1="15" x2="36" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#E2E8F0" />
          <stop offset="78%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <GroundShadow cy={40.6} rx={16.5} ry={2.4} />
      {/* Left Fork */}
      <path
        d="M 7.5 12 V 19.5 C 7.5 21.5 9.2 22.5 9.2 22.5 V 37.5"
        stroke="#0F172A"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M 5.4 12 V 18.5 C 5.4 20.6 7.5 21.5 7.5 21.5 M 9.6 12 V 18.5 C 9.6 20.6 7.5 21.5 7.5 21.5" stroke="#0F172A" strokeWidth={3} strokeLinecap="round" />
      <path d="M 7.5 12 V 19.5 C 7.5 21.5 9.2 22.5 9.2 22.5 V 37.5" stroke="#F8FAFC" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M 5.4 12 V 18.5 C 5.4 20.6 7.5 21.5 7.5 21.5 M 9.6 12 V 18.5 C 9.6 20.6 7.5 21.5 7.5 21.5" stroke="#E2E8F0" strokeWidth={1.3} strokeLinecap="round" />
      {/* Right Knife */}
      <path d="M 40.5 11.5 V 37.5" stroke="#0F172A" strokeWidth={4} strokeLinecap="round" />
      <path d="M 40.5 11.2 C 37.8 14 37.8 20.5 40.5 23.2 Z" fill={`url(#${uid}-steel)`} stroke="#0F172A" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M 40.5 12.2 V 37.5" stroke="#F8FAFC" strokeWidth={1.8} strokeLinecap="round" />
      {/* Platter Tray */}
      <ellipse cx={24} cy={35.8} rx={15} ry={3.7} fill="#94A3B8" stroke="#0F172A" strokeWidth={1.65} />
      {/* Finial Knob */}
      <circle cx={24} cy={12} r={2.8} fill="#F8FAFC" stroke="#0F172A" strokeWidth={1.5} />
      {/* Cloche Dome */}
      <path
        d="M 11.5 33.5 C 11.5 22 16.5 15 24 15 C 31.5 15 36.5 22 36.5 33.5 Z"
        fill={`url(#${uid}-dome)`}
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Glossy Dome Crescent */}
      <path
        d="M 15.2 28.5 C 15.6 22.8 18.2 19 22 17.8"
        stroke="#FFFFFF"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeOpacity={0.9}
      />
      {/* Cloche Rim Lip */}
      <rect x={10.4} y={32.3} width={27.2} height={3} rx={1.5} fill="#E2E8F0" stroke="#0F172A" strokeWidth={1.4} />
    </>
  );
}

function renderCompass(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-brass`} x1="10" y1="8" x2="38" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`${uid}-dial`} x1="12" y1="12" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      <GroundShadow cy={43} rx={12.5} ry={2.2} />
      {/* Top Ring */}
      <circle cx={24} cy={6.8} r={2.8} fill="none" stroke="#451A03" strokeWidth={2.6} />
      <circle cx={24} cy={6.8} r={2.8} fill="none" stroke="#FDE047" strokeWidth={1.3} />
      {/* Brass Bezel */}
      <circle cx={24} cy={25.2} r={16.8} fill={`url(#${uid}-brass)`} stroke="#451A03" strokeWidth={1.8} />
      {/* Dial Face */}
      <circle cx={24} cy={25.2} r={12.8} fill={`url(#${uid}-dial)`} stroke="#451A03" strokeWidth={1.25} />
      {/* Cardinal ticks */}
      <circle cx={24} cy={14.8} r={1.2} fill="#E11D48" />
      <rect x={23.4} y={34.4} width={1.2} height={2} rx={0.6} fill="#334155" />
      <rect x={13.5} y={24.6} width={2} height={1.2} rx={0.6} fill="#334155" />
      <rect x={32.5} y={24.6} width={2} height={1.2} rx={0.6} fill="#334155" />
      {/* 4-Facet Compass Needle */}
      <g transform="rotate(24 24 25.2)">
        <path d="M 24 14.8 L 27.6 25.2 L 24 25.2 Z" fill="#BE123C" />
        <path d="M 24 14.8 L 20.4 25.2 L 24 25.2 Z" fill="#FB7185" />
        <path d="M 24 35.6 L 27.6 25.2 L 24 25.2 Z" fill="#1D4ED8" />
        <path d="M 24 35.6 L 20.4 25.2 L 24 25.2 Z" fill="#38BDF8" />
        <path d="M 24 14.8 L 27.6 25.2 L 24 35.6 L 20.4 25.2 Z" stroke="#0F172A" strokeWidth={1.25} strokeLinejoin="round" />
      </g>
      <circle cx={24} cy={25.2} r={2.3} fill="#FEF08A" stroke="#0F172A" strokeWidth={1.25} />
      <path d="M 15 18.5 A 10.8 10.8 0 0 1 25 14.2" stroke="#FFFFFF" strokeWidth={1.4} strokeLinecap="round" strokeOpacity={0.75} />
    </>
  );
}

function renderHotel(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-wall`} x1="9" y1="11" x2="39" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="55%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={`${uid}-roof`} x1="8" y1="6" x2="40" y2="13" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`${uid}-win`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={16.5} ry={2.3} />
      {/* Building Facade */}
      <rect x={8.5} y={11} width={31} height={30} rx={2.5} fill={`url(#${uid}-wall)`} stroke="#0F172A" strokeWidth={1.75} />
      {/* Mansard Roof & Sign */}
      <path d="M 6.5 12.2 L 10 6.5 H 38 L 41.5 12.2 Z" fill={`url(#${uid}-roof)`} stroke="#0F172A" strokeWidth={1.6} strokeLinejoin="round" />
      <rect x={17.5} y={4.2} width={13} height={4.4} rx={1.4} fill="#FACC15" stroke="#451A03" strokeWidth={1.35} />
      <path d="M 21.5 5.4 V 7.4 M 26.5 5.4 V 7.4 M 21.5 6.4 H 26.5" stroke="#451A03" strokeWidth={1.2} strokeLinecap="round" />
      {/* Illuminated Windows */}
      {[15.2, 22.8].map((y) =>
        [12.2, 21.25, 30.3].map((x) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width={5.5}
            height={5.2}
            rx={1.1}
            fill={`url(#${uid}-win)`}
            stroke="#1E293B"
            strokeWidth={1.25}
          />
        ))
      )}
      {/* Entrance Awning & Arched Doorway */}
      <path d="M 18 33 C 18 30.5 20.5 29.2 24 29.2 C 27.5 29.2 30 30.5 30 33 V 41 H 18 Z" fill="#451A03" stroke="#D97706" strokeWidth={1.4} />
      <rect x={21.5} y={33} width={5} height={8} fill="#78350F" />
      <path d="M 16.5 31.2 L 18 28.5 H 30 L 31.5 31.2 Z" fill="#E11D48" stroke="#4C0519" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M 21 28.5 V 31.2 M 24 28.5 V 31.2 M 27 28.5 V 31.2" stroke="#FFFFFF" strokeWidth={1.3} />
    </>
  );
}

function renderSun(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-orb`} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="52%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </radialGradient>
      </defs>
      <GroundShadow cy={43} rx={10} ry={1.9} opacity={0.14} />
      {/* 8 Sculpted Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
        <path
          key={deg}
          d={idx % 2 === 0 ? "M 24 4.2 L 26.2 10 H 21.8 Z" : "M 24 5.8 L 25.8 10.5 H 22.2 Z"}
          fill="#FACC15"
          stroke="#78350F"
          strokeWidth={1.4}
          strokeLinejoin="round"
          transform={`rotate(${deg} 24 23.5)`}
        />
      ))}
      {/* Solar Orb */}
      <circle cx={24} cy={23.5} r={10.4} fill={`url(#${uid}-orb)`} stroke="#78350F" strokeWidth={1.75} />
      <circle cx={24} cy={23.5} r={7.8} stroke="#FFFBEB" strokeWidth={1.1} strokeOpacity={0.5} />
      <path d="M 18.2 19.6 A 7 7 0 0 1 24.5 16" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.85} />
    </>
  );
}

function renderMoon(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-sky`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="55%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#0F172A" />
        </radialGradient>
        <linearGradient id={`${uid}-cres`} x1="15" y1="12" x2="34" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.8} rx={12.5} ry={2.2} />
      {/* Twilight Sky Disc with Dual Rim */}
      <circle cx={24} cy={23.5} r={16.8} fill={`url(#${uid}-sky)`} stroke="#0F172A" strokeWidth={1.75} />
      <circle cx={24} cy={23.5} r={15.3} stroke="#93C5FD" strokeWidth={1} strokeOpacity={0.45} />
      {/* Sculpted Golden Crescent */}
      <path
        d="M 27.6 12.2 A 10.6 10.6 0 1 0 35.4 28.4 A 8.6 8.6 0 1 1 27.6 12.2 Z"
        fill={`url(#${uid}-cres)`}
        stroke="#78350F"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <circle cx={21.5} cy={24.5} r={1.4} fill="#B45309" fillOpacity={0.32} />
      <circle cx={24} cy={29.5} r={1} fill="#B45309" fillOpacity={0.28} />
      {/* Crisp Stars */}
      <path d="M 32.5 13 L 33.4 15.2 L 35.6 16 L 33.4 16.8 L 32.5 19 L 31.6 16.8 L 29.4 16 L 31.6 15.2 Z" fill="#FEF9C3" />
      <circle cx={27.5} cy={20.5} r={1.15} fill="#FFFFFF" />
    </>
  );
}

function renderWater(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-drop`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="30%" stopColor="#38BDF8" />
          <stop offset="72%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </radialGradient>
      </defs>
      <GroundShadow cy={43} rx={11} ry={2.2} />
      <path
        d="M 24 5.8 C 24 5.8 11.5 20.5 11.5 29 C 11.5 35.9 17.1 41.5 24 41.5 C 30.9 41.5 36.5 35.9 36.5 29 C 36.5 20.5 24 5.8 24 5.8 Z"
        fill={`url(#${uid}-drop)`}
        stroke="#0C4A6E"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Inner caustic refraction crescent */}
      <path
        d="M 19.5 37.5 C 25.5 39.2 32.5 35.2 33.2 28.2 C 33.6 32.2 28.5 37.6 19.5 37.5 Z"
        fill="#BAE6FD"
        fillOpacity={0.55}
      />
      {/* Glossy upper-left highlight */}
      <path
        d="M 16.8 29 C 16.4 24.5 18.6 19.5 21 16"
        stroke="#FFFFFF"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeOpacity={0.88}
      />
      <circle cx={17.5} cy={32.8} r={1.3} fill="#FFFFFF" fillOpacity={0.8} />
      {/* Secondary bead */}
      <circle cx={35.5} cy={13.5} r={2.3} fill="#7DD3FC" stroke="#0C4A6E" strokeWidth={1.3} />
    </>
  );
}

function renderTea(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-porc`} x1="11" y1="18" x2="35" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <radialGradient id={`${uid}-matcha`} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="65%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#15803D" />
        </radialGradient>
      </defs>
      <GroundShadow cx={22.5} cy={42} rx={15} ry={2.3} />
      {/* Steam wisps */}
      <path d="M 19.5 13 C 18.2 10.6 20.8 8.6 19.5 6" stroke="#052E16" strokeWidth={3} strokeLinecap="round" strokeOpacity={0.3} />
      <path d="M 19.5 13 C 18.2 10.6 20.8 8.6 19.5 6" stroke="#DCFCE7" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M 26 12.2 C 24.7 9.8 27.3 7.8 26 5.2" stroke="#052E16" strokeWidth={3} strokeLinecap="round" strokeOpacity={0.3} />
      <path d="M 26 12.2 C 24.7 9.8 27.3 7.8 26 5.2" stroke="#DCFCE7" strokeWidth={1.8} strokeLinecap="round" />
      {/* Saucer */}
      <ellipse cx={22.5} cy={38} rx={14.5} ry={3.6} fill={`url(#${uid}-porc)`} stroke="#0F172A" strokeWidth={1.6} />
      {/* Handle */}
      <path
        d="M 33.8 22 H 37.5 C 40 22 41.2 24 40.8 26.5 C 40.4 29 38.2 30.5 35.5 30.5 H 32.8"
        stroke="#0F172A"
        strokeWidth={4.3}
        strokeLinecap="round"
      />
      <path
        d="M 33.8 22 H 37.5 C 40 22 41.2 24 40.8 26.5 C 40.4 29 38.2 30.5 35.5 30.5 H 32.8"
        stroke="#F8FAFC"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Cup Body */}
      <path
        d="M 10.5 18.5 H 34.5 L 33.1 30.6 C 32.4 35 28.1 37.8 22.5 37.8 C 16.9 37.8 12.6 35 11.9 30.6 Z"
        fill={`url(#${uid}-porc)`}
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path d="M 14 23 L 14.7 31.5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeOpacity={0.85} />
      {/* Rim & Matcha Tea */}
      <ellipse cx={22.5} cy={18.5} rx={12} ry={3.3} fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.55} />
      <ellipse cx={22.5} cy={18.7} rx={9.5} ry={2.2} fill={`url(#${uid}-matcha)`} />
      {/* String & Leaf Teabag Tag */}
      <path d="M 18 20.5 V 25.2" stroke="#475569" strokeWidth={1.2} />
      <rect x={15} y={24.8} width={5.8} height={6.5} rx={1.3} fill="#22C55E" stroke="#052E16" strokeWidth={1.3} />
      <path d="M 17.9 26.5 V 29.5" stroke="#DCFCE7" strokeWidth={1.2} strokeLinecap="round" />
    </>
  );
}

function renderBread(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-crust`} x1="10" y1="11" x2="38" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${uid}-crumb`} x1="13" y1="24" x2="35" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>
      <GroundShadow cy={40.2} rx={16} ry={2.4} />
      <path
        d="M 10 25 C 7 25 5.6 21.8 7.2 18.2 C 9.4 13.4 16 10.5 24 10.5 C 32 10.5 38.6 13.4 40.8 18.2 C 42.4 21.8 41 25 38 25 V 34.5 C 38 36.7 36.2 38.5 34 38.5 H 14 C 11.8 38.5 10 36.7 10 34.5 Z"
        fill={`url(#${uid}-crust)`}
        stroke="#451A03"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Front Cut Crumb Face */}
      <rect
        x={12.8}
        y={24.6}
        width={22.4}
        height={11.4}
        rx={2.4}
        fill={`url(#${uid}-crumb)`}
        stroke="#B45309"
        strokeWidth={1.2}
      />
      {/* Crumb Pores */}
      <circle cx={18} cy={29.5} r={1.1} fill="#D97706" fillOpacity={0.38} />
      <circle cx={24.5} cy={31.8} r={1.3} fill="#D97706" fillOpacity={0.35} />
      <circle cx={30} cy={28.8} r={1} fill="#D97706" fillOpacity={0.38} />
      {/* Flour-dusted slashes */}
      <path d="M 16.5 15.2 L 19.5 19.2 M 23.5 14.4 L 26 19 M 30.5 15.4 L 32.8 19.2" stroke="#78350F" strokeWidth={2.3} strokeLinecap="round" />
      <path d="M 16.2 14.8 L 19.2 18.8 M 23.2 14 L 25.7 18.6 M 30.2 15 L 32.5 18.8" stroke="#FFFBEB" strokeWidth={1.2} strokeLinecap="round" />
    </>
  );
}

function renderApple(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="28%" stopColor="#F43F5E" />
          <stop offset="72%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
        <linearGradient id={`${uid}-leaf`} x1="25" y1="8" x2="36" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42} rx={12.5} ry={2.3} />
      {/* Stem */}
      <path d="M 24 14.5 C 24 10 26 7 29.2 5.8" stroke="#451A03" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M 24 14.5 C 24 10 26 7 29.2 5.8" stroke="#92400E" strokeWidth={1.8} strokeLinecap="round" />
      {/* Leaf */}
      <path
        d="M 25.2 11.2 C 29.5 7.2 35 8.2 36.2 12 C 32.5 14.8 28 14.2 25.2 11.2 Z"
        fill={`url(#${uid}-leaf)`}
        stroke="#052E16"
        strokeWidth={1.45}
        strokeLinejoin="round"
      />
      <path d="M 26.8 11.2 L 33.2 11.4" stroke="#DCFCE7" strokeWidth={1} strokeLinecap="round" />
      {/* Orchard Apple */}
      <path
        d="M 24 14.8 C 18.6 12.6 10.2 15.8 10.2 24.5 C 10.2 33.4 16 40.5 21.3 40.5 C 22.8 40.5 23.4 39.7 24 39.7 C 24.6 39.7 25.2 40.5 26.7 40.5 C 32 40.5 37.8 33.4 37.8 24.5 C 37.8 15.8 29.4 12.6 24 14.8 Z"
        fill={`url(#${uid}-skin)`}
        stroke="#4C0519"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Top Dimple Shadow */}
      <path d="M 20.5 16.8 C 22.5 18 25.5 18 27.5 16.8" stroke="#881337" strokeWidth={1.5} strokeLinecap="round" />
      {/* Glossy Highlight */}
      <path d="M 14.4 24.5 C 14.2 20.8 16.2 18 18.6 17" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeOpacity={0.85} />
      <circle cx={15.2} cy={28.5} r={1.15} fill="#FFFFFF" fillOpacity={0.75} />
    </>
  );
}

function renderCheese(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-top`} x1="8" y1="10" x2="40" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <linearGradient id={`${uid}-front`} x1="7" y1="23" x2="41" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <GroundShadow cy={39.4} rx={16.5} ry={2.4} />
      {/* Top Triangle Face */}
      <path
        d="M 7 23.5 L 31.5 10.5 L 41 23.5 Z"
        fill={`url(#${uid}-top)`}
        stroke="#451A03"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Front Block Face */}
      <path
        d="M 7 23.5 H 41 V 36.2 H 7 Z"
        fill={`url(#${uid}-front)`}
        stroke="#451A03"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Crisp Bevel Edge Highlight */}
      <line x1={8.5} y1={24.7} x2={39.5} y2={24.7} stroke="#FFFBEB" strokeWidth={1.3} strokeOpacity={0.8} />
      {/* Dimensional Cheese Holes */}
      {[
        { cx: 14.8, cy: 30, r: 2.7 },
        { cx: 25.8, cy: 28.4, r: 2.1 },
        { cx: 34.4, cy: 31.8, r: 2.8 },
        { cx: 27, cy: 17.5, r: 1.9 },
      ].map((hole, idx) => (
        <React.Fragment key={idx}>
          <circle cx={hole.cx} cy={hole.cy} r={hole.r} fill="#B45309" stroke="#78350F" strokeWidth={0.9} />
          <path
            d={`M ${hole.cx - hole.r * 0.65} ${hole.cy + hole.r * 0.5} A ${hole.r} ${hole.r} 0 0 0 ${hole.cx + hole.r * 0.7} ${hole.cy + hole.r * 0.35}`}
            stroke="#FEF08A"
            strokeWidth={1}
            strokeLinecap="round"
          />
        </React.Fragment>
      ))}
    </>
  );
}

function renderMilk(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-front`} x1="12" y1="15" x2="29" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id={`${uid}-side`} x1="29" y1="15" x2="37" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`${uid}-label`} x1="12" y1="24" x2="36" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={12.5} ry={2.3} />
      {/* Top Crimped Seal */}
      <rect x={15} y={7} width={15} height={3.5} rx={1} fill="#F8FAFC" stroke="#0F172A" strokeWidth={1.5} />
      {/* Gable Roof */}
      <path d="M 12 16 L 15 10.5 H 29 L 29 16 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M 29 16 L 29 10.5 L 36.5 16 Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth={1.6} strokeLinejoin="round" />
      {/* Front & Side Faces */}
      <path d="M 12 16 H 29 V 40.5 H 12 Z" fill={`url(#${uid}-front)`} stroke="#0F172A" strokeWidth={1.7} strokeLinejoin="round" />
      <path d="M 29 16 H 36.5 V 38.5 L 29 40.5 Z" fill={`url(#${uid}-side)`} stroke="#0F172A" strokeWidth={1.7} strokeLinejoin="round" />
      {/* Sky-Cobalt Label Band */}
      <path d="M 12 24 H 29 V 33.5 H 12 Z" fill={`url(#${uid}-label)`} stroke="#0F172A" strokeWidth={1.2} />
      <path d="M 29 24 H 36.5 V 32.5 L 29 33.5 Z" fill="#0369A1" stroke="#0F172A" strokeWidth={1.2} />
      {/* Milk Droplet Badge */}
      <path d="M 20.5 25.8 C 20.5 25.8 18 28.4 18 29.8 C 18 31.1 19.1 32 20.5 32 C 21.9 32 23 31.1 23 29.8 C 23 28.4 20.5 25.8 20.5 25.8 Z" fill="#FFFFFF" />
      <line x1={14.5} y1={18} x2={14.5} y2={22.2} stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" />
    </>
  );
}

function renderPlant(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-pot`} x1="14" y1="24" x2="34" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="55%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#9A3412" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf1`} x1="13" y1="9" x2="24" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
        <linearGradient id={`${uid}-leaf2`} x1="24" y1="7" x2="35" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.6} rx={11.5} ry={2.2} />
      {/* Center Stem & Leaves */}
      <path d="M 24 25 V 11.5" stroke="#052E16" strokeWidth={4} strokeLinecap="round" />
      <path d="M 24 25 V 11.5" stroke="#16A34A" strokeWidth={2} strokeLinecap="round" />
      <path d="M 24 19.5 C 16.5 19.5 13 14.5 13 9.5 C 18.5 9.5 23 13 24 19.5 Z" fill={`url(#${uid}-leaf1)`} stroke="#052E16" strokeWidth={1.55} strokeLinejoin="round" />
      <path d="M 16.2 12.5 L 22 17" stroke="#DCFCE7" strokeWidth={1.15} strokeLinecap="round" />
      <path d="M 24 17.5 C 31.5 17.5 35 12.5 35 7.5 C 29.5 7.5 25 11 24 17.5 Z" fill={`url(#${uid}-leaf2)`} stroke="#052E16" strokeWidth={1.55} strokeLinejoin="round" />
      <path d="M 31.8 10.5 L 26 15" stroke="#DCFCE7" strokeWidth={1.15} strokeLinecap="round" />
      {/* Soil Mound */}
      <ellipse cx={24} cy={24.8} rx={9} ry={2.2} fill="#451A03" />
      {/* Terracotta Pot */}
      <path d="M 15 27.5 H 33 L 30.6 41 H 17.4 Z" fill={`url(#${uid}-pot)`} stroke="#451A03" strokeWidth={1.7} strokeLinejoin="round" />
      <path d="M 15.6 29 H 32.4" stroke="#451A03" strokeWidth={1.6} strokeOpacity={0.35} />
      <rect x={13.2} y={24.5} width={21.6} height={4.2} rx={1.6} fill={`url(#${uid}-pot)`} stroke="#451A03" strokeWidth={1.65} />
      <line x1={17.5} y1={31.2} x2={18.5} y2={38} stroke="#FED7AA" strokeWidth={1.5} strokeLinecap="round" strokeOpacity={0.65} />
    </>
  );
}

function renderPray(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-handL`} x1="14" y1="10" x2="24" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-handR`} x1="24" y1="10" x2="34" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id={`${uid}-sleeve`} x1="12" y1="35" x2="36" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={13} ry={2.2} />
      {/* Warm Aura Rays */}
      <path d="M 24 4.2 V 7 M 15.5 7.5 L 17.4 9.8 M 32.5 7.5 L 30.6 9.8" stroke="#451A03" strokeWidth={3.2} strokeLinecap="round" strokeOpacity={0.4} />
      <path d="M 24 4.2 V 7 M 15.5 7.5 L 17.4 9.8 M 32.5 7.5 L 30.6 9.8" stroke="#FEF08A" strokeWidth={1.7} strokeLinecap="round" />
      {/* Left & Right Pressed Palms */}
      <path
        d="M 24 35 L 15.2 29 C 13.4 27.8 14 24.8 16.2 22.8 L 21.8 10.5 C 22.6 8.8 24.5 9.2 24.5 11.2 V 35 Z"
        fill={`url(#${uid}-handL)`}
        stroke="#451A03"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path
        d="M 24 35 L 32.8 29 C 34.6 27.8 34 24.8 31.8 22.8 L 26.2 10.5 C 25.4 8.8 23.5 9.2 23.5 11.2 V 35 Z"
        fill={`url(#${uid}-handR)`}
        stroke="#451A03"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path d="M 22.6 12.2 L 17.5 23.5" stroke="#FFFBEB" strokeWidth={1.2} strokeLinecap="round" strokeOpacity={0.75} />
      {/* White Shirt Cuffs & Teal Sleeves */}
      <rect x={12.5} y={35} width={10.4} height={6.2} rx={2} fill={`url(#${uid}-sleeve)`} stroke="#0F172A" strokeWidth={1.55} />
      <rect x={25.1} y={35} width={10.4} height={6.2} rx={2} fill={`url(#${uid}-sleeve)`} stroke="#0F172A" strokeWidth={1.55} />
      <line x1={14.5} y1={36.6} x2={21} y2={36.6} stroke="#FFFFFF" strokeWidth={1.3} strokeLinecap="round" />
      <line x1={27} y1={36.6} x2={33.5} y2={36.6} stroke="#FFFFFF" strokeWidth={1.3} strokeLinecap="round" />
    </>
  );
}

function renderHandRaise(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-hand`} x1="14" y1="8" x2="34" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-cuff`} x1="15" y1="35" x2="26" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <GroundShadow cx={22} cy={42.4} rx={11.5} ry={2.2} />
      {/* Attention Rays */}
      <path d="M 33.5 11.5 L 36.5 9 M 35.5 16 L 39 15" stroke="#451A03" strokeWidth={3.2} strokeLinecap="round" strokeOpacity={0.45} />
      <path d="M 33.5 11.5 L 36.5 9 M 35.5 16 L 39 15" stroke="#FEF08A" strokeWidth={1.7} strokeLinecap="round" />
      <path
        d="M 15.5 25 V 14.5 C 15.5 12.9 18.2 12.9 18.2 14.5 V 21.8 V 10.2 C 18.2 8.6 20.9 8.6 20.9 10.2 V 21.4 V 9.2 C 20.9 7.6 23.6 7.6 23.6 9.2 V 21.4 V 10.8 C 23.6 9.2 26.3 9.2 26.3 10.8 V 22.4 L 30 18.8 C 31.6 17.4 33.6 19.4 32.1 21.2 L 26.8 31.6 C 25.3 34.6 22.8 36.6 19.6 36.6 C 15.5 36.6 13.2 33 13.2 28.5 V 25 Z"
        fill={`url(#${uid}-hand)`}
        stroke="#451A03"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <path d="M 17.2 27.6 C 19.2 25.8 22.2 25.8 24 27.2" stroke="#92400E" strokeWidth={1.5} strokeLinecap="round" />
      <path d="M 22.2 10.4 V 14.4 M 19.5 11.4 V 15.2" stroke="#FFFBEB" strokeWidth={1.15} strokeLinecap="round" strokeOpacity={0.85} />
      <rect x={15} y={35.2} width={10.5} height={4.8} rx={2} fill={`url(#${uid}-cuff)`} stroke="#0F172A" strokeWidth={1.55} />
    </>
  );
}

function renderWarning(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-tri`} x1="12" y1="8" x2="38" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <GroundShadow cy={41.6} rx={16.5} ry={2.4} />
      <path
        d="M 22 8.2 L 6.8 35.4 C 5.9 37 7 39 8.9 39 H 39.1 C 41 39 42.1 37 41.2 35.4 L 26 8.2 C 25.1 6.6 22.9 6.6 22 8.2 Z"
        fill={`url(#${uid}-tri)`}
        stroke="#451A03"
        strokeWidth={1.85}
        strokeLinejoin="round"
      />
      {/* Inner Bevel Rim */}
      <path
        d="M 23.1 10.5 L 9.5 35.2 C 9.1 36 9.6 36.8 10.5 36.8 H 37.5 C 38.4 36.8 38.9 36 38.5 35.2 L 24.9 10.5 C 24.5 9.8 23.5 9.8 23.1 10.5 Z"
        stroke="#FFFBEB"
        strokeWidth={1.15}
        strokeOpacity={0.65}
        strokeLinejoin="round"
      />
      <path d="M 24 17.5 V 27.5" stroke="#18181B" strokeWidth={3.6} strokeLinecap="round" />
      <circle cx={24} cy={32.8} r={2.15} fill="#18181B" />
    </>
  );
}

function renderCroissant(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-pastry`} x1="10" y1="12" x2="36" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <GroundShadow cy={38} rx={16.5} ry={2.5} />
      {/* Outer Left & Right Horns */}
      <path
        d="M 14.5 32.2 C 9.5 33.6 6.8 30.8 7.5 26.2 C 8 22.4 10.5 19.6 13.8 19.5 L 17 28 Z"
        fill={`url(#${uid}-pastry)`}
        stroke="#451A03"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      <path
        d="M 33.5 32.2 C 38.5 33.6 41.2 30.8 40.5 26.2 C 40 22.4 37.5 19.6 34.2 19.5 L 31 28 Z"
        fill={`url(#${uid}-pastry)`}
        stroke="#451A03"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Mid Pastry Rolls */}
      <path
        d="M 18.5 29.8 C 14.5 31 11.2 27.2 12 21.8 C 12.8 17 16 14 19.8 14.2 L 21.5 28 Z"
        fill={`url(#${uid}-pastry)`}
        stroke="#451A03"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      <path
        d="M 29.5 29.8 C 33.5 31 36.8 27.2 36 21.8 C 35.2 17 32 14 28.2 14.2 L 26.5 28 Z"
        fill={`url(#${uid}-pastry)`}
        stroke="#451A03"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Plump Center Segment */}
      <path
        d="M 18.2 15.2 C 18.2 11.8 29.8 11.8 29.8 15.2 L 28.2 28 C 25.5 29.4 22.5 29.4 19.8 28 Z"
        fill={`url(#${uid}-pastry)`}
        stroke="#451A03"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      {/* Egg-wash Glaze Highlights */}
      <path d="M 20.5 15.2 C 22.8 14.3 25.2 14.3 27.5 15.2" stroke="#FFFBEB" strokeWidth={1.5} strokeLinecap="round" strokeOpacity={0.85} />
      <path d="M 14.8 18.4 C 15.8 17.2 17 16.5 18 16.4 M 30 16.4 C 31.2 16.6 32.3 17.3 33.2 18.4" stroke="#FFFBEB" strokeWidth={1.3} strokeLinecap="round" strokeOpacity={0.75} />
    </>
  );
}

function renderBaguette(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bag`} x1="4" y1="17" x2="44" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={40.2} rx={14.5} ry={2.3} />
      <g transform="rotate(-32 24 24)">
        <rect
          x={3.8}
          y={17.5}
          width={40.4}
          height={13}
          rx={6.5}
          fill={`url(#${uid}-bag)`}
          stroke="#451A03"
          strokeWidth={1.75}
        />
        {/* Toasted Underside Shadow */}
        <path
          d="M 9 28 H 39 C 40.5 28 42 27 42.5 25.8 C 41.5 28.5 39.2 30 36.5 30 H 11.5 C 8.8 30 6.5 28.5 5.5 25.8 C 6.2 27 7.5 28 9 28 Z"
          fill="#78350F"
          fillOpacity={0.45}
        />
        {/* Baker's Slashes (grignes) */}
        {[12.5, 20.5, 28.5, 36].map((x) => (
          <React.Fragment key={x}>
            <path d={`M ${x} 19.6 L ${x + 3.4} 27`} stroke="#78350F" strokeWidth={2.5} strokeLinecap="round" />
            <path d={`M ${x - 0.8} 19.8 L ${x + 2.6} 27.2`} stroke="#FFFBEB" strokeWidth={1.3} strokeLinecap="round" />
          </React.Fragment>
        ))}
      </g>
    </>
  );
}

function renderTorii(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-verm`} x1="10" y1="12" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="45%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={`${uid}-stone`} x1="10" y1="36" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.6} rx={16} ry={2.4} />
      {/* Pillars */}
      <rect x={12.8} y={14.5} width={4.4} height={24} fill={`url(#${uid}-verm)`} stroke="#4C0519" strokeWidth={1.6} />
      <rect x={30.8} y={14.5} width={4.4} height={24} fill={`url(#${uid}-verm)`} stroke="#4C0519" strokeWidth={1.6} />
      {/* Pillar Highlights */}
      <line x1={14.1} y1={16.5} x2={14.1} y2={35.5} stroke="#FDA4AF" strokeWidth={1} strokeLinecap="round" strokeOpacity={0.7} />
      <line x1={32.1} y1={16.5} x2={32.1} y2={35.5} stroke="#FDA4AF" strokeWidth={1} strokeLinecap="round" strokeOpacity={0.7} />
      {/* Lower Nuki Crossbeam */}
      <rect x={9.5} y={19} width={29} height={3.6} rx={1.1} fill={`url(#${uid}-verm)`} stroke="#4C0519" strokeWidth={1.55} />
      {/* Center Tablet Plaque */}
      <rect x={21.6} y={14} width={4.8} height={5.2} rx={0.8} fill="#1E293B" stroke="#FACC15" strokeWidth={1.1} />
      {/* Curved Kasagi Lintel & Obsidian Top Cap */}
      <path
        d="M 6.5 11 C 14 13.8 34 13.8 41.5 11 L 40.5 15.2 H 7.5 Z"
        fill={`url(#${uid}-verm)`}
        stroke="#4C0519"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d="M 5.5 9.2 C 13.5 12.2 34.5 12.2 42.5 9.2 L 41.5 11.8 C 34 14.2 14 14.2 6.5 11.8 Z"
        fill="#0F172A"
        stroke="#0F172A"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <path d="M 8 10.2 C 15.5 12.5 32.5 12.5 40 10.2" stroke="#94A3B8" strokeWidth={0.9} strokeLinecap="round" strokeOpacity={0.75} />
      {/* Stone Plinths */}
      <rect x={11} y={36.6} width={8} height={4.4} rx={1.3} fill={`url(#${uid}-stone)`} stroke="#0F172A" strokeWidth={1.5} />
      <rect x={29} y={36.6} width={8} height={4.4} rx={1.3} fill={`url(#${uid}-stone)`} stroke="#0F172A" strokeWidth={1.5} />
    </>
  );
}

function renderRamen(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bowl`} x1="8" y1="22" x2="40" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="55%" stopColor="#BE123C" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <radialGradient id={`${uid}-broth`} cx="45%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </radialGradient>
      </defs>
      <GroundShadow cy={41.8} rx={14} ry={2.3} />
      {/* Steam Curls */}
      <path d="M 16.5 14 C 15.5 11.5 18 9.5 16.5 7.5" stroke="#451A03" strokeWidth={2.8} strokeLinecap="round" strokeOpacity={0.3} />
      <path d="M 16.5 14 C 15.5 11.5 18 9.5 16.5 7.5" stroke="#FFFBEB" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M 23 13 C 22 10.5 24.5 8.5 23 6.5" stroke="#451A03" strokeWidth={2.8} strokeLinecap="round" strokeOpacity={0.3} />
      <path d="M 23 13 C 22 10.5 24.5 8.5 23 6.5" stroke="#FFFBEB" strokeWidth={1.6} strokeLinecap="round" />
      {/* Chopsticks */}
      <path d="M 15.5 14.5 L 40.5 9 M 16.5 18.2 L 40.5 14.5" stroke="#451A03" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M 15.5 14.5 L 40.5 9 M 16.5 18.2 L 40.5 14.5" stroke="#F59E0B" strokeWidth={1.6} strokeLinecap="round" />
      {/* Nori Seaweed Sheet */}
      <rect x={27.5} y={14.5} width={6.8} height={7.8} rx={1.1} fill="#14532D" stroke="#052E16" strokeWidth={1.3} transform="rotate(10 31 18)" />
      {/* Broth & Noodles */}
      <ellipse cx={24} cy={22.2} rx={16} ry={5} fill={`url(#${uid}-broth)`} stroke="#4C0519" strokeWidth={1.55} />
      <path d="M 12 22.5 Q 16 19.5 20 22.5 T 28 22.5 T 35 21.5" stroke="#FEF9C3" strokeWidth={2.2} strokeLinecap="round" />
      {/* Narutomaki Fishcake & Egg */}
      <circle cx={18.5} cy={21.2} r={3.2} fill="#FFFFFF" stroke="#BE123C" strokeWidth={0.9} />
      <path d="M 17.6 21.2 A 1 1 0 1 1 19.4 21.2" stroke="#FB7185" strokeWidth={1.3} strokeLinecap="round" />
      <ellipse cx={28} cy={21} rx={3.3} ry={2.4} fill="#FFFFFF" stroke="#B45309" strokeWidth={0.8} />
      <circle cx={28.3} cy={21} r={1.45} fill="#F59E0B" />
      <circle cx={23.2} cy={19.4} r={1} fill="#22C55E" />
      {/* Lacquer Bowl & Foot */}
      <path
        d="M 7.8 22 H 40.2 C 40.2 31.8 33.2 37.5 24 37.5 C 14.8 37.5 7.8 31.8 7.8 22 Z"
        fill={`url(#${uid}-bowl)`}
        stroke="#4C0519"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      <path d="M 10.5 25.2 H 37.5" stroke="#FDE047" strokeWidth={1.4} strokeLinecap="round" />
      <path d="M 12.2 28.5 C 13.4 31.5 15.6 33.4 18 34.5" stroke="#FDA4AF" strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.75} />
      <rect x={17} y={37} width={14} height={3.8} rx={1.3} fill="#881337" stroke="#4C0519" strokeWidth={1.5} />
    </>
  );
}

function renderSushi(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-rice`} x1="12" y1="20" x2="36" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id={`${uid}-salmon`} x1="10" y1="12" x2="38" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="35%" stopColor="#FB7185" />
          <stop offset="70%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <GroundShadow cy={40.2} rx={16.5} ry={2.3} />
      {/* Slate Geta Board */}
      <rect x={8} y={24.5} width={32} height={13} rx={4.5} fill="#1E293B" stroke="#0F172A" strokeWidth={1.65} />
      <line x1={11} y1={26.5} x2={37} y2={26.5} stroke="#475569" strokeWidth={1.2} strokeLinecap="round" />
      {/* Rice Pillow */}
      <rect x={11.5} y={19.5} width={25} height={11.5} rx={4.6} fill={`url(#${uid}-rice)`} stroke="#1E293B" strokeWidth={1.5} />
      {/* Glistening Salmon Nigiri */}
      <path
        d="M 9.8 20.5 C 9.8 14 16 12 24 12 C 32 12 38.2 14 38.2 20.5 C 38.2 23.8 34 25 24 25 C 14 25 9.8 23.8 9.8 20.5 Z"
        fill={`url(#${uid}-salmon)`}
        stroke="#7C2D12"
        strokeWidth={1.6}
      />
      {/* Marbling Lines */}
      <path d="M 14.5 15 L 16.8 22 M 29.5 15 L 31.8 22 M 34 16.8 L 35.5 21.5" stroke="#FFF1F2" strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.9} />
      {/* Nori Belt */}
      <rect x={21} y={11.8} width={6} height={19.4} rx={1.3} fill="#052E16" stroke="#0F172A" strokeWidth={1.3} />
      <line x1={22.8} y1={13.5} x2={22.8} y2={29} stroke="#16A34A" strokeWidth={0.9} strokeOpacity={0.55} />
    </>
  );
}

function renderPizza(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cheese`} x1="12" y1="14" x2="34" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${uid}-crust`} x1="9" y1="8" x2="39" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42} rx={11} ry={2} />
      {/* Cheese Triangle */}
      <path
        d="M 24 40.5 L 9.5 13 C 19 8.8 29 8.8 38.5 13 Z"
        fill={`url(#${uid}-cheese)`}
        stroke="#451A03"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Puffed Baked Crust */}
      <path
        d="M 8.2 13 C 18.5 8 29.5 8 39.8 13 C 40.6 13.6 40.2 15.5 38.5 16.5 C 29 12.6 19 12.6 9.5 16.5 C 7.8 15.5 7.4 13.6 8.2 13 Z"
        fill={`url(#${uid}-crust)`}
        stroke="#451A03"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      <path d="M 13.5 12 C 20.5 9.8 27.5 9.8 34.5 12" stroke="#FFFBEB" strokeWidth={1.2} strokeLinecap="round" strokeOpacity={0.65} />
      {/* Pepperoni Rounds */}
      {[
        { cx: 19.2, cy: 20.5, r: 2.8 },
        { cx: 28.5, cy: 21.8, r: 2.5 },
        { cx: 24, cy: 29.8, r: 2.6 },
      ].map((p, idx) => (
        <React.Fragment key={idx}>
          <circle cx={p.cx} cy={p.cy} r={p.r} fill="#E11D48" stroke="#4C0519" strokeWidth={1.2} />
          <circle cx={p.cx - 0.8} cy={p.cy - 0.8} r={0.65} fill="#FDA4AF" />
        </React.Fragment>
      ))}
      {/* Fresh Basil Leaves */}
      <path d="M 23.2 18.2 C 24.8 16.8 26.8 17.5 26.4 19.6 C 24.8 20.2 23.2 19.6 23.2 18.2 Z" fill="#22C55E" stroke="#052E16" strokeWidth={1} />
      <path d="M 18 26.4 C 19.6 25.4 21 26.5 20.4 28.2 C 18.8 28.4 17.8 27.6 18 26.4 Z" fill="#22C55E" stroke="#052E16" strokeWidth={1} />
    </>
  );
}

function renderHeartEmblem(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-heart`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="28%" stopColor="#F43F5E" />
          <stop offset="72%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </radialGradient>
      </defs>
      <GroundShadow cy={42.2} rx={11.5} ry={2.1} />
      <path
        d="M 24 40 C 24 40 6.5 28.8 6.5 17.5 C 6.5 11.2 11.4 7 17 7 C 20.6 7 22.8 9 24 11.2 C 25.2 9 27.4 7 31 7 C 36.6 7 41.5 11.2 41.5 17.5 C 41.5 28.8 24 40 24 40 Z"
        fill={`url(#${uid}-heart)`}
        stroke="#4C0519"
        strokeWidth={1.85}
        strokeLinejoin="round"
      />
      {/* Curved glossy highlight */}
      <path d="M 10.6 17 C 10.6 13.4 13.2 10.8 16.8 10.8" stroke="#FFFFFF" strokeWidth={2.3} strokeLinecap="round" strokeOpacity={0.85} />
      <circle cx={11.8} cy={21} r={1.15} fill="#FFFFFF" fillOpacity={0.75} />
      <path d="M 26 35.5 C 31.5 31.2 36.8 25.5 38 18.8" stroke="#FDA4AF" strokeWidth={1.3} strokeLinecap="round" strokeOpacity={0.45} />
    </>
  );
}

function renderPlane(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-wing`} x1="10" y1="14" x2="36" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`${uid}-fuse`} x1="12" y1="34" x2="40" y2="7" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="45%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.6} rx={12} ry={1.9} opacity={0.16} />
      {/* Swept Wings & Tailplane */}
      <path
        d="M 22.5 16.5 L 8 13.8 L 6.5 17.5 L 18 25 L 14 30.5 L 8.8 29.8 L 7.2 32.6 L 13 35 L 15.4 40.8 L 18.2 39.2 L 17.5 34 L 23 30 L 30.5 41.5 L 34.2 40 L 31.5 25.5 Z"
        fill={`url(#${uid}-wing)`}
        stroke="#0F172A"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Metallic Jet Fuselage */}
      <path
        d="M 13.5 34.5 L 29.5 8.5 C 32 6 35 6 36.5 7.5 C 38 9 38 12 35.5 14.5 L 15.8 34.2 Z"
        fill={`url(#${uid}-fuse)`}
        stroke="#0F172A"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Cockpit Windshield */}
      <path d="M 33.5 8.8 C 34.8 9.2 35.4 10 35.7 11.2 L 32.5 12.6 Z" fill="#0F172A" />
      <line x1={18} y1={28.5} x2={31} y2={14.5} stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" strokeOpacity={0.9} />
    </>
  );
}

function renderTicket(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="7" y1="15" x2="29" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-stub`} x1="29" y1="15" x2="41" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <GroundShadow cy={40} rx={16} ry={2.3} />
      <g transform="rotate(-6 24 24)">
        <path
          d="M 7 15 H 29 V 35 H 7 V 29 C 9.2 29 11 27.2 11 25 C 11 22.8 9.2 21 7 21 Z"
          fill={`url(#${uid}-gold)`}
          stroke="#451A03"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <path
          d="M 29 15 H 41 V 21 C 38.8 21 37 22.8 37 25 C 37 27.2 38.8 29 41 29 V 35 H 29 Z"
          fill={`url(#${uid}-stub)`}
          stroke="#451A03"
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <line x1={29} y1={16.5} x2={29} y2={33.5} stroke="#451A03" strokeWidth={1.6} strokeDasharray="2.5 2.5" />
        <rect x={13.5} y={19} width={12.5} height={12} rx={2} fill="#FFFBEB" stroke="#78350F" strokeWidth={1.1} />
        <rect x={15.5} y={21.8} width={8.5} height={2.2} rx={1.1} fill="#D97706" />
        <rect x={15.5} y={26} width={6} height={2} rx={1} fill="#F59E0B" />
        <line x1={32.5} y1={20} x2={32.5} y2={30} stroke="#FFF1F2" strokeWidth={1.5} strokeLinecap="round" />
        <line x1={34.8} y1={22} x2={34.8} y2={28} stroke="#FFF1F2" strokeWidth={1.5} strokeLinecap="round" />
      </g>
    </>
  );
}

function renderMusic(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-note`} x1="12" y1="8" x2="36" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="50%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <GroundShadow cx={23} cy={41.6} rx={13.5} ry={2.3} />
      {/* Unified Silhouette with Dark Outline */}
      <path
        d="M 18 11.2 L 37 8 V 31 C 37 33.8 34.4 36 31.2 36 C 28 36 25.8 34 25.8 31.4 C 25.8 28.8 28.2 26.8 31.5 26.8 C 32.3 26.8 33 26.9 33.6 27.1 V 16.8 L 21.4 18.8 V 34 C 21.4 36.8 18.8 39 15.6 39 C 12.4 39 10.2 37 10.2 34.4 C 10.2 31.8 12.6 29.8 15.9 29.8 C 16.7 29.8 17.4 29.9 18 30.1 Z"
        fill={`url(#${uid}-note)`}
        stroke="#0F172A"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Top Beam Specular & Glossy Notehead Catchlights */}
      <line x1={19.6} y1={12.8} x2={35.2} y2={10.2} stroke="#BAE6FD" strokeWidth={1.4} strokeLinecap="round" />
      <ellipse cx={14.5} cy={33.2} rx={2.2} ry={1.3} transform="rotate(-24 14.5 33.2)" fill="#FFFFFF" fillOpacity={0.75} />
      <ellipse cx={30.1} cy={30.2} rx={2.2} ry={1.3} transform="rotate(-24 30.1 30.2)" fill="#FFFFFF" fillOpacity={0.75} />
    </>
  );
}

function renderBook(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cover`} x1="10" y1="8" x2="38" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.8} rx={13.5} ry={2.2} />
      {/* Bookmark Ribbon Tail */}
      <path d="M 27 36 V 42.5 L 29.5 40.5 L 32 42.5 V 36 Z" fill="#E11D48" stroke="#4C0519" strokeWidth={1.3} strokeLinejoin="round" />
      {/* Pages Block */}
      <rect x={12} y={10} width={26.5} height={29.5} rx={3} fill="#FFFBEB" stroke="#0F172A" strokeWidth={1.65} />
      {/* Hardcover Front & Spine */}
      <rect x={9.5} y={8} width={27.5} height={29.5} rx={3.5} fill={`url(#${uid}-cover)`} stroke="#052E16" strokeWidth={1.75} />
      <rect x={9.5} y={8} width={6.8} height={29.5} rx={2.2} fill="#064E3B" stroke="#052E16" strokeWidth={1.6} />
      {/* Spine Ribs */}
      <line x1={10.5} y1={14.5} x2={15.3} y2={14.5} stroke="#2DD4BF" strokeWidth={1.2} strokeOpacity={0.45} />
      <line x1={10.5} y1={31} x2={15.3} y2={31} stroke="#2DD4BF" strokeWidth={1.2} strokeOpacity={0.45} />
      {/* Label Plate */}
      <rect x={19.5} y={13.5} width={13.5} height={8} rx={2} fill="#FFFBEB" stroke="#064E3B" strokeWidth={1.2} />
      <rect x={22} y={16.5} width={8.5} height={2} rx={1} fill="#D97706" />
      <rect x={20.5} y={25.5} width={11} height={2.3} rx={1.1} fill="#CCFBF1" />
    </>
  );
}

function renderPencil(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-ferr`} x1="11" y1="18" x2="15" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`${uid}-eras`} x1="5" y1="18" x2="12" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <GroundShadow cy={41.6} rx={13.5} ry={2.2} />
      <g transform="rotate(-42 24 24)">
        {/* Eraser */}
        <rect x={5.5} y={18.5} width={7} height={11} rx={2.8} fill={`url(#${uid}-eras)`} stroke="#4C0519" strokeWidth={1.6} />
        {/* Silver Ferrule */}
        <rect x={11} y={18.5} width={4.8} height={11} fill={`url(#${uid}-ferr)`} stroke="#0F172A" strokeWidth={1.55} />
        {/* Faceted Hex Barrel */}
        <rect x={15.8} y={18.5} width={18} height={3.7} fill="#FEF08A" />
        <rect x={15.8} y={22.2} width={18} height={3.6} fill="#FACC15" />
        <rect x={15.8} y={25.8} width={18} height={3.7} fill="#D97706" />
        <rect x={15.8} y={18.5} width={18} height={11} stroke="#451A03" strokeWidth={1.65} />
        {/* Wood Cone & Graphite Tip */}
        <path d="M 33.8 18.5 L 43 24 L 33.8 29.5 Z" fill="#FEF3C7" stroke="#451A03" strokeWidth={1.65} strokeLinejoin="round" />
        <path d="M 38.8 21.5 L 43 24 L 38.8 26.5 Z" fill="#0F172A" />
      </g>
    </>
  );
}

function renderGiftClosed(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-box`} x1="9" y1="15" x2="39" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-rib`} x1="21" y1="14" x2="27" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={15} ry={2.4} />
      {/* Box Body */}
      <rect x={9} y={20.5} width={30} height={19.5} rx={3.5} fill={`url(#${uid}-box)`} stroke="#451A03" strokeWidth={1.75} />
      {/* Cast Shadow Under Lid */}
      <rect x={10} y={21} width={28} height={2.5} fill="#78350F" fillOpacity={0.38} />
      {/* Lid */}
      <rect x={7} y={14.5} width={34} height={7} rx={2.5} fill={`url(#${uid}-box)`} stroke="#451A03" strokeWidth={1.75} />
      <line x1={9.5} y1={16.2} x2={38.5} y2={16.2} stroke="#FFFBEB" strokeWidth={1.2} strokeLinecap="round" strokeOpacity={0.7} />
      {/* Crimson Cross Ribbon */}
      <rect x={21} y={14.5} width={6} height={25.5} fill={`url(#${uid}-rib)`} stroke="#4C0519" strokeWidth={1.45} />
      <line x1={22.6} y1={16} x2={22.6} y2={38.5} stroke="#FDA4AF" strokeWidth={1} strokeOpacity={0.65} />
      {/* Sculpted 3D Satin Bow */}
      <path d="M 24 14.5 C 17 7 11.5 9.5 14 14.5 Z" fill="#FB7185" stroke="#4C0519" strokeWidth={1.55} strokeLinejoin="round" />
      <path d="M 24 14.5 C 31 7 36.5 9.5 34 14.5 Z" fill="#E11D48" stroke="#4C0519" strokeWidth={1.55} strokeLinejoin="round" />
      <circle cx={24} cy={14.2} r={2.3} fill="#9F1239" stroke="#4C0519" strokeWidth={1.3} />
    </>
  );
}

function renderGiftOpen(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="62%" r="55%">
          <stop offset="0%" stopColor="#FEF9C3" stopOpacity={0.95} />
          <stop offset="45%" stopColor="#FACC15" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${uid}-tbox`} x1="9" y1="21" x2="39" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>
        <linearGradient id={`${uid}-grib`} x1="21" y1="21" x2="27" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={15} ry={2.4} />
      {/* Radiant Warm Golden Interior Glow */}
      <circle cx={24} cy={16} r={14} fill={`url(#${uid}-glow)`} />
      {/* Box Hollow Rim */}
      <ellipse cx={24} cy={21.5} rx={13.5} ry={2.6} fill="#042F2E" stroke="#052E16" strokeWidth={1.4} />
      {/* Rising Star & Confetti Sparkles */}
      <path d="M 24 6.5 L 25.7 10.6 L 29.8 12.2 L 25.7 13.8 L 24 17.8 L 22.3 13.8 L 18.2 12.2 L 22.3 10.6 Z" fill="#FEF9C3" stroke="#78350F" strokeWidth={1.2} strokeLinejoin="round" />
      <circle cx={32} cy={14.5} r={1.8} fill="#FACC15" stroke="#78350F" strokeWidth={1} />
      <circle cx={17.5} cy={15.5} r={1.4} fill="#FEF08A" stroke="#78350F" strokeWidth={0.9} />
      {/* Base Gift Box */}
      <rect x={9} y={21.5} width={30} height={18.5} rx={3.5} fill={`url(#${uid}-tbox)`} stroke="#052E16" strokeWidth={1.75} />
      <rect x={21} y={21.5} width={6} height={18.5} fill={`url(#${uid}-grib)`} stroke="#451A03" strokeWidth={1.35} />
      {/* Tilted-Open Beveled Lid */}
      <g transform="rotate(-18 11 19)">
        <rect x={6.5} y={11.5} width={32} height={6.5} rx={2.5} fill={`url(#${uid}-tbox)`} stroke="#052E16" strokeWidth={1.6} />
        <rect x={19.5} y={11.5} width={6} height={6.5} fill={`url(#${uid}-grib)`} stroke="#451A03" strokeWidth={1.3} />
        <line x1={9} y1={13.2} x2={36} y2={13.2} stroke="#CCFBF1" strokeWidth={1.1} strokeLinecap="round" strokeOpacity={0.75} />
      </g>
    </>
  );
}

function renderBookGuide(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-pageL`} x1="7" y1="12" x2="24" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <linearGradient id={`${uid}-pageR`} x1="24" y1="12" x2="41" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42} rx={16.5} ry={2.4} />
      {/* Dark Navy Hardcover Board */}
      <path
        d="M 5.5 13 C 12 11 19.5 12 24 15 C 28.5 12 36 11 42.5 13 V 38 C 36 36.2 28.5 37.2 24 40 C 19.5 37.2 12 36.2 5.5 38 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Left & Right Curved Pages */}
      <path
        d="M 24 14 C 19.8 10.5 13 9.8 7.2 11.6 V 35.8 C 13 34 19.8 34.8 24 38.2 Z"
        fill={`url(#${uid}-pageL)`}
        stroke="#0F172A"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      <path
        d="M 24 14 C 28.2 10.5 35 9.8 40.8 11.6 V 35.8 C 35 34 28.2 34.8 24 38.2 Z"
        fill={`url(#${uid}-pageR)`}
        stroke="#0F172A"
        strokeWidth={1.65}
        strokeLinejoin="round"
      />
      {/* Page Content */}
      <line x1={11.5} y1={17.5} x2={19.5} y2={17.5} stroke="#0D9488" strokeWidth={2.2} strokeLinecap="round" />
      <line x1={11.5} y1={22.8} x2={19.5} y2={22.8} stroke="#64748B" strokeWidth={1.9} strokeLinecap="round" />
      <line x1={11.5} y1={27.8} x2={17.5} y2={27.8} stroke="#94A3B8" strokeWidth={1.9} strokeLinecap="round" />
      <rect x={28.2} y={16.5} width={8.5} height={5} rx={1.2} fill="#DBEAFE" stroke="#2563EB" strokeWidth={1.1} />
      <line x1={28.5} y1={25.2} x2={36.5} y2={25.2} stroke="#64748B" strokeWidth={1.9} strokeLinecap="round" />
      <line x1={28.5} y1={29.8} x2={34.5} y2={29.8} stroke="#94A3B8" strokeWidth={1.9} strokeLinecap="round" />
      {/* Crimson Ribbon Bookmark */}
      <path d="M 22.4 36.8 V 42.5 L 24 41 L 25.6 42.5 V 36.8 Z" fill="#E11D48" stroke="#4C0519" strokeWidth={1.1} strokeLinejoin="round" />
    </>
  );
}

function renderBrainFsrs(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-brain`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="55%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0F766E" />
        </radialGradient>
      </defs>
      <GroundShadow cy={41.6} rx={15} ry={2.4} />
      <path
        d="M 24 10 C 20 7.4 13.8 8.4 11.8 13 C 8.2 14 6.8 18 8 22 C 6.2 25.6 7.8 30.8 11.4 32.8 C 12 36.8 16 39.2 20.5 38.6 C 22 38.3 23 37.3 24 36 C 25 37.3 26 38.3 27.5 38.6 C 32 39.2 36 36.8 36.6 32.8 C 40.2 30.8 41.8 25.6 40 22 C 41.2 18 39.8 14 36.2 13 C 34.2 8.4 28 7.4 24 10 Z"
        fill={`url(#${uid}-brain)`}
        stroke="#064E3B"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Upper lobe specular arcs */}
      <path d="M 13.5 14.5 C 15 11.8 18.2 11 20.8 12" stroke="#CCFBF1" strokeWidth={1.8} strokeLinecap="round" strokeOpacity={0.85} />
      <path d="M 34.5 14.5 C 33 11.8 29.8 11 27.2 12" stroke="#CCFBF1" strokeWidth={1.4} strokeLinecap="round" strokeOpacity={0.55} />
      {/* Gyri Neural Folds */}
      <path
        d="M 24 11 V 35.5 M 13.8 18 C 16.5 18 18 19.8 18 22 M 34.2 18 C 31.5 18 30 19.8 30 22 M 14.8 29 C 17.5 29 19 27.5 19.5 25.5 M 33.2 29 C 30.5 29 29 27.5 28.5 25.5"
        stroke="#FFFFFF"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* FSRS Gold Synaptic Spark */}
      <path
        d="M 24 17.5 L 25.6 21.4 L 29.5 23 L 25.6 24.6 L 24 28.5 L 22.4 24.6 L 18.5 23 L 22.4 21.4 Z"
        fill="#FDE047"
        stroke="#451A03"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
    </>
  );
}

function renderTargetQuest(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-ring`} x1="8" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <GroundShadow cx={22} cy={42.2} rx={14} ry={2.4} />
      {/* Outer White Bevel Rim so target pops on coral buttons */}
      <circle cx={22} cy={25} r={17} fill="#FFFFFF" stroke="#4C0519" strokeWidth={1.8} />
      <circle cx={22} cy={25} r={14.5} fill={`url(#${uid}-ring)`} />
      <circle cx={22} cy={25} r={9.8} fill="#FFFFFF" stroke="#9F1239" strokeWidth={0.9} />
      <circle cx={22} cy={25} r={5.4} fill={`url(#${uid}-ring)`} />
      <circle cx={22} cy={25} r={2.6} fill="#FACC15" stroke="#451A03" strokeWidth={1} />
      {/* Cast Dart Shadow */}
      <line x1={23} y1={25.5} x2={34.5} y2={20} stroke="#4C0519" strokeWidth={2.2} strokeLinecap="round" strokeOpacity={0.3} />
      {/* Embedded Arrow / Dart */}
      <line x1={22.4} y1={24.6} x2={38.5} y2={8.5} stroke="#0F172A" strokeWidth={3.6} strokeLinecap="round" />
      <line x1={22.4} y1={24.6} x2={38.5} y2={8.5} stroke="#E2E8F0" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M 33.5 13.5 L 35 7.5 L 40.5 6.5 L 39 12 Z" fill="#14B8A6" stroke="#0F172A" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M 35 12 L 40.5 13.5 L 41.5 8 L 36 9.5 Z" fill="#FACC15" stroke="#0F172A" strokeWidth={1.3} strokeLinejoin="round" />
    </>
  );
}

function renderMicStudio(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-mesh`} x1="16" y1="6" x2="32" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`${uid}-body`} x1="16" y1="18" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <clipPath id={`${uid}-cap`}>
          <rect x={16.5} y={6} width={15} height={22.5} rx={7.5} />
        </clipPath>
      </defs>
      <GroundShadow cy={42.4} rx={12.5} ry={2.2} />
      {/* Two-tone Studio Capsule */}
      <g clipPath={`url(#${uid}-cap)`}>
        <rect x={16.5} y={6} width={15} height={13} fill={`url(#${uid}-mesh)`} />
        <rect x={16.5} y={19} width={15} height={10} fill={`url(#${uid}-body)`} />
        <line x1={19.4} y1={8.5} x2={19.4} y2={25.5} stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.78} />
      </g>
      <rect x={16.5} y={6} width={15} height={22.5} rx={7.5} stroke="#0F172A" strokeWidth={1.55} />
      <path d="M 19.8 11.2 H 28.2 M 19.8 14.8 H 28.2" stroke="#334155" strokeWidth={1.55} strokeLinecap="round" />
      <line x1={16.5} y1={19} x2={31.5} y2={19} stroke="#0F172A" strokeWidth={1.35} />
      <circle cx={24} cy={23.6} r={1.6} fill="#FACC15" stroke="#0F172A" strokeWidth={1.1} />
      {/* Shock Mount Yoke & Base */}
      <path d="M 11.4 21.8 A 12.6 12.6 0 0 0 36.6 21.8" stroke="#0F172A" strokeWidth={4} strokeLinecap="round" />
      <path d="M 11.4 21.8 A 12.6 12.6 0 0 0 36.6 21.8" stroke="#94A3B8" strokeWidth={1.7} strokeLinecap="round" />
      <circle cx={11.4} cy={21.8} r={2.2} fill="#E2E8F0" stroke="#0F172A" strokeWidth={1.2} />
      <circle cx={36.6} cy={21.8} r={2.2} fill="#E2E8F0" stroke="#0F172A" strokeWidth={1.2} />
      <line x1={24} y1={34.4} x2={24} y2={39.4} stroke="#0F172A" strokeWidth={3.5} strokeLinecap="round" />
      <rect x={15} y={38.6} width={18} height={3.8} rx={1.9} fill="#475569" stroke="#0F172A" strokeWidth={1.4} />
      <line x1={17.5} y1={39.8} x2={28.5} y2={39.8} stroke="#CBD5E1" strokeWidth={1} strokeLinecap="round" strokeOpacity={0.7} />
    </>
  );
}

function renderSpeakerStudio(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-cone`} x1="8" y1="10" x2="27" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`${uid}-cap`} x1="8" y1="16" x2="18" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={12.5} ry={2.2} />
      {/* Acoustic Waves */}
      <path d="M 32.5 17.5 A 8.5 8.5 0 0 1 32.5 30.5" stroke="#0D9488" strokeWidth={3.2} strokeLinecap="round" />
      <path d="M 37.5 13 A 14.5 14.5 0 0 1 37.5 35" stroke="#38BDF8" strokeWidth={3.2} strokeLinecap="round" />
      {/* Studio Speaker Body */}
      <path
        d="M 8 18.5 C 8 16.8 9.3 15.5 11 15.5 H 16.5 L 25.5 8.8 C 26.8 7.8 28.5 8.8 28.5 10.4 V 37.6 C 28.5 39.2 26.8 40.2 25.5 39.2 L 16.5 32.5 H 11 C 9.3 32.5 8 31.2 8 29.5 Z"
        fill={`url(#${uid}-cone)`}
        stroke="#0F172A"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <rect x={8} y={15.5} width={8.5} height={17} rx={3} fill={`url(#${uid}-cap)`} stroke="#0F172A" strokeWidth={1.6} />
      <line x1={18.8} y1={16.5} x2={25.2} y2={11.8} stroke="#FFFFFF" strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.65} />
      <line x1={10.4} y1={18.2} x2={10.4} y2={26.2} stroke="#FFFFFF" strokeWidth={1.4} strokeLinecap="round" strokeOpacity={0.6} />
    </>
  );
}

function renderStreakFreeze(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-iceL`} x1="10" y1="6" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <linearGradient id={`${uid}-iceR`} x1="24" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.8} rx={11.5} ry={2.2} />
      {/* Shield Base with Frosted White Outer Bevel */}
      <path
        d="M 24 5.5 L 38.5 11.2 V 23 C 38.5 32.5 32.2 38.8 24 42.2 C 15.8 38.8 9.5 32.5 9.5 23 V 11.2 Z"
        fill="#F0F9FF"
        stroke="#0F172A"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Left & Right Crystal Facets */}
      <path d="M 24 8 L 12 12.8 V 23 C 12 30.8 17.2 36.2 24 39.4 Z" fill={`url(#${uid}-iceL)`} />
      <path d="M 24 8 L 36 12.8 V 23 C 36 30.8 30.8 36.2 24 39.4 Z" fill={`url(#${uid}-iceR)`} />
      {/* Snowflake Shadow & Crisp White Branches */}
      <path
        d="M 24 14.8 V 33.8 M 15.8 19.6 L 32.2 29 M 32.2 19.6 L 15.8 29"
        stroke="#0C4A6E"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeOpacity={0.35}
      />
      <path
        d="M 24 14.2 V 33.2 M 15.8 19 L 32.2 28.4 M 32.2 19 L 15.8 28.4"
        stroke="#FFFFFF"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <path d="M 24 20.5 L 27 23.7 L 24 26.9 L 21 23.7 Z" fill="#FFFFFF" stroke="#0369A1" strokeWidth={1.1} />
    </>
  );
}

function renderDoubleXp(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-coin`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="48%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </radialGradient>
      </defs>
      <GroundShadow cy={42.2} rx={14} ry={2.3} />
      <circle cx={24} cy={23.5} r={17} fill={`url(#${uid}-coin)`} stroke="#451A03" strokeWidth={1.8} />
      <circle cx={24} cy={23.5} r={13.5} stroke="#FFFBEB" strokeWidth={1.2} strokeOpacity={0.55} />
      {/* Bold Outlined Bolt */}
      <path
        d="M 26.5 8.5 L 14.5 25.5 H 23 L 21 38.5 L 34 21 H 25.2 Z"
        fill="#FFFFFF"
        stroke="#451A03"
        strokeWidth={1.55}
        strokeLinejoin="round"
      />
      <path d="M 24.5 13 L 17.5 24 H 22.8" stroke="#FEF08A" strokeWidth={1.2} strokeLinecap="round" />
    </>
  );
}

function renderHeartRefill(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-heart`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="28%" stopColor="#F43F5E" />
          <stop offset="72%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </radialGradient>
      </defs>
      <GroundShadow cy={42.2} rx={11.5} ry={2.1} />
      <path
        d="M 24 40 C 24 40 6.5 28.8 6.5 17.5 C 6.5 11.2 11.4 7 17 7 C 20.6 7 22.8 9 24 11.2 C 25.2 9 27.4 7 31 7 C 36.6 7 41.5 11.2 41.5 17.5 C 41.5 28.8 24 40 24 40 Z"
        fill={`url(#${uid}-heart)`}
        stroke="#4C0519"
        strokeWidth={1.85}
        strokeLinejoin="round"
      />
      <path d="M 10.6 17 C 10.6 13.4 13.2 10.8 16.8 10.8" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeOpacity={0.85} />
      {/* Embossed Plus Cross */}
      <path
        d="M 22.2 16.5 H 25.8 V 20.7 H 30 V 24.3 H 25.8 V 28.5 H 22.2 V 24.3 H 18 V 20.7 H 22.2 Z"
        fill="#FFFFFF"
        stroke="#881337"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
    </>
  );
}

function renderAccessoryScarf(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-knit`} x1="10" y1="16" x2="38" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="50%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.4} rx={12.5} ry={2.2} />
      {/* Draped Tails */}
      <path d="M 26 25 L 33.5 38.5 L 26.5 40.5 L 22.5 27 Z" fill="#BE123C" stroke="#4C0519" strokeWidth={1.65} strokeLinejoin="round" />
      <path d="M 20.5 25 L 13.5 39.5 L 20.8 41.8 L 26.2 26.5 Z" fill={`url(#${uid}-knit)`} stroke="#4C0519" strokeWidth={1.65} strokeLinejoin="round" />
      {/* Gold Heritage Stripes */}
      <path d="M 16.2 35.2 L 21.5 37" stroke="#FEF08A" strokeWidth={2.2} strokeLinecap="round" />
      <path d="M 26.2 35 L 31.2 33.5" stroke="#FACC15" strokeWidth={2} strokeLinecap="round" />
      {/* Cozy Wrapped Collar */}
      <path
        d="M 7.5 17.5 C 16 24.5 32 24.5 40.5 17.5 L 38 26.2 C 30 32.5 18 32.5 10 26.2 Z"
        fill={`url(#${uid}-knit)`}
        stroke="#4C0519"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <path d="M 12 21.5 C 19 26 29 26 36 21.5" stroke="#FDA4AF" strokeWidth={1.3} strokeLinecap="round" strokeOpacity={0.7} />
      <circle cx={24} cy={25.8} r={4.5} fill="#FACC15" stroke="#451A03" strokeWidth={1.55} />
    </>
  );
}

function renderAccessoryHeadphones(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-band`} x1="10" y1="8" x2="38" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={`${uid}-ring`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <GroundShadow cy={41.6} rx={14} ry={2.3} />
      {/* Sculpted Padded Headband */}
      <path d="M 9.5 27 V 22.5 C 9.5 13.8 16 8.5 24 8.5 C 32 8.5 38.5 13.8 38.5 22.5 V 27" stroke="#0F172A" strokeWidth={6.4} strokeLinecap="round" />
      <path d="M 9.5 27 V 22.5 C 9.5 13.8 16 8.5 24 8.5 C 32 8.5 38.5 13.8 38.5 22.5 V 27" stroke={`url(#${uid}-band)`} strokeWidth={4} strokeLinecap="round" />
      <path d="M 15.5 11.2 C 20 8.8 28 8.8 32.5 11.2" stroke="#F8FAFC" strokeWidth={1.3} strokeLinecap="round" strokeOpacity={0.7} />
      {/* Graphite Earcups & Emerald Acoustic Accents */}
      <rect x={6.5} y={23} width={8.5} height={15} rx={4.2} fill="#1E293B" stroke="#0F172A" strokeWidth={1.65} />
      <rect x={33} y={23} width={8.5} height={15} rx={4.2} fill="#1E293B" stroke="#0F172A" strokeWidth={1.65} />
      <rect x={9.2} y={26.5} width={3.2} height={8} rx={1.6} fill={`url(#${uid}-ring)`} />
      <rect x={35.6} y={26.5} width={3.2} height={8} rx={1.6} fill={`url(#${uid}-ring)`} />
    </>
  );
}

function renderAccessoryGlasses(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-lens`} x1="8" y1="16" x2="40" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
          <stop offset="55%" stopColor="#BAE6FD" stopOpacity={0.68} />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <GroundShadow cy={36.8} rx={15} ry={2.1} />
      {/* Gold Bridge */}
      <path d="M 21.8 24.5 Q 24 22.6 26.2 24.5" stroke="#451A03" strokeWidth={4} strokeLinecap="round" />
      <path d="M 21.8 24.5 Q 24 22.6 26.2 24.5" stroke="#FACC15" strokeWidth={2.2} strokeLinecap="round" />
      {/* Lenses & Obsidian Frames */}
      <circle cx={15} cy={25} r={8} fill={`url(#${uid}-lens)`} stroke="#0F172A" strokeWidth={2.8} />
      <circle cx={33} cy={25} r={8} fill={`url(#${uid}-lens)`} stroke="#0F172A" strokeWidth={2.8} />
      {/* Specular Lens Reflections */}
      <path d="M 11.5 22 L 15 18.5 M 29.5 22 L 33 18.5" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeOpacity={0.9} />
      <circle cx={7.8} cy={22} r={1.2} fill="#FACC15" stroke="#0F172A" strokeWidth={0.8} />
      <circle cx={40.2} cy={22} r={1.2} fill="#FACC15" stroke="#0F172A" strokeWidth={0.8} />
    </>
  );
}

function renderAccessoryCrown(uid: string) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="8" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="82%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={`${uid}-gem`} x1="21" y1="19" x2="27" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
      </defs>
      <GroundShadow cy={41.2} rx={15} ry={2.3} />
      {/* Crimson Inner Velvet Cap */}
      <path d="M 11 30 L 14.5 17.5 L 24 20 L 33.5 17.5 L 37 30 Z" fill="#9F1239" stroke="#4C0519" strokeWidth={1.3} />
      {/* Gold Crown Body */}
      <path
        d="M 8.5 32.5 L 6.5 14.5 L 16.8 22.8 L 24 10.5 L 31.2 22.8 L 41.5 14.5 L 39.5 32.5 Z"
        fill={`url(#${uid}-gold)`}
        stroke="#451A03"
        strokeWidth={1.75}
        strokeLinejoin="round"
      />
      {/* Peak Finial Beads */}
      <circle cx={6.5} cy={14} r={1.8} fill="#FEF08A" stroke="#451A03" strokeWidth={1.3} />
      <circle cx={24} cy={9.8} r={2.2} fill="#FEF9C3" stroke="#451A03" strokeWidth={1.3} />
      <circle cx={41.5} cy={14} r={1.8} fill="#FACC15" stroke="#451A03" strokeWidth={1.3} />
      {/* Diadem Base Band */}
      <rect x={8.5} y={32} width={31} height={6} rx={2.2} fill={`url(#${uid}-gold)`} stroke="#451A03" strokeWidth={1.65} />
      {/* Faceted Gems */}
      <path d="M 24 19 L 27.2 23.2 L 24 27.4 L 20.8 23.2 Z" fill={`url(#${uid}-gem)`} stroke="#064E3B" strokeWidth={1.2} strokeLinejoin="round" />
      <circle cx={14.5} cy={27} r={1.7} fill="#FB7185" stroke="#4C0519" strokeWidth={1} />
      <circle cx={33.5} cy={27} r={1.7} fill="#FB7185" stroke="#4C0519" strokeWidth={1} />
    </>
  );
}

interface TierStyle {
  light: string;
  mid: string;
  dark: string;
  rim: string;
  bevel: string;
  starLight: string;
  starDark: string;
  crownAccent?: boolean;
}

function renderTierBadge(uid: string, s: TierStyle) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-sh`} x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={s.light} />
          <stop offset="52%" stopColor={s.mid} />
          <stop offset="100%" stopColor={s.dark} />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d="M 24 6 L 38.5 11.6 V 23 C 38.5 32.5 31.8 39 24 42.2 C 16.2 39 9.5 32.5 9.5 23 V 11.6 Z" />
        </clipPath>
      </defs>
      <GroundShadow cy={42.8} rx={11.5} ry={2.2} />
      <g clipPath={`url(#${uid}-clip)`}>
        <rect x={9} y={5} width={30} height={38} fill={`url(#${uid}-sh)`} />
        {/* Split Faceted Right Shade */}
        <path d="M 24 6 H 39 V 43 H 24 Z" fill="#0F172A" fillOpacity={0.16} />
        {/* Diagonal Glass Specular */}
        <path d="M 8 15 L 28 5 H 35 L 8 24 Z" fill="#FFFFFF" fillOpacity={0.2} />
      </g>
      <path
        d="M 24 6 L 38.5 11.6 V 23 C 38.5 32.5 31.8 39 24 42.2 C 16.2 39 9.5 32.5 9.5 23 V 11.6 Z"
        stroke={s.rim}
        strokeWidth={1.85}
        strokeLinejoin="round"
      />
      {/* Bright Inner Rim Bevel */}
      <path
        d="M 24 8.5 L 36 13.2 V 23 C 36 30.8 30.6 36.4 24 39.4 C 17.4 36.4 12 30.8 12 23 V 13.2 Z"
        stroke={s.bevel}
        strokeWidth={1.2}
        strokeOpacity={0.65}
        strokeLinejoin="round"
      />
      {s.crownAccent && (
        <path
          d="M 19.5 13.5 L 21.5 10.5 L 24 12.2 L 26.5 10.5 L 28.5 13.5 Z"
          fill="#FEF9C3"
          stroke="#78350F"
          strokeWidth={1}
          strokeLinejoin="round"
        />
      )}
      {/* Two-Tone Faceted Center Star */}
      <path
        d="M 24 15 L 26.8 20.8 L 33 21.7 L 28.5 26 L 29.6 32.2 L 24 29.2 Z"
        fill={s.starDark}
      />
      <path
        d="M 24 15 L 21.2 20.8 L 15 21.7 L 19.5 26 L 18.4 32.2 L 24 29.2 Z"
        fill={s.starLight}
      />
      <path
        d="M 24 15 L 26.8 20.8 L 33 21.7 L 28.5 26 L 29.6 32.2 L 24 29.2 L 18.4 32.2 L 19.5 26 L 15 21.7 L 21.2 20.8 Z"
        stroke={s.rim}
        strokeWidth={1.1}
        strokeLinejoin="round"
      />
    </>
  );
}

interface MedalStyle {
  light: string;
  mid: string;
  dark: string;
  rim: string;
  ribbonL: string;
  ribbonR: string;
}

function renderMedal(uid: string, rank: string, m: MedalStyle) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-coin`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={m.light} />
          <stop offset="52%" stopColor={m.mid} />
          <stop offset="100%" stopColor={m.dark} />
        </radialGradient>
      </defs>
      <GroundShadow cy={42.8} rx={12.5} ry={2.2} />
      {/* Pleated Satin Ribbons */}
      <path d="M 14.5 5.5 H 21.5 L 24.5 17.5 H 18 Z" fill={m.ribbonL} stroke="#0F172A" strokeWidth={1.45} strokeLinejoin="round" />
      <path d="M 33.5 5.5 H 26.5 L 23.5 17.5 H 30 Z" fill={m.ribbonR} stroke="#0F172A" strokeWidth={1.45} strokeLinejoin="round" />
      {/* Clasp Ring */}
      <rect x={21.2} y={14.5} width={5.6} height={3.5} rx={1.3} fill={m.light} stroke={m.rim} strokeWidth={1.25} />
      {/* Coin Face */}
      <circle cx={24} cy={28.2} r={12.8} fill={`url(#${uid}-coin)`} stroke={m.rim} strokeWidth={1.8} />
      <circle cx={24} cy={28.2} r={10} stroke="#FFFFFF" strokeWidth={1.1} strokeOpacity={0.45} />
      <path d="M 15.5 21.5 A 10.5 10.5 0 0 1 26 17.8" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" strokeOpacity={0.7} />
      {/* Rank Numeral with Drop Offset */}
      <text
        x={24}
        y={33.4}
        textAnchor="middle"
        fill={m.rim}
        fillOpacity={0.45}
        fontSize={13.5}
        fontWeight={800}
        fontFamily="Fredoka, Nunito, sans-serif"
      >
        {rank}
      </text>
      <text
        x={24}
        y={32.6}
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize={13.5}
        fontWeight={800}
        fontFamily="Fredoka, Nunito, sans-serif"
      >
        {rank}
      </text>
    </>
  );
}

function renderStarMedal(uid: string) {
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-disc`} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <linearGradient id={`${uid}-star`} x1="16" y1="13" x2="32" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>
      <GroundShadow cy={42.2} rx={13} ry={2.2} />
      <circle cx={24} cy={23.5} r={16.5} fill={`url(#${uid}-disc)`} stroke="#451A03" strokeWidth={1.7} />
      <circle cx={24} cy={23.5} r={13} stroke="#FFFBEB" strokeWidth={1.15} strokeOpacity={0.55} />
      <path
        d="M 24 12.5 L 27.1 19.2 L 34.4 20.1 L 29 25.1 L 30.4 32.3 L 24 28.7 L 17.6 32.3 L 19 25.1 L 13.6 20.1 L 20.9 19.2 Z"
        fill={`url(#${uid}-star)`}
        stroke="#451A03"
        strokeWidth={1.45}
        strokeLinejoin="round"
      />
      <path d="M 24 12.5 L 20.9 19.2 L 13.6 20.1 L 24 23.5 Z" fill="#FFFFFF" fillOpacity={0.45} />
    </>
  );
}

function renderEmblem(slug: string, uid: string): React.ReactNode {
  switch (slug) {
    case "wave":
      return renderWave(uid);
    case "id_card":
      return renderIdCard(uid);
    case "chat":
      return renderChat(uid);
    case "trophy":
      return renderTrophy(uid);
    case "coffee":
      return renderCoffee(uid);
    case "clock":
      return renderClock(uid);
    case "restaurant":
      return renderRestaurant(uid);
    case "compass":
      return renderCompass(uid);
    case "hotel":
      return renderHotel(uid);
    case "sun":
      return renderSun(uid);
    case "moon":
      return renderMoon(uid);
    case "water":
      return renderWater(uid);
    case "tea":
      return renderTea(uid);
    case "bread":
      return renderBread(uid);
    case "apple":
      return renderApple(uid);
    case "cheese":
      return renderCheese(uid);
    case "milk":
      return renderMilk(uid);
    case "plant":
      return renderPlant(uid);
    case "pray":
    case "thanks":
      return renderPray(uid);
    case "hand_raise":
      return renderHandRaise(uid);
    case "warning":
    case "sorry":
      return renderWarning(uid);
    case "croissant":
      return renderCroissant(uid);
    case "baguette":
      return renderBaguette(uid);
    case "torii":
      return renderTorii(uid);
    case "ramen":
      return renderRamen(uid);
    case "sushi":
      return renderSushi(uid);
    case "pizza":
      return renderPizza(uid);
    case "heart_emblem":
      return renderHeartEmblem(uid);
    case "plane":
      return renderPlane(uid);
    case "ticket":
      return renderTicket(uid);
    case "music":
      return renderMusic(uid);
    case "book":
      return renderBook(uid);
    case "pencil":
      return renderPencil(uid);
    case "gift_closed":
      return renderGiftClosed(uid);
    case "gift_open":
      return renderGiftOpen(uid);
    case "book_guide":
      return renderBookGuide(uid);
    case "brain_fsrs":
      return renderBrainFsrs(uid);
    case "target_quest":
      return renderTargetQuest(uid);
    case "mic_studio":
      return renderMicStudio(uid);
    case "speaker_studio":
      return renderSpeakerStudio(uid);
    case "streak_freeze":
      return renderStreakFreeze(uid);
    case "double_xp":
    case "double_xp_15m":
      return renderDoubleXp(uid);
    case "heart_refill":
      return renderHeartRefill(uid);
    case "accessory_scarf":
      return renderAccessoryScarf(uid);
    case "accessory_headphones":
      return renderAccessoryHeadphones(uid);
    case "accessory_glasses":
      return renderAccessoryGlasses(uid);
    case "accessory_crown":
      return renderAccessoryCrown(uid);
    case "tier_bronze":
      return renderTierBadge(uid, {
        light: "#FDBA74",
        mid: "#D97706",
        dark: "#92400E",
        rim: "#451A03",
        bevel: "#FEF3C7",
        starLight: "#FFFBEB",
        starDark: "#FDE68A",
      });
    case "tier_sapphire":
      return renderTierBadge(uid, {
        light: "#93C5FD",
        mid: "#2563EB",
        dark: "#1E3A8A",
        rim: "#0F172A",
        bevel: "#E0F2FE",
        starLight: "#FFFFFF",
        starDark: "#BAE6FD",
      });
    case "tier_obsidian":
      return renderTierBadge(uid, {
        light: "#64748B",
        mid: "#334155",
        dark: "#0F172A",
        rim: "#0F172A",
        bevel: "#CBD5E1",
        starLight: "#5EEAD4",
        starDark: "#14B8A6",
      });
    case "tier_legend":
      return renderTierBadge(uid, {
        light: "#FEF9C3",
        mid: "#FACC15",
        dark: "#CA8A04",
        rim: "#451A03",
        bevel: "#FFFBEB",
        starLight: "#FFFFFF",
        starDark: "#FEF08A",
        crownAccent: true,
      });
    case "medal_gold":
      return renderMedal(uid, "1", {
        light: "#FEF08A",
        mid: "#FACC15",
        dark: "#CA8A04",
        rim: "#451A03",
        ribbonL: "#14B8A6",
        ribbonR: "#0F766E",
      });
    case "medal_silver":
      return renderMedal(uid, "2", {
        light: "#F8FAFC",
        mid: "#94A3B8",
        dark: "#475569",
        rim: "#0F172A",
        ribbonL: "#3B82F6",
        ribbonR: "#1D4ED8",
      });
    case "medal_bronze":
      return renderMedal(uid, "3", {
        light: "#FDBA74",
        mid: "#D97706",
        dark: "#92400E",
        rim: "#451A03",
        ribbonL: "#F43F5E",
        ribbonR: "#BE123C",
      });
    case "spark":
    default:
      return renderStarMedal(uid);
  }
}

export function EmblemIcon({
  name,
  size = 36,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const rawId = useId();
  const uid = `emb-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const slug = name.trim().toLowerCase();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block shrink-0 select-none ${className}`.trim()}
      aria-hidden="true"
    >
      {renderEmblem(slug, uid)}
    </svg>
  );
}
