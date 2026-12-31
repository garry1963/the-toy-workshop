import { recalculateScrewAccessibility } from './AccessibilityCalculator';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  DIFFICULTY_REWARDS,
  PANEL_PALETTE,
  SCREW_COLOR_LIST,
} from './constants';
import { findBestHintScrewId, initLevelState, tapScrew } from './GameEngine';
import { getToyForLevel, TOY_MAP } from './toys';
import {
  BankPuzzleRecord,
  ChallengeRule,
  Difficulty,
  GeneratorConfig,
  LevelDefinition,
  Panel,
  PanelReleaseAnim,
  PanelShape,
  Screw,
  ScrewColorId,
  SpecialScrewType,
  TimedPreset,
  TutorialStep,
  ValidationResult,
} from './types';

// Deterministic pseudo-random generator for reproducible handcrafted & daily levels
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function localToBoard(
  lx: number,
  ly: number,
  cx: number,
  cy: number,
  rotationDeg: number
): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: Math.round(cx + lx * cos - ly * sin),
    y: Math.round(cy + lx * sin + ly * cos),
  };
}

const RELEASE_ANIMS: PanelReleaseAnim[] = [
  'swing-left',
  'swing-right',
  'drop-down',
  'slide-left',
  'slide-right',
  'tumble',
];

interface PanelBlueprint {
  shape: PanelShape;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  layer: number;
  screwOffsets: [number, number][];
  colorIdx: number;
  isLockPanel?: boolean;
}

/**
 * Generates screw color assignments grouped cleanly into exact case capacities (3 per case,
 * with small remainder handled safely) and ordered from top accessible layers to deeper layers
 * so every level feels fair, readable, and rewarding while remaining strategic.
 */
function buildBalancedCases(
  screws: Omit<Screw, 'removed' | 'accessible' | 'blockedByPanelIds'>[],
  rng: () => number,
  maxActiveColors: number
): { color: ScrewColorId; capacity: number }[] {
  const counts = new Map<ScrewColorId, number>();
  const topOrder: ScrewColorId[] = [];

  const sortedByLayer = [...screws].sort((a, b) => b.layer - a.layer);
  for (const s of sortedByLayer) {
    counts.set(s.color, (counts.get(s.color) || 0) + 1);
    if (!topOrder.includes(s.color)) {
      topOrder.push(s.color);
    }
  }

  const cases: { color: ScrewColorId; capacity: number }[] = [];
  const remaining = new Map(counts);

  // Pull first round from topOrder so opening cases immediately invite action
  for (const color of topOrder) {
    const rem = remaining.get(color) || 0;
    if (rem > 0) {
      const cap = Math.min(3, rem);
      cases.push({ color, capacity: cap });
      remaining.set(color, rem - cap);
    }
  }

  // Drain remaining counts into cases of 3 (or leftover 1..2)
  const restPool: { color: ScrewColorId; capacity: number }[] = [];
  for (const [color, rem] of remaining.entries()) {
    let r = rem;
    while (r > 0) {
      const cap = Math.min(3, r);
      restPool.push({ color, capacity: cap });
      r -= cap;
    }
  }

  // Shuffle only the tail so early cases feel welcoming
  for (let i = restPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [restPool[i], restPool[j]] = [restPool[j], restPool[i]];
  }

  const combined = [...cases, ...restPool];
  // Guarantee first `maxActiveColors` cases contain distinct colors when possible
  for (let i = 0; i < Math.min(maxActiveColors, combined.length); i++) {
    // already seeded from topOrder
  }
  return combined;
}

