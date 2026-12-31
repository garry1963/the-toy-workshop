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
  const lightColor = isMysteryHidden ? '#a39287' : meta.light;
  const darkColor = isMysteryHidden ? '#3c2e26' : meta.dark;
  const isGolden = special === 'golden';
  const isFrozen = special === 'frozen' && hitsRemaining > 1;
  const isDouble = special === 'double' && hitsRemaining > 1;

  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 32% 28%, ${lightColor} 0%, ${fillColor} 58%, ${darkColor} 100%)`,
        boxShadow: isGolden
          ? '0 0 0 3px #f5c542, inset 0 2px 3px rgba(255,255,255,0.65), 0 4px 8px rgba(58,30,8,0.42)'
          : 'inset 0 2px 3px rgba(255,255,255,0.55), inset 0 -3px 5px rgba(0,0,0,0.28), 0 4px 8px rgba(45,24,8,0.38)',
        border: `2px solid ${isGolden ? '#d98a00' : darkColor}`,
      }}
    >
      {/* Subtle machined rim */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          inset: size * 0.13,
          border: '1.5px solid rgba(255,255,255,0.35)',
        }}
      />

      {/* Specular shine dot */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          top: size * 0.14,
          left: size * 0.18,
          width: size * 0.24,
          height: size * 0.13,
          background: 'rgba(255,255,255,0.6)',
          transform: 'rotate(-28deg)',
        }}
      />

      {/* Center icon / symbol */}
      {isMysteryHidden ? (
        <span
          className="font-display font-bold text-white leading-none drop-shadow-sm"
          style={{ fontSize: size * 0.48 }}
        >
          ?
        </span>
      ) : locked ? (
        <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none">
          <path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#fef3c7" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="5" y="10.5" width="14" height="10.5" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="12" cy="15.8" r="1.7" fill="#78350f" />
        </svg>
      ) : special === 'challenge' && challengeOrder !== undefined ? (
        <span
          className="font-display font-bold text-white leading-none drop-shadow"
          style={{ fontSize: size * 0.48 }}
        >
          {challengeOrder}
        </span>
      ) : showSymbol ? (
        <ScrewSymbolIcon color={color} size={size * 0.46} className="drop-shadow-sm opacity-95" />
      ) : (
        <div
          className="rounded-full"
          style={{
            width: size * 0.48,
            height: Math.max(3, size * 0.13),
            background: 'rgba(255,255,255,0.55)',
          }}
        />
      )}

      {/* Frozen ice overlay */}
      {isFrozen && (
        <div
          className="absolute inset-[-3px] rounded-full pointer-events-none flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(224,242,254,0.72), rgba(125,211,252,0.45))',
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
