import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Coins, Gift } from 'lucide-react';
import { POWERUP_LABELS, WORKSHOP_GOALS } from '../game/GoalsManager';
import { GoalCategory, GoalDefinition, SaveData } from '../game/types';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface GoalsScreenProps {
  save: SaveData;
  onClaimGoal: (goal: GoalDefinition) => void;
  onBack: () => void;
}

type GoalFilter = 'all' | 'ready' | GoalCategory;

export const GoalsScreen: React.FC<GoalsScreenProps> = ({ save, onClaimGoal, onBack }) => {
  const [filter, setFilter] = useState<GoalFilter>('all');

  const readyGoals = WORKSHOP_GOALS.filter(
    (g) => !save.claimedGoalIds.includes(g.id) && g.getProgress(save) >= g.target
  );

  const visibleGoals = WORKSHOP_GOALS.filter((g) => {
    if (filter === 'all') return true;
    if (filter === 'ready') {
      return !save.claimedGoalIds.includes(g.id) && g.getProgress(save) >= g.target;
    }
    return g.category === filter;
  }).sort((a, b) => {
    const aClaimed = save.claimedGoalIds.includes(a.id) ? 2 : a.getProgress(save) >= a.target ? 0 : 1;
    const bClaimed = save.claimedGoalIds.includes(b.id) ? 2 : b.getProgress(save) >= b.target ? 0 : 1;
    return aClaimed - bClaimed;
  });

  const claimedCount = save.claimedGoalIds.length;

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden bg-[#5e3a1f]">
      <img
        src={BACKDROP_SRC}
        alt="Workshop background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-[#4a2c16]/48" />

      <header className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#4a2c16]/90 border-b-2 border-[#a87440]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="wood-btn h-10 px-3.5 rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#edd5b0] border-2 border-[#a87440] text-[#4a2c16] font-display font-bold text-sm flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Menu
          </button>
          <h1 className="font-display font-bold text-[#fffaf0] text-lg sm:text-2xl whitespace-nowrap">
            Goals & Rewards
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold text-[#ffe175] tabular-nums shrink-0">
          <span>
            {claimedCount}/{WORKSHOP_GOALS.length} claimed
          </span>
          <span className="flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {save.coins}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-[1060px] mx-auto flex flex-col gap-4">
          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#38200f]/80 border border-[#8f6033]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'ready', label: `Ready (${readyGoals.length})` },
                  { id: 'workshop', label: 'Workshop' },
                  { id: 'challenges', label: 'Challenges' },
                  { id: 'mastery', label: 'Mastery' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-[#ffd54a] text-[#4a2c16]'
                      : 'text-[#f3dec0] hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {readyGoals.length > 0 && (
              <span className="text-xs font-extrabold text-[#ffe175] drop-shadow">
                {readyGoals.length} reward{readyGoals.length === 1 ? '' : 's'} ready to collect!
              </span>
            )}
          </div>

          {/* Goal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleGoals.map((goal) => {
              const progress = Math.min(goal.target, goal.getProgress(save));
              const pct = Math.round((progress / goal.target) * 100);
              const isClaimed = save.claimedGoalIds.includes(goal.id);
              const canClaim = !isClaimed && progress >= goal.target;

              const rewardText = goal.reward.powerUp
                ? `+${goal.reward.coins} coins · +${goal.reward.powerUpAmount || 1} ${POWERUP_LABELS[goal.reward.powerUp]}`
                : `+${goal.reward.coins} coins`;

              return (
                <div
                  key={goal.id}
                  className={`wood-card rounded-2xl p-4 flex items-center justify-between gap-4 transition-all ${
                    canClaim ? 'ring-4 ring-amber-400' : isClaimed ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display font-bold text-[#4a2c16] text-lg leading-tight truncate">
                        {goal.title}
                      </h2>
                      <span className="text-xs font-extrabold text-[#8a5d34] tabular-nums shrink-0">
                        {progress}/{goal.target}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-[#6e4624] leading-snug">
                      {goal.description}
                    </p>

                    <div className="h-2.5 rounded-full bg-[#4a2c16]/15 overflow-hidden mt-0.5">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: isClaimed
                            ? '#27a866'
                            : canClaim
                            ? '#f2b705'
                            : '#2f80ed',
                        }}
                      />
                    </div>

                    <div className="text-[11px] font-extrabold text-[#9a3412] tabular-nums">
                      Reward: {rewardText}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isClaimed ? (
                      <div className="w-24 h-11 rounded-xl bg-emerald-100 border border-emerald-400 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Claimed
                      </div>
                    ) : canClaim ? (
                      <button
                        type="button"
                        onClick={() => onClaimGoal(goal)}
                        className="wood-btn w-24 h-11 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <Gift className="w-4 h-4" />
                        Claim
                      </button>
                    ) : (
                      <div className="w-24 h-11 rounded-xl bg-[#ebd6b5] border border-[#c79d6c] text-[#7d522c] font-bold text-xs flex items-center justify-center tabular-nums">
                        {pct}%
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
};