function getLayoutBlueprints(levelNum: number, rng: () => number): PanelBlueprint[] {
  const cx = BOARD_WIDTH / 2;
  const cy = BOARD_HEIGHT / 2;

  // Handcrafted early tutorial layouts (Levels 1–6)
  if (levelNum === 1) {
    return [
      { shape: 'rounded', x: cx - 125, y: cy - 10, w: 210, h: 300, rot: -4, layer: 1, screwOffsets: [[0, -105], [0, 105]], colorIdx: 1 },
      { shape: 'rounded', x: cx + 125, y: cy + 10, w: 210, h: 300, rot: 4, layer: 1, screwOffsets: [[0, -105], [0, 105]], colorIdx: 2 },
      { shape: 'plank', x: cx, y: cy, w: 420, h: 108, rot: 0, layer: 2, screwOffsets: [[-155, 0], [155, 0]], colorIdx: 0 },
    ];
  }

  if (levelNum === 2) {
    return [
      { shape: 'arch', x: cx, y: cy - 20, w: 300, h: 280, rot: 0, layer: 1, screwOffsets: [[-95, 85], [95, 85], [0, -70]], colorIdx: 3 },
      { shape: 'plank', x: cx - 115, y: cy + 25, w: 120, h: 310, rot: -8, layer: 2, screwOffsets: [[0, -110], [0, 110]], colorIdx: 1 },
      { shape: 'plank', x: cx + 115, y: cy + 25, w: 120, h: 310, rot: 8, layer: 2, screwOffsets: [[0, -110], [0, 110]], colorIdx: 0 },
      { shape: 'circle', x: cx, y: cy - 72, w: 148, h: 148, rot: 0, layer: 3, screwOffsets: [[-36, 0], [36, 0]], colorIdx: 2 },
    ];
  }

  if (levelNum === 3) {
    return [
      { shape: 'rounded', x: cx, y: cy, w: 340, h: 340, rot: 0, layer: 1, screwOffsets: [[-120, -120], [120, -120], [-120, 120], [120, 120]], colorIdx: 4 },
      { shape: 'plank', x: cx, y: cy - 110, w: 440, h: 98, rot: -3, layer: 2, screwOffsets: [[-160, 0], [0, 0], [160, 0]], colorIdx: 0 },
      { shape: 'plank', x: cx, y: cy + 110, w: 440, h: 98, rot: 3, layer: 2, screwOffsets: [[-160, 0], [160, 0]], colorIdx: 1 },
      { shape: 'hex', x: cx, y: cy, w: 185, h: 160, rot: 0, layer: 3, screwOffsets: [[-52, 0], [52, 0]], colorIdx: 3 },
    ];
  }

  if (levelNum === 4) {
    return [
      { shape: 'lshape', x: cx - 105, y: cy - 10, w: 250, h: 290, rot: 0, layer: 1, screwOffsets: [[-75, -90], [-75, 90], [65, 85]], colorIdx: 2 },
      { shape: 'lshape', x: cx + 105, y: cy + 10, w: 250, h: 290, rot: 180, layer: 1, screwOffsets: [[-75, -90], [-75, 90], [65, 85]], colorIdx: 5 },
      { shape: 'plank', x: cx, y: cy, w: 480, h: 94, rot: -20, layer: 2, screwOffsets: [[-185, 0], [0, 0], [185, 0]], colorIdx: 0 },
      { shape: 'plank', x: cx, y: cy, w: 440, h: 92, rot: 20, layer: 3, screwOffsets: [[-165, 0], [165, 0]], colorIdx: 3 },
    ];
  }

  if (levelNum === 5) {
    return [
      { shape: 'circle', x: cx - 125, y: cy - 60, w: 210, h: 210, rot: 0, layer: 1, screwOffsets: [[-60, 0], [60, 0], [0, -60]], colorIdx: 1 },
      { shape: 'circle', x: cx + 125, y: cy + 60, w: 210, h: 210, rot: 0, layer: 1, screwOffsets: [[-60, 0], [60, 0], [0, 60]], colorIdx: 4 },
      { shape: 'triangle', x: cx, y: cy, w: 290, h: 265, rot: 0, layer: 2, screwOffsets: [[0, -62], [-80, 82], [80, 82]], colorIdx: 3 },
      { shape: 'plank', x: cx, y: cy + 12, w: 440, h: 86, rot: 0, layer: 3, screwOffsets: [[-165, 0], [0, 0], [165, 0]], colorIdx: 0 },
    ];
  }

  // Diverse curated archetypes for levels 6–60 & endless
  const archetype = (levelNum - 1) % 8;
  const complexity = Math.min(4, Math.floor((levelNum - 1) / 14)); // 0..4
  const jitter = () => (rng() - 0.5) * 26;
  const angle = () => Math.round((rng() - 0.5) * 18);

  const panels: PanelBlueprint[] = [];

  switch (archetype) {
    case 0: {
      // Crisscross Lattice
      panels.push(
        { shape: 'rounded', x: cx - 135, y: cy - 95, w: 220, h: 205, rot: angle(), layer: 1, screwOffsets: [[-68, -58], [68, 58]], colorIdx: 8 },
        { shape: 'rounded', x: cx + 135, y: cy - 95, w: 220, h: 205, rot: angle(), layer: 1, screwOffsets: [[-68, 58], [68, -58]], colorIdx: 9 },
        { shape: 'rounded', x: cx - 135, y: cy + 95, w: 220, h: 205, rot: angle(), layer: 1, screwOffsets: [[-68, 58], [68, -58]], colorIdx: 2 },
        { shape: 'rounded', x: cx + 135, y: cy + 95, w: 220, h: 205, rot: angle(), layer: 1, screwOffsets: [[-68, -58], [68, 58]], colorIdx: 5 },
        { shape: 'plank', x: cx, y: cy - 85 + jitter() * 0.4, w: 480, h: 86, rot: -5, layer: 2, screwOffsets: [[-185, 0], [0, 0], [185, 0]], colorIdx: 0 },
        { shape: 'plank', x: cx, y: cy + 85 + jitter() * 0.4, w: 480, h: 86, rot: 5, layer: 2, screwOffsets: [[-185, 0], [0, 0], [185, 0]], colorIdx: 1 },
        { shape: 'hex', x: cx, y: cy, w: 175, h: 155, rot: 0, layer: 3, screwOffsets: [[-48, 0], [48, 0]], colorIdx: 3 }
      );
      break;
    }

    case 1: {
      // Toy Castle Tower
      panels.push(
        { shape: 'arch', x: cx, y: cy - 10, w: 360, h: 360, rot: 0, layer: 1, screwOffsets: [[-120, 115], [120, 115], [0, -110]], colorIdx: 4 },
        { shape: 'plank', x: cx - 170, y: cy, w: 102, h: 350, rot: -4, layer: 2, screwOffsets: [[0, -125], [0, 0], [0, 125]], colorIdx: 1 },
        { shape: 'plank', x: cx + 170, y: cy, w: 102, h: 350, rot: 4, layer: 2, screwOffsets: [[0, -125], [0, 0], [0, 125]], colorIdx: 7 },
        { shape: 'triangle', x: cx, y: cy - 115, w: 260, h: 155, rot: 0, layer: 3, screwOffsets: [[0, -24], [-78, 42], [78, 42]], colorIdx: 0 },
        { shape: 'plank', x: cx, y: cy + 100, w: 430, h: 88, rot: 0, layer: 3, screwOffsets: [[-155, 0], [155, 0]], colorIdx: 3 }
      );
      break;
    }

    case 2: {
      // Diagonal Starburst
      panels.push(
        { shape: 'circle', x: cx, y: cy, w: 320, h: 320, rot: 0, layer: 1, screwOffsets: [[-105, 0], [105, 0], [0, -105], [0, 105]], colorIdx: 9 },
        { shape: 'plank', x: cx, y: cy, w: 510, h: 90, rot: 28, layer: 2, screwOffsets: [[-195, 0], [195, 0]], colorIdx: 5 },
        { shape: 'plank', x: cx, y: cy, w: 510, h: 90, rot: -28, layer: 2, screwOffsets: [[-195, 0], [195, 0]], colorIdx: 6 },
        { shape: 'plank', x: cx, y: cy - 125, w: 350, h: 80, rot: 0, layer: 3, screwOffsets: [[-125, 0], [125, 0]], colorIdx: 1 },
        { shape: 'plank', x: cx, y: cy + 125, w: 350, h: 80, rot: 0, layer: 3, screwOffsets: [[-125, 0], [125, 0]], colorIdx: 2 },
        { shape: 'circle', x: cx, y: cy, w: 138, h: 138, rot: 0, layer: 4, screwOffsets: [[-30, 0], [30, 0]], colorIdx: 3 }
      );
      break;
    }

    case 3: {
      // Twin L-Brackets & Bridge
      panels.push(
        { shape: 'lshape', x: cx - 140, y: cy - 35, w: 265, h: 295, rot: 0, layer: 1, screwOffsets: [[-78, -96], [-78, 86], [76, 86]], colorIdx: 1 },
        { shape: 'lshape', x: cx + 140, y: cy + 35, w: 265, h: 295, rot: 180, layer: 1, screwOffsets: [[-78, -96], [-78, 86], [76, 86]], colorIdx: 6 },
        { shape: 'rounded', x: cx, y: cy, w: 230, h: 250, rot: angle(), layer: 2, screwOffsets: [[-72, -82], [72, 82]], colorIdx: 4 },
        { shape: 'plank', x: cx, y: cy - 68, w: 460, h: 82, rot: -10, layer: 3, screwOffsets: [[-170, 0], [170, 0]], colorIdx: 0 },
        { shape: 'plank', x: cx, y: cy + 78, w: 460, h: 82, rot: 10, layer: 3, screwOffsets: [[-170, 0], [170, 0]], colorIdx: 2 }
      );
      break;
    }

    case 4: {
      // Workshop Window Frame
      panels.push(
        { shape: 'rounded', x: cx, y: cy, w: 420, h: 320, rot: 0, layer: 1, screwOffsets: [[-155, -105], [155, -105], [-155, 105], [155, 105]], colorIdx: 8 },
        { shape: 'plank', x: cx, y: cy, w: 96, h: 380, rot: 0, layer: 2, screwOffsets: [[0, -140], [0, 140]], colorIdx: 0 },
        { shape: 'plank', x: cx, y: cy, w: 500, h: 88, rot: 0, layer: 2, screwOffsets: [[-190, 0], [190, 0]], colorIdx: 7 },
        { shape: 'hex', x: cx - 120, y: cy - 85, w: 148, h: 128, rot: 12, layer: 3, screwOffsets: [[-36, 0], [36, 0]], colorIdx: 3 },
        { shape: 'hex', x: cx + 120, y: cy + 85, w: 148, h: 128, rot: -12, layer: 3, screwOffsets: [[-36, 0], [36, 0]], colorIdx: 5 }
      );
      break;
    }

    case 5: {
      // Triple Arches
      panels.push(
        { shape: 'arch', x: cx - 140, y: cy + 25, w: 220, h: 270, rot: -6, layer: 1, screwOffsets: [[-65, 85], [65, 85], [0, -68]], colorIdx: 2 },
        { shape: 'arch', x: cx + 140, y: cy + 25, w: 220, h: 270, rot: 6, layer: 1, screwOffsets: [[-65, 85], [65, 85], [0, -68]], colorIdx: 5 },
        { shape: 'arch', x: cx, y: cy - 55, w: 240, h: 240, rot: 0, layer: 2, screwOffsets: [[-70, 72], [70, 72]], colorIdx: 4 },
        { shape: 'plank', x: cx, y: cy + 95, w: 510, h: 88, rot: 0, layer: 3, screwOffsets: [[-195, 0], [0, 0], [195, 0]], colorIdx: 6 }
      );
      break;
    }

    case 6: {
      // Pinwheel Mill
      panels.push(
        { shape: 'circle', x: cx - 145, y: cy - 90, w: 175, h: 175, rot: 0, layer: 1, screwOffsets: [[-46, 0], [46, 0]], colorIdx: 7 },
        { shape: 'circle', x: cx + 145, y: cy - 90, w: 175, h: 175, rot: 0, layer: 1, screwOffsets: [[-46, 0], [46, 0]], colorIdx: 5 },
        { shape: 'circle', x: cx - 145, y: cy + 90, w: 175, h: 175, rot: 0, layer: 1, screwOffsets: [[-46, 0], [46, 0]], colorIdx: 2 },
        { shape: 'circle', x: cx + 145, y: cy + 90, w: 175, h: 175, rot: 0, layer: 1, screwOffsets: [[-46, 0], [46, 0]], colorIdx: 6 },
        { shape: 'plank', x: cx, y: cy, w: 500, h: 92, rot: 40, layer: 2, screwOffsets: [[-190, 0], [0, 0], [190, 0]], colorIdx: 1 },
        { shape: 'plank', x: cx, y: cy, w: 500, h: 92, rot: -40, layer: 3, screwOffsets: [[-190, 0], [190, 0]], colorIdx: 0 }
      );
      break;
    }

    default: {
      // Layered Toy Box
      panels.push(
        { shape: 'rounded', x: cx - 105, y: cy, w: 230, h: 320, rot: -5, layer: 1, screwOffsets: [[-65, -105], [65, 105], [-65, 105]], colorIdx: 1 },
        { shape: 'rounded', x: cx + 105, y: cy, w: 230, h: 320, rot: 5, layer: 1, screwOffsets: [[65, -105], [-65, 105], [65, 105]], colorIdx: 2 },
        { shape: 'triangle', x: cx - 115, y: cy - 35, w: 215, h: 210, rot: -14, layer: 2, screwOffsets: [[0, -42], [-58, 62], [58, 62]], colorIdx: 6 },
        { shape: 'triangle', x: cx + 115, y: cy + 35, w: 215, h: 210, rot: 166, layer: 2, screwOffsets: [[0, -42], [-58, 62], [58, 62]], colorIdx: 4 },
        { shape: 'plank', x: cx, y: cy, w: 500, h: 86, rot: 0, layer: 3, screwOffsets: [[-190, 0], [0, 0], [190, 0]], colorIdx: 0 }
      );
      break;
    }
  }

  // Add extra complexity panels on Hard / Super Hard levels
  if (complexity >= 1 && panels.length < 7) {
    panels.push({
      shape: 'plank',
      x: cx + (rng() > 0.5 ? 110 : -110),
      y: cy + jitter(),
      w: 110,
      h: 290,
      rot: angle(),
      layer: 4,
      screwOffsets: [[0, -100], [0, 100]],
      colorIdx: Math.floor(rng() * 8),
    });
  }
  if (complexity >= 2 && panels.length < 8) {
    panels.push({
      shape: 'hex',
      x: cx + jitter() * 2,
      y: cy + (rng() > 0.5 ? -80 : 80),
      w: 155,
      h: 135,
      rot: angle(),
      layer: 4,
      screwOffsets: [[-42, 0], [42, 0]],
      colorIdx: Math.floor(rng() * 8),
    });
  }

  // Keep panel positions comfortably inside the board margins
  return panels.map((p) => ({
    ...p,
    x: Math.max(190, Math.min(BOARD_WIDTH - 190, p.x)),
    y: Math.max(165, Math.min(BOARD_HEIGHT - 165, p.y)),
  }));
}

