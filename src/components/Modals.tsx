import React from 'react';
import { ArrowRight, Coins, Gift, PlusSquare, RotateCcw, Star, Undo2 } from 'lucide-react';
import { POWERUP_COSTS } from '../game/constants';
import { TOY_MAP } from '../game/toys';
import { GameState, PowerUpInventory } from '../game/types';
import { ToyArtwork } from './ToyArtwork';

interface VictoryModalProps {
  state: GameState;
  onContinue: () => void;
  onOpenCollection: () => void;
}

const CONFETTI_COLORS = ['#e84855', '#2f80ed', '#27a866', '#f2b705', '#8b5cf6', '#ec4899'];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  state,
  onContinue,
  onOpenCollection,
}) => {
  const toy = TOY_MAP[state.level.toyId] || TOY_MAP['train'];

  return (
    <div className="fixed inset-0 z-50 bg-[#2e1808]/68 backdrop-blur-xs flex items-center justify-center p-4 overflow-hidden">
      {/* Gentle celebratory confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-sm"
            style={{
              left: `${(i * 4.3 + 2) % 98}%`,
              top: '-16px',
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animation: `confettiFall ${2.2 + (i % 5) * 0.35}s linear ${(i % 6) * 0.12}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="wood-card animate-pop-in relative z-10 rounded-3xl p-6 max-w-md w-full flex flex-col items-center text-center gap-3">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-9 h-9 transition-transform ${
                state.earnedStars >= n
                  ? 'text-amber-500 fill-amber-400 scale-105'
                  : 'text-[#b5946d]/40'
              }`}
            />
          ))}
        </div>

        <h2 className="font-display font-bold text-[#4a2c16] text-3xl leading-none">
          Toy Revealed!
        </h2>

        {/* Pop-out Toy Celebration */}
        <div className="animate-toy-pop my-1 flex flex-col items-center">
          <div className="w-44 h-44 flex items-center justify-center rounded-full bg-gradient-to-b from-[#fffaf0] to-[#f4dfb6] border-4 border-[#d9a667] shadow-lg">
            <ToyArtwork toyId={toy.id} size={156} />
          </div>
          <div className="font-display font-bold text-[#4a2c16] text-2xl mt-2">
            {toy.name}
          </div>
          <div className="text-xs font-bold text-[#8a5d34]">
            {state.unlockedNewToy ? 'Added to your Toy Collection' : 'Already in your collection'}
          </div>
        </div>

        <div className="flex items-center gap-2 bg-[#4a2c16] text-[#ffe175] px-5 py-2 rounded-2xl shadow-inner">
          <Coins className="w-5 h-5" />
          <span className="font-display font-bold text-xl tabular-nums">
            +{state.earnedCoins} coins
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
          <button
            type="button"
            onClick={onOpenCollection}
            className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#ebd4b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <Gift className="w-4 h-4" />
            Collection
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-base flex items-center justify-center gap-1.5"
          >
            Continue
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

interface FailModalProps {
  state: GameState;
  coins: number;
  powerUps: PowerUpInventory;
  onRetry: () => void;
  onUndo: () => void;
  onExtraSlot: () => void;
  onGoMenu: () => void;
}

export const FailModal: React.FC<FailModalProps> = ({
  state,
  coins,
  powerUps,
  onRetry,
  onUndo,
  onExtraSlot,
  onGoMenu,
}) => {
  const canAddSlot = state.storageCapacity < 6 && (powerUps.extraSlot > 0 || coins >= POWERUP_COSTS.extraSlot);
  const canUndo = state.undoStack.length > 0 && (powerUps.undo > 0 || coins >= POWERUP_COSTS.undo);

  return (
    <div className="fixed inset-0 z-50 bg-[#2e1808]/68 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="wood-card animate-pop-in rounded-3xl p-6 max-w-sm w-full flex flex-col items-center text-center gap-3.5">
        <h2 className="font-display font-bold text-[#9f1239] text-2xl sm:text-3xl leading-tight">
          Workshop Jam!
        </h2>
        <p className="text-sm font-semibold text-[#6e4624] leading-relaxed">
          {state.lossReason || 'No more open space in the storage tray.'}
        </p>

        <div className="flex flex-col gap-2 w-full mt-1">
          {canAddSlot && (
            <button
              type="button"
              onClick={onExtraSlot}
              className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white font-display font-bold text-sm flex items-center justify-center gap-2"
            >
              <PlusSquare className="w-4 h-4" />
              Add +1 Slot & Keep Playing
            </button>
          )}
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#69b2ff] to-[#2f80ed] border-2 border-[#1954a6] text-white font-display font-bold text-sm flex items-center justify-center gap-2"
            >
              <Undo2 className="w-4 h-4" />
              Undo Last Move
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className="wood-btn h-12 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-base flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Retry Level
          </button>
          <button
            type="button"
            onClick={onGoMenu}
            className="h-10 rounded-xl text-[#7d522c] hover:text-[#4a2c16] font-bold text-sm"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  );
};
