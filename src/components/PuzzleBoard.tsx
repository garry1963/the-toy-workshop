import React, { useMemo, useState } from 'react';
import { getPanelShapePath } from '../game/AccessibilityCalculator';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../game/constants';
import { TOY_MAP } from '../game/toys';
import { AnimationSpeed, GameState, Panel, Screw } from '../game/types';
import { ScrewToken } from './ScrewSymbol';
import { ToyArtwork } from './ToyArtwork';

interface FlyingScrewEffect {
  id: string;
  screw: Screw;
  toX: number;
  toY: number;
}

interface PuzzleBoardProps {
  state: GameState;
  zoom: number;
  showSymbols: boolean;
  animationSpeed: AnimationSpeed;
  blockedScrewId: string | null;
  unscrewingId: string | null;
  flyingScrews: FlyingScrewEffect[];
  onTapScrew: (screwId: string) => void;
  tutorialText?: { title: string; message: string } | null;
  onDismissTutorial?: () => void;
}

function getReleaseTransform(anim: Panel['releaseAnim']): string {
  switch (anim) {
    case 'swing-left':
      return 'translate(-110px, 520px) rotate(-42deg) scale(0.85)';
    case 'swing-right':
      return 'translate(110px, 520px) rotate(42deg) scale(0.85)';
    case 'slide-left':
      return 'translate(-620px, 60px) rotate(-18deg) scale(0.9)';
    case 'slide-right':
      return 'translate(620px, 60px) rotate(18deg) scale(0.9)';
    case 'tumble':
      return 'translate(40px, 560px) rotate(78deg) scale(0.76)';
    case 'drop-down':
    default:
      return 'translate(0px, 600px) rotate(14deg) scale(0.88)';
  }
}

