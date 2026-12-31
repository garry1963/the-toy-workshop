import { recalculateScrewAccessibility } from './AccessibilityCalculator';
import {
  GameState,
  LevelDefinition,
  Panel,
  Screw,
  ScrewCase,
  StoredScrew,
  UndoSnapshot,
} from './types';

function cloneSnapshot(state: GameState): UndoSnapshot {
  return {
    panels: state.panels.map((p) => ({
      ...p,
      screwIds: [...p.screwIds],
      holeLocalCoords: p.holeLocalCoords ? { ...p.holeLocalCoords } : undefined,
    })),
    screws: state.screws.map((s) => ({ ...s, blockedByPanelIds: [...s.blockedByPanelIds] })),
    cases: state.cases.map((c) => ({ ...c })),
    storage: state.storage.map((s) => ({ ...s })),
    storageCapacity: state.storageCapacity,
    movesUsed: state.movesUsed,
    goldenBonusCoins: state.goldenBonusCoins,
    nextChallengeOrder: state.nextChallengeOrder,
    usedStorageMax: state.usedStorageMax,
  };
}

function toPanelLocal(
  px: number,
  py: number,
  cx: number,
  cy: number,
  rotationDeg: number
): { lx: number; ly: number } {
  const dx = px - cx;
  const dy = py - cy;
  const rad = (-rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    lx: dx * cos - dy * sin,
    ly: dx * sin + dy * cos,
  };
}

/**
 * After screws are removed:
 * - Releases panels with 0 remaining screws.
 * - Swings panels with exactly 1 remaining screw downward around that screw's fixed axis
 *   so gravity hangs the panel beneath its pivot pin and dynamically uncovers panels underneath.
 */
function updatePanelsAfterScrewRemoval(
  panels: Panel[],
  nextScrews: Screw[],
  now: number
): { nextPanels: Panel[]; releasedPanelIds: string[]; swungPanelIds: string[] } {
  const releasedPanelIds: string[] = [];
  const swungPanelIds: string[] = [];

  const nextPanels = panels.map((p) => {
    if (p.released) return p;

    const remaining = p.screwIds
      .map((sid) => nextScrews.find((item) => item.id === sid))
      .filter((sc): sc is Screw => Boolean(sc && !sc.removed));

    if (remaining.length === 0) {
      releasedPanelIds.push(p.id);
      return { ...p, released: true, releasedAt: now };
    }

    if (remaining.length === 1 && p.pivotScrewId !== remaining[0].id) {
      const pivot = remaining[0];
      const vx = p.x - pivot.x;
      const vy = p.y - pivot.y;
      const dist = Math.hypot(vx, vy);

      if (dist >= 14) {
        const curAngle = Math.atan2(vy, vx);
        let delta = Math.PI / 2 - curAngle; // straight down (+Y)
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        const deltaDeg = (delta * 180) / Math.PI;

        if (Math.abs(deltaDeg) >= 5) {
          const cos = Math.cos(delta);
          const sin = Math.sin(delta);
          const newX = pivot.x + vx * cos - vy * sin;
          const newY = pivot.y + vx * sin + vy * cos;
          swungPanelIds.push(p.id);
          return {
            ...p,
            x: Math.round(newX * 100) / 100,
            y: Math.round(newY * 100) / 100,
            rotation: Math.round((p.rotation + deltaDeg) * 100) / 100,
            pivotScrewId: pivot.id,
            swingDeltaDeg: Math.round(deltaDeg * 100) / 100,
            swingSeq: (p.swingSeq || 0) + 1,
          };
        }
      }

      return { ...p, pivotScrewId: pivot.id, swingDeltaDeg: 0 };
    }

    return p;
  });

  return { nextPanels, releasedPanelIds, swungPanelIds };
}

