import { RefObject, useLayoutEffect, useRef } from 'react';
import { ReadingLocation } from '../types/keyv';
import { TextBlock, TextPoint } from './textAddress';
import { textViewport, VisiblePoint } from './textViewport';

type Save = (point: TextPoint, withinChapterOffset: number) => void;

/** A single visible source point drives reflow AND persistence. Geometry
 * remains transient. Only user-initiated, measured movement can stage a write. */
export function useReadingLayout(ref: RefObject<HTMLDivElement>, active: boolean,
  source: TextBlock[], restore: ReadingLocation | undefined, save: Save) {
  const anchor = useRef<VisiblePoint | undefined>(restore &&
    { blockId: restore.blockId, offset: restore.offset ?? 0, top: 18 });
  const latest = useRef(save);
  latest.current = save;

  useLayoutEffect(() => {
    const root = ref.current;
    const article = root?.querySelector('article');
    if (!active || !root || !article || !source.length) return;
    const viewport = textViewport(root, source);
    let pending: ReturnType<typeof viewport.capture>;
    let step = 0, lineHeight = 0, lastScroll = 0, gestureUntil = 0;
    let settle = 0, debounce = 0;
    let measured = '';
    const signature = () => {
      const css = getComputedStyle(article);
      return [root.clientWidth, root.clientHeight, article.offsetHeight,
        css.fontSize, css.lineHeight, css.fontFamily, css.fontWeight].join('/');
    };

    const commit = () => {
      clearTimeout(debounce);
      if (!pending) return;
      const { point, absolute } = pending;
      pending = undefined;
      latest.current(point, absolute);
    };

    const layout = () => {
      if (!root.clientHeight || document.hidden) return;
      gestureUntil = 0;
      lineHeight = parseFloat(getComputedStyle(article).lineHeight);
      const rows = Math.floor(root.clientHeight / lineHeight);
      step = Math.max(1, rows - 1) * lineHeight;
      measured = signature();
      if (anchor.current) viewport.restore(anchor.current);
      else root.scrollTop = 0;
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
      anchor.current = moved.point;
      pending = moved;
      clearTimeout(debounce);
      debounce = window.setTimeout(commit, 220);
    };

    const gesture = () => {
      if (document.hidden) return;
      if (signature() !== measured) layout();
      gestureUntil = performance.now() + 280;
    };
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && event.deltaY) gesture();
    };
    const drag = (event: PointerEvent) => {
      if (event.buttons && (event.type === 'pointermove' || event.offsetX >= root.clientWidth)) gesture();
    };
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', ' '].includes(event.key)) {
        gesture();
        return;
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if ((event.target as Element).closest('.reader-table-scroll,pre')) return;
      event.preventDefault();
      gesture();
      root.scrollTop += (event.key === 'ArrowLeft' ? -1 : 1) * step;
      scroll(); // Synchronous for same-frame resize, fold or Escape.
      gestureUntil = 0;
    };

    const flush = () => {
      if (!document.hidden) scroll();
      gestureUntil = 0;
      commit(); // Never sample a hidden page; only flush its last visible snapshot.
    };
    const visibility = () => document.hidden ? flush() : layout();
    layout();
    const observer = new ResizeObserver(() => { if (signature() !== measured) layout(); });
    observer.observe(root);
    observer.observe(article);
    window.addEventListener('keyv:flush-reader', flush);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', visibility);
    document.fonts.addEventListener('loadingdone', layout);
    root.addEventListener('scroll', scroll, { passive: true });
    root.addEventListener('keydown', key);
    root.addEventListener('wheel', wheel, { passive: true });
    root.addEventListener('touchmove', gesture, { passive: true });
    root.addEventListener('pointerdown', drag);
    root.addEventListener('pointermove', drag);
    return () => {
      observer.disconnect();
      clearTimeout(settle);
      clearTimeout(debounce);
      root.style.clipPath = '';
      window.removeEventListener('keyv:flush-reader', flush);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', visibility);
      document.fonts.removeEventListener('loadingdone', layout);
      root.removeEventListener('scroll', scroll);
      root.removeEventListener('keydown', key);
      root.removeEventListener('wheel', wheel);
      root.removeEventListener('touchmove', gesture);
      root.removeEventListener('pointerdown', drag);
      root.removeEventListener('pointermove', drag);
    };
  }, [active, ref, source]);
}
