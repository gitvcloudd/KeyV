import { useLayoutEffect, useRef, type RefObject } from 'react';
import { hasSelection } from './useReaderGestures';

type Direction = -1 | 1;
type Options = {
  paged: boolean;
  locked: boolean;
  nextChapter?: () => void;
  advance: (direction: Direction) => void;
};

// One listener for the entire book. Replacing it at a phase boundary would
// interpret the tail of a trackpad gesture as another deliberate turn.
export function useBookWheel(root: RefObject<HTMLElement>, options: Options) {
  const current = useRef(options);
  current.current = options;
  useLayoutEffect(() => {
    const desk = root.current;
    if (!desk) return;
    let last = -Infinity, amount = 0, direction = 0, consumed = false;
    const bottom = (body: HTMLElement) => body.clientHeight > 0 &&
      body.scrollHeight - body.clientHeight - body.scrollTop <= 2;
    let touch: { x:number; y:number; body:HTMLElement } | undefined;
    const reset = () => { touch = undefined; };
    const start = (e:TouchEvent) => {
      reset();
      if (e.touches.length !== 1 || current.current.paged || current.current.locked ||
          !current.current.nextChapter || !(e.target instanceof Element) ||
          e.target.closest('pre,button,dialog,.reader-table-scroll,input,textarea,select')) return;
      const body = e.target.closest<HTMLElement>('.reader-body-scroll');
      if (body && bottom(body)) touch = { body, x:e.touches[0].clientX, y:e.touches[0].clientY };
    };
    const end = (e:TouchEvent) => {
      const origin = touch;
      reset();
      if (!origin || !origin.body.isConnected || !bottom(origin.body) || e.touches.length ||
          current.current.locked || hasSelection() || desk.querySelector('dialog[open]')) return;
      const point = e.changedTouches[0];
      const dy = origin.y - point.clientY;
      if (dy >= 88 && dy > 1.5 * Math.abs(point.clientX - origin.x)) current.current.nextChapter?.();
    };
    const wheel = (event: WheelEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          event.altKey || event.buttons || hasSelection() || desk.querySelector('dialog[open]') ||
          target.closest('input,select,textarea,dialog,[contenteditable],pre,.reader-table-scroll,[role=slider]')) return;
      // Native scrolling handles prose. The paper margins are siblings of
      // the scrollport, so pass only their vertical wheel input to it.
      if (!current.current.paged) {
        if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
        const margin = target.matches('.reader-content-page');
        const body = margin ? target.querySelector<HTMLElement>('.reader-body-scroll')
          : target.closest<HTMLElement>('.reader-body-scroll');
        if (!body || current.current.locked) return;
        const dy = event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? body.clientHeight : 1);
        const now = performance.now();
        if (now - last > 220) { amount = 0; consumed = false; }
        last = now;
        // The gesture that arrived at the boundary cannot cross it.
        if (dy <= 0 || !bottom(body) || !current.current.nextChapter) consumed = true;
        if (!consumed && (amount += dy) >= 180) {
          consumed = true;
          event.preventDefault();
          current.current.nextChapter?.();
        } else if (margin) {
          event.preventDefault();
          body.scrollTop += dy;
        }
        return;
      }
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      const title = target.closest<HTMLElement>('.reader-title-page, .reader-colophon');
      if (title && title.scrollHeight > title.clientHeight + 1 &&
        (dir < 0 ? title.scrollTop > 1 : title.scrollTop + title.clientHeight < title.scrollHeight - 1)) {
        // Momentum from scrolling a long introduction must not turn a page.
        event.preventDefault();
        title.scrollTop += delta * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? title.clientHeight : 1);
        last = performance.now();
        consumed = true;
        direction = dir;
        return;
      }
      event.preventDefault();
      const now = performance.now();
      if (now - last > 155 || dir !== direction) {
        consumed = false;
        amount = 0;
      }
      last = now;
      direction = dir;
      if (current.current.locked) { consumed = true; return; }
      if (consumed) return;
      amount += Math.abs(delta) * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? desk.clientHeight : 1);
      if (amount < 28) return;
      consumed = true;
      current.current.advance(dir);
    };
    desk.addEventListener('wheel', wheel, { passive: false });
    desk.addEventListener('touchstart', start, { passive:true });
    desk.addEventListener('touchend', end, { passive:true });
    desk.addEventListener('touchcancel', reset);
    return () => {
      desk.removeEventListener('wheel', wheel);
      desk.removeEventListener('touchstart', start);
      desk.removeEventListener('touchend', end);
      desk.removeEventListener('touchcancel', reset);
    };
  }, [root, options.paged]);
}
