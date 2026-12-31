import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Play,
  Timer,
  Trophy,
} from 'lucide-react';
import { POWERUP_LABELS } from '../game/GoalsManager';
import {
  CHALLENGE_RULES,
  getDailyPuzzleLevel,
  getDailyResetLabel,
  getWeeklyPuzzleLevel,
  getWeeklyResetLabel,
  TIMED_PRESETS,
} from '../game/LevelManager';
import { TOY_MAP } from '../game/toys';
import { ChallengeRule, SaveData, TimedPreset } from '../game/types';
import { MiniBoardPreview } from './MiniBoardPreview';

const BACKDROP_SRC = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

type ChallengeTab = 'daily' | 'weekly' | 'timed' | 'trials';

interface ChallengeSelectProps {
  save: SaveData;
  onStartDaily: () => void;
  onStartWeekly: () => void;
  onStartTimed: (preset: TimedPreset) => void;
  onStartChallenge: (rule: ChallengeRule) => void;
  onBack: () => void;
}

export const ChallengeSelect: React.FC<ChallengeSelectProps> = ({
  save,
  onStartDaily,
  onStartWeekly,
  onStartTimed,
  onStartChallenge,
  onBack,
}) => {
  const [tab, setTab] = useState<ChallengeTab>('daily');

  const daily = getDailyPuzzleLevel();
  const weekly = getWeeklyPuzzleLevel();
  const dailyDone = save.dailyCompletedDates.includes(daily.dateKey);
  const weeklyDone = save.weeklyCompletedWeeks.includes(weekly.weekKey);
  const dailyToy = TOY_MAP[daily.level.toyId] || TOY_MAP['train'];
  const weeklyToy = TOY_MAP[weekly.level.toyId] || TOY_MAP['train'];

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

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
            Workshop Challenges
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold text-[#ffe175] tabular-nums shrink-0">
          {save.dailyStreak > 0 && (
            <span className="hidden sm:flex items-center gap-1 text-orange-300">
              <Flame className="w-4 h-4" />
              {save.dailyStreak}d streak
            </span>
          )}
          <span className="flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {save.coins}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 py-5">
        <div className="max-w-[1040px] mx-auto flex flex-col gap-5">
          {/* Interactive Tab Switcher */}
          <div className="grid grid-cols-4 gap-2 p-1.5 rounded-2xl bg-[#38200f]/80 border-2 border-[#8f6033]">
            {(
              [
                { id: 'daily', label: 'Daily', icon: Calendar },
                { id: 'weekly', label: 'Weekly', icon: CalendarDays },
                { id: 'timed', label: 'Timed', icon: Timer },
                { id: 'trials', label: 'Trials', icon: Trophy },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`h-11 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#ffd54a] text-[#4a2c16] shadow'
                      : 'text-[#f3dec0] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Daily Challenge View */}
          {tab === 'daily' && (
            <div className="wood-card rounded-3xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <MiniBoardPreview level={daily.level} />
              </div>
              <div className="md:col-span-7 flex flex-col gap-3.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#166534]">
                    {daily.dateKey} · Resets in {getDailyResetLabel()}
                  </span>
                  {dailyDone && (
                    <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-[#4a2c16] text-3xl leading-tight">
                  Daily Workshop Puzzle
                </h2>
                <p className="text-sm text-[#6e4624] leading-relaxed">
                  A fresh handcrafted board rotated every day. Uncover the hidden {dailyToy.name} and keep your daily streak growing!
                </p>

                <div className="text-xs font-bold text-[#7d522c] tabular-nums">
                  {daily.level.panels.length} panels · {daily.level.screws.length} screws · {daily.level.storageCapacity} tray slots · Reward: 120 coins
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onStartDaily}
                    className="wood-btn h-12 px-7 rounded-xl bg-gradient-to-b from-[#59d193] to-[#27a866] border-2 border-[#146e40] text-white font-display font-bold text-base flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    {dailyDone ? 'Replay Daily' : 'Play Daily Challenge'}
                  </button>
                  <span className="text-xs font-bold text-[#8a5d34] tabular-nums">
                    Streak: {save.dailyStreak} · Total cleared: {save.dailyCompletedDates.length}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Weekly Challenge View */}
          {tab === 'weekly' && (
            <div className="wood-card rounded-3xl p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <MiniBoardPreview level={weekly.level} />
              </div>
              <div className="md:col-span-7 flex flex-col gap-3.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#1d4ed8]">
                    {weekly.weekKey} · Next reset in {getWeeklyResetLabel()}
                  </span>
                  {weeklyDone && (
                    <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  )}
                </div>

                <h2 className="font-display font-bold text-[#4a2c16] text-3xl leading-tight">
                  Weekly Master Board
                </h2>
                <p className="text-sm text-[#6e4624] leading-relaxed">
                  A tougher, tighter-tray challenge built for the whole week featuring the {weeklyToy.name}. Clear it before Monday for a generous coin and power-up payout!
                </p>

                <div className="text-xs font-bold text-[#7d522c] tabular-nums">
                  {weekly.level.difficulty} · {weekly.level.panels.length} panels · {weekly.level.screws.length} screws · {weekly.level.storageCapacity} tray slots · Reward: 240 coins + 1 Magnet
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onStartWeekly}
                    className="wood-btn h-12 px-7 rounded-xl bg-gradient-to-b from-[#69b2ff] to-[#2f80ed] border-2 border-[#1954a6] text-white font-display font-bold text-base flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    {weeklyDone ? 'Replay Weekly' : 'Play Weekly Challenge'}
                  </button>
                  <span className="text-xs font-bold text-[#8a5d34] tabular-nums">
                    Weeks cleared: {save.weeklyCompletedWeeks.length}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Timed Challenges View */}
          {tab === 'timed' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TIMED_PRESETS.map((preset) => {
                const cleared = save.timedClearedPresetIds.includes(preset.id);
                return (
                  <div
                    key={preset.id}
                    className="wood-card rounded-2xl p-5 flex flex-col justify-between gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#ff8a93] to-[#e03a49] text-white flex items-center justify-center shadow shrink-0">
                          <Clock className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="font-display font-bold text-[#4a2c16] text-xl leading-tight">
                            {preset.title}
                          </h2>
                          <div className="text-xs font-bold text-[#8a5d34] tabular-nums mt-0.5">
                            {preset.difficulty} · {formatTime(preset.timeLimitSeconds)} limit
                          </div>
                        </div>
                      </div>
                      {cleared && <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />}
                    </div>

                    <p className="text-sm text-[#6e4624] leading-relaxed">{preset.subtitle}</p>

                    <div className="text-xs font-extrabold text-[#9a3412] tabular-nums">
                      Reward: {preset.rewardCoins} coins + 1 {POWERUP_LABELS[preset.bonusPowerUp]} + time bonus
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartTimed(preset)}
                      className="wood-btn h-11 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-[#4a2c16]" />
                      {cleared ? 'Beat Your Time' : 'Start Timed Sprint'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Special Rule Trials View */}
          {tab === 'trials' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CHALLENGE_RULES.map((rule) => {
                const done = save.completedChallengeIds.includes(rule.id);
                return (
                  <div
                    key={rule.id}
                    className="wood-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-b from-[#fb9c55] to-[#e06514] text-white flex items-center justify-center shadow shrink-0">
                          <Trophy className="w-6 h-6" />
                        </div>
                        <div>
                          <h2 className="font-display font-bold text-[#4a2c16] text-xl leading-tight">
                            {rule.title}
                          </h2>
                          <div className="text-xs font-extrabold text-[#9a3412] tabular-nums mt-0.5">
                            Reward: {rule.rewardCoins} coins
                          </div>
                        </div>
                      </div>
                      {done && <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />}
                    </div>

                    <p className="text-sm text-[#6e4624] leading-relaxed">{rule.description}</p>

                    <button
                      type="button"
                      onClick={() => onStartChallenge(rule)}
                      className="wood-btn h-11 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-[#4a2c16]" />
                      {done ? 'Replay Trial' : 'Start Trial'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
