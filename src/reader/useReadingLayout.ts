import { RefObject, useLayoutEffect, useRef } from 'react';
import { ReadingLocation } from '../types/keyv';
import { TextBlock, TextPoint } from './textAddress';
import type { ReaderPagination } from './paginationTypes';
import { proseSignature, watchProse } from './proseLayout';
import { usePageLayout } from './usePageLayout';
import { textViewport, VisiblePoint } from './textViewport';

type Save = (point: TextPoint, withinChapterOffset: number) => void;

/** A single visible source point drives reflow AND persistence. Geometry
 * remains transient. Only user-initiated, measured movement can stage a write. */
export function useReadingLayout(ref: RefObject<HTMLDivElement>, active: boolean,
  source: TextBlock[], restore: ReadingLocation | undefined, save: Save, pagination?: ReaderPagination, restoreTop = 18) {
  const anchor = useRef<VisiblePoint | undefined>(restore &&
    { blockId: restore.blockId, offset: restore.offset ?? 0, top: restoreTop });
  const check = useRef<() => void>();
  const capture = useRef<() => VisiblePoint | undefined>();
  useLayoutEffect(() => { check.current?.(); });
  const { latest, entered, action, columns, locked, visual, pagePoint } =
    usePageLayout(ref, active, source, anchor, save, pagination);

  useLayoutEffect(() => {
    const root = ref.current;
    const article = root?.querySelector('article');
    if (columns || locked || !active || !root || !article || !source.length) return;
    for (const key of ['pageFirst', 'pageLast', 'pageTotal', 'pageRanges', 'pageWidth',
      'pageGap', 'pageShift', 'pageStride', 'layoutMs']) delete root.dataset[key];
    article.style.removeProperty('--page-shift');
    const viewport = textViewport(root, source);
    capture.current = () => {
      const held = anchor.current && viewport.visible(anchor.current);
      return held?.point ?? viewport.capture(lineHeight)?.point;
    };
    let pending: ReturnType<typeof viewport.capture>;
    let step = 0, lineHeight = 0, lastScroll = 0, gestureUntil = 0;
    let settle = 0, debounce = 0;
    let measured = '';
    const signature = () => proseSignature(root, article);
    const commit = () => {
      clearTimeout(debounce);
      if (!pending) return;
      const { point, absolute } = pending;
      pending = undefined;
      latest.current.save(point, absolute);
    };

    const layout = () => {
      if (!root.clientHeight || document.hidden) return;
      gestureUntil = 0;
      lineHeight = parseFloat(getComputedStyle(article).lineHeight);
      const rows = Math.floor(root.clientHeight / lineHeight);
      step = Math.max(1, rows - 1) * lineHeight;
      measured = signature();
      const image = visual.current && [...article.querySelectorAll<HTMLElement>('[data-reader-block]')]
        .find(block => block.dataset.readerBlock === visual.current)?.querySelector('img');
      if (image) root.scrollTop += image.getBoundingClientRect().top - root.getBoundingClientRect().top;
      else if (anchor.current) viewport.restore(anchor.current);
      else root.scrollTop = 0;
      const enter = !entered.current && latest.current.pagination?.enter;
      if (enter && !latest.current.pagination?.locked) {
        root.scrollTop = enter === 'end' ? root.scrollHeight : 0;
        const landed = (anchor.current && viewport.visible(anchor.current)) ?? viewport.capture(lineHeight);
        entered.current = true;
        if (landed) {
          anchor.current = landed.point;
          latest.current.save(landed.point, landed.absolute);
        }
      }
      lastScroll = root.scrollTop;
      viewport.fitEdges();
    };

    const scroll = () => {
      if (document.hidden || !root.clientHeight || Math.abs(lastScroll - root.scrollTop) < 0.5) return;
      if (measured !== signature()) {
        layout();
        return;
      }
      lastScroll = root.scrollTop;
      root.style.clipPath = '';
      clearTimeout(settle);
      settle = window.setTimeout(viewport.fitEdges, 110);
      if (performance.now() > gestureUntil) return;
      // Continue to follow touch momentum without treating unrelated future
      // scroll events (e.g. a delayed font swap) as new reading activity.
      gestureUntil = performance.now() + 280;
      const moved = viewport.capture(lineHeight);
      if (!moved) return;
      visual.current = undefined;
      anchor.current = moved.point;
      latest.current.pagination?.onMovement?.();
      pending = moved;
      clearTimeout(debounce);
      debounce = window.setTimeout(commit, 220);
    };

    const gesture = () => {
      if (document.hidden || latest.current.pagination?.locked) return;
      if (signature() !== measured) layout();
      gestureUntil = performance.now() + 280;
    };
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && event.deltaY) gesture();
    };
    const drag = (event: PointerEvent) => {
      if (event.buttons && (event.type === 'pointermove' || event.offsetX >= root.clientWidth)) gesture();
    };
    const advance = (direction: -1 | 1) => {
      if (document.hidden || !root.clientHeight || latest.current.pagination?.locked) return;
      gesture();
      const before = root.scrollTop;
      root.scrollTop += direction * step;
      scroll(); // Synchronous for same-frame resize, fold or Escape.
      gestureUntil = 0;
      if (before === root.scrollTop) {
        commit();
        const point = anchor.current && viewport.visible(anchor.current);
        const interior = point && point.absolute !== viewport.capture(lineHeight)?.absolute;
        latest.current.pagination?.onBoundary(direction, interior ? point.point : undefined);
      }
    };
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      if ((event.target as Element).closest('.reader-table-scroll,pre,.reader-note-ref')) return;
      if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', ' '].includes(event.key)) {
        gesture();
        return;
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (!document.getSelection()?.isCollapsed) return;
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    };

    const flush = () => {
      if (!document.hidden) scroll();
      gestureUntil = 0;
      commit(); // Never sample a hidden page; only flush its last visible snapshot.
    };
    const visibility = () => document.hidden ? flush() : layout();
    layout();
    action.current = advance;
    latest.current.pagination?.onPageState({ first: 1, last: 1, total: 1, ready: true });
    check.current = () => { if (signature() !== measured) layout(); };
    const observer = new ResizeObserver(check.current);
    observer.observe(root);
    observer.observe(article);
    window.addEventListener('keyv:flush-reader', flush);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', visibility);
    const unwatch = watchProse(article, layout);
    root.addEventListener('scroll', scroll, { passive: true });
    root.addEventListener('keydown', key);
    root.addEventListener('wheel', wheel, { passive: true });
    root.addEventListener('touchmove', gesture, { passive: true });
    root.addEventListener('pointerdown', drag);
    root.addEventListener('pointermove', drag);
    return () => {
      action.current = undefined;
      capture.current = undefined;
      observer.disconnect();
      clearTimeout(settle);
      clearTimeout(debounce);
      root.style.clipPath = '';
      window.removeEventListener('keyv:flush-reader', flush);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', visibility);
      unwatch();
      check.current = undefined;
      root.removeEventListener('scroll', scroll);
      root.removeEventListener('keydown', key);
      root.removeEventListener('wheel', wheel);
      root.removeEventListener('touchmove', gesture);
      root.removeEventListener('pointerdown', drag);
      root.removeEventListener('pointermove', drag);
    };
  }, [active, ref, source, columns, locked, action, entered, latest, visual]);

  return () => ({
    point: columns ? pagePoint.current : capture.current?.(),
    opening: !anchor.current && (columns ? ref.current?.dataset.pageFirst === '1' : ref.current?.scrollTop === 0)
  });
}
