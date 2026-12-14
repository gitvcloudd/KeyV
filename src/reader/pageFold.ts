import type { TurnDirection } from './paginationTypes';

export const turnDuration = 620;
export const clampTurn = (value: number) => Math.max(0, Math.min(1, value));

/** Physical slots, zero based. Looking backwards, the left page lifts,
 * the preceding right page lands, the preceding left page is uncovered. */
export function turnSlots(first: number, target: number, columns: 1 | 2, direction: TurnDirection) {
  const side = direction === 1 ? columns - 1 : 0;
  return { side, front: first + side, back: target + columns - 1 - side, base: target + side };
}

/** A fold is the perpendicular bisector between the original corner
 * and its reflection. Reflect the printed verso a second time so its
 * glyphs are upright (not mirror writing) at the end of the turn. */
export function foldAt(width: number, height: number, direction: TurnDirection, corner: number, progress: number) {
  const t = clampTurn(progress), lift = Math.sin(Math.PI * t);
  // Hold the opposite corner near the desk early in the turn. Keep a
  // diagonal crease through the middle, then straighten it at landing.
  const bias = (clampTurn(corner) - .5) * 2;
  const start = Math.min(1, t / .24);
  const pin = Math.max(-1, Math.min(1, bias * 1.25));
  const reach = width * Math.min(.23, t, (1 - t) * .95);
  const tilt = 2 * reach * (pin + (bias - pin) * Math.max(0, (start - .5) * 2)) / height;
  const x = width * (direction > 0 ? 1 - t : t);
  const top = x + direction * tilt * height / 2, bottom = 2 * x - top;
  const theta = Math.atan(tilt);
  const nx = direction * Math.cos(theta), ny = Math.sin(theta);
  const distance = 2 * nx * (width - top);
  return {
    top, bottom, x, angle: direction * theta, lift,
    matrix: [2 * nx * nx - 1, 2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny,
      width - distance * nx, -distance * ny]
  };
}

/** Bow the free edge of the lifting sheet. Points stay in the same order
 * through the turn so both the compositor and live drag can use the path. */
export function freeEdge(direction: TurnDirection, corner: number, lift: number) {
  const foldingLeft = direction === 1;
  const fixedEdge = foldingLeft ? 100 : 0;
  const points = Array.from({ length: 11 }, (_, i) => {
    const y = i / 10;
    const bend = 7 * lift * Math.sin(Math.PI * y) * (1 + (corner - .5) * (y - .5));
    const x = foldingLeft ? bend : 100 - bend;
    return x.toFixed(2) + '% ' + (i * 10) + '%';
  });
  points.push(fixedEdge + '% 100%', fixedEdge + '% 0%');
  return 'polygon(' + points.join(',') + ')';
}
