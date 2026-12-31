import React, { useState } from 'react';
import { ArrowLeft, Coins, Lock, Star } from 'lucide-react';
import { ADVENTURE_LEVELS } from '../game/LevelManager';
import { TOY_MAP } from '../game/toys';
import { Difficulty, SaveData } from '../game/types';
import { ToyArtwork } from './ToyArtwork';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface LevelSelectProps {
  save: SaveData;
  onSelectLevel: (levelNumber: number) => void;
  onBack: () => void;
}

const DIFF_META: Record<Difficulty, { bg: string; text: string; border: string }> = {
  Easy: { bg: '#d9f5e6', text: '#166534', border: '#27a866' },
  Normal: { bg: '#dceeff', text: '#1e40af', border: '#2f80ed' },
  Hard: { bg: '#fde9d4', text: '#9a3412', border: '#f97316' },
  'Super Hard': { bg: '#fbdce0', text: '#9f1239', border: '#e84855' },
};

export const LevelSelect: React.FC<LevelSelectProps> = ({ save, onSelectLevel, onBack }) => {
  const [filter, setFilter] = useState<'All' | Difficulty>('All');

  const levels = ADVENTURE_LEVELS.filter((l) => filter === 'All' || l.difficulty === filter);
  const totalStars = Object.values(save.completedLevels).reduce((sum, r) => sum + r.stars, 0);

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#5e3a1f]">
      <img
        src={BACKDROP_SRC}
        alt="Workshop background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-[#4a2c16]/45" />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-3.5 bg-[#4a2c16]/85 border-b-2 border-[#a87440]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <h1 className="font-display font-bold text-[#fffaf0] text-xl sm:text-2xl whitespace-nowrap">
            Workshop Level Map
          </h1>
        </div>

        {/* Interactive Difficulty Filter Segmented Control */}
        <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-[#38200f]/80 border border-[#8f6033]">
          {(['All', 'Easy', 'Normal', 'Hard', 'Super Hard'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setFilter(tier)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                filter === tier
                  ? 'bg-[#ffd54a] text-[#4a2c16]'
                  : 'text-[#f3dec0] hover:text-white'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-sm font-bold text-[#ffe175] tabular-nums shrink-0">
          <span className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-[#ffe175]" />
            {totalStars}/180
          </span>
          <span className="flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {save.coins}
          </span>
        </div>
      </header>

      {/* Scrollable Winding Level Grid */}
      <main className="relative z-10 flex-1 overflow-y-auto px-5 py-6">
        <div className="max-w-[1160px] mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {levels.map((level) => {
            const record = save.completedLevels[level.number];
            const isCompleted = Boolean(record);
            const isUnlocked = level.number <= save.highestUnlockedLevel || isCompleted;
            const isCurrent = level.number === save.currentLevel;
            const toy = TOY_MAP[level.toyId] || TOY_MAP['train'];
            const dm = DIFF_META[level.difficulty];

            return (
              <button
                key={level.id}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(level.number)}
                className={`relative rounded-2xl p-3 flex flex-col items-center gap-1.5 transition-all text-center ${
                  isUnlocked
                    ? 'wood-btn cursor-pointer hover:scale-[1.03]'
                    : 'opacity-70 cursor-not-allowed'
                } ${isCurrent ? 'ring-4 ring-amber-400' : ''}`}
                style={{
                  background: isUnlocked
                    ? `linear-gradient(180deg, #fffaf0 0%, ${dm.bg} 100%)`
                    : 'linear-gradient(180deg, #a68c72 0%, #7c624a 100%)',
                  border: `2.5px solid ${isUnlocked ? dm.border : '#59422e'}`,
                }}
              >
                <div className="w-full flex items-center justify-between text-xs font-extrabold">
                  <span className="font-display text-base text-[#4a2c16] tabular-nums">
                    {level.number}
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: isUnlocked ? dm.text : '#f3e7d8' }}
                  >
                    {level.difficulty}
                  </span>
                </div>

                {/* Toy Reward Preview */}
                <div className="w-16 h-16 flex items-center justify-center">
                  {isUnlocked ? (
                    <ToyArtwork
                      toyId={toy.id}
                      size={58}
                      silhouette={!isCompleted && !save.unlockedToyIds.includes(toy.id)}
                    />
                  ) : (
                    <Lock className="w-7 h-7 text-[#fffaf0]/80" />
                  )}
                </div>

                {/* Stars Row */}
                <div className="flex items-center gap-0.5 h-4">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${
                        record && record.stars >= n
                          ? 'text-amber-500 fill-amber-400'
                          : 'text-[#8a6a4a]/35'
                      }`}
                    />
                  ))}
                </div>

                <div className="text-[11px] font-bold text-[#5d3d20] truncate w-full">
                  {isCompleted ? toy.name : isCurrent ? 'Current' : isUnlocked ? 'Ready' : 'Locked'}
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