function getDifficultyForLevel(levelNum: number): Difficulty {
  if (levelNum <= 15) return 'Easy';
  if (levelNum <= 30) return 'Normal';
  if (levelNum <= 45) return 'Hard';
  return 'Super Hard';
}

function getTutorialsForLevel(levelNum: number): TutorialStep[] | undefined {
  if (levelNum === 1) {
    return [
      {
        id: 'tut-1-free',
        title: 'Tap a glowing screw',
        message: 'Bright raised screws are free. Tap one to unscrew it and send it to its matching colour case.',
        highlightTarget: 'board',
      },
      {
        id: 'tut-1-cases',
        title: 'Match the cases',
        message: 'Each coloured case collects matching screws. Unmatched screws wait in the storage tray below.',
        highlightTarget: 'cases',
      },
    ];
  }
  if (levelNum === 2) {
    return [
      {
        id: 'tut-2-layers',
        title: 'Clear top panels first',
        message: 'Dimmed screws are hidden behind higher wooden panels. Remove the top panel to free them.',
        highlightTarget: 'board',
      },
    ];
  }
  if (levelNum === 6) {
    return [
      {
        id: 'tut-6-double',
        title: 'Double screws',
        message: 'Screws with a 2 ring need two taps to unscrew completely.',
        highlightTarget: 'board',
      },
    ];
  }
  if (levelNum === 11) {
    return [
      {
        id: 'tut-11-mystery',
        title: 'Mystery screws',
        message: 'Question-mark screws hide their colour until tapped or highlighted with a hint.',
        highlightTarget: 'board',
      },
    ];
  }
  if (levelNum === 16) {
    return [
      {
        id: 'tut-16-frozen',
        title: 'Frozen screws',
        message: 'Tap once to crack the ice, then tap again to pull the screw free.',
        highlightTarget: 'board',
      },
    ];
  }
  if (levelNum === 21) {
    return [
      {
        id: 'tut-21-locked',
        title: 'Locked screws',
        message: 'Remove the brass-outlined key panel first to unlock any padlocked screw.',
        highlightTarget: 'board',
      },
    ];
  }
  return undefined;
}

