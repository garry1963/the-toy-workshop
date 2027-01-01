import React, { useMemo, useState } from 'react';
import { getPanelShapePath } from '../game/AccessibilityCalculator';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../game/constants';
import { TOY_MAP } from '../game/toys';
import { AnimationSpeed, GameState, Panel, Screw } from '../game/types';
import { MiniScrewdriver, ScrewThreadedShank, ScrewToken } from './ScrewSymbol';
import { ToyArtwork } from './ToyArtwork';

export interface FlyingScrewEffect {
  id: string;
  screw: Screw;
  fromX: number; // percentage
  fromY: number; // percentage
  dxPx: number;
  dyPx: number;
}

interface PuzzleBoardProps {
  state: GameState;
  zoom: number;
  showSymbols: boolean;
  glowingScrews: boolean;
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
  glowingScrews,
  animationSpeed,
  blockedScrewId,
  unscrewingId,
  flyingScrews,
  onTapScrew,
  tutorialText,
  onDismissTutorial,
}) => {
  const [previewTick, setPreviewTick] = useState(0);
  const outerRef = React.useRef<HTMLDivElement>(null);
  const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const toy = TOY_MAP[state.level.toyId] || TOY_MAP['train'];

  React.useLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const ratio = BOARD_WIDTH / BOARD_HEIGHT;
      let w = rect.width;
      let h = w / ratio;
      if (h > rect.height) {
        h = rect.height;
        w = h * ratio;
      }
      setBoardSize({ w: Math.floor(w), h: Math.floor(h) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

  // Exact proportional scale factor from 1000x760 board coordinates to rendered pixels
  const innerBoardW = boardSize.w > 0 ? Math.max(200, boardSize.w - 12) : 860;
  const boardScale = innerBoardW / BOARD_WIDTH;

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
    <div
      ref={outerRef}
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Main Wooden Board Frame — fills maximum available viewport space at 1000:760 ratio */}
      <div
        className="wood-frame relative rounded-[20px] p-1 sm:p-1.5 flex items-center justify-center overflow-hidden"
        style={
          boardSize.w > 0
            ? { width: `${boardSize.w}px`, height: `${boardSize.h}px` }
            : { width: '100%', height: '100%', aspectRatio: `${BOARD_WIDTH} / ${BOARD_HEIGHT}` }
        }
      >
        {/* Inner Recessed Toy Box Cavity */}
        <div
          className="relative w-full h-full rounded-[15px] overflow-hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, #fff8eb 0%, #f1dcb8 58%, #dfc092 100%)',
            boxShadow:
              'inset 0 6px 16px rgba(72,38,14,0.34), inset 0 -2px 5px rgba(255,244,224,0.45)',
          }}
        >
          {/* Decorative wooden workbench corner pegs */}
          {[
            'top-2.5 left-2.5',
            'top-2.5 right-2.5',
            'bottom-2.5 left-2.5',
            'bottom-2.5 right-2.5',
          ].map((pos) => (
            <div
              key={pos}
              className={`absolute ${pos} w-3 h-3 rounded-full pointer-events-none opacity-65`}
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
                className="w-[74%] h-[74%] transition-[transform,opacity] duration-500 ease-out flex items-center justify-center"
                style={{
                  transform: `translateZ(0) scale(${0.92 + revealRatio * 0.14})`,
                  opacity: state.status === 'won' ? 1 : 0.72 + revealRatio * 0.28,
                  willChange: 'transform, opacity',
                }}
              >
                <ToyArtwork
                  toyId={toy.id}
                  size="100%"
                  className="w-full h-full drop-shadow-xl"
                />
              </div>

              {/* Subtle reveal hint label beneath toy */}
              <div
                className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] font-bold text-[#7c532e]/85 bg-[#fffaf0]/85 px-2.5 py-0.5 rounded-full whitespace-nowrap"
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
              style={{ transform: 'translateZ(0)', willChange: 'transform' }}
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
              </defs>

              {sortedPanels.map((panel) => {
                const pathD = getPanelShapePath(panel.shape, panel.width, panel.height);
                const isReleased = panel.released;
                const opacity = isReleased ? 0 : isPreviewActive ? 0.36 : 1;
                const pivotScrew =
                  !isReleased && panel.pivotScrewId
                    ? state.screws.find((s) => s.id === panel.pivotScrewId && !s.removed)
                    : undefined;
                const hasSwingAnim = Boolean(
                  pivotScrew && panel.swingDeltaDeg && Math.abs(panel.swingDeltaDeg) >= 5 && panel.swingSeq
                );
                const swingFrom = -(panel.swingDeltaDeg || 0);
                const swingMs =
                  animationSpeed === 'fast' ? 400 : animationSpeed === 'slow' ? 880 : 640;

                const renderPanelBody = (tx: number, ty: number) => (
                  <g transform={`translate(${tx}, ${ty}) rotate(${panel.rotation})`}>
                    {/* Lightweight GPU-friendly vector drop shadows (avoids costly SVG feDropShadow blur on tablets) */}
                    {!isReleased && (
                      <>
                        <path
                          d={pathD}
                          fill="rgba(52, 26, 8, 0.14)"
                          transform="translate(0, 17) scale(1.015)"
                        />
                        <path
                          d={pathD}
                          fill="rgba(52, 26, 8, 0.24)"
                          transform="translate(0, 12)"
                        />
                      </>
                    )}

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

                    {/* Counter-sunk threaded wood holes locked to panel local coordinates so they swing with the wood */}
                    {panel.screwIds.map((sid) => {
                      const sc = state.screws.find((item) => item.id === sid);
                      if (!sc || (!sc.removed && unscrewingId !== sid)) return null;
                      const localHole = panel.holeLocalCoords?.[sid];
                      if (!localHole) return null;
                      return (
                        <g key={`hole-${sid}`} transform={`translate(${localHole.lx}, ${localHole.ly})`}>
                          <circle r="24" fill="rgba(255,244,218,0.24)" />
                          <circle r="18.5" fill="#3a200d" stroke="rgba(45,22,8,0.55)" strokeWidth="2.6" />
                          <circle r="13.8" fill="#231206" stroke="#5b361a" strokeWidth="1.8" strokeDasharray="3.2 2" />
                          <circle r="8.6" fill="#120902" />
                          <circle cx="-2.4" cy="-2.4" r="2.6" fill="rgba(255,225,180,0.16)" />
                        </g>
                      );
                    })}
                  </g>
                );

                return (
                  <g
                    key={panel.id}
                    style={{
                      transform: isReleased
                        ? getReleaseTransform(panel.releaseAnim)
                        : 'translate(0px, 0px) rotate(0deg) scale(1)',
                      transformBox: 'fill-box',
                      transformOrigin: 'center center',
                      willChange: isReleased ? 'transform, opacity' : 'auto',
                      opacity,
                      transition: `transform ${animDurationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${animDurationMs}ms ease-out`,
                    }}
                  >
                    {pivotScrew ? (
                      <g transform={`translate(${pivotScrew.x}, ${pivotScrew.y})`}>
                        <g
                          key={`swing-${panel.swingSeq || 0}`}
                          className={hasSwingAnim ? 'animate-panel-swing' : undefined}
                          style={
                            hasSwingAnim
                              ? ({
                                  '--swing-0': `${swingFrom.toFixed(2)}deg`,
                                  '--swing-1': `${(swingFrom * -0.22).toFixed(2)}deg`,
                                  '--swing-2': `${(swingFrom * 0.1).toFixed(2)}deg`,
                                  '--swing-3': `${(swingFrom * -0.04).toFixed(2)}deg`,
                                  '--swing-4': `${(swingFrom * 0.015).toFixed(2)}deg`,
                                  '--swing-ms': `${swingMs}ms`,
                                } as React.CSSProperties)
                              : undefined
                          }
                        >
                          {renderPanelBody(panel.x - pivotScrew.x, panel.y - pivotScrew.y)}
                        </g>
                      </g>
                    ) : (
                      renderPanelBody(panel.x, panel.y)
                    )}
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
                const sizePx = Math.max(26, Math.round(screw.radius * 2 * boardScale));
                const hitPadPx = Math.max(6, Math.round(sizePx * 0.22));
                const unscrewMs =
                  animationSpeed === 'fast' ? 240 : animationSpeed === 'slow' ? 660 : 440;

                const dScale = Math.max(0.75, boardScale);
                const sawdustOffsets: [number, number][] = [
                  [Math.round(-28 * dScale), Math.round(-16 * dScale)],
                  [Math.round(26 * dScale), Math.round(-20 * dScale)],
                  [Math.round(-32 * dScale), Math.round(12 * dScale)],
                  [Math.round(30 * dScale), Math.round(14 * dScale)],
                  [Math.round(-10 * dScale), Math.round(-32 * dScale)],
                  [Math.round(14 * dScale), Math.round(28 * dScale)],
                ];

                return (
                  <React.Fragment key={screw.id}>
                    {/* Soft detached cast shadow expanding on the panel as screw lifts out (gradient avoids blur repaint) */}
                    {isUnscrewing && (
                      <div
                        className="pointer-events-none absolute rounded-full animate-unscrew-shadow"
                        style={
                          {
                            left: `${leftPct}%`,
                            top: `${topPct}%`,
                            width: sizePx * 1.15,
                            height: sizePx * 1.15,
                            background:
                              'radial-gradient(circle, rgba(36,18,5,0.52) 0%, rgba(36,18,5,0.22) 55%, rgba(36,18,5,0) 78%)',
                            zIndex: screw.layer * 10 + 18,
                            '--unscrew-ms': `${unscrewMs}ms`,
                          } as React.CSSProperties
                        }
                      />
                    )}

                    {/* Subtle warm sawdust flecks puffing out of the wood hole */}
                    {isUnscrewing &&
                      sawdustOffsets.map(([sx, sy], i) => (
                        <span
                          key={`dust-${i}`}
                          className="pointer-events-none absolute rounded-full bg-[#f0cf99] animate-sawdust"
                          style={
                            {
                              left: `${leftPct}%`,
                              top: `${topPct}%`,
                              width: i % 2 === 0 ? Math.max(4, Math.round(6 * dScale)) : Math.max(3, Math.round(4 * dScale)),
                              height: i % 2 === 0 ? Math.max(4, Math.round(5 * dScale)) : Math.max(3, Math.round(4 * dScale)),
                              zIndex: screw.layer * 10 + 19,
                              '--sx': `${sx}px`,
                              '--sy': `${sy}px`,
                              '--unscrew-ms': `${unscrewMs}ms`,
                            } as React.CSSProperties
                          }
                        />
                      ))}

                    {/* Exposed threaded steel shank rising beneath the unscrewing screw head */}
                    {isUnscrewing && (
                      <div
                        className="pointer-events-none absolute animate-unscrew-shank"
                        style={
                          {
                            left: `${leftPct}%`,
                            top: `calc(${topPct}% - 4px)`,
                            zIndex: screw.layer * 10 + 21,
                            '--unscrew-ms': `${unscrewMs}ms`,
                          } as React.CSSProperties
                        }
                      >
                        <ScrewThreadedShank
                          width={Math.max(12, Math.round(sizePx * 0.34))}
                          height={Math.max(20, Math.round(sizePx * 0.56))}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => onTapScrew(screw.id)}
                      aria-label={`${screw.color} screw ${isFree ? 'free' : 'blocked'}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-transform duration-150 ease-out ${
                        isBlockedShake ? 'animate-blocked-shake' : ''
                      } ${isUnscrewing ? 'animate-unscrew-head pointer-events-none' : ''} ${
                        isFree && !isUnscrewing ? 'hover:scale-110 active:scale-95' : ''
                      } ${!isFree && !isUnscrewing ? 'opacity-78' : ''}`}
                      style={
                        {
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          width: sizePx + hitPadPx,
                          height: sizePx + hitPadPx,
                          zIndex: isUnscrewing ? 45 : screw.layer * 10 + (isFree ? 5 : 1),
                          '--unscrew-ms': `${unscrewMs}ms`,
                          filter: isFree || isUnscrewing || isPreviewActive
                            ? 'none'
                            : 'brightness(0.84) saturate(0.82)',
                        } as React.CSSProperties
                      }
                    >
                      {/* Subtle ring showing free screw with matching open case (only when enabled in Settings) */}
                      {glowingScrews && isFree && hasMatchingOpenCase && !isHint && !isUnscrewing && (
                        <span className="absolute inset-0 rounded-full border-[3px] border-white/90 pointer-events-none animate-screw-pulse" />
                      )}

                      {/* Bright Hint Ring */}
                      {isHint && !isUnscrewing && (
                        <span className="absolute inset-[-4px] rounded-full border-[4px] border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.95)] pointer-events-none animate-hint-glow" />
                      )}

                      {/* Crisp contrasting washer socket ring so screw pops sharply off painted wood */}
                      <div
                        className="rounded-full p-[2.5px] flex items-center justify-center"
                        style={{
                          background: isUnscrewing
                            ? 'rgba(255,250,235,0.92)'
                            : isFree
                            ? 'rgba(255,252,245,0.82)'
                            : 'rgba(38,20,8,0.42)',
                          boxShadow: isUnscrewing
                            ? '0 10px 18px rgba(32,14,4,0.52)'
                            : isFree
                            ? '0 0 0 1.5px rgba(48,24,8,0.55), 0 4px 10px rgba(32,14,4,0.45)'
                            : 'inset 0 2px 4px rgba(0,0,0,0.48)',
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

                    {/* Animated miniature wooden screwdriver twisting the screw out */}
                    {isUnscrewing && (
                      <div
                        className="pointer-events-none absolute animate-screwdriver-engage"
                        style={
                          {
                            left: `${leftPct}%`,
                            top: `${topPct}%`,
                            zIndex: 55,
                            '--unscrew-ms': `${unscrewMs}ms`,
                          } as React.CSSProperties
                        }
                      >
                        <MiniScrewdriver size={Math.max(40, Math.round(sizePx * 1.18))} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

              {/* Flying Screws Parabolic Arc Effect with Tilted Threaded Shank */}
              {flyingScrews.map((f) => {
                const flySize = Math.max(28, Math.round(42 * boardScale));
                return (
                  <div
                    key={f.id}
                    className="pointer-events-none absolute z-50 animate-screw-fly-arc flex flex-col items-center"
                    style={
                      {
                        left: `${f.fromX}%`,
                        top: `${f.fromY}%`,
                        '--fx': `${f.dxPx}px`,
                        '--fy': `${f.dyPx}px`,
                      } as React.CSSProperties
                    }
                  >
                    <ScrewToken
                      color={f.screw.color}
                      size={flySize}
                      special={f.screw.special}
                      showSymbol={showSymbols}
                    />
                    <div className="-mt-1.5">
                      <ScrewThreadedShank
                        width={Math.max(11, Math.round(flySize * 0.34))}
                        height={Math.max(16, Math.round(flySize * 0.52))}
                      />
                    </div>
                  </div>
                );
              })}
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
