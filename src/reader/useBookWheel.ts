import { useLayoutEffect, useRef, type RefObject } from 'react';
import { hasSelection } from './useReaderGestures';

type Direction = -1 | 1;
type Options = {
  paged: boolean;
  locked: boolean;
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
    const wheel = (event: WheelEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          event.altKey || event.buttons || hasSelection() || desk.querySelector('dialog[open]') ||
          target.closest('input,select,textarea,dialog,[contenteditable],pre,.reader-table-scroll,[role=slider]')) return;
      // Native scrolling handles prose. The paper margins are siblings of
      // the scrollport, so pass only their vertical wheel input to it.
      if (!current.current.paged) {
        if (current.current.locked || !target.matches('.reader-content-page') || !event.deltaY) return;
        const body = target.querySelector<HTMLElement>('.reader-body-scroll');
        if (!body) return;
        event.preventDefault();
        body.scrollTop += event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? body.clientHeight : 1);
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
    return () => desk.removeEventListener('wheel', wheel);
  }, [root, options.paged]);
}
