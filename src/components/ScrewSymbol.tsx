import React from 'react';
import { SCREW_COLORS } from '../game/constants';
import { ScrewColorId, SpecialScrewType } from '../game/types';

interface SymbolProps {
  color: ScrewColorId;
  size?: number;
  className?: string;
  fill?: string;
}

export const ScrewSymbolIcon: React.FC<SymbolProps> = ({
  color,
  size = 16,
  className = '',
  fill = '#ffffff',
}) => {
  const symbol = SCREW_COLORS[color].symbol;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {symbol === 'heart' && (
        <path
          d="M12 20.5s-7.5-4.7-7.5-10.2C4.5 7.4 6.7 5.2 9.4 5.2c1.4 0 2.6.8 2.6.8s1.2-.8 2.6-.8c2.7 0 4.9 2.2 4.9 5.1 0 5.5-7.5 10.2-7.5 10.2Z"
          fill={fill}
        />
      )}
      {symbol === 'diamond' && (
        <path d="M12 3.2L20.5 12 12 20.8 3.5 12 12 3.2Z" fill={fill} />
      )}
      {symbol === 'club' && (
        <path
          d="M12 4.2a3.7 3.7 0 0 0-3.3 5.4A3.7 3.7 0 1 0 10.6 16l-.9 4h4.6l-.9-4a3.7 3.7 0 1 0 1.9-6.4A3.7 3.7 0 0 0 12 4.2Z"
          fill={fill}
        />
      )}
      {symbol === 'star' && (
        <path
          d="M12 3.2l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3.2Z"
          fill={fill}
        />
      )}
      {symbol === 'triangle' && (
        <path d="M12 4.2l8.5 15.2h-17L12 4.2Z" fill={fill} />
      )}
      {symbol === 'flower' && (
        <path
          d="M12 4a2.8 2.8 0 0 1 2.4 4.2 2.8 2.8 0 0 1 2.9 4.5 2.8 2.8 0 0 1-2.5 4.4A2.8 2.8 0 0 1 12 19.8a2.8 2.8 0 0 1-2.8-2.7 2.8 2.8 0 0 1-2.5-4.4 2.8 2.8 0 0 1 2.9-4.5A2.8 2.8 0 0 1 12 4Z"
          fill={fill}
        />
      )}
      {symbol === 'hex' && (
        <path
          d="M7.5 4.2h9l4.5 7.8-4.5 7.8h-9L3 12l4.5-7.8Z"
          fill={fill}
        />
      )}
      {symbol === 'drop' && (
        <path
          d="M12 3.5c2.9 4.1 6.8 7.5 6.8 11.4a6.8 6.8 0 1 1-13.6 0c0-3.9 3.9-7.3 6.8-11.4Z"
          fill={fill}
        />
      )}
    </svg>
  );
};

interface ScrewTokenProps {
  color: ScrewColorId;
  size?: number;
  special?: SpecialScrewType;
  revealed?: boolean;
  hitsRemaining?: number;
  locked?: boolean;
  challengeOrder?: number;
  showSymbol?: boolean;
}