export function initLevelState(level: LevelDefinition, isToyAlreadyUnlocked: boolean): GameState {
  const panels: Panel[] = level.panels.map((p) => {
    const holeLocalCoords: Record<string, { lx: number; ly: number }> = {};
    for (const sid of p.screwIds) {
      const sc = level.screws.find((item) => item.id === sid);
      if (sc) {
        holeLocalCoords[sid] = toPanelLocal(sc.x, sc.y, p.x, p.y, p.rotation);
      }
    }
    return {
      ...p,
      screwIds: [...p.screwIds],
      released: false,
      holeLocalCoords,
    };
  });

  const rawScrews: Screw[] = level.screws.map((s) => ({
    ...s,
    removed: false,
    accessible: false,
    blockedByPanelIds: [],
  }));

  const activeSlots = Math.max(2, Math.min(4, level.activeCaseSlots));
  const cases: ScrewCase[] = level.caseOrder.map((c, idx) => ({
    id: `case-${idx}`,
    color: c.color,
    capacity: c.capacity,
    filled: 0,
    status: idx < activeSlots ? 'open' : 'queued',
    slotIndex: idx < activeSlots ? idx : -1,
  }));

  const screws = recalculateScrewAccessibility(rawScrews, panels, 1);

  return {
    level,
    panels,
    screws,
    cases,
    storage: [],
    storageCapacity: level.storageCapacity,
    extraSlotUsed: false,
    movesUsed: 0,
    goldenBonusCoins: 0,
    nextChallengeOrder: 1,
    usedStorageMax: 0,
    hintsUsed: 0,
    panelPreviewUntil: 0,
    hintScrewId: null,
    status: 'playing',
    lossReason: null,
    undoStack: [],
    lastActionId: 0,
    lastReleasedPanelIds: [],
    lastSwungPanelIds: [],
    lastTransferredIds: [],
    lastCompletedCaseIds: [],
    lastMessage: null,
    earnedCoins: 0,
    earnedStars: 0,
    unlockedNewToy: !isToyAlreadyUnlocked,
  };
}

interface FillResult {
  cases: ScrewCase[];
  storage: StoredScrew[];
  transferredIds: string[];
  completedCaseIds: string[];
}

/**
 * Closes full cases, pulls queued cases into open dock slots, and automatically moves
 * matching screws from the temporary storage tray into open cases until quiescent.
 */
export function resolveCasesAndStorage(
  inputCases: ScrewCase[],
  inputStorage: StoredScrew[],
  now = Date.now()
): FillResult {
  const cases = inputCases.map((c) => ({ ...c }));
  let storage = inputStorage.map((s) => ({ ...s }));
  const transferredIds: string[] = [];
  const completedCaseIds: string[] = [];

  let changed = true;
  let guard = 0;

  while (changed && guard < 40) {
    changed = false;
    guard++;

    // Close any open case that has reached capacity and open next queued case in its slot
    for (let i = 0; i < cases.length; i++) {
      const sc = cases[i];
      if (sc.status === 'open' && sc.filled >= sc.capacity) {
        const freedSlot = sc.slotIndex;
        sc.status = 'closed';
        sc.closedAt = now;
        completedCaseIds.push(sc.id);
        sc.slotIndex = -1;
        changed = true;

        // Open the next queued case into this dock slot
        const nextQueued = cases.find((q) => q.status === 'queued');
        if (nextQueued) {
          nextQueued.status = 'open';
          nextQueued.slotIndex = freedSlot;
          nextQueued.openedAt = now;
        }
      }
    }

    // Automatically transfer matching screws from storage tray into open cases
    for (let sIdx = 0; sIdx < storage.length; sIdx++) {
      const stored = storage[sIdx];
      const matchingCase = cases.find(
        (c) => c.status === 'open' && c.color === stored.color && c.filled < c.capacity
      );
      if (matchingCase) {
        matchingCase.filled += 1;
        transferredIds.push(stored.screwId);
        storage = storage.filter((_, idx) => idx !== sIdx);
        changed = true;
        break;
      }
    }
  }

  return { cases, storage, transferredIds, completedCaseIds };
}

