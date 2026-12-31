import { DEFAULT_POWERUPS, DEFAULT_SETTINGS, IDB_NAME, IDB_STORE, STORAGE_KEY } from './constants';
import { createStarterBankPuzzles } from './LevelManager';
import { SaveData } from './types';

export function createDefaultSave(): SaveData {
  return {
    version: 2,
    currentLevel: 1,
    highestUnlockedLevel: 1,
    coins: 120,
    completedLevels: {},
    unlockedToyIds: [],
    claimedCollectionIds: [],
    completedChallengeIds: [],
    dailyCompletedDates: [],
    weeklyCompletedWeeks: [],
    dailyStreak: 0,
    lastDailyDate: null,
    timedCompletedCount: 0,
    timedClearedPresetIds: [],
    bestTimedSecondsLeft: 0,
    endlessBestLevel: 0,
    powerUps: { ...DEFAULT_POWERUPS },
    settings: { ...DEFAULT_SETTINGS },
    tutorialsSeen: [],
    totalScrewsRemoved: 0,
    panelsReleasedTotal: 0,
    goldenScrewsRemoved: 0,
    cleanWinsCount: 0,
    threeStarWinsCount: 0,
    bankClearedIds: [],
    claimedGoalIds: [],
    puzzleBank: createStarterBankPuzzles(),
    bankSeeded: true,
  };
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function mergeWithDefaults(parsed: Partial<SaveData>): SaveData {
  const def = createDefaultSave();
  const hasSeededBank = parsed.bankSeeded === true || (Array.isArray(parsed.puzzleBank) && parsed.puzzleBank.length > 0);
  return {
    ...def,
    ...parsed,
    powerUps: { ...def.powerUps, ...(parsed.powerUps || {}) },
    settings: { ...def.settings, ...(parsed.settings || {}) },
    completedLevels: parsed.completedLevels || {},
    unlockedToyIds: Array.isArray(parsed.unlockedToyIds) ? parsed.unlockedToyIds : [],
    claimedCollectionIds: Array.isArray(parsed.claimedCollectionIds) ? parsed.claimedCollectionIds : [],
    completedChallengeIds: Array.isArray(parsed.completedChallengeIds) ? parsed.completedChallengeIds : [],
    dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
    weeklyCompletedWeeks: Array.isArray(parsed.weeklyCompletedWeeks) ? parsed.weeklyCompletedWeeks : [],
    timedClearedPresetIds: Array.isArray(parsed.timedClearedPresetIds) ? parsed.timedClearedPresetIds : [],
    tutorialsSeen: Array.isArray(parsed.tutorialsSeen) ? parsed.tutorialsSeen : [],
    bankClearedIds: Array.isArray(parsed.bankClearedIds) ? parsed.bankClearedIds : [],
    claimedGoalIds: Array.isArray(parsed.claimedGoalIds) ? parsed.claimedGoalIds : [],
    puzzleBank: hasSeededBank && Array.isArray(parsed.puzzleBank) ? parsed.puzzleBank : def.puzzleBank,
    bankSeeded: true,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  // Try IndexedDB first
  const db = await openDatabase();
  if (db) {
    try {
      const data = await new Promise<SaveData | null>((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.get('main');
        req.onsuccess = () => resolve((req.result as SaveData) || null);
        req.onerror = () => resolve(null);
      });
      if (data) return mergeWithDefaults(data);
    } catch {
      // Fallback below
    }
  }

  // Fallback to localStorage
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<SaveData>);
    }
  } catch {
    // Return defaults
  }

  return createDefaultSave();
}

export async function persistSaveData(save: SaveData): Promise<void> {
  // Sync localStorage immediately for instant crash-safe saves
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore quota errors
  }

  const db = await openDatabase();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        const store = tx.objectStore(IDB_STORE);
        store.put(save, 'main');
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // Ignore IDB failures
    }
  }
}

export async function resetAllProgress(): Promise<SaveData> {
  const fresh = createDefaultSave();
  await persistSaveData(fresh);
  return fresh;
}
