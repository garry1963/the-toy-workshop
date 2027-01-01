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

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Easy: 'text-emerald-800',
  Normal: 'text-sky-800',
  Hard: 'text-orange-800',
  'Super Hard': 'text-rose-800',
};

interface LevelInfoCardProps {
  levelNumber: number;
  mode: GameMode;
  difficulty: Difficulty;
  coins: number;
  movesUsed: number;
  maxMoves?: number;
  timeLeftSeconds?: number | null;
  isPaused?: boolean;
  onTogglePause?: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
}

export const LevelInfoCard: React.FC<LevelInfoCardProps> = ({
  levelNumber,
  mode,
  difficulty,
  coins,
  movesUsed,
  maxMoves,
  timeLeftSeconds,
  isPaused = false,
  onTogglePause,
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
      ? 'Bank'
      : mode === 'endless'
      ? `Endless ${levelNumber}`
      : mode === 'challenge'
      ? 'Trial'
      : `Lvl ${levelNumber}`;

  const hasTimer = typeof timeLeftSeconds === 'number';
  const lowTime = hasTimer && timeLeftSeconds <= 20;
  const formattedTime = hasTimer
    ? `${Math.floor(timeLeftSeconds / 60)}:${String(timeLeftSeconds % 60).padStart(2, '0')}`
    : '';

  return (
    <div className="wood-card rounded-2xl px-2 py-1.5 flex items-center gap-1.5 sm:gap-2 shrink-0 select-none">
      <button
        type="button"
        onClick={onGoHome}
        aria-label="Main Menu"
        className="w-9 h-9 rounded-xl bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16] transition-colors shrink-0"
      >
        <Home className="w-4 h-4" />
      </button>

      <div className="flex flex-col leading-tight min-w-0 pr-0.5">
        <div className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="font-display font-bold text-[#4a2c16] text-xs sm:text-sm">
            {modeLabel}
          </span>
          <span className={`text-[9.5px] font-extrabold ${DIFFICULTY_STYLES[difficulty]}`}>
            {difficulty}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-[#7d522c] tabular-nums whitespace-nowrap">
          {maxMoves ? `${maxMoves - movesUsed} left` : `${movesUsed} moves`}
        </span>
      </div>

      {hasTimer && (
        <div
          className={`rounded-lg px-2 py-1 flex items-center gap-1 border shrink-0 ${
            lowTime
              ? 'bg-rose-100 border-rose-500 text-rose-800'
              : 'bg-[#4a2c16]/90 border-[#8f6033] text-[#ffe175]'
          }`}
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span className="font-display font-bold text-xs tabular-nums whitespace-nowrap">
            {formattedTime}
          </span>
          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
              className="w-5 h-5 rounded bg-white/20 hover:bg-white/30 flex items-center justify-center ml-0.5"
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            </button>
          )}
        </div>
      )}

      <div className="flex items-center gap-1 bg-[#4a2c16] text-[#ffe175] px-2 py-1.5 rounded-xl shadow-inner shrink-0">
        <Coins className="w-3.5 h-3.5 shrink-0" />
        <span className="font-display font-bold text-xs tabular-nums leading-none">
          {coins}
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenSettings}
        aria-label="Settings"
        className="w-9 h-9 rounded-xl bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16] transition-colors shrink-0"
      >
        <Settings className="w-4 h-4" />
      </button>
    </div>
  );
};

interface HintsPowerUpsCardProps {
  coins: number;
  powerUps: PowerUpInventory;
  canUndo: boolean;
  canAddSlot: boolean;
  hintsDisabled: boolean;
  onHint: () => void;
  onUndo: () => void;
  onExtraSlot: () => void;
  onMagnet: () => void;
  onPanelPreview: () => void;
}

