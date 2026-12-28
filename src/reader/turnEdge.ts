import type { ReadingStyle } from './readingStyle';
import type { TurnDirection } from './paginationTypes';

export type TouchPolicy = Pick<ReadingStyle, 'motion' | 'verticalTap' | 'wideTap' | 'reverseTap'>;

// Only stationary taps have zones. Swipes follow the direction of motion.
export function turnEdge(x: number, y: number, sheet: DOMRect, policy: TouchPolicy): TurnDirection | 0 {
  const fraction = policy.verticalTap ? (y - sheet.top) / sheet.height : (x - sheet.left) / sheet.width;
  const width = policy.wideTap ? .32 : .23;
  const inset = policy.verticalTap ? width : Math.min(width, (policy.wideTap ? 160 : 100) / sheet.width);
  if (fraction < inset) return policy.reverseTap ? 1 : -1;
  if (fraction > 1 - inset) return policy.reverseTap ? -1 : 1;
  return 0;
}

export function startsDrag(dx: number, dy: number, policy: TouchPolicy, atEdge: boolean) {
  const threshold = policy.motion === 'flip' && !atEdge ? 24 : 10;
  return Math.abs(dx) >= threshold && Math.abs(dx) >= 1.65 * Math.abs(dy);
}

export function completesDrag(dx: number, dy: number, width: number, duration: number,
  policy: TouchPolicy, atEdge: boolean) {
  const deliberate = policy.motion === 'flip' && !atEdge;
  const distance = deliberate ? Math.min(86, Math.max(52, width * .16))
    : Math.min(56, Math.max(32, width * .095));
  return Math.abs(dx) >= (duration > 1200 ? width / 4 : distance) && Math.abs(dx) >= 1.65 * Math.abs(dy);
}

// A deliberate retreat vetoes the turn for this pointer. Keep the original
// direction so crossing the starting point cannot open the opposite leaf.
export function trackPull(g: { peak: number; returning?: boolean }, dx: number) {
  if (g.returning) return;
  if (Math.abs(g.peak) > 12 && (dx * g.peak < 0 || Math.abs(g.peak) - Math.abs(dx) > 14)) {
    g.returning = true;
  } else if (Math.abs(dx) > Math.abs(g.peak)) g.peak = dx;
}
