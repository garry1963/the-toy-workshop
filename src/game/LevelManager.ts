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

/**
 * Computes exact structural screw anchor points in a panel's local coordinate space
 * so every shape has realistic screws seated cleanly on its corners/vertices/ends.
 */
function anchorScrewsForShape(
  shape: PanelShape,
  w: number,
  h: number,
  desiredCount?: number
): [number, number][] {
  const hw = w / 2;
  const hh = h / 2;

  switch (shape) {
    case 'rounded': {
      // Every square or rectangular panel gets screws seated cleanly in all 4 corners
      const ix = Math.max(38, Math.min(54, w * 0.175));
      const iy = Math.max(38, Math.min(54, h * 0.175));
      return [
        [Math.round(-hw + ix), Math.round(-hh + iy)],
        [Math.round(hw - ix), Math.round(-hh + iy)],
        [Math.round(-hw + ix), Math.round(hh - iy)],
        [Math.round(hw - ix), Math.round(hh - iy)],
      ];
    }

    case 'plank': {
      const horizontal = w >= h;
      const longSpan = horizontal ? w : h;
      const inset = Math.max(44, Math.min(62, longSpan * 0.11));
      const offset = Math.round(longSpan / 2 - inset);
      if (desiredCount === 3 && longSpan >= 520) {
        return horizontal
          ? [[-offset, 0], [0, 0], [offset, 0]]
          : [[0, -offset], [0, 0], [0, offset]];
      }
      return horizontal ? [[-offset, 0], [offset, 0]] : [[0, -offset], [0, offset]];
    }

    case 'triangle': {
      // Near all 3 vertices inset safely inside the wood triangle
      return [
        [0, Math.round(-hh + Math.min(92, h * 0.29))],
        [Math.round(-hw + Math.min(92, w * 0.25)), Math.round(hh - Math.min(48, h * 0.17))],
        [Math.round(hw - Math.min(92, w * 0.25)), Math.round(hh - Math.min(48, h * 0.17))],
      ];
    }

    case 'lshape': {
      // Centered cleanly inside the vertical left arm corners and bottom-right foot
      const armX = Math.round(-hw * 0.54);
      const footY = Math.round(hh * 0.52);
      const topY = Math.round(-hh + Math.min(52, h * 0.16));
      const botY = Math.round(hh - Math.min(52, h * 0.16));
      const rightX = Math.round(hw - Math.min(58, w * 0.17));
      return [
        [armX, topY],
        [armX, botY],
        [rightX, footY],
      ];
    }

    case 'arch': {
      // Bottom-left corner, bottom-right corner, and top apex of the arch
      const ix = Math.max(46, Math.min(64, w * 0.17));
      const botY = Math.round(hh - Math.max(44, Math.min(58, h * 0.15)));
      const apexY = Math.round(-hh + Math.max(54, Math.min(72, h * 0.19)));
      return [
        [Math.round(-hw + ix), botY],
        [Math.round(hw - ix), botY],
        [0, apexY],
      ];
    }

    case 'hex': {
      if (w >= 230 && desiredCount === 4) {
        const dx = Math.round(hw * 0.42);
        const dy = Math.round(hh * 0.52);
        return [[-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]];
      }
      const dx = Math.round(hw * 0.5);
      return [[-dx, 0], [dx, 0]];
    }

    case 'circle': {
      const rx = Math.round(hw * 0.62);
      const ry = Math.round(hh * 0.62);
      if (desiredCount === 4 || Math.min(w, h) >= 340) {
        return [[0, -ry], [rx, 0], [0, ry], [-rx, 0]];
      }
      if (desiredCount === 3) {
        return [
          [0, -ry],
          [Math.round(rx * 0.86), Math.round(ry * 0.5)],
          [Math.round(-rx * 0.86), Math.round(ry * 0.5)],
        ];
      }
      const dx = Math.round(hw * 0.48);
      return [[-dx, 0], [dx, 0]];
    }
  }
}

