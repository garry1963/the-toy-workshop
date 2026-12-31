import { Panel, Screw } from './types';

/**
 * Transform a board coordinate (px, py) into a panel's local unrotated coordinate space
 * centered at (0, 0) where the panel spans [-hw..hw, -hh..hh].
 */
function toLocalCoords(px: number, py: number, panel: Panel): { lx: number; ly: number } {
  const dx = px - panel.x;
  const dy = py - panel.y;
  const rad = (-panel.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    lx: dx * cos - dy * sin,
    ly: dx * sin + dy * cos,
  };
}

function pointInPolygon(x: number, y: number, pts: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Returns true if the point (px, py) in board space lies within the active geometry
 * of the given panel (expanded by a slight margin so touching edges safely block screws).
 */
export function isPointInsidePanel(px: number, py: number, panel: Panel, pad = 10): boolean {
  const { lx, ly } = toLocalCoords(px, py, panel);
  const hw = panel.width / 2 + pad;
  const hh = panel.height / 2 + pad;

  if (Math.abs(lx) > hw || Math.abs(ly) > hh) {
    return false;
  }

  switch (panel.shape) {
    case 'circle': {
      const rx = panel.width / 2 + pad;
      const ry = panel.height / 2 + pad;
      return (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1;
    }

    case 'rounded':
    case 'plank': {
      const corner = Math.min(26, panel.width * 0.22, panel.height * 0.28);
      const ax = Math.max(0, Math.abs(lx) - (hw - corner));
      const ay = Math.max(0, Math.abs(ly) - (hh - corner));
      return ax * ax + ay * ay <= (corner + 2) * (corner + 2);
    }

    case 'arch': {
      // Bottom half rectangle, top half semicircle
      if (ly >= 0) return true;
      const rx = hw;
      const ry = hh;
      return (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1.04;
    }

    case 'hex': {
      const pts: [number, number][] = [
        [-hw * 0.56, -hh],
        [hw * 0.56, -hh],
        [hw, 0],
        [hw * 0.56, hh],
        [-hw * 0.56, hh],
        [-hw, 0],
      ];
      return pointInPolygon(lx, ly, pts);
    }

    case 'triangle': {
      const pts: [number, number][] = [
        [0, -hh],
        [hw, hh],
        [-hw, hh],
      ];
      return pointInPolygon(lx, ly, pts);
    }

    case 'lshape': {
      // Thick L bracket: left vertical bar + bottom horizontal bar
      const inVertical = lx <= -hw * 0.05;
      const inHorizontal = ly >= hh * 0.02;
      return inVertical || inHorizontal;
    }

    default:
      return true;
  }
}

/**
 * Recalculates exact geometric accessibility for every screw on the board based on
 * active overlapping higher-layer panels, lock panels, and challenge sequence order.
 */
export function recalculateScrewAccessibility(
  screws: Screw[],
  panels: Panel[],
  nextChallengeOrder: number
): Screw[] {
  const activePanels = panels.filter((p) => !p.released);
  const activeLockPanelIds = new Set(activePanels.filter((p) => p.isLockPanel).map((p) => p.id));

  return screws.map((screw) => {
    if (screw.removed) {
      return { ...screw, accessible: false, blockedByPanelIds: [] };
    }

    const blockedByPanelIds: string[] = [];

    // Any active panel on a STRICTLY higher layer that overlaps the screw's head blocks it.
    for (const panel of activePanels) {
      if (panel.id === screw.panelId) continue;
      if (panel.layer > screw.layer) {
        if (isPointInsidePanel(screw.x, screw.y, panel, screw.radius * 0.52)) {
          blockedByPanelIds.push(panel.id);
        }
      }
    }

    // Check locked state
    let locked = screw.locked;
    if (screw.unlockedByPanelId) {
      locked = activeLockPanelIds.has(screw.unlockedByPanelId) ||
        activePanels.some((p) => p.id === screw.unlockedByPanelId);
    }

    // Challenge sequence screws can only be removed in ascending order
    const challengeBlocked =
      screw.special === 'challenge' &&
      screw.challengeOrder !== undefined &&
      screw.challengeOrder > nextChallengeOrder;

    const accessible = blockedByPanelIds.length === 0 && !locked && !challengeBlocked;

    return {
      ...screw,
      locked,
      blockedByPanelIds,
      accessible,
    };
  });
}

/**
 * Utility to compute exact SVG path data for a panel in local coordinates centered at (0,0).
 */
export function getPanelShapePath(shape: Panel['shape'], width: number, height: number): string {
  const hw = width / 2;
  const hh = height / 2;

  switch (shape) {
    case 'circle':
      return `M 0 ${-hh} A ${hw} ${hh} 0 1 0 0 ${hh} A ${hw} ${hh} 0 1 0 0 ${-hh} Z`;

    case 'arch':
      return `M ${-hw} ${hh} L ${-hw} 0 A ${hw} ${hh} 0 0 1 ${hw} 0 L ${hw} ${hh} Q ${hw} ${hh} ${hw - 12} ${hh} L ${-hw + 12} ${hh} Q ${-hw} ${hh} ${-hw} ${hh - 12} Z`;

    case 'hex':
      return [
        `M ${-hw * 0.56} ${-hh}`,
        `L ${hw * 0.56} ${-hh}`,
        `L ${hw} 0`,
        `L ${hw * 0.56} ${hh}`,
        `L ${-hw * 0.56} ${hh}`,
        `L ${-hw} 0`,
        'Z',
      ].join(' ');

    case 'triangle':
      return `M 0 ${-hh} L ${hw} ${hh} L ${-hw} ${hh} Z`;

    case 'lshape': {
      const rx = -hw * 0.08;
      const by = hh * 0.05;
      return `M ${-hw} ${-hh} L ${rx} ${-hh} L ${rx} ${by} L ${hw} ${by} L ${hw} ${hh} L ${-hw} ${hh} Z`;
    }

    case 'rounded':
    case 'plank':
    default: {
      const r = Math.min(24, width * 0.2, height * 0.26);
      return [
        `M ${-hw + r} ${-hh}`,
        `L ${hw - r} ${-hh}`,
        `Q ${hw} ${-hh} ${hw} ${-hh + r}`,
        `L ${hw} ${hh - r}`,
        `Q ${hw} ${hh} ${hw - r} ${hh}`,
        `L ${-hw + r} ${hh}`,
        `Q ${-hw} ${hh} ${-hw} ${hh - r}`,
        `L ${-hw} ${-hh + r}`,
        `Q ${-hw} ${-hh} ${-hw + r} ${-hh}`,
        'Z',
      ].join(' ');
    }
  }
}
