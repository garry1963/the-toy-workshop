import React from 'react';
import {
  Clock,
  Coins,
  Eye,
  Home,
  Lightbulb,
  Magnet,
  Pause,
  Play,
  PlusSquare,
  RotateCcw,
  Settings,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { POWERUP_COSTS } from '../game/constants';
import { Difficulty, GameMode, PowerUpInventory } from '../game/types';

interface ControlsPanelProps {
  levelNumber: number;
  levelTitle: string;
  mode: GameMode;
  difficulty: Difficulty;
  coins: number;
  movesUsed: number;
  maxMoves?: number;
  timeLeftSeconds?: number | null;
  isPaused?: boolean;
  onTogglePause?: () => void;
  powerUps: PowerUpInventory;
  canUndo: boolean;
  canAddSlot: boolean;
  hintsDisabled: boolean;
  zoom: number;
  onZoomChange: (next: number) => void;
  onHint: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onExtraSlot: () => void;
  onMagnet: () => void;
  onPanelPreview: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'text-emerald-800',
  Normal: 'text-sky-800',
  Hard: 'text-orange-800',
  'Super Hard': 'text-rose-800',
};

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  levelNumber,
  levelTitle,
  mode,
  difficulty,
  coins,
  movesUsed,
  maxMoves,
  timeLeftSeconds,
  isPaused = false,
  onTogglePause,
  powerUps,
  canUndo,
  canAddSlot,
  hintsDisabled,
  zoom,
  onZoomChange,
  onHint,
  onUndo,
  onRestart,
  onExtraSlot,
  onMagnet,
  onPanelPreview,
  onOpenSettings,
  onGoHome,
}) => {
  const modeLabel =
    mode === 'daily'
      ? 'Daily'
      : mode === 'weekly'
      ? 'Weekly'
      : mode === 'timed'
      ? 'Timed'
      : mode === 'bank'
      ? 'Puzzle Bank'
      : mode === 'endless'
      ? `Endless ${levelNumber}`
      : mode === 'challenge'
      ? 'Trial'
      : `Level ${levelNumber}`;

  const hasTimer = typeof timeLeftSeconds === 'number';
  const lowTime = hasTimer && timeLeftSeconds <= 20;
  const formattedTime = hasTimer
    ? `${Math.floor(timeLeftSeconds / 60)}:${String(timeLeftSeconds % 60).padStart(2, '0')}`
    : '';

  const renderBadgeCount = (count: number, cost: number) =>
    count > 0 ? (
      <span className="text-[10px] font-extrabold tabular-nums text-[#fffaf0] bg-[#4a2c16]/85 px-1.5 py-0.5 rounded-md leading-none">
        {count}
      </span>
    ) : (
      <span className="text-[10px] font-extrabold tabular-nums text-[#78350f] bg-amber-300 px-1.5 py-0.5 rounded-md leading-none flex items-center gap-0.5">
        {cost}
      </span>
    );

  return (
    <aside
      className="flex flex-col justify-between gap-1.5 h-full w-full select-none overflow-y-auto overflow-x-hidden"
      aria-label="Level info and workshop controls"
    >
      {/* Top Info Card */}
      <div className="wood-card rounded-2xl p-1.5 sm:p-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="Main Menu"
            className="w-8 h-8 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16] transition-colors shrink-0"
          >
            <Home className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1 bg-[#4a2c16] text-[#ffe175] px-2 py-1 rounded-lg shadow-inner min-w-0">
            <Coins className="w-3.5 h-3.5 shrink-0" />
            <span className="font-display font-bold text-xs tabular-nums leading-none truncate">
              {coins}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="w-8 h-8 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16] transition-colors shrink-0"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="border-t border-[#d7b589] pt-1.5 px-0.5">
          <div className="flex items-baseline justify-between gap-1">
            <span className="font-display font-bold text-[#4a2c16] text-xs sm:text-sm leading-tight truncate">
              {modeLabel}
            </span>
            <span className={`text-[9.5px] font-extrabold shrink-0 ${DIFFICULTY_STYLES[difficulty]}`}>
              {difficulty}
            </span>
          </div>
          <div className="text-[10px] font-semibold text-[#7d522c] truncate mt-0.5">
            {maxMoves ? `${maxMoves - movesUsed} left` : `${movesUsed} moves`}
          </div>
        </div>

        {hasTimer && (
          <div
            className={`rounded-lg px-2 py-1 flex items-center justify-between gap-1 border ${
              lowTime
                ? 'bg-rose-100 border-rose-500 text-rose-800'
                : 'bg-[#4a2c16]/90 border-[#8f6033] text-[#ffe175]'
            }`}
          >
            <span className="flex items-center gap-1 font-display font-bold text-xs tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {formattedTime}
            </span>
            {onTogglePause && (
              <button
                type="button"
                onClick={onTogglePause}
                aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                className="w-6 h-6 rounded-md bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Action Power-ups Card */}
      <div className="wood-card rounded-2xl p-1.5 sm:p-2 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={onHint}
          disabled={hintsDisabled || (powerUps.hint <= 0 && coins < POWERUP_COSTS.hint)}
          className="wood-btn w-full min-h-[40px] sm:min-h-[42px] rounded-xl bg-gradient-to-b from-[#ffd447] to-[#eb9f0c] border-2 border-[#a86900] text-[#4a2c16] px-2 py-1.5 flex items-center justify-between gap-1"
        >
          <span className="flex items-center gap-1 font-display font-bold text-xs whitespace-nowrap">
            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
            Hint
          </span>
          {hintsDisabled ? (
            <span className="text-[9.5px] font-bold">Off</span>
          ) : (
            renderBadgeCount(powerUps.hint, POWERUP_COSTS.hint)
          )}
        </button>

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo || (powerUps.undo <= 0 && coins < POWERUP_COSTS.undo)}
          className="wood-btn w-full min-h-[40px] sm:min-h-[42px] rounded-xl bg-gradient-to-b from-[#69b2ff] to-[#2f80ed] border-2 border-[#1954a6] text-white px-2 py-1.5 flex items-center justify-between gap-1"
        >
          <span className="flex items-center gap-1 font-display font-bold text-xs whitespace-nowrap">
            <Undo2 className="w-3.5 h-3.5 shrink-0" />
            Undo
          </span>
          {renderBadgeCount(powerUps.undo, POWERUP_COSTS.undo)}
        </button>

        <button
          type="button"
          onClick={onExtraSlot}
          disabled={!canAddSlot || (powerUps.extraSlot <= 0 && coins < POWERUP_COSTS.extraSlot)}
          className="wood-btn w-full min-h-[40px] sm:min-h-[42px] rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white px-2 py-1.5 flex items-center justify-between gap-1"
        >
          <span className="flex items-center gap-1 font-display font-bold text-xs whitespace-nowrap">
            <PlusSquare className="w-3.5 h-3.5 shrink-0" />
            +1 Slot
          </span>
          {canAddSlot ? (
            renderBadgeCount(powerUps.extraSlot, POWERUP_COSTS.extraSlot)
          ) : (
            <span className="text-[9.5px] font-bold">Max</span>
          )}
        </button>

        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={onMagnet}
            disabled={powerUps.magnet <= 0 && coins < POWERUP_COSTS.magnet}
            className="wood-btn min-h-[40px] rounded-xl bg-gradient-to-b from-[#a985f5] to-[#7c4ce0] border-2 border-[#4d26a3] text-white px-1 py-1 flex flex-col items-center justify-center gap-0.5"
            title="Magnet: pull a matching screw into an open case"
          >
            <Magnet className="w-3.5 h-3.5 shrink-0" />
            {renderBadgeCount(powerUps.magnet, POWERUP_COSTS.magnet)}
          </button>

          <button
            type="button"
            onClick={onPanelPreview}
            disabled={powerUps.panelPreview <= 0 && coins < POWERUP_COSTS.panelPreview}
            className="wood-btn min-h-[40px] rounded-xl bg-gradient-to-b from-[#49c9bf] to-[#0d9488] border-2 border-[#085c55] text-white px-1 py-1 flex flex-col items-center justify-center gap-0.5"
            title="X-Ray: see beneath overlapping panels for 5s"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            {renderBadgeCount(powerUps.panelPreview, POWERUP_COSTS.panelPreview)}
          </button>
        </div>
      </div>

      {/* Board Zoom & Restart Footer Card */}
      <div className="wood-card rounded-2xl p-1.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(0.85, Number((zoom - 0.12).toFixed(2))))}
            aria-label="Zoom out board"
            className="flex-1 h-8 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16]"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-extrabold text-[#4a2c16] tabular-nums w-9 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(1.45, Number((zoom + 0.12).toFixed(2))))}
            aria-label="Zoom in board"
            className="flex-1 h-8 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16]"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onRestart}
          className="wood-btn w-full min-h-[38px] rounded-xl bg-gradient-to-b from-[#f0847d] to-[#d94b43] border-2 border-[#94251f] text-white font-display font-bold text-xs flex items-center justify-center gap-1 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
          Restart
        </button>
      </div>
    </aside>
  );
};
