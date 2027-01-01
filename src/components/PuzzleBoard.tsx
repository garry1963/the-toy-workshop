import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  durationMs: number;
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

function getReleaseVars(anim: Panel['releaseAnim']): { x: string; y: string; r: string; s: string } {
  switch (anim) {
    case 'swing-left':
      return { x: '-110px', y: '500px', r: '-40deg', s: '0.86' };
    case 'swing-right':
      return { x: '110px', y: '500px', r: '40deg', s: '0.86' };
    case 'slide-left':
      return { x: '-600px', y: '50px', r: '-18deg', s: '0.9' };
    case 'slide-right':
      return { x: '600px', y: '50px', r: '18deg', s: '0.9' };
    case 'tumble':
      return { x: '40px', y: '540px', r: '76deg', s: '0.78' };
    case 'drop-down':
    default:
      return { x: '0px', y: '560px', r: '14deg', s: '0.88' };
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
  const outerRef = useRef<HTMLDivElement>(null);
  const [boardSize, setBoardSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [hiddenReleasedIds, setHiddenReleasedIds] = useState<Set<string>>(() => new Set());
  const prevReleasedRef = useRef<Set<string>>(new Set());
  const releaseTimersRef = useRef<Map<string, number>>(new Map());
  const toy = TOY_MAP[state.level.toyId] || TOY_MAP['train'];

  const unscrewMs =
    animationSpeed === 'fast' ? 130 : animationSpeed === 'slow' ? 320 : 200;
  const releaseMs =
    animationSpeed === 'fast' ? 240 : animationSpeed === 'slow' ? 520 : 350;
  const swingMs =
    animationSpeed === 'fast' ? 290 : animationSpeed === 'slow' ? 620 : 420;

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

  // Reset hidden released panels on level switch
  useEffect(() => {
    releaseTimersRef.current.forEach((id) => window.clearTimeout(id));
    releaseTimersRef.current.clear();
    const alreadyReleased = new Set(state.panels.filter((p) => p.released).map((p) => p.id));
    prevReleasedRef.current = alreadyReleased;
    setHiddenReleasedIds(alreadyReleased);
  }, [state.level.id]);

  // Clean up released panel DOM layers right after their GPU drop animation finishes
  useEffect(() => {
    const currentlyReleased = new Set(state.panels.filter((p) => p.released).map((p) => p.id));
    const newlyReleased: string[] = [];
    const restored: string[] = [];

    currentlyReleased.forEach((id) => {
      if (!prevReleasedRef.current.has(id)) newlyReleased.push(id);
    });
    prevReleasedRef.current.forEach((id) => {
      if (!currentlyReleased.has(id)) restored.push(id);
    });

    if (restored.length > 0) {
      restored.forEach((id) => {
        const pending = releaseTimersRef.current.get(id);
        if (pending !== undefined) {
          window.clearTimeout(pending);
          releaseTimersRef.current.delete(id);
        }
      });
      setHiddenReleasedIds((prev) => {
        const next = new Set(prev);
        restored.forEach((id) => next.delete(id));
        return next;
      });
    }

    newlyReleased.forEach((id) => {
      const existing = releaseTimersRef.current.get(id);
      if (existing !== undefined) window.clearTimeout(existing);
      const t = window.setTimeout(() => {
        releaseTimersRef.current.delete(id);
        setHiddenReleasedIds((prev) => {
          const next = new Set(prev);
          next.add(id);
          return next;
        });
      }, releaseMs + 40);
      releaseTimersRef.current.set(id, t);
    });

    prevReleasedRef.current = currentlyReleased;
  }, [state.panels, releaseMs]);

  useEffect(() => {
    const timers = releaseTimersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const isPreviewActive = state.panelPreviewUntil > Date.now();
  useEffect(() => {
    if (!isPreviewActive) return;
    const ms = Math.max(50, state.panelPreviewUntil - Date.now());
    const t = window.setTimeout(() => setPreviewTick((n) => n + 1), ms + 20);
    return () => window.clearTimeout(t);
  }, [state.panelPreviewUntil, isPreviewActive, previewTick]);

  const activePanelsCount = state.panels.filter((p) => !p.released).length;
  const totalPanelsCount = state.panels.length;
  const revealRatio = totalPanelsCount > 0 ? 1 - activePanelsCount / totalPanelsCount : 1;

  const innerBoardW = boardSize.w > 0 ? Math.max(200, boardSize.w - 12) : 860;
  const boardScale = innerBoardW / BOARD_WIDTH;

  // Map screws by id for O(1) lookup
  const screwMap = useMemo(() => {
    const map = new Map<string, Screw>();
    for (const s of state.screws) map.set(s.id, s);
    return map;
  }, [state.screws]);

  const sortedPanels = useMemo(
    () =>
      [...state.panels]
        .filter((p) => !(p.released && hiddenReleasedIds.has(p.id)))
        .sort((a, b) => a.layer - b.layer),
    [state.panels, hiddenReleasedIds]
  );

  const sortedScrews = useMemo(
    () => [...state.screws].filter((s) => !s.removed).sort((a, b) => a.layer - b.layer),
    [state.screws]
  );

  const openCaseColors = useMemo(() => {
    const set = new Set<string>();
    for (const c of state.cases) {
      if (c.status === 'open' && c.filled < c.capacity) set.add(c.color);
    }
    return set;
  }, [state.cases]);

  const dScale = Math.max(0.75, boardScale);
  const sawdustOffsets = useMemo<[number, number][]>(
    () => [
      [Math.round(-28 * dScale), Math.round(-16 * dScale)],
      [Math.round(26 * dScale), Math.round(-20 * dScale)],
      [Math.round(-30 * dScale), Math.round(12 * dScale)],
      [Math.round(28 * dScale), Math.round(14 * dScale)],
      [Math.round(-10 * dScale), Math.round(-30 * dScale)],
      [Math.round(12 * dScale), Math.round(26 * dScale)],
    ],
    [dScale]
  );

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
              transform: `scale(${zoom}) translateZ(0)`,
              transformOrigin: 'center center',
            }}
          >
            {/* Mystery Toy Reveal Layer beneath panels (no drop-shadow blur filter while scaling) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div
                className="w-[74%] h-[74%] transition-[transform,opacity] duration-350 ease-out flex items-center justify-center"
                style={{
                  transform: `translateZ(0) scale(${0.92 + revealRatio * 0.14})`,
                  opacity: state.status === 'won' ? 1 : 0.72 + revealRatio * 0.28,
                }}
              >
                <ToyArtwork toyId={toy.id} size="100%" className="w-full h-full" />
              </div>

              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] font-bold text-[#7c532e]/85 bg-[#fffaf0]/85 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                {activePanelsCount === 0
                  ? toy.name
                  : `Mystery Toy · ${Math.round(revealRatio * 100)}% revealed`}
              </div>
            </div>

            {/* Individual GPU-Isolated Panel Layers (stacking context zIndex: 1 keeps screws cleanly on top) */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
              {sortedPanels.map((panel) => {
                const pathD = getPanelShapePath(panel.shape, panel.width, panel.height);
                const isReleased = panel.released;
                const pivotScrew =
                  !isReleased && panel.pivotScrewId
                    ? screwMap.get(panel.pivotScrewId)
                    : undefined;
                const hasPivot = Boolean(pivotScrew && !pivotScrew.removed);
                const hasSwingAnim = Boolean(
                  hasPivot && panel.swingDeltaDeg && Math.abs(panel.swingDeltaDeg) >= 5 && panel.swingSeq
                );
                const swingFrom = -(panel.swingDeltaDeg || 0);
                const rel = getReleaseVars(panel.releaseAnim);

                const originX = hasPivot && pivotScrew
                  ? (pivotScrew.x / BOARD_WIDTH) * 100
                  : (panel.x / BOARD_WIDTH) * 100;
                const originY = hasPivot && pivotScrew
                  ? (pivotScrew.y / BOARD_HEIGHT) * 100
                  : (panel.y / BOARD_HEIGHT) * 100;

                const layerClass = isReleased
                  ? 'animate-panel-release'
                  : hasSwingAnim
                  ? 'animate-panel-swing'
                  : '';

                const layerStyle: React.CSSProperties = {
                  zIndex: panel.layer,
                  opacity: isReleased ? undefined : isPreviewActive ? 0.36 : 1,
                  transformOrigin: `${originX}% ${originY}%`,
                  transition: isReleased ? undefined : 'opacity 180ms ease-out',
                  ...(isReleased
                    ? {
                        '--rel-x': rel.x,
                        '--rel-y': rel.y,
                        '--rel-r': rel.r,
                        '--rel-s': rel.s,
                        '--rel-ms': `${releaseMs}ms`,
                      }
                    : hasSwingAnim
                    ? {
                        '--swing-0': `${swingFrom.toFixed(2)}deg`,
                        '--swing-1': `${(swingFrom * -0.22).toFixed(2)}deg`,
                        '--swing-2': `${(swingFrom * 0.08).toFixed(2)}deg`,
                        '--swing-3': `${(swingFrom * -0.025).toFixed(2)}deg`,
                        '--swing-ms': `${swingMs}ms`,
                      }
                    : {}),
                } as React.CSSProperties;

                // Subtle inline wood grain arcs scaled to panel width (avoids SVG <pattern> raster cost)
                const grainHalf = panel.width * 0.38;

                return (
                  <div
                    key={panel.id}
                    className="absolute inset-0 pointer-events-none"
                    style={{ zIndex: panel.layer }}
                  >
                    <div
                      key={hasSwingAnim ? `swing-${panel.swingSeq}` : isReleased ? 'released' : 'idle'}
                      className={`absolute inset-0 ${layerClass}`}
                      style={layerStyle}
                    >
                      <svg
                        viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
                        className="w-full h-full block overflow-visible"
                        aria-hidden="true"
                      >
                        <g transform={`translate(${panel.x}, ${panel.y}) rotate(${panel.rotation})`}>
                          {/* Crisp vector drop shadows (zero blur filter overhead) */}
                          {!isReleased && (
                            <>
                              <path
                                d={pathD}
                                fill="rgba(52, 26, 8, 0.14)"
                                transform="translate(0, 16) scale(1.014)"
                              />
                              <path
                                d={pathD}
                                fill="rgba(52, 26, 8, 0.24)"
                                transform="translate(0, 11)"
                              />
                            </>
                          )}

                          {/* Extruded 2.5D wooden thickness bevel */}
                          <path d={pathD} fill={panel.strokeColor} transform="translate(0, 8)" />

                          {/* Painted wood top face */}
                          <path
                            d={pathD}
                            fill={panel.color}
                            stroke={panel.isLockPanel ? '#f59e0b' : panel.strokeColor}
                            strokeWidth={panel.isLockPanel ? 6 : 3.5}
                          />

                          {/* Lightweight vector wood grain lines */}
                          <path
                            d={`M ${-grainHalf} ${-panel.height * 0.22} Q 0 ${-panel.height * 0.26} ${grainHalf} ${-panel.height * 0.2} M ${-grainHalf} 0 Q 0 ${panel.height * 0.04} ${grainHalf} ${-panel.height * 0.02} M ${-grainHalf} ${panel.height * 0.22} Q 0 ${panel.height * 0.18} ${grainHalf} ${panel.height * 0.24}`}
                            stroke="#4a2c16"
                            strokeWidth="2"
                            strokeOpacity="0.09"
                            strokeLinecap="round"
                            fill="none"
                          />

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
                            <g>
                              <circle r="19" fill="#fef3c7" stroke="#b45309" strokeWidth="3" />
                              <path
                                d="M-6 2a5 5 0 1 1 5-5c0 .7-.1 1.3-.4 1.8L7 7l-2.5 2.5-2.2-2.2-2.2 2.2-2-2 1.8-1.8-.4-.5Z"
                                fill="#d97706"
                                transform="rotate(-15)"
                              />
                            </g>
                          )}

                          {/* Counter-sunk drilled wood holes locked to panel local coordinates */}
                          {panel.screwIds.map((sid) => {
                            const sc = screwMap.get(sid);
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
                      </svg>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Screw Hit-Targets Layer (static centered anchors prevent double-translate jump!) */}
            <div className="absolute inset-0" style={{ zIndex: 2 }}>
              {sortedScrews.map((screw) => {
                const leftPct = (screw.x / BOARD_WIDTH) * 100;
                const topPct = (screw.y / BOARD_HEIGHT) * 100;
                const isHint = state.hintScrewId === screw.id;
                const isBlockedShake = blockedScrewId === screw.id;
                const isUnscrewing = unscrewingId === screw.id;
                const isFree = screw.accessible;
                const hasMatchingOpenCase = openCaseColors.has(screw.color);
                const sizePx = Math.max(26, Math.round(screw.radius * 2 * boardScale));
                const hitPadPx = Math.max(6, Math.round(sizePx * 0.22));

                return (
                  <div
                    key={screw.id}
                    className="absolute"
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: sizePx + hitPadPx,
                      height: sizePx + hitPadPx,
                      transform: 'translate(-50%, -50%)',
                      zIndex: isUnscrewing ? 90 : screw.layer * 10 + (isFree ? 5 : 1),
                    }}
                  >
                    {/* Detached cast shadow lifting away on panel */}
                    {isUnscrewing && (
                      <div
                        className="pointer-events-none absolute left-1/2 top-1/2 rounded-full animate-unscrew-shadow"
                        style={
                          {
                            width: sizePx * 1.15,
                            height: sizePx * 1.15,
                            marginLeft: -(sizePx * 1.15) / 2,
                            marginTop: -(sizePx * 1.15) / 2,
                            background:
                              'radial-gradient(circle, rgba(36,18,5,0.52) 0%, rgba(36,18,5,0.22) 55%, rgba(36,18,5,0) 78%)',
                            '--unscrew-ms': `${unscrewMs}ms`,
                          } as React.CSSProperties
                        }
                      />
                    )}

                    {/* Warm sawdust flecks */}
                    {isUnscrewing &&
                      sawdustOffsets.map(([sx, sy], i) => {
                        const w = i % 2 === 0 ? Math.max(4, Math.round(6 * dScale)) : Math.max(3, Math.round(4 * dScale));
                        return (
                          <span
                            key={`dust-${i}`}
                            className="pointer-events-none absolute left-1/2 top-1/2 rounded-full bg-[#f0cf99] animate-sawdust"
                            style={
                              {
                                width: w,
                                height: w,
                                marginLeft: -w / 2,
                                marginTop: -w / 2,
                                '--sx': `${sx}px`,
                                '--sy': `${sy}px`,
                                '--unscrew-ms': `${unscrewMs}ms`,
                              } as React.CSSProperties
                            }
                          />
                        );
                      })}

                    {/* Exposed threaded steel shank rising as screw spins out */}
                    {isUnscrewing && (() => {
                      const sw = Math.max(12, Math.round(sizePx * 0.34));
                      const sh = Math.max(20, Math.round(sizePx * 0.56));
                      return (
                        <div
                          className="pointer-events-none absolute left-1/2 top-1/2 animate-unscrew-shank"
                          style={
                            {
                              marginLeft: -sw / 2,
                              marginTop: -4,
                              '--unscrew-ms': `${unscrewMs}ms`,
                            } as React.CSSProperties
                          }
                        >
                          <ScrewThreadedShank width={sw} height={sh} />
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => onTapScrew(screw.id)}
                      aria-label={`${screw.color} screw ${isFree ? 'free' : 'blocked'}`}
                      className={`relative w-full h-full rounded-full flex items-center justify-center ${
                        isBlockedShake ? 'animate-blocked-shake' : ''
                      } ${isUnscrewing ? 'animate-unscrew-head pointer-events-none' : ''} ${
                        isFree && !isUnscrewing
                          ? 'transition-transform duration-100 ease-out hover:scale-108 active:scale-94'
                          : ''
                      }`}
                      style={
                        {
                          opacity: isFree || isUnscrewing || isPreviewActive ? 1 : 0.72,
                          '--unscrew-ms': `${unscrewMs}ms`,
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

                      {/* Crisp contrasting washer socket ring */}
                      <div
                        className="rounded-full p-[2.5px] flex items-center justify-center"
                        style={{
                          background: isUnscrewing
                            ? 'rgba(255,250,235,0.92)'
                            : isFree
                            ? 'rgba(255,252,245,0.84)'
                            : 'rgba(38,20,8,0.52)',
                          boxShadow: isUnscrewing
                            ? '0 8px 14px rgba(32,14,4,0.48)'
                            : isFree
                            ? '0 0 0 1.5px rgba(48,24,8,0.55), 0 3px 8px rgba(32,14,4,0.42)'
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
                    {isUnscrewing && (() => {
                      const dSize = Math.max(40, Math.round(sizePx * 1.18));
                      const dw = dSize * 0.56;
                      const dh = dSize * 1.45;
                      return (
                        <div
                          className="pointer-events-none absolute left-1/2 top-1/2 animate-screwdriver-engage"
                          style={
                            {
                              marginLeft: -dw / 2,
                              marginTop: -dh + 4,
                              zIndex: 5,
                              '--unscrew-ms': `${unscrewMs}ms`,
                            } as React.CSSProperties
                          }
                        >
                          <MiniScrewdriver size={dSize} />
                        </div>
                      );
                    })()}
                  </div>
                );
              })}

              {/* Flying Screws Split X/Y Smooth Parabolic Arc */}
              {flyingScrews.map((f) => {
                const flySize = Math.max(28, Math.round(42 * boardScale));
                const peakY = Math.min(0, f.dyPx) - Math.round(52 * dScale);
                return (
                  <div
                    key={f.id}
                    className="pointer-events-none absolute z-[120]"
                    style={{
                      left: `${f.fromX}%`,
                      top: `${f.fromY}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <div
                      className="animate-screw-fly-x"
                      style={
                        {
                          '--fx': `${f.dxPx}px`,
                          '--fly-ms': `${f.durationMs}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <div
                        className="animate-screw-fly-y"
                        style={
                          {
                            '--fy': `${f.dyPx}px`,
                            '--fy-peak': `${peakY}px`,
                            '--fly-ms': `${f.durationMs}ms`,
                          } as React.CSSProperties
                        }
                      >
                        <div
                          className="animate-screw-fly-spin flex flex-col items-center"
                          style={{ '--fly-ms': `${f.durationMs}ms` } as React.CSSProperties}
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
                      </div>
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
