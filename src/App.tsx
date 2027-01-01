import { useCallback, useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { ChallengeSelect } from './components/ChallengeSelect';
import { HintsPowerUpsCard, LevelInfoCard, ZoomRestartCard } from './components/ControlsPanel';
import { GoalsScreen } from './components/GoalsScreen';
import { LevelSelect } from './components/LevelSelect';
import { MainMenu } from './components/MainMenu';
import { FailModal, VictoryModal } from './components/Modals';
import { PuzzleBankScreen } from './components/PuzzleBankScreen';
import { PuzzleBoard } from './components/PuzzleBoard';
import { PuzzleGeneratorScreen } from './components/PuzzleGeneratorScreen';
import { CasesTopBar, StorageTrayCard } from './components/ScrewCasesPanel';
import { SettingsModal } from './components/SettingsModal';
import { ToyCollection } from './components/ToyCollection';
import { audioManager } from './game/AudioManager';
import { BOARD_HEIGHT, BOARD_WIDTH, POWERUP_COSTS } from './game/constants';
import {
  applyExtraSlot,
  applyHint,
  applyMagnet,
  applyPanelPreview,
  applyUndo,
  initLevelState,
  tapScrew,
} from './game/GameEngine';
import {
  ADVENTURE_LEVELS,
  getAdventureLevel,
  getChallengeLevel,
  getDailyPuzzleLevel,
  getEndlessLevel,
  getTimedPuzzleLevel,
  getWeeklyPuzzleLevel,
} from './game/LevelManager';
import { createDefaultSave, loadSaveData, persistSaveData, resetAllProgress, schedulePersistSaveData } from './game/SaveManager';
import {
  BankPuzzleRecord,
  ChallengeRule,
  GameSettings,
  GameState,
  GeneratorConfig,
  GoalDefinition,
  LevelDefinition,
  PowerUpInventory,
  SaveData,
  Screw,
  ScreenName,
  TimedPreset,
} from './game/types';

const WORKSHOP_BACKDROP = '/src/assets/images/workshop_backdrop_1798735650194.jpg';

interface FlyingEffect {
  id: string;
  screw: Screw;
  fromX: number;
  fromY: number;
  dxPx: number;
  dyPx: number;
  durationMs: number;
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  const [save, setSave] = useState<SaveData>(createDefaultSave);
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<ScreenName>('menu');
  const [showSettings, setShowSettings] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [dailyDateKey, setDailyDateKey] = useState<string>('');
  const [weeklyKey, setWeeklyKey] = useState<string>('');
  const [activeTimedPreset, setActiveTimedPreset] = useState<TimedPreset | null>(null);
  const [generatorInitialConfig, setGeneratorInitialConfig] = useState<GeneratorConfig | null>(null);
  const [endlessIndex, setEndlessIndex] = useState(1);
  const [zoom, setZoom] = useState(1);

  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const [blockedScrewId, setBlockedScrewId] = useState<string | null>(null);
  const [unscrewingId, setUnscrewingId] = useState<string | null>(null);
  const [flyingScrews, setFlyingScrews] = useState<FlyingEffect[]>([]);
  const [tutorialIdx, setTutorialIdx] = useState(0);

  const busyRef = useRef(false);
  const unscrewTimerRef = useRef<number | null>(null);
  const todayInfo = getDailyPuzzleLevel();
  const dailyCompletedToday = save.dailyCompletedDates.includes(todayInfo.dateKey);

  useEffect(() => {
    return () => {
      if (unscrewTimerRef.current !== null) {
        window.clearTimeout(unscrewTimerRef.current);
      }
    };
  }, []);

  // Load persisted progress on mount
  useEffect(() => {
    let active = true;
    loadSaveData().then((data) => {
      if (!active) return;
      setSave(data);
      audioManager.updateSettings(data.settings);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const commitSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      void persistSaveData(next);
      return next;
    });
  }, []);

  const scheduleCommitSave = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSave((prev) => {
      const next = updater(prev);
      schedulePersistSaveData(next, 500);
      return next;
    });
  }, []);

  // Unlock audio on first pointer interaction anywhere
  useEffect(() => {
    const unlock = () => audioManager.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Countdown timer loop for Timed Challenge & timed custom/bank puzzles
  useEffect(() => {
    if (
      screen !== 'play' ||
      !gameState ||
      gameState.status !== 'playing' ||
      isPaused ||
      showSettings ||
      timeLeftSeconds === null
    ) {
      return;
    }

    if (timeLeftSeconds <= 0) {
      audioManager.playFail();
      setGameState((prev) =>
        prev && prev.status === 'playing'
          ? {
              ...prev,
              status: 'lost',
              lossReason: 'Time ran out! Try again to beat the clock.',
            }
          : prev
      );
      return;
    }

    const id = window.setInterval(() => {
      setTimeLeftSeconds((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, gameState, isPaused, showSettings, timeLeftSeconds]);

  const startLevel = useCallback(
    (level: LevelDefinition) => {
      audioManager.playButton();
      if (unscrewTimerRef.current !== null) {
        window.clearTimeout(unscrewTimerRef.current);
        unscrewTimerRef.current = null;
      }
      busyRef.current = false;
      const alreadyOwned = save.unlockedToyIds.includes(level.toyId);
      setGameState(initLevelState(level, alreadyOwned));
      setZoom(1);
      setTutorialIdx(0);
      setBlockedScrewId(null);
      setUnscrewingId(null);
      setFlyingScrews([]);
      setIsPaused(false);
      setTimeLeftSeconds(
        typeof level.timeLimitSeconds === 'number' && level.timeLimitSeconds > 0
          ? level.timeLimitSeconds
          : null
      );
      setScreen('play');
    },
    [save.unlockedToyIds]
  );

  const handlePlayContinue = () => {
    setActiveTimedPreset(null);
    startLevel(getAdventureLevel(save.currentLevel));
  };

  const handleStartDaily = () => {
    const { level, dateKey } = getDailyPuzzleLevel();
    setActiveTimedPreset(null);
    setDailyDateKey(dateKey);
    startLevel(level);
  };

  const handleStartWeekly = () => {
    const { level, weekKey: wk } = getWeeklyPuzzleLevel();
    setActiveTimedPreset(null);
    setWeeklyKey(wk);
    startLevel(level);
  };

  const handleStartTimed = (preset: TimedPreset) => {
    setActiveTimedPreset(preset);
    startLevel(getTimedPuzzleLevel(preset));
  };

  const handleStartEndless = () => {
    setActiveTimedPreset(null);
    const nextIdx = Math.max(1, save.endlessBestLevel + 1);
    setEndlessIndex(nextIdx);
    startLevel(getEndlessLevel(nextIdx));
  };

  const handleStartChallenge = (rule: ChallengeRule) => {
    setActiveTimedPreset(null);
    startLevel(getChallengeLevel(rule));
  };

  const handlePlayBankPuzzle = (record: BankPuzzleRecord) => {
    setActiveTimedPreset(null);
    startLevel({ ...record.level, bankId: record.id });
  };

  const handleSaveToBank = (record: BankPuzzleRecord) => {
    audioManager.playCaseClose();
    commitSave((prev) => ({
      ...prev,
      puzzleBank: [record, ...prev.puzzleBank],
    }));
  };

  const handleDeleteBankPuzzle = (id: string) => {
    audioManager.playButton();
    commitSave((prev) => ({
      ...prev,
      puzzleBank: prev.puzzleBank.filter((p) => p.id !== id),
    }));
  };

  const handleClaimGoal = (goal: GoalDefinition) => {
    if (save.claimedGoalIds.includes(goal.id)) return;
    audioManager.playToyReveal();
    commitSave((prev) => {
      const nextPowerUps = { ...prev.powerUps };
      if (goal.reward.powerUp) {
        nextPowerUps[goal.reward.powerUp] =
          (nextPowerUps[goal.reward.powerUp] || 0) + (goal.reward.powerUpAmount || 1);
      }
      return {
        ...prev,
        coins: prev.coins + goal.reward.coins,
        powerUps: nextPowerUps,
        claimedGoalIds: [...prev.claimedGoalIds, goal.id],
      };
    });
  };

  // Helper to spend either inventory power-up or coins
  const spendPowerUp = useCallback(
    (key: keyof PowerUpInventory): boolean => {
      const cost = POWERUP_COSTS[key];
      if (save.powerUps[key] > 0) {
        commitSave((prev) => ({
          ...prev,
          powerUps: { ...prev.powerUps, [key]: prev.powerUps[key] - 1 },
        }));
        return true;
      }
      if (save.coins >= cost) {
        commitSave((prev) => ({
          ...prev,
          coins: prev.coins - cost,
        }));
        return true;
      }
      return false;
    },
    [save.powerUps, save.coins, commitSave]
  );

  const handleLevelWon = useCallback(
    (wonState: GameState) => {
      audioManager.playToyReveal();
      const lvl = wonState.level;
      const secsLeft = timeLeftSeconds ?? 0;
      const timedSpeedBonus =
        lvl.mode === 'timed' && secsLeft > 0 ? Math.min(120, Math.round(secsLeft * 0.8)) : 0;

      if (timedSpeedBonus > 0) {
        setGameState((prev) =>
          prev ? { ...prev, earnedCoins: prev.earnedCoins + timedSpeedBonus } : prev
        );
      }

      commitSave((prev) => {
        const nextUnlockedToys = prev.unlockedToyIds.includes(lvl.toyId)
          ? prev.unlockedToyIds
          : [...prev.unlockedToyIds, lvl.toyId];

        const nextCompleted = { ...prev.completedLevels };
        let nextCurrent = prev.currentLevel;
        let nextHighest = prev.highestUnlockedLevel;
        let nextDaily = prev.dailyCompletedDates;
        let nextWeekly = prev.weeklyCompletedWeeks;
        let nextDailyStreak = prev.dailyStreak;
        let nextLastDaily = prev.lastDailyDate;
        let nextChallenges = prev.completedChallengeIds;
        let nextEndless = prev.endlessBestLevel;
        let nextTimedCount = prev.timedCompletedCount;
        let nextTimedIds = prev.timedClearedPresetIds;
        let nextBestTimed = prev.bestTimedSecondsLeft;
        let nextBankCleared = prev.bankClearedIds;
        let nextBank = prev.puzzleBank;
        const nextPowerUps = { ...prev.powerUps };

        if (lvl.mode === 'adventure') {
          const existing = nextCompleted[lvl.number];
          if (!existing || wonState.earnedStars > existing.stars || wonState.movesUsed < existing.bestMoves) {
            nextCompleted[lvl.number] = {
              levelNumber: lvl.number,
              stars: Math.max(existing?.stars || 0, wonState.earnedStars),
              bestMoves: existing ? Math.min(existing.bestMoves, wonState.movesUsed) : wonState.movesUsed,
              completedAt: Date.now(),
            };
          }
          if (lvl.number < ADVENTURE_LEVELS.length) {
            nextCurrent = lvl.number + 1;
            nextHighest = Math.max(nextHighest, lvl.number + 1);
          } else {
            nextCurrent = ADVENTURE_LEVELS.length;
          }
        } else if (lvl.mode === 'daily' && dailyDateKey) {
          if (!nextDaily.includes(dailyDateKey)) {
            nextDaily = [...nextDaily, dailyDateKey];
            const yesterday = getYesterdayDateKey();
            nextDailyStreak = prev.lastDailyDate === yesterday ? prev.dailyStreak + 1 : 1;
            nextLastDaily = dailyDateKey;
          }
        } else if (lvl.mode === 'weekly' && weeklyKey) {
          if (!nextWeekly.includes(weeklyKey)) {
            nextWeekly = [...nextWeekly, weeklyKey];
            nextPowerUps.magnet = (nextPowerUps.magnet || 0) + 1;
          }
        } else if (lvl.mode === 'timed') {
          nextTimedCount += 1;
          nextBestTimed = Math.max(nextBestTimed, secsLeft);
          if (activeTimedPreset) {
            if (!nextTimedIds.includes(activeTimedPreset.id)) {
              nextTimedIds = [...nextTimedIds, activeTimedPreset.id];
            }
            const bp = activeTimedPreset.bonusPowerUp;
            nextPowerUps[bp] = (nextPowerUps[bp] || 0) + 1;
          }
        } else if (lvl.mode === 'challenge' && lvl.challengeRule) {
          if (!nextChallenges.includes(lvl.challengeRule.id)) {
            nextChallenges = [...nextChallenges, lvl.challengeRule.id];
          }
        } else if (lvl.mode === 'endless') {
          nextEndless = Math.max(nextEndless, lvl.number);
        } else if (lvl.mode === 'bank' && lvl.bankId) {
          if (!nextBankCleared.includes(lvl.bankId)) {
            nextBankCleared = [...nextBankCleared, lvl.bankId];
          }
          nextBank = nextBank.map((item) =>
            item.id === lvl.bankId
              ? {
                  ...item,
                  timesCleared: item.timesCleared + 1,
                  bestMoves: item.bestMoves
                    ? Math.min(item.bestMoves, wonState.movesUsed)
                    : wonState.movesUsed,
                  bestTimeLeft:
                    secsLeft > 0 ? Math.max(item.bestTimeLeft || 0, secsLeft) : item.bestTimeLeft,
                }
              : item
          );
        }

        const isCleanWin = wonState.usedStorageMax < wonState.storageCapacity;
        const isThreeStar = wonState.earnedStars >= 3;

        return {
          ...prev,
          coins: prev.coins + wonState.earnedCoins + timedSpeedBonus,
          powerUps: nextPowerUps,
          unlockedToyIds: nextUnlockedToys,
          completedLevels: nextCompleted,
          currentLevel: nextCurrent,
          highestUnlockedLevel: nextHighest,
          dailyCompletedDates: nextDaily,
          weeklyCompletedWeeks: nextWeekly,
          dailyStreak: nextDailyStreak,
          lastDailyDate: nextLastDaily,
          timedCompletedCount: nextTimedCount,
          timedClearedPresetIds: nextTimedIds,
          bestTimedSecondsLeft: nextBestTimed,
          completedChallengeIds: nextChallenges,
          endlessBestLevel: nextEndless,
          bankClearedIds: nextBankCleared,
          puzzleBank: nextBank,
          cleanWinsCount: prev.cleanWinsCount + (isCleanWin ? 1 : 0),
          threeStarWinsCount: prev.threeStarWinsCount + (isThreeStar ? 1 : 0),
        };
      });
    },
    [commitSave, dailyDateKey, weeklyKey, timeLeftSeconds, activeTimedPreset]
  );

  const handleTapScrew = useCallback(
    (screwId: string) => {
      if (!gameState || busyRef.current || gameState.status !== 'playing' || isPaused) return;

      const screw = gameState.screws.find((s) => s.id === screwId);
      if (!screw || screw.removed) return;

      const outcome = tapScrew(gameState, screwId);

      if (outcome.result === 'blocked' || outcome.result === 'locked' || outcome.result === 'challenge-order') {
        audioManager.playBlocked();
        setBlockedScrewId(screwId);
        setGameState(outcome.state);
        window.setTimeout(() => setBlockedScrewId((cur) => (cur === screwId ? null : cur)), 360);
        return;
      }

      if (outcome.result === 'tray-full') {
        audioManager.playBlocked();
        setGameState(outcome.state);
        return;
      }

      if (outcome.result === 'hit-crack') {
        audioManager.playScrewCrack();
        setGameState(outcome.state);
        if (outcome.state.status === 'lost') {
          audioManager.playFail();
        }
        return;
      }

      if (outcome.result === 'removed-to-case' || outcome.result === 'removed-to-storage') {
        busyRef.current = true;

        const spinDelay =
          save.settings.animationSpeed === 'fast'
            ? 130
            : save.settings.animationSpeed === 'slow'
            ? 320
            : 200;
        const flyDurationMs =
          save.settings.animationSpeed === 'fast'
            ? 210
            : save.settings.animationSpeed === 'slow'
            ? 420
            : 290;

        audioManager.playScrewTurn(spinDelay);
        setUnscrewingId(screwId);

        if (unscrewTimerRef.current !== null) {
          window.clearTimeout(unscrewTimerRef.current);
        }
        unscrewTimerRef.current = window.setTimeout(() => {
          unscrewTimerRef.current = null;
          setUnscrewingId(null);

          const flyId = `fly-${Date.now()}-${screwId}`;
          const fromX = (screw.x / BOARD_WIDTH) * 100;
          const fromY = (screw.y / BOARD_HEIGHT) * 100;
          const targetXPct =
            outcome.result === 'removed-to-case'
              ? 24 + (outcome.targetSlotIndex || 0) * 18
              : 50;
          const targetYPct = outcome.result === 'removed-to-case' ? -18 : -6;
          const dxPx = Math.round((targetXPct - fromX) * 6.2);
          const dyPx = Math.round((targetYPct - fromY) * 5.2);

          setFlyingScrews((prev) => [
            ...prev,
            {
              id: flyId,
              screw: outcome.screw || screw,
              fromX,
              fromY,
              dxPx,
              dyPx,
              durationMs: flyDurationMs,
            },
          ]);

          window.setTimeout(() => {
            setFlyingScrews((prev) => prev.filter((f) => f.id !== flyId));
          }, flyDurationMs + 40);

          if (outcome.screw?.special === 'golden') {
            audioManager.playGoldenCoin();
          } else if (outcome.result === 'removed-to-case') {
            audioManager.playCaseLand();
          } else {
            audioManager.playStorageThunk();
          }

          if (outcome.state.lastCompletedCaseIds.length > 0) {
            window.setTimeout(() => audioManager.playCaseClose(), 100);
          }

          if (outcome.state.lastReleasedPanelIds.length > 0) {
            audioManager.playPanelRelease();
          } else if (outcome.state.lastSwungPanelIds.length > 0) {
            audioManager.playPanelSwing();
          }

          const releasedCount = outcome.state.lastReleasedPanelIds.length;
          const isGolden = outcome.screw?.special === 'golden' ? 1 : 0;

          setGameState(outcome.state);
          busyRef.current = false;

          scheduleCommitSave((prev) => ({
            ...prev,
            totalScrewsRemoved: prev.totalScrewsRemoved + 1,
            panelsReleasedTotal: prev.panelsReleasedTotal + releasedCount,
            goldenScrewsRemoved: prev.goldenScrewsRemoved + isGolden,
          }));

          if (outcome.state.status === 'won') {
            window.setTimeout(() => handleLevelWon(outcome.state), 340);
          } else if (outcome.state.status === 'lost') {
            audioManager.playFail();
          }
        }, spinDelay);
      }
    },
    [gameState, isPaused, save.settings.animationSpeed, scheduleCommitSave, handleLevelWon]
  );

  const handleHint = () => {
    if (!gameState || isPaused || gameState.level.challengeRule?.noHints) return;
    const next = applyHint(gameState);
    if (!next) return;
    if (!spendPowerUp('hint')) return;
    audioManager.playGoldenCoin();
    setGameState(next);
  };

  const handleUndo = () => {
    if (!gameState || isPaused) return;
    const next = applyUndo(gameState);
    if (!next) return;
    if (!spendPowerUp('undo')) return;
    audioManager.playButton();
    setGameState(next);
  };

  const handleExtraSlot = () => {
    if (!gameState || isPaused) return;
    const next = applyExtraSlot(gameState);
    if (!next) return;
    if (!spendPowerUp('extraSlot')) return;
    audioManager.playCaseClose();
    setGameState(next);
  };

  const handleMagnet = () => {
    if (!gameState || isPaused) return;
    const next = applyMagnet(gameState);
    if (!next) return;
    if (!spendPowerUp('magnet')) return;
    audioManager.playCaseLand();
    if (next.lastReleasedPanelIds.length > 0) audioManager.playPanelRelease();
    else if (next.lastSwungPanelIds.length > 0) audioManager.playPanelSwing();
    setGameState(next);
    if (next.status === 'won') {
      window.setTimeout(() => handleLevelWon(next), 380);
    }
  };

  const handlePanelPreview = () => {
    if (!gameState || isPaused) return;
    if (!spendPowerUp('panelPreview')) return;
    audioManager.playButton();
    setGameState(applyPanelPreview(gameState));
  };

  const handleRestart = () => {
    if (!gameState) return;
    startLevel(gameState.level);
  };

  const handleVictoryContinue = () => {
    if (!gameState) {
      setScreen('menu');
      return;
    }
    const lvl = gameState.level;
    if (lvl.mode === 'adventure') {
      if (lvl.number < ADVENTURE_LEVELS.length) {
        startLevel(getAdventureLevel(lvl.number + 1));
      } else {
        setScreen('levels');
      }
    } else if (lvl.mode === 'endless') {
      const next = endlessIndex + 1;
      setEndlessIndex(next);
      startLevel(getEndlessLevel(next));
    } else if (lvl.mode === 'daily' || lvl.mode === 'weekly' || lvl.mode === 'timed' || lvl.mode === 'challenge') {
      setScreen('challenges');
    } else if (lvl.mode === 'bank') {
      setScreen('bank');
    } else {
      setScreen('menu');
    }
  };

  const handleClaimCollectionBonus = (collectionId: string, bonus: number) => {
    audioManager.playToyReveal();
    commitSave((prev) => ({
      ...prev,
      coins: prev.coins + bonus,
      claimedCollectionIds: [...prev.claimedCollectionIds, collectionId],
    }));
  };

  const handleUpdateSettings = (next: GameSettings) => {
    audioManager.updateSettings(next);
    commitSave((prev) => ({ ...prev, settings: next }));
  };

  const handleResetProgress = async () => {
    const fresh = await resetAllProgress();
    setSave(fresh);
    audioManager.updateSettings(fresh.settings);
    setShowSettings(false);
    setGameState(null);
    setScreen('menu');
  };

  const activeTutorialList = gameState?.level.tutorial || [];
  const currentTutStep =
    activeTutorialList.length > 0 && tutorialIdx < activeTutorialList.length
      ? activeTutorialList[tutorialIdx]
      : null;
  const activeTutorial =
    currentTutStep && !save.tutorialsSeen.includes(currentTutStep.id) ? currentTutStep : null;

  const dismissTutorial = () => {
    if (!activeTutorial) return;
    commitSave((prev) => ({
      ...prev,
      tutorialsSeen: [...prev.tutorialsSeen, activeTutorial.id],
    }));
    setTutorialIdx((n) => n + 1);
  };

  if (!loaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#5e3a1f] text-[#fffaf0] font-display text-2xl">
        Opening Workshop…
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-hidden relative bg-[#5e3a1f]">
      {screen === 'menu' && (
        <MainMenu
          save={save}
          dailyCompletedToday={dailyCompletedToday}
          onPlayContinue={handlePlayContinue}
          onOpenLevels={() => {
            audioManager.playButton();
            setScreen('levels');
          }}
          onOpenCollection={() => {
            audioManager.playButton();
            setScreen('collection');
          }}
          onOpenChallenges={() => {
            audioManager.playButton();
            setScreen('challenges');
          }}
          onOpenGoals={() => {
            audioManager.playButton();
            setScreen('goals');
          }}
          onOpenGenerator={() => {
            audioManager.playButton();
            setGeneratorInitialConfig(null);
            setScreen('generator');
          }}
          onOpenBank={() => {
            audioManager.playButton();
            setScreen('bank');
          }}
          onOpenEndless={handleStartEndless}
          onOpenSettings={() => {
            audioManager.playButton();
            setShowSettings(true);
          }}
        />
      )}

      {screen === 'levels' && (
        <LevelSelect
          save={save}
          onSelectLevel={(num) => {
            setActiveTimedPreset(null);
            startLevel(getAdventureLevel(num));
          }}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'collection' && (
        <ToyCollection
          save={save}
          onClaimCollectionBonus={handleClaimCollectionBonus}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'challenges' && (
        <ChallengeSelect
          save={save}
          onStartDaily={handleStartDaily}
          onStartWeekly={handleStartWeekly}
          onStartTimed={handleStartTimed}
          onStartChallenge={handleStartChallenge}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'goals' && (
        <GoalsScreen
          save={save}
          onClaimGoal={handleClaimGoal}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'generator' && (
        <PuzzleGeneratorScreen
          initialConfig={generatorInitialConfig}
          onPlayGenerated={(lvl) => {
            setActiveTimedPreset(null);
            startLevel(lvl);
          }}
          onSaveToBank={handleSaveToBank}
          onOpenBank={() => {
            audioManager.playButton();
            setScreen('bank');
          }}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'bank' && (
        <PuzzleBankScreen
          save={save}
          onPlayBankPuzzle={handlePlayBankPuzzle}
          onOpenGenerator={(cfg) => {
            audioManager.playButton();
            setGeneratorInitialConfig(cfg || null);
            setScreen('generator');
          }}
          onImportPuzzle={handleSaveToBank}
          onDeletePuzzle={handleDeleteBankPuzzle}
          onBack={() => {
            audioManager.playButton();
            setScreen('menu');
          }}
        />
      )}

      {screen === 'play' && gameState && (
        <div className="relative w-full h-full flex overflow-hidden">
          <img
            src={WORKSHOP_BACKDROP}
            alt="Cozy wooden toy workshop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(255,244,218,0.12) 0%, rgba(56,28,10,0.34) 100%)',
            }}
          />

          <div className="relative z-10 w-full h-full p-1.5 sm:p-2 flex flex-col items-stretch gap-1.5 overflow-hidden">
            {/* Top Header Stack: Cases Bar + Storage Tray Directly Below */}
            <header className="w-full shrink-0 flex flex-col items-center gap-1.5">
              <CasesTopBar
                cases={gameState.cases}
                activeCaseSlots={gameState.level.activeCaseSlots}
                showSymbols={save.settings.showSymbolsOnBoard}
                highlighted={activeTutorial?.highlightTarget === 'cases'}
              />

              <StorageTrayCard
                storage={gameState.storage}
                storageCapacity={gameState.storageCapacity}
                showSymbols={save.settings.showSymbolsOnBoard}
                highlighted={activeTutorial?.highlightTarget === 'tray'}
              />
            </header>

            {/* Main Puzzle Board — occupies the majority of tablet screen area */}
            <main className="flex-1 min-h-0 min-w-0 w-full flex items-center justify-center relative">
              <PuzzleBoard
                state={gameState}
                zoom={zoom}
                showSymbols={save.settings.showSymbolsOnBoard}
                glowingScrews={save.settings.glowingScrews}
                animationSpeed={save.settings.animationSpeed}
                blockedScrewId={blockedScrewId}
                unscrewingId={unscrewingId}
                flyingScrews={flyingScrews}
                onTapScrew={handleTapScrew}
                tutorialText={
                  activeTutorial
                    ? { title: activeTutorial.title, message: activeTutorial.message }
                    : null
                }
                onDismissTutorial={dismissTutorial}
              />

              {/* Pause Overlay for Timed Puzzles */}
              {isPaused && (
                <div className="absolute inset-0 z-40 rounded-[20px] bg-[#3a1f0c]/75 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="wood-card animate-pop-in rounded-3xl p-6 max-w-xs w-full flex flex-col items-center gap-3 text-center">
                    <h2 className="font-display font-bold text-[#4a2c16] text-2xl">
                      Timer Paused
                    </h2>
                    <button
                      type="button"
                      onClick={() => setIsPaused(false)}
                      className="wood-btn w-full h-12 rounded-xl bg-gradient-to-b from-[#ffd54a] to-[#ea9709] border-2 border-[#965800] text-[#4a2c16] font-display font-bold text-base flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4 fill-[#4a2c16]" />
                      Resume
                    </button>
                  </div>
                </div>
              )}
            </main>

            {/* Bottom Footer Dock: Level, Hints/Power-Ups, Zoom & Restart (wraps cleanly — zero scrolling) */}
            <footer
              aria-label="Level info, hints and restart controls"
              className="w-full shrink-0 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
            >
              <LevelInfoCard
                levelNumber={gameState.level.number}
                mode={gameState.level.mode}
                difficulty={gameState.level.difficulty}
                coins={save.coins}
                movesUsed={gameState.movesUsed}
                maxMoves={gameState.level.maxMoves}
                timeLeftSeconds={timeLeftSeconds}
                isPaused={isPaused}
                onTogglePause={() => setIsPaused((p) => !p)}
                onOpenSettings={() => {
                  audioManager.playButton();
                  setShowSettings(true);
                }}
                onGoHome={() => {
                  audioManager.playButton();
                  setScreen('menu');
                }}
              />

              <HintsPowerUpsCard
                coins={save.coins}
                powerUps={save.powerUps}
                canUndo={gameState.undoStack.length > 0}
                canAddSlot={gameState.storageCapacity < 6}
                hintsDisabled={Boolean(gameState.level.challengeRule?.noHints)}
                onHint={handleHint}
                onUndo={handleUndo}
                onExtraSlot={handleExtraSlot}
                onMagnet={handleMagnet}
                onPanelPreview={handlePanelPreview}
              />

              <ZoomRestartCard
                zoom={zoom}
                onZoomChange={setZoom}
                onRestart={handleRestart}
              />
            </footer>
          </div>

          {gameState.status === 'won' && (
            <VictoryModal
              state={gameState}
              onContinue={handleVictoryContinue}
              onOpenCollection={() => {
                audioManager.playButton();
                setScreen('collection');
              }}
            />
          )}

          {gameState.status === 'lost' && (
            <FailModal
              state={gameState}
              coins={save.coins}
              powerUps={save.powerUps}
              onRetry={handleRestart}
              onUndo={handleUndo}
              onExtraSlot={handleExtraSlot}
              onGoMenu={() => {
                audioManager.playButton();
                setScreen('menu');
              }}
            />
          )}
        </div>
      )}

      {showSettings && (
        <SettingsModal
          settings={save.settings}
          onUpdate={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