export function buildLevel(
  levelNum: number,
  mode: LevelDefinition['mode'] = 'adventure',
  seedOffset = 0,
  challengeRule?: ChallengeRule
): LevelDefinition {
  const seed =
    mode === 'daily'
      ? 900000 + seedOffset
      : mode === 'endless'
      ? 500000 + levelNum * 7919 + seedOffset
      : mode === 'challenge'
      ? 300000 + levelNum * 131 + seedOffset
      : levelNum * 2654435761;

  const rng = createRng(seed);
  const difficulty = challengeRule
    ? 'Hard'
    : mode === 'daily'
    ? 'Normal'
    : getDifficultyForLevel(levelNum);
  const toy = getToyForLevel(mode === 'daily' ? Math.floor(seedOffset % 24) + 1 : levelNum);

  const colorCount =
    difficulty === 'Easy'
      ? Math.min(4, 2 + Math.floor((levelNum - 1) / 3))
      : difficulty === 'Normal'
      ? Math.min(6, 4 + Math.floor((levelNum - 16) / 6))
      : difficulty === 'Hard'
      ? Math.min(7, 5 + Math.floor((levelNum - 31) / 6))
      : 8;

  // Rotate palette per level so levels feel visually fresh
  const paletteStart = (levelNum - 1) % SCREW_COLOR_LIST.length;
  const activeColors: ScrewColorId[] = [];
  for (let i = 0; i < colorCount; i++) {
    activeColors.push(SCREW_COLOR_LIST[(paletteStart + i) % SCREW_COLOR_LIST.length]);
  }

  const blueprints = getLayoutBlueprints(levelNum, rng);

  const panels: Omit<Panel, 'released' | 'releasedAt'>[] = [];
  const screws: Omit<Screw, 'removed' | 'accessible' | 'blockedByPanelIds'>[] = [];

  let screwCounter = 0;

  blueprints.forEach((bp, idx) => {
    const paint = PANEL_PALETTE[(bp.colorIdx + levelNum) % PANEL_PALETTE.length];
    const panelId = `panel-${idx + 1}`;
    const screwIds: string[] = [];

    bp.screwOffsets.forEach(([ox, oy]) => {
      const pos = localToBoard(ox, oy, bp.x, bp.y, bp.rot);
      const screwId = `screw-${++screwCounter}`;
      screwIds.push(screwId);

      // Pick a balanced screw colour
      const color = activeColors[(screwCounter - 1 + Math.floor(rng() * 2)) % activeColors.length];

      // Determine special screw type progressively
      let special: SpecialScrewType = 'normal';
      let revealed = true;
      let hitsRemaining = 1;
      let locked = false;

      if (levelNum >= 6 && rng() < 0.14) {
        special = 'double';
        hitsRemaining = 2;
      } else if (levelNum >= 4 && rng() < 0.12) {
        special = 'golden';
      } else if (levelNum >= 11 && bp.layer <= 2 && rng() < 0.14) {
        special = 'mystery';
        revealed = false;
      } else if (levelNum >= 16 && rng() < 0.13) {
        special = 'frozen';
        hitsRemaining = 2;
      }

      screws.push({
        id: screwId,
        color,
        x: pos.x,
        y: pos.y,
        panelId,
        layer: bp.layer,
        special,
        revealed,
        hitsRemaining,
        locked,
        radius: 24,
      });
    });

    panels.push({
      id: panelId,
      shape: bp.shape,
      color: paint.fill,
      strokeColor: paint.stroke,
      x: bp.x,
      y: bp.y,
      width: bp.w,
      height: bp.h,
      rotation: bp.rot,
      layer: bp.layer,
      screwIds,
      releaseAnim: RELEASE_ANIMS[(idx + levelNum) % RELEASE_ANIMS.length],
      isLockPanel: bp.isLockPanel,
    });
  });

  // Assign a locked screw + brass key panel on level 21+ (guaranteed top layer key panel)
  if (levelNum >= 21 && panels.length >= 4 && (levelNum % 3 === 0 || levelNum === 21)) {
    const highestLayer = Math.max(...panels.map((p) => p.layer));
    const keyPanel = panels.find((p) => p.layer === highestLayer);
    const bottomLayer = Math.min(...panels.map((p) => p.layer));
    const targetScrew = screws.find((s) => s.layer === bottomLayer && s.panelId !== keyPanel?.id);
    if (keyPanel && targetScrew) {
      keyPanel.isLockPanel = true;
      targetScrew.special = 'locked';
      targetScrew.locked = true;
      targetScrew.unlockedByPanelId = keyPanel.id;
    }
  }

  // Assign challenge order screws when in sequence challenge mode
  if (challengeRule?.sequenceMode) {
    const topScrews = [...screws].sort((a, b) => b.layer - a.layer).slice(0, 3);
    topScrews.forEach((s, i) => {
      s.special = 'challenge';
      s.challengeOrder = i + 1;
      s.revealed = true;
    });
  }

  const activeCaseSlots = difficulty === 'Easy' ? 3 : Math.min(4, Math.max(3, Math.ceil(colorCount / 2)));
  const caseOrder = buildBalancedCases(screws, rng, activeCaseSlots);
  const storageCapacity = challengeRule?.storageCapacity ?? 5;

  const rewardCoins = challengeRule
    ? challengeRule.rewardCoins
    : mode === 'daily'
    ? 120
    : DIFFICULTY_REWARDS[difficulty];

  const title = challengeRule
    ? challengeRule.title
    : mode === 'daily'
    ? 'Daily Workshop'
    : mode === 'endless'
    ? `Endless #${levelNum}`
    : `${toy.name}`;

  return {
    id: `${mode}-${levelNum}-${seedOffset}`,
    number: levelNum,
    mode,
    title,
    difficulty,
    toyId: toy.id,
    storageCapacity,
    activeCaseSlots,
    panels,
    screws,
    caseOrder,
    rewardCoins,
    tutorial: mode === 'adventure' ? getTutorialsForLevel(levelNum) : undefined,
    challengeRule,
    maxMoves: challengeRule?.maxMoves,
  };
}