export interface TapOutcome {
  state: GameState;
  result:
    | 'removed-to-case'
    | 'removed-to-storage'
    | 'hit-crack'
    | 'blocked'
    | 'locked'
    | 'challenge-order'
    | 'tray-full'
    | 'ignored';
  targetSlotIndex?: number;
  screw?: Screw;
}

export function tapScrew(current: GameState, screwId: string): TapOutcome {
  if (current.status !== 'playing') {
    return { state: current, result: 'ignored' };
  }

  const screw = current.screws.find((s) => s.id === screwId);
  if (!screw || screw.removed) {
    return { state: current, result: 'ignored' };
  }

  if (screw.blockedByPanelIds.length > 0) {
    return {
      state: { ...current, lastMessage: 'Blocked by a wooden panel above it.' },
      result: 'blocked',
      screw,
    };
  }

  if (screw.locked) {
    return {
      state: { ...current, lastMessage: 'Locked! Remove the golden key panel first.' },
      result: 'locked',
      screw,
    };
  }

  if (
    screw.special === 'challenge' &&
    screw.challengeOrder !== undefined &&
    screw.challengeOrder > current.nextChallengeOrder
  ) {
    return {
      state: {
        ...current,
        lastMessage: `Remove numbered screw #${current.nextChallengeOrder} first.`,
      },
      result: 'challenge-order',
      screw,
    };
  }

  // Save undo snapshot before mutating state
  const snapshot = cloneSnapshot(current);
  const now = Date.now();

  // Multi-tap screws: Double or Frozen
  if (screw.hitsRemaining > 1) {
    const nextScrews = current.screws.map((s) =>
      s.id === screwId
        ? {
            ...s,
            hitsRemaining: s.hitsRemaining - 1,
            revealed: true,
          }
        : s
    );
    const updatedScrew = nextScrews.find((s) => s.id === screwId)!;
    const msg =
      screw.special === 'frozen'
        ? 'Ice cracked! Tap once more to unscrew.'
        : 'Loosened! Tap once more to remove.';

    const nextMoves = current.movesUsed + 1;
    let status: GameState['status'] = current.status;
    let lossReason: string | null = null;
    if (current.level.maxMoves && nextMoves >= current.level.maxMoves) {
      status = 'lost';
      lossReason = 'Out of moves! Plan a shorter sequence or try again.';
    }

    return {
      state: {
        ...current,
        screws: nextScrews,
        movesUsed: nextMoves,
        hintScrewId: current.hintScrewId === screwId ? null : current.hintScrewId,
        undoStack: [...current.undoStack.slice(-24), snapshot],
        lastActionId: current.lastActionId + 1,
        lastReleasedPanelIds: [],
        lastSwungPanelIds: [],
        lastTransferredIds: [],
        lastCompletedCaseIds: [],
        lastMessage: msg,
        status,
        lossReason,
      },
      result: 'hit-crack',
      screw: updatedScrew,
    };
  }

  // Check where this screw goes: open matching case OR temporary storage tray
  let cases = current.cases.map((c) => ({ ...c }));
  let storage = current.storage.map((s) => ({ ...s }));
  const matchingCase = cases.find(
    (c) => c.status === 'open' && c.color === screw.color && c.filled < c.capacity
  );

  let routedTo: 'case' | 'storage' = 'case';
  let targetSlotIndex = 0;

  if (matchingCase) {
    matchingCase.filled += 1;
    routedTo = 'case';
    targetSlotIndex = matchingCase.slotIndex;
  } else {
    if (storage.length >= current.storageCapacity) {
      return {
        state: {
          ...current,
          lastMessage: 'Storage tray is full!',
        },
        result: 'tray-full',
        screw,
      };
    }
    routedTo = 'storage';
    targetSlotIndex = storage.length;
    storage.push({
      id: `stored-${screw.id}`,
      screwId: screw.id,
      color: screw.color,
      special: screw.special,
    });
  }

  // Mark screw removed & revealed
  let nextScrews = current.screws.map((s) =>
    s.id === screwId ? { ...s, removed: true, revealed: true, accessible: false } : s
  );

  // Release panels with 0 screws and swing panels with 1 screw downward on their remaining screw axis
  const { nextPanels, releasedPanelIds, swungPanelIds } = updatePanelsAfterScrewRemoval(
    current.panels,
    nextScrews,
    now
  );

  // Update challenge sequence pointer
  let nextChallengeOrder = current.nextChallengeOrder;
  if (screw.special === 'challenge' && screw.challengeOrder === nextChallengeOrder) {
    nextChallengeOrder += 1;
  }

  // Golden screw bonus
  const goldenBonusCoins =
    current.goldenBonusCoins + (screw.special === 'golden' ? 15 : 0);

  // Recalculate geometric accessibility with newly released panels
  nextScrews = recalculateScrewAccessibility(nextScrews, nextPanels, nextChallengeOrder);

  // Resolve full cases & auto-drain matching screws from storage tray
  const resolved = resolveCasesAndStorage(cases, storage, now);
  cases = resolved.cases;
  storage = resolved.storage;

  const usedStorageMax = Math.max(current.usedStorageMax, storage.length);
  const nextMoves = current.movesUsed + 1;

  // Check victory: all screws removed!
  const remainingScrews = nextScrews.filter((s) => !s.removed);
  let status: GameState['status'] = 'playing';
  let lossReason: string | null = null;
  let earnedCoins = 0;
  let earnedStars = 0;

  if (remainingScrews.length === 0) {
    status = 'won';
    const cleanBonus = usedStorageMax < current.storageCapacity ? 15 : 0;
    earnedCoins = current.level.rewardCoins + goldenBonusCoins + cleanBonus;
    earnedStars =
      current.hintsUsed === 0 && usedStorageMax <= Math.max(1, current.storageCapacity - 2)
        ? 3
        : usedStorageMax < current.storageCapacity
        ? 2
        : 1;
  } else if (storage.length >= current.storageCapacity) {
    // Check if the player has ANY move into an open case; if not, fail state
    const hasCaseMove = remainingScrews.some(
      (s) =>
        s.accessible &&
        cases.some((c) => c.status === 'open' && c.color === s.color && c.filled < c.capacity)
    );
    if (!hasCaseMove) {
      status = 'lost';
      lossReason = 'Your storage tray is full with no matching open screw case.';
    }
  } else if (current.level.maxMoves && nextMoves >= current.level.maxMoves) {
    status = 'lost';
    lossReason = 'You ran out of moves for this challenge puzzle.';
  }

  let message: string | null = null;
  if (screw.special === 'golden') {
    message = '+15 bonus coins!';
  } else if (releasedPanelIds.length > 0 && status === 'playing') {
    message = releasedPanelIds.length > 1 ? 'Panels cleared!' : 'Panel released!';
  } else if (swungPanelIds.length > 0 && status === 'playing') {
    message = 'Panel swung free!';
  } else if (resolved.transferredIds.length > 0 && status === 'playing') {
    message = 'Stored screw matched a case!';
  }

  return {
    state: {
      ...current,
      panels: nextPanels,
      screws: nextScrews,
      cases,
      storage,
      movesUsed: nextMoves,
      goldenBonusCoins,
      nextChallengeOrder,
      usedStorageMax,
      hintScrewId: null,
      status,
      lossReason,
      undoStack: [...current.undoStack.slice(-24), snapshot],
      lastActionId: current.lastActionId + 1,
      lastReleasedPanelIds: releasedPanelIds,
      lastSwungPanelIds: swungPanelIds,
      lastTransferredIds: resolved.transferredIds,
      lastCompletedCaseIds: resolved.completedCaseIds,
      lastMessage: message,
      earnedCoins,
      earnedStars,
    },
    result: routedTo === 'case' ? 'removed-to-case' : 'removed-to-storage',
    targetSlotIndex,
    screw: { ...screw, revealed: true },
  };
}

