import React from 'react';

interface GuilgalLogoProps {
  size?: number | string;
  className?: string;
  showShimmer?: boolean;
  animated?: boolean;
}

export const GuilgalLogo: React.FC<GuilgalLogoProps> = ({
  size = 200,
  className = '',
  showShimmer = true,
  animated = false
}) => {
  const idSuffix = React.useId().replace(/:/g, '');

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 500 500"
        className={`block drop-shadow-2xl ${animated ? 'animate-pulse-slow' : ''}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Metallic Gold Gradients */}
          <linearGradient id={`goldPrimary_${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE89C" />
            <stop offset="25%" stopColor="#F3C649" />
            <stop offset="50%" stopColor="#C59B27" />
            <stop offset="75%" stopColor="#EAD07C" />
            <stop offset="100%" stopColor="#997517" />
          </linearGradient>

          <linearGradient id={`goldShine_${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="30%" stopColor="#FFF2B2" />
            <stop offset="50%" stopColor="#F5D77F" />
            <stop offset="80%" stopColor="#C59B27" />
            <stop offset="100%" stopColor="#FFE89C" />
          </linearGradient>

          <radialGradient id={`bgGlow_${idSuffix}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#2E1B24" stopOpacity="0.8" />
            <stop offset="60%" stopColor="#140D12" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#080507" stopOpacity="1" />
          </radialGradient>

          {/* Curved Text Paths */}
          <path
            id={`textArcTop_${idSuffix}`}
            d="M 60 250 A 190 190 0 1 1 440 250"
            fill="none"
          />
          <path
            id={`textArcBottom_${idSuffix}`}
            d="M 65 250 A 185 185 0 0 0 435 250"
            fill="none"
          />
        </defs>

        {/* Circular Outer Background Circle */}
        <circle cx="250" cy="250" r="235" fill={`url(#bgGlow_${idSuffix})`} stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="4" />
        <circle cx="250" cy="250" r="228" fill="none" stroke={`url(#goldShine_${idSuffix})`} strokeWidth="1.5" strokeDasharray="8 4" opacity="0.6" />

        {/* Top Outer Arc Text: GUILGAL TABERNACLE */}
        <text fill={`url(#goldShine_${idSuffix})`} fontSize="30" fontWeight="900" letterSpacing="4.5" fontFamily="'Times New Roman', serif">
          <textPath href={`#textArcTop_${idSuffix}`} startOffset="50%" textAnchor="middle">
            GUILGAL TABERNACLE
          </textPath>
        </text>

        {/* Top Decorative Arc Wings */}
        <path d="M 85 185 A 175 175 0 0 1 180 90" fill="none" stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="3" strokeLinecap="round" />
        <path d="M 415 185 A 175 175 0 0 0 320 90" fill="none" stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="3" strokeLinecap="round" />

        {/* Golden Eagle Head (Top Emblem) */}
        <g id="eagle" transform="translate(185, 55) scale(0.65)">
          {/* Eagle Beak */}
          <path
            d="M 120 70 Q 155 70 170 90 Q 185 110 160 145 Q 140 160 120 145 Q 135 125 120 110 Z"
            fill={`url(#goldShine_${idSuffix})`}
          />
          {/* Eagle Head Feathers */}
          <path
            d="M 60 100 Q 90 40 130 50 Q 150 55 160 80 Q 140 85 120 70 Q 110 90 90 105 Q 115 110 100 135 Q 85 150 70 185 Q 60 210 50 200 Q 60 170 50 140 Q 40 120 60 100 Z"
            fill={`url(#goldPrimary_${idSuffix})`}
          />
          {/* Eagle Crown Feather Details */}
          <path d="M 80 75 Q 110 55 140 70" fill="none" stroke="#FFE89C" strokeWidth="3" />
          <path d="M 70 95 Q 100 75 125 90" fill="none" stroke="#FFE89C" strokeWidth="2.5" />
          {/* Eagle Eye */}
          <circle cx="118" cy="88" r="6" fill="#120D10" stroke={`url(#goldShine_${idSuffix})`} strokeWidth="2" />
          <circle cx="119" cy="87" r="2" fill="#FFF2B2" />
        </g>

        {/* 3 Golden Ears of Wheat (Center Emblem) */}
        <g id="wheat" transform="translate(250, 245)">
          {/* Center Wheat Stem */}
          <path d="M 0 35 L 0 -50" stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="4" strokeLinecap="round" />
          {/* Left Wheat Stem */}
          <path d="M -5 35 Q -25 0 -40 -35" stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="3.5" strokeLinecap="round" opacity="0.95" />
          {/* Right Wheat Stem */}
          <path d="M 5 35 Q 25 0 40 -35" stroke={`url(#goldPrimary_${idSuffix})`} strokeWidth="3.5" strokeLinecap="round" opacity="0.95" />

          {/* Center Grains */}
          {[-45, -30, -15, 0, 15].map((y, i) => (
            <React.Fragment key={`center_grain_${i}`}>
              <ellipse cx="-10" cy={y} rx="7" ry="4" transform={`rotate(-25, -10, ${y})`} fill={`url(#goldShine_${idSuffix})`} />
              <ellipse cx="10" cy={y} rx="7" ry="4" transform={`rotate(25, 10, ${y})`} fill={`url(#goldShine_${idSuffix})`} />
            </React.Fragment>
          ))}
          <ellipse cx="0" cy="-55" rx="5" ry="8" fill={`url(#goldShine_${idSuffix})`} />

          {/* Left Grains */}
          {[-35, -20, -5, 10].map((y, i) => (
            <React.Fragment key={`left_grain_${i}`}>
              <ellipse cx={-38 + i * 4} cy={y - 10} rx="6" ry="3.5" transform={`rotate(-45, ${-38 + i * 4}, ${y - 10})`} fill={`url(#goldPrimary_${idSuffix})`} />
            </React.Fragment>
          ))}

          {/* Right Grains */}
          {[-35, -20, -5, 10].map((y, i) => (
            <React.Fragment key={`right_grain_${i}`}>
              <ellipse cx={38 - i * 4} cy={y - 10} rx="6" ry="3.5" transform={`rotate(45, ${38 - i * 4}, ${y - 10})`} fill={`url(#goldPrimary_${idSuffix})`} />
            </React.Fragment>
          ))}
        </g>

        {/* Scripture Text Banner under Wheat */}
        <text
          x="250"
          y="288"
          fill="#FFE89C"
          fontSize="13"
          fontWeight="bold"
          letterSpacing="1.2"
          textAnchor="middle"
          fontFamily="serif"
        >
          Héb. 13:8   Mal 4:5-6   Apc 10:1-7
        </text>

        {/* Open Golden Bible (Lower Center Emblem) */}
        <g id="open_bible" transform="translate(250, 315)">
          {/* Left Page Outer Contour */}
          <path
            d="M 0 12 Q -60 -15 -115 -5 L -105 32 Q -55 20 0 35 Z"
            fill={`url(#goldShine_${idSuffix})`}
            stroke="#997517"
            strokeWidth="1.5"
          />
          {/* Right Page Outer Contour */}
          <path
            d="M 0 12 Q 60 -15 115 -5 L 105 32 Q 55 20 0 35 Z"
            fill={`url(#goldShine_${idSuffix})`}
            stroke="#997517"
            strokeWidth="1.5"
          />

          {/* Inner Pages Stack Layer */}
          <path
            d="M 0 18 Q -55 -8 -108 0 L -100 28 Q -50 18 0 28 Z"
            fill="#FFF5C0"
            opacity="0.9"
          />
          <path
            d="M 0 18 Q 55 -8 108 0 L 100 28 Q 50 18 0 28 Z"
            fill="#FFF5C0"
            opacity="0.9"
          />

          {/* Bible Spine Center Line */}
          <line x1="0" y1="10" x2="0" y2="34" stroke="#70520B" strokeWidth="2.5" />

          {/* Simulated Scripture Text Lines */}
          {[-2, 6, 14].map((offsetY, i) => (
            <React.Fragment key={`bible_lines_${i}`}>
              <line x1="-85" y1={12 + offsetY} x2="-20" y2={18 + offsetY} stroke="#997517" strokeWidth="1.2" opacity="0.7" />
              <line x1="20" y1={18 + offsetY} x2="85" y2={12 + offsetY} stroke="#997517" strokeWidth="1.2" opacity="0.7" />
            </React.Fragment>
          ))}
        </g>

        {/* Lower Inner Arc Text: RDC - LUBUMBASHI */}
        <path id={`innerLowerArc_${idSuffix}`} d="M 120 375 Q 250 425 380 375" fill="none" />
        <text fill={`url(#goldShine_${idSuffix})`} fontSize="16" fontWeight="bold" letterSpacing="3" fontFamily="sans-serif">
          <textPath href={`#innerLowerArc_${idSuffix}`} startOffset="50%" textAnchor="middle">
            RDC - LUBUMBASHI
          </textPath>
        </text>

        {/* Lower Outer Arc Text: INTERDÉNOMINATIONNEL */}
        <text fill={`url(#goldPrimary_${idSuffix})`} fontSize="20" fontWeight="800" letterSpacing="3.5" fontFamily="'Times New Roman', serif">
          <textPath href={`#textArcBottom_${idSuffix}`} startOffset="50%" textAnchor="middle">
            INTERDÉNOMINATIONNEL
          </textPath>
        </text>

        {/* Shimmer Light Accent overlay */}
        {showShimmer && (
          <circle
            cx="250"
            cy="250"
            r="230"
            fill="none"
            stroke={`url(#goldShine_${idSuffix})`}
            strokeWidth="1"
            opacity="0.2"
          />
        )}
      </svg>
    </div>
  );
};
