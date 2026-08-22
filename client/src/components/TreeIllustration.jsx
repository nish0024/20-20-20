import React from 'react';

// Color palettes for different species
const SPECIES_PALETTES = {
  pine: {
    primary: '#10b981',
    secondary: '#047857',
    dark: '#064e3b',
    trunk: '#78350f',
    highlight: '#6ee7b7',
    flower: null,
    name: 'Evergreen Pine',
  },
  oak: {
    primary: '#22c55e',
    secondary: '#15803d',
    dark: '#14532d',
    trunk: '#5c2c16',
    highlight: '#86efac',
    flower: null,
    name: 'Ancient Oak',
  },
  sakura: {
    primary: '#f472b6',
    secondary: '#db2777',
    dark: '#9d174d',
    trunk: '#451a03',
    highlight: '#fbcfe8',
    flower: '#fdf2f8',
    name: 'Sakura Blossom',
  },
  bonsai: {
    primary: '#34d399',
    secondary: '#059669',
    dark: '#065f46',
    trunk: '#7c2d12',
    highlight: '#a7f3d0',
    flower: '#fed7aa',
    name: 'Zen Bonsai',
  },
  autumn_maple: {
    primary: '#f97316',
    secondary: '#c2410c',
    dark: '#7c2d12',
    trunk: '#451a03',
    highlight: '#fed7aa',
    flower: '#fde047',
    name: 'Autumn Maple',
  },
  jacaranda: {
    primary: '#a855f7',
    secondary: '#7e22ce',
    dark: '#581c87',
    trunk: '#3b0764',
    highlight: '#e9d5ff',
    flower: '#f3e8ff',
    name: 'Purple Jacaranda',
  },
  golden_tree: {
    primary: '#eab308',
    secondary: '#ca8a04',
    dark: '#854d0e',
    trunk: '#713f12',
    highlight: '#fef08a',
    flower: '#ffffff',
    name: 'Golden Ginkgo',
  },
  palm: {
    primary: '#14b8a6',
    secondary: '#0f766e',
    dark: '#134e4a',
    trunk: '#92400e',
    highlight: '#5eead4',
    flower: null,
    name: 'Oasis Palm',
  },
  bamboo: {
    primary: '#84cc16',
    secondary: '#4d7c0f',
    dark: '#365314',
    trunk: '#65a30d',
    highlight: '#bef264',
    flower: null,
    name: 'Zen Bamboo',
  },
  redwood: {
    primary: '#059669',
    secondary: '#047857',
    dark: '#064e3b',
    trunk: '#831843',
    highlight: '#34d399',
    flower: null,
    name: 'Giant Redwood',
  },
};

