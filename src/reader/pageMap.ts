import { TextBlock, TextPoint } from './textAddress';

/** All source spans are half-open UTF-16 intervals within this chapter.
 * No DOM coordinates enter the database or the durable reader location. */
export type PageSpan = { from: number; to: number };

export function lowerBound(size: number, matches: (index: number) => boolean) {
  let low = 0, high = size;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (matches(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}

export function pointAtOffset(source: TextBlock[], absolute: number): TextPoint | undefined {
  const item = source[lowerBound(source.length, i => source[i].start + source[i].text.length > absolute)];
  if (item && absolute >= item.start) return { blockId: item.id, offset: absolute - item.start };
}

/** Memoize only the boundaries actually queried by the current layout. */
export function pageMap(total: number, columns: 1 | 2, length: number,
  findStart: (column: number) => number) {
  const starts = new Map<number, number>([[0, 0], [total, length]]);
  const at = (column: number) => {
    if (!starts.has(column)) starts.set(column, findStart(column));
    return starts.get(column)!;
  };
  const spread = (physical: number) => Math.floor(physical / columns) * columns;
  const containing = (absolute: number) => {
    const firstLater = lowerBound(total, i => at(i) > absolute);
    return spread(Math.max(0, firstLater - 1));
  };
  const visible = (first: number) => {
    const last = Math.min(total, first + columns);
    const ranges: PageSpan[] = [];
    for (let i = first; i < last; i++) ranges.push({ from: at(i), to: at(i + 1) });
    return { first: first + 1, last, total, ready: true, ranges };
  };
  return { visible, containing, end: spread(total - 1) };
}

