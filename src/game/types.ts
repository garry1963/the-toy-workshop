export type ScrewColorId =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'pink'
  | 'orange'
  | 'teal';

export type SpecialScrewType =
  | 'normal'
  | 'mystery'
  | 'locked'
  | 'golden'
  | 'frozen'
  | 'double'
  | 'challenge';

export type Difficulty = 'Easy' | 'Normal' | 'Hard' | 'Super Hard';

export type PanelShape = 'rounded' | 'plank' | 'circle' | 'arch' | 'hex' | 'triangle' | 'lshape';

export type PanelReleaseAnim = 'swing-left' | 'swing-right' | 'drop-down' | 'slide-left' | 'slide-right' | 'tumble';

export type GameMode = 'adventure' | 'daily' | 'weekly' | 'timed' | 'challenge' | 'endless' | 'bank';

export type ScreenName =
  | 'menu'
  | 'levels'
  | 'play'
  | 'collection'
  | 'challenges'
  | 'goals'
  | 'generator'
  | 'bank'
  | 'settings';

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export interface ScrewColorMeta {
  id: ScrewColorId;
  name: string;
  hex: string;
  light: string;
  dark: string;
  rim: string;
  caseBg: string;
  symbol: 'heart' | 'diamond' | 'club' | 'star' | 'triangle' | 'flower' | 'hex' | 'drop';
}

export interface Screw {
  id: string;
  color: ScrewColorId;
  x: number; // Board coordinates 0..1000
  y: number; // Board coordinates 0..760
  panelId: string;
  layer: number;
  special: SpecialScrewType;
  revealed: boolean; // For mystery screws
  hitsRemaining: number; // 2 for double/frozen screws, 1 normally
  unlockedByPanelId?: string; // For locked screws
  locked: boolean;
  challengeOrder?: number; // For challenge sequence screws (1, 2, 3...)
  removed: boolean;
  accessible: boolean;
  blockedByPanelIds: string[];
  radius: number;
}

export interface Panel {
  id: string;
  shape: PanelShape;
  color: string;
  strokeColor: string;
  x: number; // Center X in 0..1000
  y: number; // Center Y in 0..760
  width: number;
  height: number;
  rotation: number; // degrees
  layer: number; // higher layer is in front (on top)
  screwIds: string[];
  releaseAnim: PanelReleaseAnim;
  released: boolean;
  releasedAt?: number;
  isLockPanel?: boolean; // Removing this unlocks locked screws
  pivotScrewId?: string; // Single remaining screw axis when swinging under gravity
  swingDeltaDeg?: number; // Latest signed swing angle (degrees) for pendulum animation
  swingSeq?: number; // Increments when a swing occurs to trigger animation cleanly
  holeLocalCoords?: Record<string, { lx: number; ly: number }>; // Local coords of drilled holes inside panel
}

export interface ScrewCase {
  id: string;
  color: ScrewColorId;
  capacity: number;
  filled: number;
  status: 'open' | 'queued' | 'closed';
  slotIndex: number; // Which visible dock slot (0..3) when open
  openedAt?: number;
  closedAt?: number;
}

export interface StoredScrew {
  id: string;
  screwId: string;
  color: ScrewColorId;
  special: SpecialScrewType;
}

export interface ChallengeRule {
  id: string;
  title: string;
  description: string;
  levelNumber: number;
  noHints?: boolean;
  storageCapacity?: number;
  maxMoves?: number;
  sequenceMode?: boolean;
  timeLimitSeconds?: number;
  rewardCoins: number;
}

export interface TimedPreset {
  id: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  levelNumber: number;
  timeLimitSeconds: number;
  rewardCoins: number;
  bonusPowerUp: keyof PowerUpInventory;
}

export interface TutorialStep {
  id: string;
  title: string;
  message: string;
  highlightScrewIndex?: number;
  highlightTarget?: 'cases' | 'tray' | 'board' | 'hint';
}

export interface LevelDefinition {
  id: string;
  number: number;
  mode: GameMode;
  title: string;
  difficulty: Difficulty;
  toyId: string;
  storageCapacity: number;
  activeCaseSlots: number; // Usually 3 or 4
  panels: Omit<Panel, 'released' | 'releasedAt'>[];
  screws: Omit<Screw, 'removed' | 'accessible' | 'blockedByPanelIds'>[];
  caseOrder: { color: ScrewColorId; capacity: number }[];
  rewardCoins: number;
  tutorial?: TutorialStep[];
  challengeRule?: ChallengeRule;
  maxMoves?: number;
  timeLimitSeconds?: number;
  bankId?: string;
  seedUsed?: number;
}

