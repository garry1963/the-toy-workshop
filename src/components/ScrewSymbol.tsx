import React from 'react';
import { SCREW_COLORS } from '../game/constants';
import { ScrewColorId, SpecialScrewType } from '../game/types';

interface SymbolProps {
  color: ScrewColorId;
  size?: number;
  className?: string;
  fill?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export const ScrewSymbolIcon: React.FC<SymbolProps> = ({
  color,
  size = 16,
  className = '',
  fill = '#ffffff',
  strokeColor,
  strokeWidth = 2.4,
}) => {
  const meta = SCREW_COLORS[color];
  const symbol = meta.symbol;
  const outline = strokeColor ?? (color === 'yellow' ? '#5c3b00' : 'rgba(20, 10, 4, 0.72)');
  const common = {
    fill,
    stroke: outline,
    strokeWidth,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
    style: { paintOrder: 'stroke fill' as const },
  };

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
          {...common}
        />
      )}
      {symbol === 'diamond' && (
        <path d="M12 3L20.8 12 12 21 3.2 12 12 3Z" {...common} />
      )}
      {symbol === 'club' && (
        <path
          d="M12 3.8a3.8 3.8 0 0 0-3.4 5.5A3.8 3.8 0 1 0 10.6 16l-.9 4.2h4.6l-.9-4.2a3.8 3.8 0 1 0 2-6.7A3.8 3.8 0 0 0 12 3.8Z"
          {...common}
        />
      )}
      {symbol === 'star' && (
        <path
          d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.8L12 3Z"
          {...common}
        />
      )}
      {symbol === 'triangle' && (
        <path d="M12 3.8l8.8 15.8H3.2L12 3.8Z" {...common} />
      )}
      {symbol === 'flower' && (
        <path
          d="M12 3.8a2.9 2.9 0 0 1 2.5 4.3 2.9 2.9 0 0 1 3 4.6 2.9 2.9 0 0 1-2.6 4.5A2.9 2.9 0 0 1 12 20a2.9 2.9 0 0 1-2.9-2.8 2.9 2.9 0 0 1-2.6-4.5 2.9 2.9 0 0 1 3-4.6A2.9 2.9 0 0 1 12 3.8Z"
          {...common}
        />
      )}
      {symbol === 'hex' && (
        <path d="M7.3 4h9.4l4.7 8-4.7 8H7.3L2.6 12 7.3 4Z" {...common} />
      )}
      {symbol === 'drop' && (
        <path
          d="M12 3.2c3 4.2 7 7.6 7 11.7a7 7 0 1 1-14 0c0-4.1 4-7.5 7-11.7Z"
          {...common}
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
  const fillColor = isMysteryHidden ? '#5d4c43' : meta.hex;
  const lightColor = isMysteryHidden ? '#8f7d73' : meta.light;
  const darkColor = isMysteryHidden ? '#271b14' : meta.dark;
  const isGolden = special === 'golden';
  const isFrozen = special === 'frozen' && hitsRemaining > 1;
  const isDouble = special === 'double' && hitsRemaining > 1;
  const borderWidth = Math.max(2, Math.min(3, Math.round(size * 0.065)));

  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        background: isGolden
          ? 'conic-gradient(from 30deg, #fff1a8, #f2b705, #b46900, #ffdf6b, #9e5c00, #fff1a8)'
          : `radial-gradient(circle at 34% 26%, ${lightColor} 0%, ${fillColor} 46%, ${darkColor} 100%)`,
        boxShadow: isGolden
          ? '0 0 0 2px #6e4200, inset 0 2px 3px rgba(255,255,255,0.72), inset 0 -3px 4px rgba(100,52,0,0.52), 0 4px 8px rgba(40,18,4,0.48)'
          : `inset 0 2px 3px rgba(255,255,255,0.48), inset 0 -3px 5px rgba(0,0,0,0.42), 0 3px 6px rgba(32,14,4,0.48)`,
        border: `${borderWidth}px solid ${isGolden ? '#734400' : darkColor}`,
      }}
    >
      {/* Defined machined inner face */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          inset: Math.max(2, size * 0.09),
          background: isGolden
            ? 'radial-gradient(circle at 36% 28%, #ffe999 0%, #e09f00 56%, #8f5600 100%)'
            : `radial-gradient(circle at 36% 28%, ${lightColor} 0%, ${fillColor} 52%, ${darkColor} 100%)`,
          boxShadow:
            'inset 0 1.5px 2px rgba(255,255,255,0.42), inset 0 -2px 3px rgba(0,0,0,0.34), 0 0 0 1px rgba(0,0,0,0.22)',
        }}
      />

      {/* Crisp recessed cross-notch ticks along outer bevel so symbol center stays ultra-clear */}
      {!isMysteryHidden && !locked && (
        <svg
          width={size * 0.78}
          height={size * 0.78}
          viewBox="0 0 32 32"
          className="absolute pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M14 2.5 H18 V7.5 H14 Z M14 24.5 H18 V29.5 H14 Z M2.5 14 H7.5 V18 H2.5 Z M24.5 14 H29.5 V18 H24.5 Z"
            fill="rgba(22,12,4,0.34)"
          />
        </svg>
      )}

      {/* Tight upper-rim specular gleam (kept above center symbol so it never washes out glyphs) */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          top: size * 0.07,
          left: size * 0.22,
          width: size * 0.34,
          height: Math.max(2, size * 0.09),
          background: 'linear-gradient(180deg, rgba(255,255,255,0.82), rgba(255,255,255,0.08))',
          transform: 'rotate(-16deg)',
        }}
      />

      {/* Center icon / symbol — enlarged and strongly outlined for instant visibility */}
      {isMysteryHidden ? (
        <span
          className="relative font-display font-bold text-white leading-none"
          style={{
            fontSize: size * 0.56,
            WebkitTextStroke: '1.5px rgba(24,12,4,0.72)',
            paintOrder: 'stroke fill',
            filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))',
          }}
        >
          ?
        </span>
      ) : locked ? (
        <svg className="relative" width={size * 0.54} height={size * 0.54} viewBox="0 0 24 24" fill="none">
          <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#fff8d6" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="4.5" y="10" width="15" height="11" rx="3" fill="#f59e0b" stroke="#451a03" strokeWidth="2" />
          <circle cx="12" cy="15.5" r="2" fill="#451a03" />
        </svg>
      ) : special === 'challenge' && challengeOrder !== undefined ? (
        <span
          className="relative font-display font-bold text-white leading-none"
          style={{
            fontSize: size * 0.56,
            WebkitTextStroke: '1.5px rgba(24,12,4,0.72)',
            paintOrder: 'stroke fill',
            filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.45))',
          }}
        >
          {challengeOrder}
        </span>
      ) : showSymbol ? (
        <ScrewSymbolIcon
          color={color}
          size={size * 0.58}
          strokeWidth={2.6}
          className="relative drop-shadow-[0_1.5px_1px_rgba(0,0,0,0.45)]"
        />
      ) : (
        <div
          className="relative rounded-full"
          style={{
            width: size * 0.58,
            height: Math.max(5, size * 0.16),
            background: 'linear-gradient(180deg, rgba(16,8,2,0.82), rgba(45,25,10,0.48))',
            boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.34)',
          }}
        />
      )}

      {/* Frozen ice overlay */}
      {isFrozen && (
        <div
          className="absolute inset-[-3px] rounded-full pointer-events-none flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(224,242,254,0.72), rgba(125,211,252,0.42))',
            border: '2.5px solid #e0f2fe',
            boxShadow: 'inset 0 0 8px rgba(255,255,255,0.9)',
          }}
        >
          <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 24 24" fill="none">
            <path d="M5 17l5-6 3 4 6-8" stroke="#0c4a6e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
            <path d="M5 17l5-6 3 4 6-8" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}

      {/* Double screw badge */}
      {isDouble && (
        <span
          className="absolute -top-1 -right-1 flex items-center justify-center rounded-full bg-amber-300 text-[#3a1d08] font-display font-bold border-2 border-[#78350f] leading-none shadow-md"
          style={{ width: Math.max(17, size * 0.42), height: Math.max(17, size * 0.42), fontSize: Math.max(10, size * 0.27) }}
        >
          2
        </span>
      )}

      {/* Golden star crown */}
      {isGolden && !isFrozen && (
        <span
          className="absolute -top-1.5 -right-1 flex items-center justify-center rounded-full bg-[#ffe066] border-2 border-[#78350f] shadow-md"
          style={{ width: Math.max(15, size * 0.36), height: Math.max(15, size * 0.36) }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="#78350f">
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