export function applyUndo(current: GameState): GameState | null {
  if (current.undoStack.length === 0) return null;
  const prev = current.undoStack[current.undoStack.length - 1];
  const rest = current.undoStack.slice(0, -1);

  return {
    ...current,
    panels: prev.panels,
    screws: prev.screws,
    cases: prev.cases,
    storage: prev.storage,
    storageCapacity: prev.storageCapacity,
    movesUsed: prev.movesUsed,
    goldenBonusCoins: prev.goldenBonusCoins,
    nextChallengeOrder: prev.nextChallengeOrder,
    usedStorageMax: prev.usedStorageMax,
    status: 'playing',
    lossReason: null,
    hintScrewId: null,
    undoStack: rest,
    lastActionId: current.lastActionId + 1,
    lastReleasedPanelIds: [],
    lastSwungPanelIds: [],
    lastTransferredIds: [],
    lastCompletedCaseIds: [],
    lastMessage: 'Last move undone.',
  };
}

export function applyExtraSlot(current: GameState): GameState | null {
  if (current.storageCapacity >= 6) return null;
  const nextCap = current.storageCapacity + 1;
  return {
    ...current,
    storageCapacity: nextCap,
    extraSlotUsed: true,
    status: current.status === 'lost' ? 'playing' : current.status,
    lossReason: current.status === 'lost' ? null : current.lossReason,
    lastActionId: current.lastActionId + 1,
    lastMessage: 'Added 1 extra storage slot!',
  };
}