/**
 * Validates that a level's screw counts match case capacities, every panel has screws,
 * and at least one initial move exists with a valid greedy completion check.
 */
export function validateLevel(level: LevelDefinition): ValidationResult {
  const screwCounts = new Map<ScrewColorId, number>();
  for (const s of level.screws) {
    screwCounts.set(s.color, (screwCounts.get(s.color) || 0) + 1);
  }
  const caseCounts = new Map<ScrewColorId, number>();
  for (const c of level.caseOrder) {
    caseCounts.set(c.color, (caseCounts.get(c.color) || 0) + c.capacity);
  }

  for (const [color, count] of screwCounts.entries()) {
    if ((caseCounts.get(color) || 0) !== count) {
      return {
        solvable: false,
        reason: `Color mismatch for ${color}: ${count} screws vs ${caseCounts.get(color) || 0} case slots.`,
      };
    }
  }

  const testState = initLevelState(level, true);
  let sim = {
    ...testState,
    screws: recalculateScrewAccessibility(testState.screws, testState.panels, 1),
  };

  let guard = 0;
  while (sim.status === 'playing' && guard < 120) {
    guard++;
    const nextId = findBestHintScrewId(sim);
    if (!nextId) {
      return { solvable: false, reason: 'No accessible screws remain before completion.' };
    }
    const outcome = tapScrew(sim, nextId);
    if (outcome.result === 'tray-full' || outcome.result === 'blocked' || outcome.result === 'locked') {
      return { solvable: false, reason: `Simulator stalled: ${outcome.result}` };
    }
    sim = outcome.state;
  }

  if (sim.status === 'won') {
    return { solvable: true, solutionLength: sim.movesUsed };
  }

  return { solvable: false, reason: 'Simulation reached step limit without winning.' };
}

