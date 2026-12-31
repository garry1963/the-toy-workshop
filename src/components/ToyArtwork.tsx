import React from 'react';

interface ToyArtworkProps {
  toyId: string;
  size?: number | string;
  silhouette?: boolean;
  className?: string;
}

/**
 * Handcrafted 2.5D vector illustrations for all 24 collectible toys in The Toy Workshop.
 */
export const ToyArtwork: React.FC<ToyArtworkProps> = ({
  toyId,
  size = 240,
  silhouette = false,
  className = '',
}) => {
  const filterStyle = silhouette
    ? { filter: 'brightness(0.18) saturate(0) opacity(0.62)' }
    : undefined;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      style={filterStyle}
      aria-label={toyId}
    >
      {/* Subtle grounded shadow */}
      {!silhouette && (
        <ellipse cx="100" cy="176" rx="64" ry="11" fill="#5e3a1f" opacity="0.18" />
      )}

      {renderToy(toyId)}
    </svg>
  );
};

function renderToy(id: string): React.ReactNode {
  switch (id) {
    case 'train':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Chimney & puff */}
          <circle cx="54" cy="36" r="10" fill="#fffaf0" stroke="none" opacity="0.85" />
          <circle cx="70" cy="28" r="14" fill="#fffaf0" stroke="none" opacity="0.85" />
          <path d="M46 70 L50 48 L66 48 L70 70 Z" fill="#f2b705" />
          <rect x="44" y="42" width="28" height="10" rx="4" fill="#e84855" />
          {/* Boiler */}
          <rect x="36" y="76" width="84" height="58" rx="14" fill="#e84855" />
          <rect x="46" y="88" width="60" height="12" rx="6" fill="#ff8a93" stroke="none" opacity="0.55" />
          {/* Cab */}
          <rect x="108" y="48" width="58" height="86" rx="10" fill="#2f80ed" />
          <rect x="102" y="40" width="70" height="14" rx="6" fill="#f2b705" />
          <rect x="120" y="64" width="34" height="30" rx="6" fill="#fdf6e9" />
          <rect x="124" y="68" width="26" height="12" rx="3" fill="#bae6fd" stroke="none" />
          {/* Base chassis */}
          <rect x="26" y="128" width="148" height="22" rx="8" fill="#b57b45" />
          <polygon points="18,150 38,128 38,150" fill="#f2b705" />
          {/* Wheels */}
          <circle cx="60" cy="152" r="20" fill="#e8c391" />
          <circle cx="60" cy="152" r="8" fill="#e84855" />
          <circle cx="106" cy="152" r="18" fill="#e8c391" />
          <circle cx="106" cy="152" r="7" fill="#f2b705" />
          <circle cx="148" cy="148" r="24" fill="#e8c391" />
          <circle cx="148" cy="148" r="10" fill="#2f80ed" />
          <line x1="60" y1="152" x2="148" y2="152" stroke="#f2b705" strokeWidth="5" />
          {/* Headlamp */}
          <circle cx="34" cy="96" r="8" fill="#ffe175" />
        </g>
      );

    case 'rocking-horse':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Curved rocker */}
          <path d="M24 148 Q100 186 176 148 L170 134 Q100 166 30 134 Z" fill="#b57b45" />
          {/* Legs */}
          <path d="M62 110 L50 150 L68 154 L78 116 Z" fill="#d99f66" />
          <path d="M126 110 L138 152 L154 148 L142 110 Z" fill="#d99f66" />
          {/* Tail */}
          <path d="M148 88 Q182 82 178 122 Q162 114 148 106 Z" fill="#e84855" />
          {/* Body */}
          <rect x="52" y="76" width="102" height="46" rx="22" fill="#e2ab72" />
          {/* Saddle */}
          <path d="M84 74 Q104 94 126 74 L124 98 Q104 110 84 98 Z" fill="#e84855" />
          {/* Neck & head */}
          <path d="M56 96 L46 46 Q48 28 70 30 L84 62 L76 96 Z" fill="#e2ab72" />
          <path d="M46 48 Q22 52 24 68 Q26 78 48 76 L58 60 Z" fill="#e2ab72" />
          {/* Mane */}
          <path d="M68 28 Q84 36 86 58 Q96 72 80 78 L66 42 Z" fill="#f2b705" />
          <polygon points="56,30 62,16 70,30" fill="#e2ab72" />
          {/* Eye & handle */}
          <circle cx="52" cy="52" r="4" fill="#4a2c16" stroke="none" />
          <circle cx="34" cy="66" r="3" fill="#b57b45" stroke="none" />
          <circle cx="58" cy="40" r="4" fill="#2f80ed" />
        </g>
      );

    case 'teddy-bear':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Ears */}
          <circle cx="60" cy="44" r="19" fill="#c78852" />
          <circle cx="60" cy="44" r="10" fill="#f0c8a0" stroke="none" />
          <circle cx="140" cy="44" r="19" fill="#c78852" />
          <circle cx="140" cy="44" r="10" fill="#f0c8a0" stroke="none" />
          {/* Arms & legs */}
          <ellipse cx="48" cy="120" rx="18" ry="28" transform="rotate(28 48 120)" fill="#c78852" />
          <ellipse cx="152" cy="120" rx="18" ry="28" transform="rotate(-28 152 120)" fill="#c78852" />
          <ellipse cx="66" cy="158" rx="22" ry="18" fill="#c78852" />
          <ellipse cx="66" cy="158" rx="12" ry="10" fill="#f0c8a0" stroke="none" />
          <ellipse cx="134" cy="158" rx="22" ry="18" fill="#c78852" />
          <ellipse cx="134" cy="158" rx="12" ry="10" fill="#f0c8a0" stroke="none" />
          {/* Torso */}
          <ellipse cx="100" cy="130" rx="44" ry="42" fill="#c78852" />
          <ellipse cx="100" cy="132" rx="28" ry="26" fill="#f0c8a0" stroke="none" />
          {/* Head */}
          <ellipse cx="100" cy="70" rx="44" ry="38" fill="#c78852" />
          {/* Snout */}
          <ellipse cx="100" cy="80" rx="18" ry="14" fill="#f0c8a0" />
          <ellipse cx="100" cy="75" rx="7" ry="5" fill="#4a2c16" stroke="none" />
          <path d="M93 84 Q100 90 107 84" fill="none" strokeWidth="2.8" />
          {/* Eyes & blush */}
          <circle cx="82" cy="64" r="5.5" fill="#4a2c16" stroke="none" />
          <circle cx="80" cy="62" r="2" fill="#fff" stroke="none" />
          <circle cx="118" cy="64" r="5.5" fill="#4a2c16" stroke="none" />
          <circle cx="116" cy="62" r="2" fill="#fff" stroke="none" />
          <ellipse cx="70" cy="77" rx="7" ry="4" fill="#f287b8" stroke="none" opacity="0.55" />
          <ellipse cx="130" cy="77" rx="7" ry="4" fill="#f287b8" stroke="none" opacity="0.55" />
          {/* Bowtie */}
          <polygon points="100,104 78,94 78,114" fill="#2f80ed" />
          <polygon points="100,104 122,94 122,114" fill="#2f80ed" />
          <circle cx="100" cy="104" r="6" fill="#f2b705" />
        </g>
      );

    case 'wooden-blocks':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Bottom left block */}
          <rect x="34" y="106" width="64" height="64" rx="10" fill="#2f80ed" />
          <rect x="42" y="114" width="48" height="48" rx="6" fill="#e8f1ff" />
          <text x="66" y="149" textAnchor="middle" fontSize="34" fontWeight="800" fill="#2f80ed" stroke="none" fontFamily="Fredoka, sans-serif">A</text>
          {/* Bottom right block */}
          <rect x="102" y="106" width="64" height="64" rx="10" fill="#e84855" />
          <rect x="110" y="114" width="48" height="48" rx="6" fill="#fff1f2" />
          <text x="134" y="149" textAnchor="middle" fontSize="34" fontWeight="800" fill="#e84855" stroke="none" fontFamily="Fredoka, sans-serif">B</text>
          {/* Top center block */}
          <rect x="68" y="42" width="64" height="64" rx="10" fill="#27a866" />
          <rect x="76" y="50" width="48" height="48" rx="6" fill="#ecfdf5" />
          <text x="100" y="85" textAnchor="middle" fontSize="34" fontWeight="800" fill="#27a866" stroke="none" fontFamily="Fredoka, sans-serif">C</text>
          {/* Little yellow roof triangle */}
          <polygon points="100,12 132,42 68,42" fill="#f2b705" />
        </g>
      );

    case 'toy-drum':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Drumsticks crossed on top */}
          <line x1="48" y1="26" x2="128" y2="74" stroke="#d99f66" strokeWidth="9" />
          <line x1="152" y1="26" x2="72" y2="74" stroke="#d99f66" strokeWidth="9" />
          <circle cx="128" cy="74" r="9" fill="#f2b705" />
          <circle cx="72" cy="74" r="9" fill="#f2b705" />
          {/* Drum body */}
          <path d="M36 82 L36 146 Q100 174 164 146 L164 82 Z" fill="#e84855" />
          {/* Zig-zag lacing */}
          <path d="M40 94 L60 144 L80 94 L100 148 L120 94 L140 144 L160 94" fill="none" stroke="#f2b705" strokeWidth="4.5" />
          {/* Rims */}
          <path d="M32 142 Q100 170 168 142 L168 154 Q100 182 32 154 Z" fill="#2f80ed" />
          <ellipse cx="100" cy="82" rx="68" ry="24" fill="#2f80ed" />
          <ellipse cx="100" cy="80" rx="58" ry="18" fill="#fdf6e9" />
          {/* Highlight */}
          <ellipse cx="86" cy="76" rx="22" ry="6" fill="#fff" stroke="none" opacity="0.7" />
        </g>
      );

    case 'spinning-top':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Handle */}
          <rect x="90" y="24" width="20" height="36" rx="9" fill="#e84855" />
          <circle cx="100" cy="26" r="11" fill="#f2b705" />
          {/* Cone body */}
          <path d="M30 88 Q100 120 170 88 L100 172 Z" fill="#2f80ed" />
          <path d="M44 108 Q100 132 156 108 L138 130 Q100 148 62 130 Z" fill="#f2b705" stroke="none" />
          <path d="M62 130 Q100 148 138 130 L120 150 Q100 160 80 150 Z" fill="#e84855" stroke="none" />
          <path d="M30 88 Q100 120 170 88 L100 172 Z" fill="none" />
          {/* Top disc */}
          <ellipse cx="100" cy="84" rx="70" ry="26" fill="#27a866" />
          <ellipse cx="100" cy="82" rx="52" ry="18" fill="#f2b705" />
          <ellipse cx="100" cy="80" rx="26" ry="9" fill="#e84855" />
        </g>
      );

    case 'dragon':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Wings */}
          <path d="M98 92 Q140 34 176 62 Q154 78 152 104 Q126 98 106 112 Z" fill="#f97316" />
          <path d="M88 94 Q54 44 26 68 Q48 84 48 108 Q72 102 88 112 Z" fill="#f97316" />
          {/* Tail */}
          <path d="M126 146 Q172 152 174 118 Q166 130 152 128 L128 128 Z" fill="#27a866" />
          {/* Body */}
          <ellipse cx="100" cy="130" rx="40" ry="38" fill="#27a866" />
          <ellipse cx="100" cy="136" rx="24" ry="26" fill="#ffe175" stroke="none" />
          {/* Head */}
          <ellipse cx="96" cy="74" rx="38" ry="32" fill="#27a866" />
          {/* Horns */}
          <polygon points="74,48 64,22 86,44" fill="#f2b705" />
          <polygon points="114,48 124,22 104,44" fill="#f2b705" />
          {/* Snout */}
          <ellipse cx="94" cy="84" rx="20" ry="12" fill="#6ee0a4" />
          <circle cx="86" cy="82" r="2.8" fill="#4a2c16" stroke="none" />
          <circle cx="102" cy="82" r="2.8" fill="#4a2c16" stroke="none" />
          {/* Eyes */}
          <circle cx="80" cy="64" r="5" fill="#4a2c16" stroke="none" />
          <circle cx="112" cy="64" r="5" fill="#4a2c16" stroke="none" />
          {/* Feet */}
          <ellipse cx="76" cy="166" rx="18" ry="10" fill="#27a866" />
          <ellipse cx="124" cy="166" rx="18" ry="10" fill="#27a866" />
        </g>
      );

    case 'wizard-castle':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Flag */}
          <line x1="100" y1="22" x2="100" y2="54" stroke="#4a2c16" />
          <polygon points="100,22 128,31 100,40" fill="#f2b705" />
          {/* Left & right turrets */}
          <rect x="34" y="88" width="38" height="82" rx="4" fill="#e7ddfe" />
          <polygon points="53,48 78,92 28,92" fill="#8b5cf6" />
          <rect x="128" y="88" width="38" height="82" rx="4" fill="#e7ddfe" />
          <polygon points="147,48 172,92 122,92" fill="#8b5cf6" />
          {/* Center keep */}
          <rect x="64" y="84" width="72" height="86" rx="4" fill="#fdf6e9" />
          <polygon points="100,42 138,88 62,88" fill="#2f80ed" />
          {/* Gate */}
          <path d="M84 170 L84 134 A16 16 0 0 1 116 134 L116 170 Z" fill="#b57b45" />
          <circle cx="108" cy="150" r="3" fill="#f2b705" stroke="none" />
          {/* Windows */}
          <circle cx="100" cy="102" r="9" fill="#ffe175" />
          <rect x="46" y="108" width="14" height="22" rx="7" fill="#ffe175" />
          <rect x="140" y="108" width="14" height="22" rx="7" fill="#ffe175" />
        </g>
      );

    case 'unicorn':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Golden Horn */}
          <polygon points="82,46 68,14 96,42" fill="#f2b705" />
          {/* Rainbow mane */}
          <path d="M110 46 Q150 48 148 92 Q128 84 114 96 Z" fill="#ec4899" />
          <path d="M114 60 Q144 66 144 102 Q126 98 116 106 Z" fill="#8b5cf6" stroke="none" />
          <path d="M114 78 Q138 84 138 112 Q122 108 114 116 Z" fill="#2f80ed" stroke="none" />
          {/* Body */}
          <rect x="64" y="96" width="84" height="46" rx="22" fill="#fffaf0" />
          {/* Legs */}
          <rect x="70" y="130" width="16" height="38" rx="7" fill="#fffaf0" />
          <rect x="124" y="130" width="16" height="38" rx="7" fill="#fffaf0" />
          <rect x="70" y="158" width="16" height="10" rx="4" fill="#f2b705" />
          <rect x="124" y="158" width="16" height="10" rx="4" fill="#f2b705" />
          {/* Tail */}
          <path d="M148 106 Q180 100 176 142 Q158 134 148 122 Z" fill="#5eead4" />
          {/* Head */}
          <ellipse cx="80" cy="64" rx="34" ry="26" transform="rotate(-12 80 64)" fill="#fffaf0" />
          <ellipse cx="52" cy="70" rx="18" ry="14" fill="#fce0ef" />
          {/* Ear & Eye */}
          <polygon points="94,44 104,26 112,48" fill="#fffaf0" />
          <circle cx="78" cy="58" r="4.5" fill="#4a2c16" stroke="none" />
          <circle cx="64" cy="70" r="6" fill="#f287b8" stroke="none" opacity="0.6" />
        </g>
      );

    case 'fairy-house':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Stem house */}
          <path d="M58 98 L142 98 L148 168 L52 168 Z" fill="#fdf6e9" />
          {/* Door */}
          <path d="M84 168 L84 134 A16 16 0 0 1 116 134 L116 168 Z" fill="#27a866" />
          <circle cx="108" cy="150" r="3" fill="#f2b705" stroke="none" />
          {/* Round window */}
          <circle cx="100" cy="114" r="10" fill="#ffe175" />
          {/* Mushroom cap roof */}
          <path d="M22 104 Q100 14 178 104 Q100 120 22 104 Z" fill="#e84855" />
          {/* White spots */}
          <circle cx="72" cy="70" r="10" fill="#fffaf0" stroke="none" />
          <circle cx="126" cy="64" r="12" fill="#fffaf0" stroke="none" />
          <circle cx="104" cy="86" r="8" fill="#fffaf0" stroke="none" />
          <circle cx="52" cy="92" r="7" fill="#fffaf0" stroke="none" />
          <circle cx="150" cy="88" r="8" fill="#fffaf0" stroke="none" />
          {/* Chimney */}
          <rect x="132" y="34" width="16" height="24" rx="4" fill="#b57b45" />
        </g>
      );

    case 'magic-wand':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Wand stick */}
          <line x1="42" y1="164" x2="128" y2="78" stroke="#6d3e1e" strokeWidth="18" strokeLinecap="round" />
          <line x1="42" y1="164" x2="128" y2="78" stroke="#b57b45" strokeWidth="10" strokeLinecap="round" />
          {/* Star head */}
          <polygon
            points="126,22 139,52 172,56 147,78 154,110 126,93 98,110 105,78 80,56 113,52"
            fill="#f2b705"
          />
          <polygon
            points="126,40 133,56 150,58 137,70 141,87 126,78 111,87 115,70 102,58 119,56"
            fill="#ffe175"
            stroke="none"
          />
          {/* Ribbon sparkles */}
          <circle cx="62" cy="64" r="8" fill="#ec4899" />
          <circle cx="164" cy="128" r="7" fill="#8b5cf6" />
          <circle cx="48" cy="108" r="6" fill="#2f80ed" />
        </g>
      );

    case 'treasure-chest':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Lid open */}
          <path d="M36 92 L46 42 Q100 28 154 42 L164 92 Z" fill="#b57b45" />
          <path d="M46 42 Q100 28 154 42 L152 60 Q100 48 48 60 Z" fill="#f2b705" />
          {/* Gold coins inside */}
          <ellipse cx="76" cy="92" rx="16" ry="10" fill="#ffe175" />
          <ellipse cx="104" cy="86" rx="18" ry="12" fill="#f2b705" />
          <ellipse cx="130" cy="92" rx="16" ry="10" fill="#ffe175" />
          <circle cx="88" cy="94" r="8" fill="#e84855" />
          <circle cx="122" cy="88" r="7" fill="#2f80ed" />
          {/* Box body */}
          <rect x="34" y="96" width="132" height="68" rx="10" fill="#b57b45" />
          <rect x="52" y="96" width="16" height="68" fill="#f2b705" />
          <rect x="132" y="96" width="16" height="68" fill="#f2b705" />
          {/* Lock plate */}
          <rect x="86" y="102" width="28" height="32" rx="6" fill="#f2b705" />
          <circle cx="100" cy="117" r="5" fill="#4a2c16" stroke="none" />
        </g>
      );

    case 'race-car':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Spoiler */}
          <path d="M148 92 L172 74 L178 96 L154 106 Z" fill="#f2b705" />
          {/* Body */}
          <path d="M22 132 Q28 96 74 96 L148 96 Q172 96 176 132 L176 146 L22 146 Z" fill="#e84855" />
          {/* Cockpit */}
          <path d="M72 96 Q92 62 128 66 L144 96 Z" fill="#2f80ed" />
          <path d="M84 94 Q98 72 124 74 L132 94 Z" fill="#bae6fd" stroke="none" />
          {/* Racing stripe */}
          <rect x="26" y="114" width="146" height="10" rx="5" fill="#fffaf0" stroke="none" />
          {/* Wheels */}
          <circle cx="62" cy="146" r="24" fill="#3a2f2a" />
          <circle cx="62" cy="146" r="11" fill="#f2b705" />
          <circle cx="140" cy="146" r="24" fill="#3a2f2a" />
          <circle cx="140" cy="146" r="11" fill="#f2b705" />
          {/* Number decal */}
          <circle cx="100" cy="122" r="14" fill="#fffaf0" />
          <text x="100" y="128" textAnchor="middle" fontSize="16" fontWeight="800" fill="#e84855" stroke="none" fontFamily="Fredoka, sans-serif">1</text>
        </g>
      );

    case 'fire-engine':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Siren */}
          <rect x="52" y="54" width="22" height="14" rx="6" fill="#2f80ed" />
          {/* Ladder */}
          <rect x="86" y="64" width="88" height="16" rx="4" fill="#e7c697" />
          <line x1="100" y1="64" x2="100" y2="80" stroke="#814f25" />
          <line x1="120" y1="64" x2="120" y2="80" stroke="#814f25" />
          <line x1="140" y1="64" x2="140" y2="80" stroke="#814f25" />
          <line x1="160" y1="64" x2="160" y2="80" stroke="#814f25" />
          {/* Truck cab */}
          <rect x="28" y="68" width="60" height="76" rx="10" fill="#e84855" />
          <rect x="38" y="80" width="38" height="28" rx="6" fill="#bae6fd" />
          {/* Rear body */}
          <rect x="84" y="82" width="90" height="62" rx="8" fill="#dc2626" />
          <rect x="96" y="108" width="66" height="14" rx="5" fill="#fffaf0" stroke="none" />
          {/* Wheels */}
          <circle cx="58" cy="146" r="21" fill="#3a2f2a" />
          <circle cx="58" cy="146" r="9" fill="#f2b705" />
          <circle cx="144" cy="146" r="21" fill="#3a2f2a" />
          <circle cx="144" cy="146" r="9" fill="#f2b705" />
        </g>
      );

    case 'toy-airplane':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Tail */}
          <path d="M138 92 L162 56 L178 96 Z" fill="#e84855" />
          {/* Lower wing */}
          <ellipse cx="96" cy="116" rx="68" ry="12" fill="#f2b705" />
          {/* Fuselage */}
          <ellipse cx="102" cy="96" rx="68" ry="24" fill="#2f80ed" />
          <rect x="44" y="88" width="110" height="8" rx="4" fill="#fffaf0" stroke="none" />
          {/* Upper wing */}
          <ellipse cx="96" cy="68" rx="70" ry="12" fill="#e84855" />
          {/* Cockpit */}
          <ellipse cx="106" cy="76" rx="18" ry="10" fill="#bae6fd" />
          {/* Propeller */}
          <ellipse cx="30" cy="96" rx="8" ry="34" fill="#e7c697" />
          <circle cx="30" cy="96" r="8" fill="#f2b705" />
          {/* Landing gear */}
          <line x1="76" y1="118" x2="70" y2="148" stroke="#4a2c16" strokeWidth="5" />
          <circle cx="70" cy="150" r="12" fill="#3a2f2a" />
          <circle cx="70" cy="150" r="5" fill="#f2b705" stroke="none" />
        </g>
      );

    case 'submarine':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Periscope */}
          <path d="M100 66 L100 32 L120 32" fill="none" stroke="#b57b45" strokeWidth="10" strokeLinecap="round" />
          <rect x="116" y="24" width="14" height="16" rx="4" fill="#e84855" />
          {/* Tower */}
          <rect x="76" y="60" width="48" height="36" rx="10" fill="#f2b705" />
          {/* Propeller */}
          <ellipse cx="26" cy="118" rx="8" ry="24" fill="#e84855" />
          {/* Hull */}
          <ellipse cx="104" cy="118" rx="74" ry="42" fill="#f2b705" />
          <path d="M36 124 Q104 148 172 124" fill="none" stroke="#e84855" strokeWidth="6" />
          {/* Portholes */}
          <circle cx="70" cy="114" r="14" fill="#2f80ed" />
          <circle cx="70" cy="114" r="9" fill="#bae6fd" stroke="none" />
          <circle cx="106" cy="114" r="14" fill="#2f80ed" />
          <circle cx="106" cy="114" r="9" fill="#bae6fd" stroke="none" />
          <circle cx="142" cy="114" r="14" fill="#2f80ed" />
          <circle cx="142" cy="114" r="9" fill="#bae6fd" stroke="none" />
        </g>
      );

    case 'rocket':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Flame */}
          <path d="M84 146 L100 182 L116 146 Z" fill="#f97316" />
          <path d="M92 146 L100 168 L108 146 Z" fill="#ffe175" stroke="none" />
          {/* Fins */}
          <path d="M72 110 L40 148 L74 144 Z" fill="#e84855" />
          <path d="M128 110 L160 148 L126 144 Z" fill="#e84855" />
          {/* Body */}
          <path d="M100 18 Q138 58 134 144 L66 144 Q62 58 100 18 Z" fill="#fffaf0" />
          {/* Nosecone */}
          <path d="M100 18 Q122 40 128 66 L72 66 Q78 40 100 18 Z" fill="#e84855" />
          {/* Stripes & window */}
          <rect x="68" y="128" width="64" height="12" fill="#2f80ed" stroke="none" />
          <circle cx="100" cy="96" r="18" fill="#2f80ed" />
          <circle cx="100" cy="96" r="11" fill="#bae6fd" stroke="none" />
          <circle cx="96" cy="92" r="4" fill="#fff" stroke="none" />
        </g>
      );

    case 'tractor':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Exhaust */}
          <rect x="132" y="54" width="12" height="36" rx="4" fill="#4a2c16" />
          {/* Cab */}
          <rect x="46" y="48" width="56" height="62" rx="8" fill="#27a866" />
          <rect x="40" y="42" width="68" height="12" rx="5" fill="#f2b705" />
          <rect x="56" y="58" width="36" height="30" rx="5" fill="#bae6fd" />
          {/* Engine hood */}
          <rect x="98" y="80" width="64" height="52" rx="10" fill="#27a866" />
          <rect x="150" y="92" width="10" height="28" rx="4" fill="#f2b705" />
          {/* Big rear wheel */}
          <circle cx="70" cy="138" r="32" fill="#3a2f2a" />
          <circle cx="70" cy="138" r="15" fill="#f2b705" />
          {/* Small front wheel */}
          <circle cx="146" cy="148" r="20" fill="#3a2f2a" />
          <circle cx="146" cy="148" r="9" fill="#f2b705" />
        </g>
      );

    case 'astronaut':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Backpack */}
          <rect x="56" y="88" width="88" height="54" rx="14" fill="#cbd5e1" />
          {/* Arms & legs */}
          <rect x="42" y="96" width="24" height="42" rx="12" transform="rotate(20 54 117)" fill="#fffaf0" />
          <rect x="134" y="96" width="24" height="42" rx="12" transform="rotate(-20 146 117)" fill="#fffaf0" />
          <rect x="74" y="138" width="22" height="32" rx="9" fill="#fffaf0" />
          <rect x="104" y="138" width="22" height="32" rx="9" fill="#fffaf0" />
          <rect x="72" y="158" width="26" height="12" rx="5" fill="#2f80ed" />
          <rect x="102" y="158" width="26" height="12" rx="5" fill="#2f80ed" />
          {/* Body */}
          <rect x="68" y="94" width="64" height="52" rx="18" fill="#fffaf0" />
          <rect x="82" y="108" width="36" height="22" rx="6" fill="#2f80ed" />
          <circle cx="92" cy="119" r="4" fill="#e84855" stroke="none" />
          <circle cx="108" cy="119" r="4" fill="#f2b705" stroke="none" />
          {/* Helmet */}
          <circle cx="100" cy="60" r="38" fill="#fffaf0" />
          <ellipse cx="100" cy="60" rx="28" ry="24" fill="#1e3a5f" />
          <ellipse cx="90" cy="50" rx="10" ry="6" transform="rotate(-20 90 50)" fill="#bae6fd" stroke="none" opacity="0.7" />
        </g>
      );

    case 'moon-rover':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Dish antenna */}
          <line x1="138" y1="92" x2="148" y2="54" stroke="#4a2c16" strokeWidth="5" />
          <path d="M130 46 Q152 34 166 56 Z" fill="#fffaf0" />
          {/* Mast lamp */}
          <line x1="66" y1="96" x2="66" y2="62" stroke="#4a2c16" strokeWidth="5" />
          <rect x="52" y="48" width="28" height="18" rx="6" fill="#f2b705" />
          <circle cx="66" cy="57" r="5" fill="#bae6fd" stroke="none" />
          {/* Chassis */}
          <rect x="44" y="92" width="112" height="36" rx="10" fill="#f97316" />
          <rect x="58" y="102" width="84" height="14" rx="5" fill="#fffaf0" stroke="none" opacity="0.65" />
          {/* 3 Wheels */}
          <circle cx="56" cy="144" r="20" fill="#3a2f2a" />
          <circle cx="56" cy="144" r="8" fill="#f2b705" />
          <circle cx="100" cy="144" r="20" fill="#3a2f2a" />
          <circle cx="100" cy="144" r="8" fill="#f2b705" />
          <circle cx="144" cy="144" r="20" fill="#3a2f2a" />
          <circle cx="144" cy="144" r="8" fill="#f2b705" />
        </g>
      );

    case 'space-shuttle':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Delta Wings */}
          <polygon points="100,48 176,144 24,144" fill="#fffaf0" />
          <polygon points="100,104 166,146 34,146" fill="#0d9488" stroke="none" opacity="0.28" />
          {/* Fuselage */}
          <path d="M100 20 Q124 44 124 148 L76 148 Q76 44 100 20 Z" fill="#fffaf0" />
          <path d="M100 20 Q114 34 116 48 L84 48 Q86 34 100 20 Z" fill="#1e293b" />
          {/* Windshield */}
          <rect x="88" y="58" width="24" height="14" rx="6" fill="#1e293b" />
          {/* Engines */}
          <rect x="82" y="148" width="14" height="14" rx="3" fill="#475569" />
          <rect x="104" y="148" width="14" height="14" rx="3" fill="#475569" />
          {/* Tail fin */}
          <rect x="94" y="106" width="12" height="44" rx="5" fill="#0d9488" />
        </g>
      );

    case 'alien':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
          {/* Antennae */}
          <line x1="76" y1="54" x2="58" y2="28" stroke="#0d9488" strokeWidth="6" />
          <circle cx="56" cy="26" r="9" fill="#f2b705" />
          <line x1="124" y1="54" x2="142" y2="28" stroke="#0d9488" strokeWidth="6" />
          <circle cx="144" cy="26" r="9" fill="#f2b705" />
          {/* Body */}
          <rect x="74" y="114" width="52" height="48" rx="22" fill="#0d9488" />
          <ellipse cx="100" cy="138" rx="16" ry="14" fill="#5eead4" stroke="none" />
          {/* Head */}
          <ellipse cx="100" cy="82" rx="48" ry="42" fill="#0d9488" />
          {/* 3 joyful eyes */}
          <circle cx="76" cy="76" r="10" fill="#fffaf0" />
          <circle cx="76" cy="76" r="5" fill="#4a2c16" stroke="none" />
          <circle cx="100" cy="64" r="10" fill="#fffaf0" />
          <circle cx="100" cy="64" r="5" fill="#4a2c16" stroke="none" />
          <circle cx="124" cy="76" r="10" fill="#fffaf0" />
          <circle cx="124" cy="76" r="5" fill="#4a2c16" stroke="none" />
          {/* Smile */}
          <path d="M80 98 Q100 116 120 98" fill="none" stroke="#4a2c16" strokeWidth="4" />
          {/* Feet */}
          <ellipse cx="82" cy="164" rx="14" ry="8" fill="#0d9488" />
          <ellipse cx="118" cy="164" rx="14" ry="8" fill="#0d9488" />
        </g>
      );

    case 'satellite':
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Solar wings */}
          <rect x="16" y="76" width="56" height="48" rx="6" fill="#2f80ed" />
          <line x1="34" y1="76" x2="34" y2="124" stroke="#bae6fd" strokeWidth="2.5" />
          <line x1="52" y1="76" x2="52" y2="124" stroke="#bae6fd" strokeWidth="2.5" />
          <line x1="16" y1="100" x2="72" y2="100" stroke="#bae6fd" strokeWidth="2.5" />
          <rect x="128" y="76" width="56" height="48" rx="6" fill="#2f80ed" />
          <line x1="146" y1="76" x2="146" y2="124" stroke="#bae6fd" strokeWidth="2.5" />
          <line x1="164" y1="76" x2="164" y2="124" stroke="#bae6fd" strokeWidth="2.5" />
          <line x1="128" y1="100" x2="184" y2="100" stroke="#bae6fd" strokeWidth="2.5" />
          {/* Connecting bars */}
          <line x1="72" y1="100" x2="128" y2="100" stroke="#4a2c16" strokeWidth="8" />
          {/* Body */}
          <rect x="78" y="64" width="44" height="72" rx="12" fill="#f2b705" />
          <circle cx="100" cy="100" r="12" fill="#8b5cf6" />
          {/* Dish */}
          <path d="M84 148 Q100 166 116 148 Z" fill="#fffaf0" />
          <line x1="100" y1="136" x2="100" y2="152" stroke="#4a2c16" />
          {/* Top antenna */}
          <line x1="100" y1="64" x2="100" y2="34" stroke="#4a2c16" />
          <circle cx="100" cy="30" r="8" fill="#e84855" />
        </g>
      );

    case 'planet-model':
    default:
      return (
        <g stroke="#4a2c16" strokeWidth="3.5" strokeLinejoin="round">
          {/* Brass stand */}
          <path d="M74 166 L126 166 L116 150 L84 150 Z" fill="#f2b705" />
          <line x1="100" y1="136" x2="100" y2="152" stroke="#f2b705" strokeWidth="8" />
          {/* Back ring */}
          <ellipse cx="100" cy="96" rx="76" ry="24" transform="rotate(-18 100 96)" fill="none" stroke="#8b5cf6" strokeWidth="14" />
          {/* Planet sphere */}
          <circle cx="100" cy="96" r="46" fill="#f97316" />
          <path d="M58 84 Q100 100 142 84" fill="none" stroke="#ffe175" strokeWidth="10" />
          <path d="M62 112 Q100 126 138 112" fill="none" stroke="#fb923c" strokeWidth="8" />
          {/* Front ring */}
          <path d="M27 119 A76 24 -18 0 0 173 73" fill="none" stroke="#c4a8ff" strokeWidth="11" strokeLinecap="round" />
          <circle cx="80" cy="70" r="8" fill="#fffaf0" stroke="none" opacity="0.45" />
        </g>
      );
  }
}