export const ScrewToken: React.FC<ScrewTokenProps> = ({
  color,
  size = 40,
  special = 'normal',
  revealed = true,
  hitsRemaining = 1,
  locked = false,
  challengeOrder,
  showSymbol = true,
}) => {
  const meta = SCREW_COLORS[color];
  const isMysteryHidden = special === 'mystery' && !revealed;
  const fillColor = isMysteryHidden ? '#6e5c52' : meta.hex;
  const lightColor = isMysteryHidden ? '#a8978d' : meta.light;
  const darkColor = isMysteryHidden ? '#33251d' : meta.dark;
  const isGolden = special === 'golden';
  const isFrozen = special === 'frozen' && hitsRemaining > 1;
  const isDouble = special === 'double' && hitsRemaining > 1;

  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        background: isGolden
          ? 'conic-gradient(from 30deg, #fff1a8, #f2b705, #c57e00, #ffdf6b, #b67400, #fff1a8)'
          : `radial-gradient(circle at 30% 25%, #f5efe6 0%, ${lightColor} 18%, ${fillColor} 56%, ${darkColor} 100%)`,
        boxShadow: isGolden
          ? '0 0 0 2px #8a5600, inset 0 2px 3px rgba(255,255,255,0.8), inset 0 -3px 5px rgba(120,66,0,0.45), 0 4px 8px rgba(48,24,8,0.45)'
          : `inset 0 2px 3px rgba(255,255,255,0.68), inset 0 -3px 5px rgba(0,0,0,0.34), 0 3px 6px rgba(40,20,6,0.4)`,
        border: `1.5px solid ${isGolden ? '#925a00' : darkColor}`,
      }}
    >
      {/* Chamfered outer machined washer collar */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          inset: size * 0.08,
          background: isGolden
            ? `radial-gradient(circle at 32% 26%, #ffe999 0%, #eab308 55%, #9a6000 100%)`
            : `radial-gradient(circle at 32% 26%, ${lightColor} 0%, ${fillColor} 54%, ${darkColor} 100%)`,
          boxShadow:
            'inset 0 1.5px 2px rgba(255,255,255,0.52), inset 0 -2px 3px rgba(0,0,0,0.28), 0 1px 1px rgba(0,0,0,0.22)',
        }}
      />

      {/* Subtle recessed Phillips drive cross-grooves underneath symbol */}
      {!isMysteryHidden && !locked && (
        <svg
          width={size * 0.72}
          height={size * 0.72}
          viewBox="0 0 32 32"
          className="absolute pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M13 5 H19 V13 H27 V19 H19 V27 H13 V19 H5 V13 H13 Z"
            fill="rgba(22,12,4,0.24)"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path
            d="M14 6 H18 V14 H26 V18 H18 V26 H14 V18 H6 V14 H14 Z"
            fill="rgba(22,12,4,0.18)"
          />
        </svg>
      )}

      {/* Concentric lathe ring catching warm workshop highlight */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          inset: size * 0.16,
          border: '1px solid rgba(255,255,255,0.26)',
        }}
      />

      {/* Curved top-left specular gleam */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          top: size * 0.12,
          left: size * 0.17,
          width: size * 0.28,
          height: size * 0.12,
          background: 'linear-gradient(180deg, rgba(255,255,255,0.78), rgba(255,255,255,0.15))',
          transform: 'rotate(-28deg)',
        }}
      />

      {/* Bottom-right warm bounce rim light */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          bottom: size * 0.12,
          right: size * 0.16,
          width: size * 0.2,
          height: size * 0.08,
          background: 'rgba(255,232,190,0.3)',
          transform: 'rotate(-28deg)',
        }}
      />

      {/* Center icon / symbol */}
      {isMysteryHidden ? (
        <span
          className="relative font-display font-bold text-white leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
          style={{ fontSize: size * 0.48 }}
        >
          ?
        </span>
      ) : locked ? (
        <svg className="relative" width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none">
          <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#fef3c7" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="5" y="10.5" width="14" height="10.5" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="12" cy="15.8" r="1.7" fill="#78350f" />
        </svg>
      ) : special === 'challenge' && challengeOrder !== undefined ? (
        <span
          className="relative font-display font-bold text-white leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
          style={{ fontSize: size * 0.48 }}
        >
          {challengeOrder}
        </span>
      ) : showSymbol ? (
        <ScrewSymbolIcon
          color={color}
          size={size * 0.44}
          className="relative drop-shadow-[0_1px_1px_rgba(0,0,0,0.4)] opacity-95"
        />
      ) : (
        <div
          className="relative rounded-full"
          style={{
            width: size * 0.56,
            height: Math.max(4, size * 0.14),
            background: 'linear-gradient(180deg, rgba(20,10,4,0.68), rgba(45,25,10,0.38))',
            boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.28)',
          }}
        />
      )}

      {/* Frozen ice overlay */}
      {isFrozen && (
        <div
          className="absolute inset-[-3px] rounded-full pointer-events-none flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(224,242,254,0.74), rgba(125,211,252,0.45))',
            border: '2px solid #bae6fd',
            boxShadow: 'inset 0 0 8px rgba(255,255,255,0.85)',
          }}
        >
          <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none">
            <path d="M5 17l5-6 3 4 6-8" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          </svg>
        </div>
      )}

      {/* Double screw badge */}
      {isDouble && (
        <span
          className="absolute -top-1 -right-1 flex items-center justify-center rounded-full bg-amber-400 text-[#4a2c16] font-display font-bold border border-amber-700 leading-none shadow"
          style={{ width: Math.max(16, size * 0.4), height: Math.max(16, size * 0.4), fontSize: Math.max(10, size * 0.25) }}
        >
          2
        </span>
      )}

      {/* Golden star crown */}
      {isGolden && !isFrozen && (
        <span
          className="absolute -top-1.5 -right-1 flex items-center justify-center rounded-full bg-[#ffd95a] border border-[#a16207] shadow"
          style={{ width: Math.max(14, size * 0.34), height: Math.max(14, size * 0.34) }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="#92400e">
            <path d="M12 2l2.9 6.1L21 9l-4.5 4.4 1.1 6.4L12 16.7 6.4 19.8l1.1-6.4L3 9l6.1-.9L12 2z" />
          </svg>
        </span>
      )}
    </div>
  );
};