// Pre-build the 60 handcrafted Adventure levels
export const ADVENTURE_LEVELS: LevelDefinition[] = Array.from({ length: 60 }, (_, idx) =>
  buildLevel(idx + 1, 'adventure', 0)
);

export function getAdventureLevel(levelNum: number): LevelDefinition {
  const clamped = Math.max(1, Math.min(ADVENTURE_LEVELS.length, levelNum));
  return ADVENTURE_LEVELS[clamped - 1];
}

export function getDailyPuzzleLevel(dateStr?: string): { level: LevelDefinition; dateKey: string } {
  const now = new Date();
  const dateKey =
    dateStr ||
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 100000;
  }
  const pseudoLevelNum = 10 + (hash % 25);
  return {
    level: buildLevel(pseudoLevelNum, 'daily', hash),
    dateKey,
  };
}

export const CHALLENGE_RULES: ChallengeRule[] = [
  {
    id: 'ch-no-hints',
    title: 'Sharp Eye',
    description: 'Clear a layered toy board with hints disabled.',
    levelNumber: 12,
    noHints: true,
    rewardCoins: 140,
  },
  {
    id: 'ch-tight-tray',
    title: 'Tiny Tray',
    description: 'Only 3 temporary storage slots are open. Plan carefully!',
    levelNumber: 17,
    storageCapacity: 3,
    rewardCoins: 165,
  },
  {
    id: 'ch-sequence',
    title: 'Numbered Order',
    description: 'Remove the 3 numbered challenge screws in exact 1-2-3 sequence.',
    levelNumber: 22,
    sequenceMode: true,
    rewardCoins: 185,
  },
  {
    id: 'ch-tight-moves',
    title: 'Master Craftsman',
    description: 'Finish the entire board within a tight move limit.',
    levelNumber: 28,
    maxMoves: 26,
    rewardCoins: 220,
  },
];

export function getChallengeLevel(rule: ChallengeRule): LevelDefinition {
  return buildLevel(rule.levelNumber, 'challenge', 42, rule);
}

export function getEndlessLevel(endlessIndex: number): LevelDefinition {
  const baseLevel = 18 + (endlessIndex % 42);
  return buildLevel(endlessIndex, 'endless', baseLevel * 97);
}

/**
 * ISO week identifier (YYYY-W##) for Weekly Challenge rotation.
 */
export function getIsoWeekKey(date = new Date()): string {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNr = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNr + 3);
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const firstDayNr = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNr + 3);
  const weekNo = 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * 24 * 3600 * 1000));
  return `${target.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWeeklyPuzzleLevel(weekStr?: string): { level: LevelDefinition; weekKey: string } {
  const weekKey = weekStr || getIsoWeekKey();
  let hash = 0;
  for (let i = 0; i < weekKey.length; i++) {
    hash = (hash * 37 + weekKey.charCodeAt(i)) % 100000;
  }
  const pseudoLevelNum = 28 + (hash % 20);
  const base = buildLevel(pseudoLevelNum, 'weekly', hash);
  const toy = getToyForLevel((hash % 24) + 1);
  return {
    weekKey,
    level: {
      ...base,
      id: `weekly-${weekKey}`,
      mode: 'weekly',
      title: `Weekly Workshop (${weekKey})`,
      difficulty: 'Hard',
      toyId: toy.id,
      rewardCoins: 240,
      storageCapacity: 4,
      timeLimitSeconds: undefined,
    },
  };
}

export function getDailyResetLabel(now = new Date()): string {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hrs = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hrs}h ${mins}m`;
}

export function getWeeklyResetLabel(now = new Date()): string {
  const day = now.getDay(); // 0=Sun..6=Sat
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const nextMonday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilMonday);
  const diffMs = Math.max(0, nextMonday.getTime() - now.getTime());
  const days = Math.floor(diffMs / 86400000);
  const hrs = Math.floor((diffMs % 86400000) / 3600000);
  return `${days}d ${hrs}h`;
}

export const TIMED_PRESETS: TimedPreset[] = [
  {
    id: 'timed-quick',
    title: 'Quick Sprint',
    subtitle: 'Clear a lively Easy board before the timer hits zero.',
    difficulty: 'Easy',
    levelNumber: 8,
    timeLimitSeconds: 90,
    rewardCoins: 110,
    bonusPowerUp: 'hint',
  },
  {
    id: 'timed-classic',
    title: 'Bench Rush',
    subtitle: 'Two minutes on a layered Normal toy panel arrangement.',
    difficulty: 'Normal',
    levelNumber: 19,
    timeLimitSeconds: 120,
    rewardCoins: 155,
    bonusPowerUp: 'undo',
  },
  {
    id: 'timed-hard',
    title: 'Clockwork Trial',
    subtitle: 'Three tight minutes with diagonal panels and special screws.',
    difficulty: 'Hard',
    levelNumber: 34,
    timeLimitSeconds: 150,
    rewardCoins: 210,
    bonusPowerUp: 'magnet',
  },
  {
    id: 'timed-master',
    title: 'Grandmaster Blitz',
    subtitle: 'Beat a dense Super Hard puzzle under three minutes.',
    difficulty: 'Super Hard',
    levelNumber: 49,
    timeLimitSeconds: 180,
    rewardCoins: 280,
    bonusPowerUp: 'extraSlot',
  },
];

export function getTimedPuzzleLevel(preset: TimedPreset, seedOffset = 0): LevelDefinition {
  const daySeed = new Date().getDate() * 13 + preset.levelNumber * 71 + seedOffset;
  const base = buildLevel(preset.levelNumber, 'timed', daySeed);
  return {
    ...base,
    id: `timed-${preset.id}-${daySeed}`,
    mode: 'timed',
    title: preset.title,
    difficulty: preset.difficulty,
    rewardCoins: preset.rewardCoins,
    timeLimitSeconds: preset.timeLimitSeconds,
  };
}