/**
 * Magnet power-up: pulls any matching screws directly from the storage tray OR the board
 * into available open cases (up to 3 matching stored screws, or fills one open case slot).
 */
export function applyMagnet(current: GameState): GameState | null {
  if (current.status !== 'playing') return null;

  const openCases = current.cases.filter((c) => c.status === 'open' && c.filled < c.capacity);
  if (openCases.length === 0) return null;

  const snapshot = cloneSnapshot(current);
  let cases = current.cases.map((c) => ({ ...c }));
  let storage = current.storage.map((s) => ({ ...s }));
  let screws = current.screws.map((s) => ({ ...s }));
  let panels = current.panels.map((p) => ({ ...p }));
  const transferredIds: string[] = [];

  // First try pulling any stored screw directly into any queued/open case by color
  if (storage.length > 0) {
    const firstStored = storage[0];
    const targetOpen = cases.find(
      (c) => c.status === 'open' && c.color === firstStored.color && c.filled < c.capacity
    );
    if (targetOpen) {
      targetOpen.filled += 1;
      transferredIds.push(firstStored.screwId);
      storage = storage.slice(1);
    } else {
      // Pull up to 2 accessible matching screws matching the MOST needed open case
      const targetCase = openCases[0];
      const matches = screws.filter(
        (s) => !s.removed && s.color === targetCase.color
      );
      if (matches.length > 0) {
        const pull = matches[0];
        screws = screws.map((s) =>
          s.id === pull.id ? { ...s, removed: true, revealed: true, accessible: false } : s
        );
        cases = cases.map((c) =>
          c.id === targetCase.id ? { ...c, filled: c.filled + 1 } : c
        );
        transferredIds.push(pull.id);
      } else {
        // Fallback: clear the first screw in storage into a matching queued case
        const queuedMatch = cases.find((c) => c.status === 'queued' && c.color === firstStored.color);
        if (queuedMatch) {
          queuedMatch.filled += 1;
          transferredIds.push(firstStored.screwId);
          storage = storage.slice(1);
        }
      }
    }
  } else {
    // Storage empty — magnetically unscrew one matching screw for the first open case
    const targetCase = openCases[0];
    const match = screws.find((s) => !s.removed && s.accessible && s.color === targetCase.color)
      || screws.find((s) => !s.removed && s.color === targetCase.color);
    if (match) {
      screws = screws.map((s) =>
        s.id === match.id ? { ...s, removed: true, revealed: true, accessible: false } : s
      );
      cases = cases.map((c) =>
        c.id === targetCase.id ? { ...c, filled: c.filled + 1 } : c
      );
      transferredIds.push(match.id);
    }
  }

  if (transferredIds.length === 0) return null;

  // Release cleared panels and swing 1-screw panels down on their remaining screw
  const now = Date.now();
  const { nextPanels, releasedPanelIds, swungPanelIds } = updatePanelsAfterScrewRemoval(
    panels,
    screws,
    now
  );
  panels = nextPanels;

  screws = recalculateScrewAccessibility(screws, panels, current.nextChallengeOrder);
  const resolved = resolveCasesAndStorage(cases, storage, now);
  cases = resolved.cases;
  storage = resolved.storage;

  const remaining = screws.filter((s) => !s.removed);
  const won = remaining.length === 0;

  return {
    ...current,
    panels,
    screws,
    cases,
    storage,
    status: won ? 'won' : 'playing',
    earnedCoins: won ? current.level.rewardCoins + current.goldenBonusCoins : 0,
    earnedStars: won ? 2 : 0,
    undoStack: [...current.undoStack.slice(-24), snapshot],
    lastActionId: current.lastActionId + 1,
    lastReleasedPanelIds: releasedPanelIds,
    lastSwungPanelIds: swungPanelIds,
    lastTransferredIds: [...transferredIds, ...resolved.transferredIds],
    lastCompletedCaseIds: resolved.completedCaseIds,
    lastMessage: 'Magnet pulled a matching screw!',
  };
}

