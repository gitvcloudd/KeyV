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