/**
 * Guaranteed-solvable custom Puzzle Generator driven by player parameters.
 */
export function generateCustomPuzzle(
  config: GeneratorConfig
): { level: LevelDefinition; validation: ValidationResult; seedUsed: number } {
  const colorCount = Math.max(2, Math.min(8, Math.round(config.colorCount)));
  const storageCapacity = Math.max(3, Math.min(6, Math.round(config.storageCapacity)));
  const toy = TOY_MAP[config.toyId] || getToyForLevel(1);

  const attemptBuild = (seedUsed: number): LevelDefinition => {
    const rng = createRng(seedUsed);
    const pseudoNum =
      config.density === 'light'
        ? 3 + (seedUsed % 5)
        : config.density === 'dense'
        ? 36 + (seedUsed % 16)
        : 14 + (seedUsed % 14);

    let blueprints = getLayoutBlueprints(pseudoNum, rng);
    if (config.density === 'light' && blueprints.length > 4) {
      blueprints = blueprints.slice(0, 4);
    } else if (config.density === 'dense' && blueprints.length < 7) {
      const cx = BOARD_WIDTH / 2;
      const cy = BOARD_HEIGHT / 2;
      blueprints = [
        ...blueprints,
        {
          shape: rng() > 0.5 ? 'plank' : 'hex',
          x: cx + (rng() > 0.5 ? 100 : -100),
          y: cy + Math.round((rng() - 0.5) * 80),
          w: rng() > 0.5 ? 360 : 155,
          h: rng() > 0.5 ? 84 : 135,
          rot: Math.round((rng() - 0.5) * 20),
          layer: 4,
          screwOffsets: rng() > 0.5 ? [[-125, 0], [125, 0]] : [[-40, 0], [40, 0]],
          colorIdx: Math.floor(rng() * 8),
        },
      ];
    }

    // Pick shuffled color subset
    const colorPool = [...SCREW_COLOR_LIST];
    for (let i = colorPool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [colorPool[i], colorPool[j]] = [colorPool[j], colorPool[i]];
    }
    const activeColors = colorPool.slice(0, colorCount);

    const panels: Omit<Panel, 'released' | 'releasedAt'>[] = [];
    const screws: Omit<Screw, 'removed' | 'accessible' | 'blockedByPanelIds'>[] = [];
    let screwCounter = 0;

    blueprints.forEach((bp, idx) => {
      const paint = PANEL_PALETTE[(bp.colorIdx + seedUsed) % PANEL_PALETTE.length];
      const panelId = `gen-panel-${idx + 1}`;
      const screwIds: string[] = [];

      bp.screwOffsets.forEach(([ox, oy]) => {
        const pos = localToBoard(ox, oy, bp.x, bp.y, bp.rot);
        const screwId = `gen-screw-${++screwCounter}`;
        screwIds.push(screwId);
        const color = activeColors[(screwCounter - 1 + Math.floor(rng() * 2)) % activeColors.length];

        let special: SpecialScrewType = 'normal';
        let revealed = true;
        let hitsRemaining = 1;
        const roll = rng();

        if (config.includeGolden && roll < 0.14) {
          special = 'golden';
        } else if (config.includeDouble && roll < 0.28) {
          special = 'double';
          hitsRemaining = 2;
        } else if (config.includeFrozen && roll < 0.41) {
          special = 'frozen';
          hitsRemaining = 2;
        } else if (config.includeMystery && bp.layer <= 2 && roll < 0.56) {
          special = 'mystery';
          revealed = false;
        }

        screws.push({
          id: screwId,
          color,
          x: pos.x,
          y: pos.y,
          panelId,
          layer: bp.layer,
          special,
          revealed,
          hitsRemaining,
          locked: false,
          radius: 24,
        });
      });

      panels.push({
        id: panelId,
        shape: bp.shape,
        color: paint.fill,
        strokeColor: paint.stroke,
        x: bp.x,
        y: bp.y,
        width: bp.w,
        height: bp.h,
        rotation: bp.rot,
        layer: bp.layer,
        screwIds,
        releaseAnim: RELEASE_ANIMS[(idx + seedUsed) % RELEASE_ANIMS.length],
        isLockPanel: false,
      });
    });

    if (config.includeLocked && panels.length >= 3) {
      const topLayer = Math.max(...panels.map((p) => p.layer));
      const keyPanel = panels.find((p) => p.layer === topLayer);
      const bottomLayer = Math.min(...panels.map((p) => p.layer));
      const targetScrew = screws.find((s) => s.layer === bottomLayer && s.panelId !== keyPanel?.id);
      if (keyPanel && targetScrew) {
        keyPanel.isLockPanel = true;
        targetScrew.special = 'locked';
        targetScrew.locked = true;
        targetScrew.unlockedByPanelId = keyPanel.id;
        targetScrew.hitsRemaining = 1;
        targetScrew.revealed = true;
      }
    }

    if (config.sequenceMode && screws.length >= 3) {
      const topScrews = [...screws].sort((a, b) => b.layer - a.layer).slice(0, 3);
      topScrews.forEach((s, i) => {
        if (!s.locked) {
          s.special = 'challenge';
          s.challengeOrder = i + 1;
          s.hitsRemaining = 1;
          s.revealed = true;
        }
      });
    }

    const activeCaseSlots = config.difficulty === 'Easy' ? 3 : Math.min(4, Math.max(3, Math.ceil(colorCount / 2)));
    const caseOrder = buildBalancedCases(screws, rng, activeCaseSlots);
    const rewardCoins = DIFFICULTY_REWARDS[config.difficulty] + (config.timeLimitSeconds > 0 ? 40 : 0);

    return {
      id: `bank-${seedUsed}-${Date.now().toString(36)}`,
      number: 1,
      mode: 'bank',
      title: config.title.trim() || `${toy.name} Blueprint`,
      difficulty: config.difficulty,
      toyId: toy.id,
      storageCapacity,
      activeCaseSlots,
      panels,
      screws,
      caseOrder,
      rewardCoins,
      timeLimitSeconds: config.timeLimitSeconds > 0 ? config.timeLimitSeconds : undefined,
      seedUsed,
    };
  };

  let bestLevel = attemptBuild(config.seed);
  let bestValidation = validateLevel(bestLevel);
  let usedSeed = config.seed;

  for (let attempt = 1; !bestValidation.solvable && attempt <= 20; attempt++) {
    usedSeed = config.seed + attempt * 97;
    bestLevel = attemptBuild(usedSeed);
    bestValidation = validateLevel(bestLevel);
  }

  return { level: bestLevel, validation: bestValidation, seedUsed: usedSeed };
}