/**
 * Finds the best strategic accessible screw for the Hint power-up.
 * Also reveals mystery screws when highlighted!
 */
export function findBestHintScrewId(state: GameState): string | null {
  const free = state.screws.filter((s) => !s.removed && s.accessible);
  if (free.length === 0) return null;

  const openColors = new Map<string, number>();
  for (const c of state.cases) {
    if (c.status === 'open' && c.filled < c.capacity) {
      openColors.set(c.color, (openColors.get(c.color) || 0) + (c.capacity - c.filled));
    }
  }

  let bestScore = -9999;
  let bestId = free[0].id;

  for (const screw of free) {
    let score = 0;

    // Strongly prefer screws that match an open case directly
    if (openColors.has(screw.color)) {
      score += 100;
    }

    // Prefer screws whose removal releases a panel
    const panel = state.panels.find((p) => p.id === screw.panelId);
    if (panel) {
      const remainingOnPanel = panel.screwIds.filter((sid) => {
        const s = state.screws.find((item) => item.id === sid);
        return s && !s.removed;
      }).length;
      if (remainingOnPanel === 1) score += 60;
      else score += Math.max(0, 25 - remainingOnPanel * 5);

      // Prefer releasing panels that currently block other screws
      const blockedCount = state.screws.filter(
        (other) => !other.removed && other.blockedByPanelIds.includes(panel.id)
      ).length;
      score += blockedCount * 14;
    }

    // Prefer golden screws lightly
    if (screw.special === 'golden') score += 8;

    // Avoid sending to tray when tray is almost full
    if (!openColors.has(screw.color) && state.storage.length >= state.storageCapacity - 1) {
      score -= 80;
    }

    if (score > bestScore) {
      bestScore = score;
      bestId = screw.id;
    }
  }

  return bestId;
}

export function applyHint(current: GameState): GameState | null {
  const hintId = findBestHintScrewId(current);
  if (!hintId) return null;
  const target = current.screws.find((s) => s.id === hintId);
  const nextScrews = current.screws.map((s) =>
    s.id === hintId ? { ...s, revealed: true } : s
  );
  return {
    ...current,
    screws: nextScrews,
    hintScrewId: hintId,
    hintsUsed: current.hintsUsed + 1,
    lastMessage:
      target?.special === 'mystery'
        ? 'Mystery screw colour revealed and highlighted!'
        : 'Try unscrewing the glowing screw!',
  };
}

export function applyPanelPreview(current: GameState): GameState {
  return {
    ...current,
    panelPreviewUntil: Date.now() + 5000,
    lastMessage: 'Panels turned translucent for 5 seconds.',
  };
}