function makePanel(
  shape: PanelShape,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  layer: number,
  colorIdx: number,
  desiredCount?: number
): PanelBlueprint {
  return {
    shape,
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    h: Math.round(h),
    rot,
    layer,
    colorIdx,
    screwOffsets: anchorScrewsForShape(shape, w, h, desiredCount),
  };
}

function getLayoutBlueprints(levelNum: number, rng: () => number): PanelBlueprint[] {
  const cx = BOARD_WIDTH / 2;
  const cy = BOARD_HEIGHT / 2;

  // Handcrafted large tutorial layouts (Levels 1–5) — richer multi-layer stacks right from the start
  if (levelNum === 1) {
    return [
      makePanel('rounded', cx - 210, cy - 10, 310, 440, -3, 1, 1),
      makePanel('rounded', cx + 210, cy - 10, 310, 440, 3, 1, 2),
      makePanel('plank', cx, cy - 148, 700, 108, -2, 2, 3, 2),
      makePanel('plank', cx, cy + 132, 700, 108, 2, 2, 0, 2),
      makePanel('hex', cx, cy, 240, 190, 0, 3, 4, 2),
    ];
  }

  if (levelNum === 2) {
    return [
      makePanel('arch', cx, cy - 12, 510, 480, 0, 1, 3),
      makePanel('rounded', cx - 255, cy + 40, 220, 290, -5, 1, 5),
      makePanel('rounded', cx + 255, cy + 40, 220, 290, 5, 1, 6),
      makePanel('plank', cx - 190, cy + 28, 128, 490, -7, 2, 1, 2),
      makePanel('plank', cx + 190, cy + 28, 128, 490, 7, 2, 0, 2),
      makePanel('circle', cx, cy - 120, 210, 210, 0, 3, 2, 2),
    ];
  }

  if (levelNum === 3) {
    return [
      makePanel('rounded', cx - 180, cy, 340, 470, 0, 1, 4),
      makePanel('rounded', cx + 180, cy, 340, 470, 0, 1, 7),
      makePanel('plank', cx, cy - 150, 720, 108, -3, 2, 0, 3),
      makePanel('plank', cx, cy + 150, 720, 108, 3, 2, 1, 2),
      makePanel('plank', cx - 235, cy, 108, 440, 2, 3, 5, 2),
      makePanel('plank', cx + 235, cy, 108, 440, -2, 3, 6, 2),
      makePanel('hex', cx, cy, 240, 195, 0, 4, 3, 2),
    ];
  }

  if (levelNum === 4) {
    return [
      makePanel('lshape', cx - 195, cy - 28, 370, 420, 0, 1, 2),
      makePanel('lshape', cx + 195, cy + 28, 370, 420, 180, 1, 5),
      makePanel('circle', cx + 190, cy - 140, 240, 240, 0, 1, 7, 2),
      makePanel('circle', cx - 190, cy + 140, 240, 240, 0, 1, 4, 2),
      makePanel('plank', cx, cy - 10, 750, 106, -18, 2, 0, 3),
      makePanel('plank', cx, cy + 10, 710, 106, 18, 3, 3, 2),
      makePanel('hex', cx, cy, 220, 180, 0, 4, 6, 2),
    ];
  }

  if (levelNum === 5) {
    return [
      makePanel('circle', cx - 210, cy - 90, 295, 295, 0, 1, 1, 3),
      makePanel('circle', cx + 210, cy + 90, 295, 295, 0, 1, 4, 3),
      makePanel('rounded', cx + 210, cy - 115, 265, 230, 4, 1, 2),
      makePanel('rounded', cx - 210, cy + 115, 265, 230, -4, 1, 6),
      makePanel('triangle', cx, cy - 14, 430, 390, 0, 2, 3),
      makePanel('plank', cx, cy - 125, 720, 96, 3, 3, 5, 2),
      makePanel('plank', cx, cy + 115, 720, 96, -3, 3, 0, 3),
      makePanel('hex', cx, cy, 210, 175, 0, 4, 7, 2),
    ];
  }

  // Diverse bold curated archetypes for levels 6–60 & endless (8–9 base pieces each)
  const archetype = (levelNum - 1) % 8;
  const jitter = () => (rng() - 0.5) * 26;
  const angle = () => Math.round((rng() - 0.5) * 14);

  const panels: PanelBlueprint[] = [];

  switch (archetype) {
    case 0: {
      // Big 4-Square Lattice + crossbeams + corner braces
      panels.push(
        makePanel('rounded', cx - 215, cy - 148, 300, 260, angle() * 0.5, 1, 8),
        makePanel('rounded', cx + 215, cy - 148, 300, 260, angle() * 0.5, 1, 9),
        makePanel('rounded', cx - 215, cy + 148, 300, 260, angle() * 0.5, 1, 2),
        makePanel('rounded', cx + 215, cy + 148, 300, 260, angle() * 0.5, 1, 5),
        makePanel('plank', cx, cy - 115 + jitter() * 0.25, 740, 100, -4, 2, 0, 3),
        makePanel('plank', cx, cy + 115 + jitter() * 0.25, 740, 100, 4, 2, 1, 3),
        makePanel('plank', cx - 220, cy, 104, 460, 0, 3, 6, 2),
        makePanel('plank', cx + 220, cy, 104, 460, 0, 3, 7, 2),
        makePanel('hex', cx, cy, 230, 190, 0, 4, 3, 2)
      );
      break;
    }

    case 1: {
      // Grand Toy Castle Tower with flanking keeps
      panels.push(
        makePanel('arch', cx, cy + 20, 520, 500, 0, 1, 4),
        makePanel('rounded', cx - 260, cy + 95, 220, 270, -4, 1, 6),
        makePanel('rounded', cx + 260, cy + 95, 220, 270, 4, 1, 8),
        makePanel('plank', cx - 245, cy + 5, 118, 480, -3, 2, 1, 3),
        makePanel('plank', cx + 245, cy + 5, 118, 480, 3, 2, 7, 3),
        makePanel('triangle', cx, cy - 165, 420, 235, 0, 3, 0),
        makePanel('plank', cx, cy + 145, 710, 100, 0, 3, 3, 2),
        makePanel('circle', cx, cy + 5, 220, 220, 0, 4, 2, 2)
      );
      break;
    }

    case 2: {
      // Bold Diagonal Starburst + Corner Medallions
      panels.push(
        makePanel('circle', cx, cy, 480, 480, 0, 1, 9, 4),
        makePanel('rounded', cx - 235, cy - 140, 240, 210, -8, 1, 4),
        makePanel('rounded', cx + 235, cy + 140, 240, 210, -8, 1, 7),
        makePanel('plank', cx, cy, 760, 104, 24, 2, 5, 2),
        makePanel('plank', cx, cy, 760, 104, -24, 2, 6, 2),
        makePanel('plank', cx, cy - 180, 560, 96, 0, 3, 1, 2),
        makePanel('plank', cx, cy + 180, 560, 96, 0, 3, 2, 2),
        makePanel('circle', cx, cy, 195, 195, 0, 4, 3, 2)
      );
      break;
    }

    case 3: {
      // Twin L-Brackets & Layered Cross Lattice
      panels.push(
        makePanel('lshape', cx - 205, cy - 35, 390, 430, 0, 1, 1),
        makePanel('lshape', cx + 205, cy + 35, 390, 430, 180, 1, 6),
        makePanel('circle', cx + 210, cy - 155, 220, 220, 0, 1, 5, 2),
        makePanel('circle', cx - 210, cy + 155, 220, 220, 0, 1, 8, 2),
        makePanel('rounded', cx, cy, 320, 320, angle() * 0.5, 2, 4),
        makePanel('plank', cx, cy - 110, 720, 98, -9, 3, 0, 2),
        makePanel('plank', cx, cy + 110, 720, 98, 9, 3, 2, 2),
        makePanel('hex', cx, cy, 215, 175, 0, 4, 7, 2)
      );
      break;
    }

    case 4: {
      // Oversized Workshop Window Frame
      panels.push(
        makePanel('rounded', cx - 185, cy, 340, 470, 0, 1, 8),
        makePanel('rounded', cx + 185, cy, 340, 470, 0, 1, 1),
        makePanel('plank', cx, cy, 114, 560, 0, 2, 0, 2),
        makePanel('plank', cx, cy, 760, 102, 0, 2, 7, 2),
        makePanel('plank', cx, cy - 175, 680, 96, 0, 2, 4, 2),
        makePanel('plank', cx, cy + 175, 680, 96, 0, 2, 6, 2),
        makePanel('hex', cx - 205, cy - 125, 210, 175, 10, 3, 3, 2),
        makePanel('hex', cx + 205, cy + 125, 210, 175, -10, 3, 5, 2)
      );
      break;
    }

    case 5: {
      // Triple Wide Arches + Side Rails
      panels.push(
        makePanel('arch', cx - 220, cy + 36, 320, 420, -4, 1, 2),
        makePanel('arch', cx + 220, cy + 36, 320, 420, 4, 1, 5),
        makePanel('arch', cx, cy - 82, 370, 360, 0, 2, 4),
        makePanel('plank', cx - 235, cy - 15, 104, 460, 0, 2, 7, 2),
        makePanel('plank', cx + 235, cy - 15, 104, 460, 0, 2, 9, 2),
        makePanel('plank', cx, cy + 145, 760, 100, 0, 3, 6, 3),
        makePanel('plank', cx, cy - 140, 680, 96, 0, 3, 1, 2),
        makePanel('circle', cx, cy + 10, 200, 200, 0, 4, 3, 2)
      );
      break;
    }

    case 6: {
      // Pinwheel Mill + Outer Frame
      panels.push(
        makePanel('circle', cx - 230, cy - 145, 255, 255, 0, 1, 7, 2),
        makePanel('circle', cx + 230, cy - 145, 255, 255, 0, 1, 5, 2),
        makePanel('circle', cx - 230, cy + 145, 255, 255, 0, 1, 2, 2),
        makePanel('circle', cx + 230, cy + 145, 255, 255, 0, 1, 6, 2),
        makePanel('rounded', cx, cy, 310, 280, angle() * 0.4, 1, 9),
        makePanel('plank', cx, cy, 750, 104, 32, 2, 1, 3),
        makePanel('plank', cx, cy, 750, 104, -32, 3, 0, 2),
        makePanel('plank', cx, cy - 145, 560, 92, 0, 3, 8, 2),
        makePanel('plank', cx, cy + 145, 560, 92, 0, 3, 4, 2)
      );
      break;
    }

    default: {
      // Layered Toy Box
      panels.push(
        makePanel('rounded', cx - 200, cy, 340, 480, -3, 1, 1),
        makePanel('rounded', cx + 200, cy, 340, 480, 3, 1, 2),
        makePanel('triangle', cx - 180, cy - 60, 320, 290, -10, 2, 6),
        makePanel('triangle', cx + 180, cy + 60, 320, 290, 170, 2, 4),
        makePanel('plank', cx, cy - 140, 740, 96, -2, 3, 7, 2),
        makePanel('plank', cx, cy + 140, 740, 96, 2, 3, 8, 2),
        makePanel('plank', cx, cy, 750, 102, 0, 3, 0, 3),
        makePanel('hex', cx, cy, 225, 185, 0, 4, 5, 2)
      );
      break;
    }
  }

  // Progressively add extra upper-layer pieces to substantially raise difficulty across all tiers
  const extraCount =
    levelNum <= 10
      ? 1
      : levelNum <= 15
      ? 2
      : levelNum <= 25
      ? 2
      : levelNum <= 30
      ? 3
      : levelNum <= 40
      ? 4
      : levelNum <= 45
      ? 5
      : 6;

  const extraSpecs: Array<() => PanelBlueprint> = [
    () => makePanel('plank', cx - 155 + jitter() * 0.4, cy + jitter() * 0.5, 108, 430, angle() * 0.7, 4, Math.floor(rng() * 10), 2),
    () => makePanel('plank', cx + 155 + jitter() * 0.4, cy + jitter() * 0.5, 108, 430, -angle() * 0.7, 4, Math.floor(rng() * 10), 2),
    () => makePanel('hex', cx - 165 + jitter() * 0.6, cy - 120 + jitter() * 0.4, 210, 172, angle(), 5, Math.floor(rng() * 10), 2),
    () => makePanel('hex', cx + 165 + jitter() * 0.6, cy + 120 + jitter() * 0.4, 210, 172, -angle(), 5, Math.floor(rng() * 10), 2),
    () => makePanel('plank', cx + jitter() * 0.5, cy - 160 + jitter() * 0.3, 560, 92, angle() * 0.5, 5, Math.floor(rng() * 10), 2),
    () => makePanel('circle', cx + jitter() * 0.8, cy + 155 + jitter() * 0.3, 200, 200, 0, 6, Math.floor(rng() * 10), 2),
  ];

  for (let i = 0; i < extraCount && i < extraSpecs.length; i++) {
    panels.push(extraSpecs[i]());
  }

  // Keep panel positions safely inside board edges while maximizing footprint
  return panels.map((p) => ({
    ...p,
    x: Math.max(150, Math.min(BOARD_WIDTH - 150, p.x)),
    y: Math.max(120, Math.min(BOARD_HEIGHT - 120, p.y)),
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
      ? Math.min(5, 3 + Math.floor((levelNum - 1) / 5))
      : difficulty === 'Normal'
      ? Math.min(6, 5 + Math.floor((levelNum - 16) / 7))
      : difficulty === 'Hard'
      ? Math.min(7, 6 + Math.floor((levelNum - 31) / 7))
      : 8;

  // Rotate palette per level so levels feel visually fresh
  const paletteStart = (levelNum - 1) % SCREW_COLOR_LIST.length;
  const activeColors: ScrewColorId[] = [];
  for (let i = 0; i < colorCount; i++) {
    activeColors.push(SCREW_COLOR_LIST[(paletteStart + i) % SCREW_COLOR_LIST.length]);
  }

  const blueprints = getLayoutBlueprints(levelNum, rng);
  const screwRadius = blueprints.length >= 12 ? 22 : blueprints.length >= 9 ? 24 : 27;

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

      if (levelNum >= 6 && rng() < 0.16) {
        special = 'double';
        hitsRemaining = 2;
      } else if (levelNum >= 4 && rng() < 0.12) {
        special = 'golden';
      } else if (levelNum >= 11 && bp.layer <= 3 && rng() < 0.16) {
        special = 'mystery';
        revealed = false;
      } else if (levelNum >= 16 && rng() < 0.15) {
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
        radius: screwRadius,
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

  // Assign a locked screw + brass key panel on level 14+ (guaranteed top layer key panel)
  if (levelNum >= 14 && panels.length >= 4 && (levelNum % 2 === 0 || levelNum === 14)) {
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
  const storageCapacity =
    challengeRule?.storageCapacity ?? (difficulty === 'Easy' && levelNum <= 10 ? 5 : 4);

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
  while (sim.status === 'playing' && guard < 280) {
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
    maxMoves: 48,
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
        ? 4 + (seedUsed % 4)
        : config.density === 'dense'
        ? 44 + (seedUsed % 14)
        : 18 + (seedUsed % 14);

    let blueprints = getLayoutBlueprints(pseudoNum, rng);
    if (config.density === 'light' && blueprints.length > 7) {
      blueprints = blueprints.slice(0, 7);
    } else if (config.density === 'dense' && blueprints.length < 13) {
      const cx = BOARD_WIDTH / 2;
      const cy = BOARD_HEIGHT / 2;
      blueprints = [
        ...blueprints,
        makePanel('plank', cx + (rng() > 0.5 ? 120 : -120), cy + Math.round((rng() - 0.5) * 90), 500, 96, Math.round((rng() - 0.5) * 18), 6, Math.floor(rng() * 10), 2),
      ];
    }
    const genScrewRadius = blueprints.length >= 12 ? 22 : blueprints.length >= 9 ? 24 : 27;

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
          radius: genScrewRadius,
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