export default function TreeIllustration({
  species = 'pine',
  stage = 3,
  size = 'md',
  animate = true,
  className = '',
}) {
  const palette = SPECIES_PALETTES[species] || SPECIES_PALETTES.pine;

  const sizeMap = {
    xs: { width: 48, height: 48 },
    sm: { width: 72, height: 72 },
    md: { width: 140, height: 140 },
    lg: { width: 220, height: 220 },
    xl: { width: 300, height: 300 },
  };

  const { width, height } = sizeMap[size] || sizeMap.md;

  // Stage 0: Soil mound with seed
  if (stage === 0) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 200"
        className={`tree-svg ${className}`}
        style={{ overflow: 'visible' }}
      >
        <ellipse cx="100" cy="165" rx="55" ry="14" fill="#3e2723" opacity="0.8" />
        <ellipse cx="100" cy="162" rx="42" ry="10" fill="#4e342e" />
        <ellipse cx="100" cy="160" rx="30" ry="7" fill="#5d4037" />
        {/* Seed */}
        <ellipse cx="100" cy="154" rx="8" ry="6" fill="#8d6e63" />
        {/* Magic glow */}
        {animate && (
          <circle cx="100" cy="154" r="16" fill={palette.highlight} opacity="0.2" className="pulse-glow" />
        )}
      </svg>
    );
  }

  // Stage 1: Sprout
  if (stage === 1) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 200"
        className={`tree-svg ${animate ? 'tree-sway' : ''} ${className}`}
        style={{ overflow: 'visible' }}
      >
        {/* Ground */}
        <ellipse cx="100" cy="165" rx="50" ry="12" fill="#3e2723" opacity="0.8" />
        <ellipse cx="100" cy="162" rx="38" ry="8" fill="#4e342e" />
        {/* Sprout Stem */}
        <path
          d="M 100 162 Q 97 135 100 120"
          stroke="#4ade80"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        {/* Left Leaf */}
        <path
          d="M 100 125 C 80 120 75 105 88 102 C 100 100 100 120 100 125 Z"
          fill={palette.primary}
        />
        {/* Right Leaf */}
        <path
          d="M 100 120 C 120 115 125 100 112 97 C 100 95 100 115 100 120 Z"
          fill={palette.highlight}
        />
      </svg>
    );
  }

  // Stage 2: Young Sapling
  if (stage === 2) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 200"
        className={`tree-svg ${animate ? 'tree-sway' : ''} ${className}`}
        style={{ overflow: 'visible' }}
      >
        {/* Ground */}
        <ellipse cx="100" cy="170" rx="55" ry="12" fill="#2d3748" opacity="0.6" />
        <ellipse cx="100" cy="167" rx="45" ry="8" fill="#4e342e" />
        {/* Trunk */}
        <path
          d="M 96 167 L 98 115 L 102 115 L 104 167 Z"
          fill={palette.trunk}
        />
        {/* Branches */}
        <path d="M 98 135 Q 82 125 80 118" stroke={palette.trunk} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M 102 130 Q 118 120 120 112" stroke={palette.trunk} strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* Canopy Clusters */}
        <circle cx="80" cy="115" r="16" fill={palette.secondary} />
        <circle cx="120" cy="110" r="18" fill={palette.secondary} />
        <circle cx="100" cy="95" r="24" fill={palette.primary} />
        <circle cx="95" cy="90" r="15" fill={palette.highlight} opacity="0.8" />
      </svg>
    );
  }

  // Stage 3 & 4: Mature / Majestic Blooming Tree
  const isMajestic = stage >= 4;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 200"
      className={`tree-svg ${animate ? 'tree-sway' : ''} ${className}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`glow-${species}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.highlight} stopOpacity="0.4" />
          <stop offset="100%" stopColor={palette.primary} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`foliage-${species}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="50%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.dark} />
        </linearGradient>
      </defs>

      {/* Majestic background aura */}
      {isMajestic && (
        <circle cx="100" cy="95" r="85" fill={`url(#glow-${species})`} className="pulse-glow" />
      )}

      {/* Shadow / Ground */}
      <ellipse cx="100" cy="175" rx={isMajestic ? 70 : 60} ry="14" fill="#0f172a" opacity="0.7" />
      <ellipse cx="100" cy="172" rx={isMajestic ? 55 : 45} ry="9" fill="#1e293b" opacity="0.9" />

      {/* Trunk & Main Bark */}
      {species === 'bonsai' ? (
        <path
          d="M 88 172 Q 115 150 95 125 Q 85 105 105 85 L 102 85 Q 78 108 90 128 Q 105 150 82 172 Z"
          fill={palette.trunk}
        />
      ) : species === 'palm' ? (
        <path
          d="M 94 172 Q 115 120 102 75 L 98 75 Q 110 120 90 172 Z"
          fill={palette.trunk}
        />
      ) : species === 'bamboo' ? (
        <g>
          <line x1="90" y1="172" x2="90" y2="70" stroke={palette.trunk} strokeWidth="6" strokeLinecap="round" />
          <line x1="102" y1="172" x2="102" y2="60" stroke={palette.trunk} strokeWidth="7" strokeLinecap="round" />
          <line x1="114" y1="172" x2="114" y2="75" stroke={palette.trunk} strokeWidth="5" strokeLinecap="round" />
        </g>
      ) : (
        <path
          d="M 90 172 Q 95 130 96 100 L 104 100 Q 105 130 110 172 Z"
          fill={palette.trunk}
        />
      )}

      {/* Branches */}
      <path d="M 96 120 Q 72 105 65 95" stroke={palette.trunk} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 104 115 Q 128 100 135 90" stroke={palette.trunk} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 98 95 Q 110 75 115 65" stroke={palette.trunk} strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* Canopy by Species */}
      {species === 'pine' || species === 'redwood' ? (
        <g>
          {/* Pine Triangles / Tiered Foliage */}
          <polygon points="100,25 60,85 140,85" fill={palette.dark} />
          <polygon points="100,20 65,75 135,75" fill={palette.secondary} />
          <polygon points="100,50 50,115 150,115" fill={palette.dark} />
          <polygon points="100,45 55,105 145,105" fill={palette.primary} />
          <polygon points="100,80 40,145 160,145" fill={palette.dark} />
          <polygon points="100,75 45,138 155,138" fill={`url(#foliage-${species})`} />
        </g>
      ) : species === 'palm' ? (
        <g>
          {/* Palm Fronds */}
          <path d="M 100 75 Q 50 60 30 85 Q 60 70 100 75" fill={palette.primary} />
          <path d="M 100 75 Q 70 40 50 45 Q 80 55 100 75" fill={palette.secondary} />
          <path d="M 100 75 Q 100 20 100 25 Q 105 45 100 75" fill={palette.highlight} />
          <path d="M 100 75 Q 130 40 150 45 Q 120 55 100 75" fill={palette.secondary} />
          <path d="M 100 75 Q 150 60 170 85 Q 140 70 100 75" fill={palette.primary} />
        </g>
      ) : (
        <g>
          {/* Fluffy Round / Cloud Canopy */}
          {/* Back Shadow Clusters */}
          <circle cx="65" cy="100" r={isMajestic ? 32 : 28} fill={palette.dark} />
          <circle cx="135" cy="98" r={isMajestic ? 32 : 28} fill={palette.dark} />
          <circle cx="100" cy="65" r={isMajestic ? 38 : 34} fill={palette.dark} />

          {/* Mid Clusters */}
          <circle cx="70" cy="92" r={isMajestic ? 30 : 26} fill={palette.secondary} />
          <circle cx="130" cy="90" r={isMajestic ? 30 : 26} fill={palette.secondary} />
          <circle cx="100" cy="60" r={isMajestic ? 36 : 32} fill={palette.secondary} />

          {/* Front Highlight Clusters */}
          <circle cx="85" cy="80" r={isMajestic ? 34 : 30} fill={palette.primary} />
          <circle cx="115" cy="78" r={isMajestic ? 34 : 30} fill={palette.primary} />
          <circle cx="100" cy="85" r={isMajestic ? 30 : 26} fill={palette.highlight} opacity="0.9" />
          <circle cx="92" cy="55" r={isMajestic ? 26 : 22} fill={palette.highlight} opacity="0.9" />
        </g>
      )}

      {/* Flowers / Blossoms / Sparkles for Majestic Stage or Floral species */}
      {(isMajestic || palette.flower) && (
        <g className="tree-sparkles">
          <circle cx="75" cy="70" r="3" fill={palette.flower || '#ffffff'} />
          <circle cx="125" cy="75" r="3.5" fill={palette.flower || '#ffffff'} />
          <circle cx="100" cy="45" r="4" fill={palette.flower || '#ffffff'} />
          <circle cx="85" cy="95" r="3" fill={palette.flower || '#ffffff'} />
          <circle cx="115" cy="98" r="3" fill={palette.flower || '#ffffff'} />
          <circle cx="60" cy="90" r="2.5" fill={palette.flower || '#ffffff'} />
          <circle cx="140" cy="85" r="2.5" fill={palette.flower || '#ffffff'} />

          {isMajestic && (
            <>
              {/* Magic floating glowing motes */}
              <circle cx="50" cy="50" r="2.5" fill={palette.highlight} className="float-particle-1" />
              <circle cx="150" cy="55" r="3" fill={palette.highlight} className="float-particle-2" />
              <circle cx="100" cy="20" r="3.5" fill={palette.highlight} className="float-particle-3" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

export { SPECIES_PALETTES };
