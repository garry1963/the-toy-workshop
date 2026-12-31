import React from 'react';
import { getPanelShapePath } from '../game/AccessibilityCalculator';
import { BOARD_HEIGHT, BOARD_WIDTH, SCREW_COLORS } from '../game/constants';
import { LevelDefinition } from '../game/types';
import { ToyArtwork } from './ToyArtwork';

interface MiniBoardPreviewProps {
  level: LevelDefinition;
  className?: string;
}

/**
 * Lightweight live SVG thumbnail showing a level's actual toy, layered panels, and screw dots.
 */
export const MiniBoardPreview: React.FC<MiniBoardPreviewProps> = ({ level, className = '' }) => {
  const sortedPanels = [...level.panels].sort((a, b) => a.layer - b.layer);
  const sortedScrews = [...level.screws].sort((a, b) => a.layer - b.layer);

  return (
    <div
      className={`relative rounded-xl overflow-hidden border-2 border-[#a56c38] shadow-inner ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 42%, #fff8eb 0%, #f1dcb8 65%, #dfc092 100%)',
        aspectRatio: `${BOARD_WIDTH} / ${BOARD_HEIGHT}`,
      }}
    >
      {/* Hidden toy subtly peeking behind panels */}
      <div className="absolute inset-0 flex items-center justify-center opacity-55 pointer-events-none">
        <ToyArtwork toyId={level.toyId} size="60%" />
      </div>

      <svg
        viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {sortedPanels.map((p) => {
          const d = getPanelShapePath(p.shape, p.width, p.height);
          return (
            <g key={p.id} transform={`translate(${p.x}, ${p.y}) rotate(${p.rotation})`}>
              <path d={d} fill={p.strokeColor} transform="translate(0, 7)" />
              <path
                d={d}
                fill={p.color}
                stroke={p.isLockPanel ? '#f59e0b' : p.strokeColor}
                strokeWidth={p.isLockPanel ? 8 : 5}
              />
            </g>
          );
        })}

        {sortedScrews.map((s) => {
          const meta = SCREW_COLORS[s.color];
          return (
            <g key={s.id}>
              <circle
                cx={s.x}
                cy={s.y}
                r={s.special === 'golden' ? 25 : 22}
                fill={s.special === 'mystery' ? '#6e5c52' : meta.hex}
                stroke={s.special === 'golden' ? '#fbbf24' : meta.dark}
                strokeWidth="6"
              />
              <circle cx={s.x - 6} cy={s.y - 6} r="5" fill="#fff" opacity="0.55" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};