export const PuzzleBoard: React.FC<PuzzleBoardProps> = ({
  state,
  zoom,
  showSymbols,
  animationSpeed,
  blockedScrewId,
  unscrewingId,
  flyingScrews,
  onTapScrew,
  tutorialText,
  onDismissTutorial,
}) => {
  const [previewTick, setPreviewTick] = useState(0);
  const toy = TOY_MAP[state.level.toyId] || TOY_MAP['train'];

  const isPreviewActive = state.panelPreviewUntil > Date.now();
  // Schedule re-render once preview expires
  React.useEffect(() => {
    if (!isPreviewActive) return;
    const ms = Math.max(50, state.panelPreviewUntil - Date.now());
    const t = window.setTimeout(() => setPreviewTick((n) => n + 1), ms + 20);
    return () => window.clearTimeout(t);
  }, [state.panelPreviewUntil, isPreviewActive, previewTick]);

  const activePanelsCount = state.panels.filter((p) => !p.released).length;
  const totalPanelsCount = state.panels.length;
  const revealRatio = totalPanelsCount > 0 ? 1 - activePanelsCount / totalPanelsCount : 1;

  // Sort panels bottom-to-top so SVG painter's algorithm matches exact accessibility layer order
  const sortedPanels = useMemo(
    () => [...state.panels].sort((a, b) => a.layer - b.layer),
    [state.panels]
  );

  const sortedScrews = useMemo(
    () => [...state.screws].filter((s) => !s.removed).sort((a, b) => a.layer - b.layer),
    [state.screws]
  );

  const animDurationMs =
    animationSpeed === 'fast' ? 320 : animationSpeed === 'slow' ? 760 : 520;

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
      {/* Main Wooden Board Frame */}
      <div
        className="wood-frame relative rounded-[28px] p-2.5 sm:p-3.5 w-full max-w-[920px] max-h-full aspect-[1000/760] flex items-center justify-center overflow-hidden"
      >
        {/* Inner Recessed Toy Box Cavity */}
        <div
          className="relative w-full h-full rounded-[19px] overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #fff8eb 0%, #f1dcb8 58%, #dfc092 100%)',
            boxShadow:
              'inset 0 8px 20px rgba(72,38,14,0.36), inset 0 -2px 6px rgba(255,244,224,0.45)',
          }}
        >
          {/* Decorative wooden workbench corner pegs */}
          {[
            'top-3 left-3',
            'top-3 right-3',
            'bottom-3 left-3',
            'bottom-3 right-3',
          ].map((pos) => (
            <div
              key={pos}
              className={`absolute ${pos} w-3.5 h-3.5 rounded-full pointer-events-none opacity-65`}
              style={{
                background: 'radial-gradient(circle at 35% 30%, #e7c697, #7d4e29)',
                boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4), 0 1px 2px rgba(0,0,0,0.25)',
              }}
            />
          ))}

          {/* Zoomable Stage */}
          <div
            className="absolute inset-0 transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Mystery Toy Reveal Layer beneath panels */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div
                className="transition-all duration-500 ease-out flex items-center justify-center"
                style={{
                  transform: `scale(${0.92 + revealRatio * 0.16})`,
                  opacity: state.status === 'won' ? 1 : 0.72 + revealRatio * 0.28,
                }}
              >
                <ToyArtwork
                  toyId={toy.id}
                  size="64%"
                  className="w-[330px] h-[330px] sm:w-[390px] sm:h-[390px] drop-shadow-xl"
                />
              </div>

              {/* Subtle reveal hint label beneath toy */}
              <div
                className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-bold text-[#7c532e]/80 bg-[#fffaf0]/80 px-3 py-0.5 rounded-full whitespace-nowrap"
              >
                {activePanelsCount === 0
                  ? toy.name
                  : `Mystery Toy · ${Math.round(revealRatio * 100)}% revealed`}
              </div>
            </div>

            {/* Interactive SVG Wooden Panels Layer */}
            <svg
              viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <pattern
                  id="woodGrain"
                  width="64"
                  height="64"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(8)"
                >
                  <path
                    d="M0 12 Q32 8 64 12 M0 32 Q32 36 64 32 M0 52 Q32 48 64 52"
                    stroke="#4a2c16"
                    strokeWidth="1.2"
                    strokeOpacity="0.09"
                    fill="none"
                  />
                </pattern>
                <filter id="panelShadow" x="-15%" y="-15%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="9" stdDeviation="6" floodColor="#3b200c" floodOpacity="0.34" />
                </filter>
              </defs>

              {sortedPanels.map((panel) => {
                const pathD = getPanelShapePath(panel.shape, panel.width, panel.height);
                const isReleased = panel.released;
                const opacity = isReleased ? 0 : isPreviewActive ? 0.36 : 1;

                return (
                  <g
                    key={panel.id}
                    style={{
                      transform: isReleased
                        ? getReleaseTransform(panel.releaseAnim)
                        : 'translate(0px, 0px) rotate(0deg) scale(1)',
                      transformBox: 'fill-box',
                      transformOrigin: 'center center',
                      opacity,
                      transition: `transform ${animDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${animDurationMs}ms ease-out`,
                    }}
                  >
                    <g
                      transform={`translate(${panel.x}, ${panel.y}) rotate(${panel.rotation})`}
                      filter={isReleased ? undefined : 'url(#panelShadow)'}
                    >
                      {/* Extruded 2.5D wooden thickness bevel */}
                      <path
                        d={pathD}
                        fill={panel.strokeColor}
                        transform="translate(0, 8)"
                      />

                      {/* Painted wood top face */}
                      <path
                        d={pathD}
                        fill={panel.color}
                        stroke={panel.isLockPanel ? '#f59e0b' : panel.strokeColor}
                        strokeWidth={panel.isLockPanel ? 6 : 3.5}
                      />

                      {/* Subtle wood grain texture overlay */}
                      <path d={pathD} fill="url(#woodGrain)" />

                      {/* Glossy top-edge rim highlight */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke="rgba(255,255,255,0.34)"
                        strokeWidth="3"
                        transform="scale(0.955)"
                      />

                      {/* Small brass key emblem on lock panels */}
                      {panel.isLockPanel && (
                        <g transform="translate(0, 0)">
                          <circle r="19" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                          <path
                            d="M-6 2a5 5 0 1 1 5-5c0 .7-.1 1.3-.4 1.8L7 7l-2.5 2.5-2.2-2.2-2.2 2.2-2-2 1.8-1.8-.4-.5Z"
                            fill="#d97706"
                            transform="rotate(-15)"
                          />
                        </g>
                      )}
                    </g>
                  </g>
                );
              })}
            </svg>

            {/* Interactive Screw Hit-Targets Layer (exact percentage positions matching 1000x760 board) */}
            <div className="absolute inset-0">
              {sortedScrews.map((screw) => {
                const leftPct = (screw.x / BOARD_WIDTH) * 100;
                const topPct = (screw.y / BOARD_HEIGHT) * 100;
                const isHint = state.hintScrewId === screw.id;
                const isBlockedShake = blockedScrewId === screw.id;
                const isUnscrewing = unscrewingId === screw.id;
                const isFree = screw.accessible;
                const hasMatchingOpenCase = state.cases.some(
                  (c) => c.status === 'open' && c.color === screw.color && c.filled < c.capacity
                );
                const sizePx = Math.max(38, Math.round((screw.radius * 2) * 0.92));

                return (
                  <button
                    key={screw.id}
                    type="button"
                    onClick={() => onTapScrew(screw.id)}
                    aria-label={`${screw.color} screw ${isFree ? 'free' : 'blocked'}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-all duration-150 ${
                      isBlockedShake ? 'animate-blocked-shake' : ''
                    } ${isFree ? 'hover:scale-110 active:scale-95' : 'opacity-65'}`}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: sizePx + 12,
                      height: sizePx + 12,
                      zIndex: screw.layer * 10 + (isFree ? 5 : 1),
                      transform: `translate(-50%, -50%) ${
                        isUnscrewing ? 'scale(1.22) rotate(220deg)' : ''
                      }`,
                      filter: isFree
                        ? 'none'
                        : isPreviewActive
                        ? 'none'
                        : 'brightness(0.76) saturate(0.72)',
                    }}
                  >
                    {/* Subtle ring showing free screw with matching open case */}
                    {isFree && hasMatchingOpenCase && !isHint && (
                      <span
                        className="absolute inset-0 rounded-full border-[3px] border-white/85 pointer-events-none animate-screw-pulse"
                      />
                    )}

                    {/* Bright Hint Ring */}
                    {isHint && (
                      <span
                        className="absolute inset-[-4px] rounded-full border-[4px] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.95)] pointer-events-none animate-hint-glow"
                      />
                    )}

                    {/* Dark screw socket ring */}
                    <div
                      className="rounded-full p-[3px] flex items-center justify-center"
                      style={{
                        background: isFree
                          ? 'rgba(255,255,255,0.45)'
                          : 'rgba(48,25,10,0.28)',
                        boxShadow: isFree
                          ? '0 5px 12px rgba(45,22,8,0.42)'
                          : 'inset 0 2px 4px rgba(0,0,0,0.4)',
                      }}
                    >
                      <ScrewToken
                        color={screw.color}
                        size={sizePx}
                        special={screw.special}
                        revealed={screw.revealed}
                        hitsRemaining={screw.hitsRemaining}
                        locked={screw.locked}
                        challengeOrder={screw.challengeOrder}
                        showSymbol={showSymbols}
                      />
                    </div>
                  </button>
                );
              })}

              {/* Flying Screws Effect */}
              {flyingScrews.map((f) => (
                <div
                  key={f.id}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-50 transition-all duration-350 ease-in"
                  style={{
                    left: `${f.toX}%`,
                    top: `${f.toY}%`,
                    transform: 'translate(-50%, -50%) scale(0.68) rotate(360deg)',
                    opacity: 0.25,
                  }}
                >
                  <ScrewToken
                    color={f.screw.color}
                    size={38}
                    special={f.screw.special}
                    showSymbol={showSymbols}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Inline feedback toast */}
          {state.lastMessage && (
            <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-40 animate-pop-in">
              <div className="bg-[#4a2c16]/90 text-[#fdf6e9] px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-lg whitespace-nowrap">
                {state.lastMessage}
              </div>
            </div>
          )}

          {/* Non-intrusive inline tutorial tip */}
          {tutorialText && (
            <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-[290px] z-40 animate-pop-in">
              <div className="wood-card rounded-2xl p-3 flex items-start gap-2.5 border-amber-500">
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-[#4a2c16] text-xs sm:text-sm leading-tight">
                    {tutorialText.title}
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#6e4624] mt-0.5 leading-snug">
                    {tutorialText.message}
                  </p>
                </div>
                {onDismissTutorial && (
                  <button
                    type="button"
                    onClick={onDismissTutorial}
                    className="px-2.5 py-1 rounded-lg bg-[#e8c391] hover:bg-[#dcaf71] text-[#4a2c16] text-[11px] font-bold shrink-0"
                  >
                    Got it
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