export const HintsPowerUpsCard: React.FC<HintsPowerUpsCardProps> = ({
  coins,
  powerUps,
  canUndo,
  canAddSlot,
  hintsDisabled,
  onHint,
  onUndo,
  onExtraSlot,
  onMagnet,
  onPanelPreview,
}) => {
  const renderCount = (count: number, cost: number) =>
    count > 0 ? (
      <span className="text-[9.5px] font-extrabold tabular-nums text-[#fffaf0] bg-[#4a2c16]/85 px-1.5 py-0.5 rounded leading-none">
        {count}
      </span>
    ) : (
      <span className="text-[9.5px] font-extrabold tabular-nums text-[#78350f] bg-amber-300 px-1.5 py-0.5 rounded leading-none">
        {cost}
      </span>
    );

  return (
    <div className="wood-card rounded-2xl px-2 py-1.5 flex items-center gap-1.5 shrink-0 select-none">
      <button
        type="button"
        onClick={onHint}
        disabled={hintsDisabled || (powerUps.hint <= 0 && coins < POWERUP_COSTS.hint)}
        className="wood-btn h-9 px-2 sm:px-2.5 rounded-xl bg-gradient-to-b from-[#ffd447] to-[#eb9f0c] border-2 border-[#a86900] text-[#4a2c16] flex items-center gap-1 whitespace-nowrap"
        title="Hint: highlight a helpful screw"
      >
        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
        <span className="font-display font-bold text-xs hidden sm:inline">Hint</span>
        {hintsDisabled ? (
          <span className="text-[9px] font-bold">Off</span>
        ) : (
          renderCount(powerUps.hint, POWERUP_COSTS.hint)
        )}
      </button>

      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo || (powerUps.undo <= 0 && coins < POWERUP_COSTS.undo)}
        className="wood-btn h-9 px-2 sm:px-2.5 rounded-xl bg-gradient-to-b from-[#69b2ff] to-[#2f80ed] border-2 border-[#1954a6] text-white flex items-center gap-1 whitespace-nowrap"
        title="Undo last move"
      >
        <Undo2 className="w-3.5 h-3.5 shrink-0" />
        <span className="font-display font-bold text-xs hidden sm:inline">Undo</span>
        {renderCount(powerUps.undo, POWERUP_COSTS.undo)}
      </button>

      <button
        type="button"
        onClick={onExtraSlot}
        disabled={!canAddSlot || (powerUps.extraSlot <= 0 && coins < POWERUP_COSTS.extraSlot)}
        className="wood-btn h-9 px-2 sm:px-2.5 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white flex items-center gap-1 whitespace-nowrap"
        title="Add 1 extra storage tray slot"
      >
        <PlusSquare className="w-3.5 h-3.5 shrink-0" />
        <span className="font-display font-bold text-xs hidden md:inline">+Slot</span>
        {canAddSlot ? (
          renderCount(powerUps.extraSlot, POWERUP_COSTS.extraSlot)
        ) : (
          <span className="text-[9px] font-bold">Max</span>
        )}
      </button>

      <button
        type="button"
        onClick={onMagnet}
        disabled={powerUps.magnet <= 0 && coins < POWERUP_COSTS.magnet}
        className="wood-btn h-9 px-2 rounded-xl bg-gradient-to-b from-[#a985f5] to-[#7c4ce0] border-2 border-[#4d26a3] text-white flex items-center gap-1 whitespace-nowrap"
        title="Magnet: pull a matching screw into an open case"
      >
        <Magnet className="w-3.5 h-3.5 shrink-0" />
        {renderCount(powerUps.magnet, POWERUP_COSTS.magnet)}
      </button>

      <button
        type="button"
        onClick={onPanelPreview}
        disabled={powerUps.panelPreview <= 0 && coins < POWERUP_COSTS.panelPreview}
        className="wood-btn h-9 px-2 rounded-xl bg-gradient-to-b from-[#49c9bf] to-[#0d9488] border-2 border-[#085c55] text-white flex items-center gap-1 whitespace-nowrap"
        title="X-Ray: see beneath overlapping panels for 5s"
      >
        <Eye className="w-3.5 h-3.5 shrink-0" />
        {renderCount(powerUps.panelPreview, POWERUP_COSTS.panelPreview)}
      </button>
    </div>
  );
};

interface ZoomRestartCardProps {
  zoom: number;
  onZoomChange: (next: number) => void;
  onRestart: () => void;
}

export const ZoomRestartCard: React.FC<ZoomRestartCardProps> = ({
  zoom,
  onZoomChange,
  onRestart,
}) => (
  <div className="wood-card rounded-2xl px-2 py-1.5 flex items-center gap-1.5 shrink-0 select-none">
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        onClick={() => onZoomChange(Math.max(0.85, Number((zoom - 0.12).toFixed(2))))}
        aria-label="Zoom out board"
        className="w-7 h-9 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16]"
      >
        <ZoomOut className="w-3.5 h-3.5" />
      </button>
      <span className="text-[10px] font-extrabold text-[#4a2c16] tabular-nums w-8 text-center">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        onClick={() => onZoomChange(Math.min(1.45, Number((zoom + 0.12).toFixed(2))))}
        aria-label="Zoom in board"
        className="w-7 h-9 rounded-lg bg-[#ebd6b5] hover:bg-[#e1c498] border border-[#b8834d] flex items-center justify-center text-[#4a2c16]"
      >
        <ZoomIn className="w-3.5 h-3.5" />
      </button>
    </div>

    <button
      type="button"
      onClick={onRestart}
      className="wood-btn h-9 px-2.5 sm:px-3 rounded-xl bg-gradient-to-b from-[#f0847d] to-[#d94b43] border-2 border-[#94251f] text-white font-display font-bold text-xs flex items-center gap-1 whitespace-nowrap"
    >
      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
      Restart
    </button>
  </div>
);
