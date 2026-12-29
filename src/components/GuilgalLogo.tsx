import React from 'react';

interface GuilgalLogoProps {
  size?: number | string;
  className?: string;
  showShimmer?: boolean;
  animated?: boolean;
}

const OFFICIAL_LOGO_SRC =
  '/assets/aistudio/guilgal_tabernacle_filigrane_transparent_24f636e9.gif';

export const GuilgalLogo: React.FC<GuilgalLogoProps> = ({
  size = 200,
  className = '',
  showShimmer = true,
  animated = false
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full select-none shrink-0 ${
        showShimmer ? 'ring-1 ring-[#D4AF37]/45 shadow-lg shadow-[#D4AF37]/15' : ''
      } ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_SRC}
        width={size}
        height={size}
        alt="Logo officiel GUILGAL TABERNACLE — Héb. 13:8, Mal 4:5-6, Apc 10:1-7"
        draggable={false}
        decoding="async"
        className={`block rounded-full object-contain bg-[#060405] ${
          animated ? 'drop-shadow-2xl' : 'drop-shadow-md'
        }`}
      />
    </div>
  );
};