export interface ToyDefinition {
  id: string;
  name: string;
  collectionId: string;
  description: string;
  unlockLevel: number;
  accentColor: string;
}

export interface ToyCollectionDefinition {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  toyIds: string[];
  completionBonus: number;
}

export interface UndoSnapshot {
  panels: Panel[];
  screws: Screw[];
  cases: ScrewCase[];
  storage: StoredScrew[];
  storageCapacity: number;
  movesUsed: number;
  goldenBonusCoins: number;
  nextChallengeOrder: number;
  usedStorageMax: number;
}

export interface ActiveFlight {
  id: string;
  screwId: string;
  color: ScrewColorId;
  special: SpecialScrewType;
  fromX: number; // Board coords
  fromY: number;
  targetType: 'case' | 'storage';
  targetSlotIndex: number;
  startedAt: number;
}

export interface GameState {
  level: LevelDefinition;
  panels: Panel[];
  screws: Screw[];
  cases: ScrewCase[];
  storage: StoredScrew[];
  storageCapacity: number;
  extraSlotUsed: boolean;
  movesUsed: number;
  goldenBonusCoins: number;
  nextChallengeOrder: number;
  usedStorageMax: number;
  hintsUsed: number;
  panelPreviewUntil: number;
  hintScrewId: string | null;
  status: 'playing' | 'won' | 'lost';
  lossReason: string | null;
  undoStack: UndoSnapshot[];
  lastActionId: number;
  lastReleasedPanelIds: string[];
  lastSwungPanelIds: string[];
  lastTransferredIds: string[];
  lastCompletedCaseIds: string[];
  lastMessage: string | null;
  earnedCoins: number;
  earnedStars: number;
  unlockedNewToy: boolean;
}

export interface PowerUpInventory {
  hint: number;
  undo: number;
  extraSlot: number;
  magnet: number;
  panelPreview: number;
}

export interface GameSettings {
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  hapticsEnabled: boolean;
  animationSpeed: AnimationSpeed;
  showSymbolsOnBoard: boolean;
  glowingScrews: boolean;
}

export interface LevelCompletionRecord {
  levelNumber: number;
  stars: number;
  completedAt: number;
  bestMoves: number;
}

export type GoalCategory = 'workshop' | 'challenges' | 'mastery';

export interface GoalReward {
  coins: number;
  powerUp?: keyof PowerUpInventory;
  powerUpAmount?: number;
}

export interface GoalDefinition {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  target: number;
  reward: GoalReward;
  getProgress: (save: SaveData) => number;
}

export type GeneratorDensity = 'light' | 'standard' | 'dense';

export interface GeneratorConfig {
  title: string;
  difficulty: Difficulty;
  colorCount: number; // 2..8
  density: GeneratorDensity;
  storageCapacity: number; // 3..6
  toyId: string;
  seed: number;
  timeLimitSeconds: number; // 0 means untimed
  includeDouble: boolean;
  includeFrozen: boolean;
  includeMystery: boolean;
  includeGolden: boolean;
  includeLocked: boolean;
  sequenceMode: boolean;
}

export interface BankPuzzleRecord {
  id: string;
  title: string;
  source: 'starter' | 'custom' | 'imported';
  createdAt: number;
  level: LevelDefinition;
  config?: GeneratorConfig;
  timesCleared: number;
  bestMoves?: number;
  bestTimeLeft?: number;
}

export interface SaveData {
  version: number;
  currentLevel: number;
  highestUnlockedLevel: number;
  coins: number;
  completedLevels: Record<number, LevelCompletionRecord>;
  unlockedToyIds: string[];
  claimedCollectionIds: string[];
  completedChallengeIds: string[];
  dailyCompletedDates: string[];
  weeklyCompletedWeeks: string[];
  dailyStreak: number;
  lastDailyDate: string | null;
  timedCompletedCount: number;
  timedClearedPresetIds: string[];
  bestTimedSecondsLeft: number;
  endlessBestLevel: number;
  powerUps: PowerUpInventory;
  settings: GameSettings;
  tutorialsSeen: string[];
  totalScrewsRemoved: number;
  panelsReleasedTotal: number;
  goldenScrewsRemoved: number;
  cleanWinsCount: number;
  threeStarWinsCount: number;
  bankClearedIds: string[];
  claimedGoalIds: string[];
  puzzleBank: BankPuzzleRecord[];
  bankSeeded: boolean;
}

export interface ValidationResult {
  solvable: boolean;
  reason?: string;
  solutionLength?: number;
}