/**
 * Threaded steel screw shank revealed as a screw backs out of its wooden panel.
 */
export const ScrewThreadedShank: React.FC<{ width?: number; height?: number }> = ({
  width = 16,
  height = 24,
}) => (
  <svg width={width} height={height} viewBox="0 0 20 30" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="steelShank" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#64748b" />
        <stop offset="32%" stopColor="#e2e8f0" />
        <stop offset="55%" stopColor="#f8fafc" />
        <stop offset="82%" stopColor="#64748b" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
    </defs>
    {/* Tapered screw body */}
    <path d="M4 0 H16 L14 23 L10 30 L6 23 Z" fill="url(#steelShank)" stroke="#334155" strokeWidth="1" />
    {/* Helical metal threads */}
    <path d="M3 5 L17 2.8 M3 10 L17 7.8 M3.5 15 L16.5 12.8 M4.5 20 L15.5 17.8 M6.8 24.8 L13.5 23.1" stroke="#334155" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M4 4.2 L16 2.1 M4 9.2 L16 7.1 M4.5 14.2 L15.5 12.1 M5.2 19.2 L14.8 17.1" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
  </svg>
);

/**
 * Miniature wooden-handled workshop screwdriver engaging a screw while it unscrews.
 */
export const MiniScrewdriver: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg width={size * 0.56} height={size * 1.45} viewBox="0 0 36 92" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="handleWood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#9c5a27" />
        <stop offset="36%" stopColor="#f0bd7d" />
        <stop offset="68%" stopColor="#c97e3f" />
        <stop offset="100%" stopColor="#6e3c16" />
      </linearGradient>
      <linearGradient id="steelShaft" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="40%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
    </defs>
    {/* Turned wooden handle */}
    <rect x="8" y="2" width="20" height="44" rx="10" fill="url(#handleWood)" stroke="#4a2c16" strokeWidth="2" />
    {/* Painted workshop stripe */}
    <rect x="9" y="16" width="18" height="7" fill="#e84855" opacity="0.88" />
    {/* Fluted grip highlights */}
    <line x1="14" y1="7" x2="14" y2="41" stroke="rgba(255,255,255,0.38)" strokeWidth="2" strokeLinecap="round" />
    <line x1="22" y1="7" x2="22" y2="41" stroke="rgba(74,44,22,0.28)" strokeWidth="2" strokeLinecap="round" />
    {/* Brass ferrule */}
    <rect x="11" y="45" width="14" height="7" rx="2" fill="#f2b705" stroke="#78350f" strokeWidth="1.5" />
    {/* Machined steel shaft & tip */}
    <rect x="15.5" y="52" width="5" height="31" fill="url(#steelShaft)" stroke="#334155" strokeWidth="1.1" />
    <path d="M13.5 83 H22.5 L20.5 91 H15.5 Z" fill="#475569" stroke="#1e293b" strokeWidth="1.2" />
  </svg>
);
