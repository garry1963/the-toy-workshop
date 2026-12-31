import React from 'react';
import {
  Award,
  Coins,
  FolderOpen,
  Gift,
  Infinity as InfinityIcon,
  Map,
  Play,
  Settings,
  Sliders,
  Trophy,
} from 'lucide-react';
import { getClaimableGoalCount } from '../game/GoalsManager';
import { SaveData } from '../game/types';

const MENU_HERO_SRC = '/src/assets/images/menu_workshop_hero_1798735650917.jpg';

interface MainMenuProps {
  save: SaveData;
  dailyCompletedToday: boolean;
  onPlayContinue: () => void;
  onOpenLevels: () => void;
  onOpenCollection: () => void;
  onOpenChallenges: () => void;
  onOpenGoals: () => void;
  onOpenGenerator: () => void;
  onOpenBank: () => void;
  onOpenEndless: () => void;
  onOpenSettings: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  save,
  dailyCompletedToday,
  onPlayContinue,
  onOpenLevels,
  onOpenCollection,
  onOpenChallenges,
  onOpenGoals,
  onOpenGenerator,
  onOpenBank,
  onOpenEndless,
  onOpenSettings,
}) => {
  const completedCount = Object.keys(save.completedLevels).length;
  const hasProgress = completedCount > 0 || save.currentLevel > 1;
  const claimableGoals = getClaimableGoalCount(save);

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#5e3a1f]">
      <img
        src={MENU_HERO_SRC}
        alt="Sunlit wooden toy workshop bench"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(48,25,10,0.74) 0%, rgba(58,31,12,0.48) 52%, rgba(48,25,10,0.72) 100%)',
        }}
      />

      {/* Top right coin & settings strip */}
      <div className="absolute top-3 right-4 flex items-center gap-2 z-20">
        <div className="flex items-center gap-1.5 bg-[#4a2c16]/90 text-[#ffe175] px-3 py-1.5 rounded-xl border border-[#b8834d] shadow-lg">
          <Coins className="w-4 h-4" />
          <span className="font-display font-bold text-base tabular-nums leading-none">
            {save.coins}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className="wood-btn w-10 h-10 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] flex items-center justify-center"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="relative z-10 w-full max-w-[1220px] px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        {/* Left Title Block */}
        <div className="md:col-span-5 flex flex-col items-start text-left gap-3.5">
          <span className="text-xs sm:text-sm font-extrabold tracking-wide text-[#ffe175] drop-shadow">
            {completedCount}/60 Levels · {save.unlockedToyIds.length}/24 Toys · {save.puzzleBank.length} Bank Puzzles
          </span>

          <h1
            className="font-display font-bold text-[#fffaf0] leading-[1.02] drop-shadow-[0_6px_14px_rgba(45,20,6,0.65)]"
            style={{ fontSize: 'clamp(2.3rem, 4.9vw, 3.85rem)', textWrap: 'balance' }}
          >
            The Toy Workshop
          </h1>
          <p className="font-display font-semibold text-[#f8dfb7] text-xl sm:text-2xl -mt-1.5 drop-shadow">
            Mystery Screw Puzzle
          </p>

          <p className="text-sm sm:text-base text-[#fdf3e1]/92 max-w-md leading-relaxed drop-shadow">
            Unscrew colourful wooden panels, sort every fastener into its matching case, complete daily, weekly, and timed challenges, and build your own puzzle bank.
          </p>

          <button
            type="button"
            onClick={onPlayContinue}
            className="wood-btn mt-1 min-h-[58px] px-8 rounded-2xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-[3px] border-[#965800] text-[#4a2c16] font-display font-bold text-xl sm:text-2xl flex items-center gap-3"
          >
            <Play className="w-6 h-6 fill-[#4a2c16]" />
            {hasProgress ? `Continue · Level ${save.currentLevel}` : 'Play Now'}
          </button>
        </div>

        {/* Right Mode Grid */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={onOpenLevels}
            className="wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#69b2ff] to-[#2f80ed] text-white flex items-center justify-center shadow">
              <Map className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Level Map
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c] tabular-nums">
              60 boards
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenChallenges}
            className="wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#fb9c55] to-[#e06514] text-white flex items-center justify-center shadow">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Challenges
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c]">
              {dailyCompletedToday ? 'Weekly & timed open' : 'Daily ready · Weekly & timed'}
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenGoals}
            className={`wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2 ${
              claimableGoals > 0 ? 'ring-4 ring-amber-400' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#d99100] text-[#4a2c16] flex items-center justify-center shadow">
                <Award className="w-5 h-5" />
              </div>
              {claimableGoals > 0 && (
                <span className="text-[11px] font-extrabold text-amber-900 tabular-nums">
                  {claimableGoals} ready
                </span>
              )}
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Goals
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c] tabular-nums">
              {save.claimedGoalIds.length} claimed rewards
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenCollection}
            className="wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#f287b8] to-[#dc3d88] text-white flex items-center justify-center shadow">
              <Gift className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Toy Box
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c] tabular-nums">
              {save.unlockedToyIds.length}/24 unlocked
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenGenerator}
            className="wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] text-white flex items-center justify-center shadow">
              <Sliders className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Generator
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c]">
              Build custom boards
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenBank}
            className="wood-btn wood-card rounded-2xl p-3.5 sm:p-4 text-left flex flex-col gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#49c9bf] to-[#0d9488] text-white flex items-center justify-center shadow">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
              Puzzle Bank
            </div>
            <div className="text-[11px] font-semibold text-[#7d522c] tabular-nums">
              {save.puzzleBank.length} saved boards
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenEndless}
            className="col-span-2 sm:col-span-3 wood-btn wood-card rounded-2xl px-4 py-3 text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#a985f5] to-[#7c4ce0] text-white flex items-center justify-center shadow shrink-0">
                <InfinityIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-[#4a2c16] text-base leading-tight">
                  Endless Workshop
                </div>
                <div className="text-[11px] font-semibold text-[#7d522c]">
                  Unlimited progressively harder boards generated on demand
                </div>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#5b21b6] tabular-nums shrink-0">
              Best: {save.endlessBestLevel}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