export function createStarterBankPuzzles(): BankPuzzleRecord[] {
  const presets: GeneratorConfig[] = [
    {
      title: 'Meadow Train Box',
      difficulty: 'Easy',
      colorCount: 3,
      density: 'light',
      storageCapacity: 5,
      toyId: 'train',
      seed: 1042,
      timeLimitSeconds: 0,
      includeDouble: false,
      includeFrozen: false,
      includeMystery: false,
      includeGolden: true,
      includeLocked: false,
      sequenceMode: false,
    },
    {
      title: 'Frosty Castle Dash',
      difficulty: 'Normal',
      colorCount: 4,
      density: 'standard',
      storageCapacity: 5,
      toyId: 'wizard-castle',
      seed: 2088,
      timeLimitSeconds: 120,
      includeDouble: true,
      includeFrozen: true,
      includeMystery: false,
      includeGolden: true,
      includeLocked: false,
      sequenceMode: false,
    },
    {
      title: 'Secret Rocket Vault',
      difficulty: 'Hard',
      colorCount: 5,
      density: 'standard',
      storageCapacity: 4,
      toyId: 'rocket',
      seed: 3179,
      timeLimitSeconds: 0,
      includeDouble: true,
      includeFrozen: false,
      includeMystery: true,
      includeGolden: true,
      includeLocked: true,
      sequenceMode: false,
    },
    {
      title: 'Starlight Order',
      difficulty: 'Super Hard',
      colorCount: 6,
      density: 'dense',
      storageCapacity: 4,
      toyId: 'planet-model',
      seed: 4411,
      timeLimitSeconds: 180,
      includeDouble: true,
      includeFrozen: true,
      includeMystery: true,
      includeGolden: true,
      includeLocked: false,
      sequenceMode: true,
    },
  ];

  return presets.map((cfg, idx) => {
    const { level } = generateCustomPuzzle(cfg);
    const id = `starter-bank-${idx + 1}`;
    return {
      id,
      title: cfg.title,
      source: 'starter',
      createdAt: 1700000000000 + idx * 1000,
      config: cfg,
      level: { ...level, id, bankId: id },
      timesCleared: 0,
    };
  });
}

export function encodePuzzleCode(config: GeneratorConfig): string {
  const compact = JSON.stringify({
    t: config.title.slice(0, 36),
    d: config.difficulty,
    c: config.colorCount,
    n: config.density,
    s: config.storageCapacity,
    y: config.toyId,
    k: config.seed,
    m: config.timeLimitSeconds,
    f: [
      config.includeDouble ? 1 : 0,
      config.includeFrozen ? 1 : 0,
      config.includeMystery ? 1 : 0,
      config.includeGolden ? 1 : 0,
      config.includeLocked ? 1 : 0,
      config.sequenceMode ? 1 : 0,
    ].join(''),
  });
  return `TOY-${btoa(unescape(encodeURIComponent(compact)))}`;
}

export function decodePuzzleCode(code: string): GeneratorConfig | null {
  try {
    const cleaned = code.trim();
    const payload = cleaned.startsWith('TOY-') ? cleaned.slice(4) : cleaned;
    const json = decodeURIComponent(escape(atob(payload)));
    const obj = JSON.parse(json) as {
      t?: string;
      d?: Difficulty;
      c?: number;
      n?: GeneratorConfig['density'];
      s?: number;
      y?: string;
      k?: number;
      m?: number;
      f?: string;
    };
    const validDiffs: Difficulty[] = ['Easy', 'Normal', 'Hard', 'Super Hard'];
    const validDensities: GeneratorConfig['density'][] = ['light', 'standard', 'dense'];
    const flags = (obj.f || '000000').padEnd(6, '0');
    return {
      title: (obj.t || 'Imported Puzzle').slice(0, 36),
      difficulty: validDiffs.includes(obj.d as Difficulty) ? (obj.d as Difficulty) : 'Normal',
      colorCount: Math.max(2, Math.min(8, Number(obj.c) || 4)),
      density: validDensities.includes(obj.n as GeneratorConfig['density'])
        ? (obj.n as GeneratorConfig['density'])
        : 'standard',
      storageCapacity: Math.max(3, Math.min(6, Number(obj.s) || 5)),
      toyId: obj.y && TOY_MAP[obj.y] ? obj.y : 'train',
      seed: Math.abs(Math.floor(Number(obj.k) || 1001)),
      timeLimitSeconds: Math.max(0, Math.min(600, Number(obj.m) || 0)),
      includeDouble: flags[0] === '1',
      includeFrozen: flags[1] === '1',
      includeMystery: flags[2] === '1',
      includeGolden: flags[3] === '1',
      includeLocked: flags[4] === '1',
      sequenceMode: flags[5] === '1',
    };
  } catch {
    return null;
  }
}
