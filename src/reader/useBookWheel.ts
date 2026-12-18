import { useLayoutEffect, useRef, type RefObject } from 'react';
import { hasSelection } from './useReaderGestures';

type Direction = -1 | 1;
type Options = {
  paged: boolean;
  locked: boolean;
  canUp: boolean; canDown: boolean; chapter: boolean;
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
    const port = () => desk.querySelector<HTMLElement>(current.current.chapter
      ? '.reader-content-page:not([hidden]) .reader-body-scroll' : '.reader-title-page:not([hidden])');
    const atEdge = (body: HTMLElement | null, dir: Direction) => {
      if (dir > 0 ? !current.current.canDown : !current.current.canUp) return false;
      if (desk.dataset.phase === 'cover') return dir > 0;
      return !!body && body.clientHeight > 0 && (dir < 0 ? body.scrollTop <= 2
        : body.scrollHeight - body.clientHeight - body.scrollTop <= 2);
    };
    let touch: { x:number; y:number; body:HTMLElement | null; up:boolean; down:boolean } | undefined;
    const reset = () => { touch = undefined; };
    const start = (e:TouchEvent) => {
      reset();
      if (e.touches.length !== 1 || current.current.paged || current.current.locked ||
          !(e.target instanceof Element) || !e.target.closest('.reader-stage') ||
          e.target.closest('pre,button:not(.cover-hit):not(.flow-link),dialog,.reader-table-scroll,input,textarea,select')) return;
      const body = port();
      touch = {body,x:e.touches[0].clientX,y:e.touches[0].clientY,up:atEdge(body,-1),down:atEdge(body,1)};
    };
    const end = (e:TouchEvent) => {
      const origin = touch;
      reset();
      if (!origin || origin.body !== port() || e.touches.length || !e.changedTouches.length ||
          current.current.locked || hasSelection() || desk.querySelector('dialog[open]')) return;
      const point = e.changedTouches[0];
      const dy = origin.y - point.clientY;
      const dir = dy > 0 ? 1 : -1;
      if ((dir > 0 ? origin.down : origin.up) && atEdge(origin.body,dir) &&
          Math.abs(dy) >= (current.current.chapter ? 78 : 52) &&
          Math.abs(dy) > 1.5 * Math.abs(point.clientX - origin.x)) current.current.advance(dir);
    };
    const wheel = (event: WheelEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          event.altKey || event.buttons || hasSelection() || desk.querySelector('dialog[open]') ||
          target.closest('input,select,textarea,dialog,[contenteditable],pre,.reader-table-scroll,[role=slider]')) return;
      if (!current.current.paged) {
        if (!event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !target.closest('.reader-stage')) return;
        const body = port();
        const dy = event.deltaY * (event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? desk.clientHeight : 1);
        const dir = dy > 0 ? 1 : -1;
        const now = performance.now();
        if (now - last > 210 || dir !== direction) { amount = 0; consumed = false; }
        last = now;
        direction = dir;
        if (current.current.locked) { consumed = true; return; }
        if (!atEdge(body,dir)) {
          consumed = true;
          if (body && !body.contains(target)) { event.preventDefault(); body.scrollTop += dy; }
          return;
        }
        event.preventDefault();
        if (consumed) return;
        amount += Math.abs(dy);
        if (amount >= (current.current.chapter ? 160 : 60)) {
          consumed = true;
          current.current.advance(dir);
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
