import { RefObject, useLayoutEffect, useRef } from 'react';

type Gesture = {
  pointer: number; x: number; y: number; peak: number; time: number;
  paper: HTMLElement; rect: DOMRect; first?: string;
};

const protectedTarget = [
  'a', 'button', 'input', 'textarea', 'select', 'dialog', 'pre', 'code',
  '[contenteditable]', '[role="slider"]', '[role="button"]', '[data-reader-decoration]',
  '.reader-table-scroll', '.reader-resize-grip',
].join(',');

export function hasSelection() {
  return document.getSelection()?.isCollapsed === false;
}

// Observe the paper, not a transparent hit layer. Keep native scrolling,
// selection handles, pinch zoom, inline controls and nested tables intact.
export function useReaderGestures(ref: RefObject<HTMLElement>, enabled: boolean,
  chapter: unknown, columns: number, toggle: () => void, step: (direction: -1 | 1) => void) {
  const actions = useRef({ toggle, step });
  actions.current = { toggle, step };
  useLayoutEffect(() => {
    const root = ref.current;
    if (!enabled || !root) return;
    let active: Gesture | undefined;
    let delayed = 0;
    const cancel = () => {
      active = undefined;
      clearTimeout(delayed);
    };
    const available = () => !document.hidden && !hasSelection() && !root.querySelector('dialog[open]');
    const allowed = (el: Element | null) => !!el && !el.closest(protectedTarget);
    const down = (e: PointerEvent) => {
      cancel();
      if (!e.isPrimary || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
          !(e.target instanceof Element) || !root.contains(e.target) || !allowed(e.target) || !available()) return;
      const paper = e.target.closest<HTMLElement>('.reader-content-page');
      if (!paper) return;
      const rect = paper.getBoundingClientRect();
      const text = paper.querySelector<HTMLElement>('.reader-body-scroll');
      if (!text || (e.target === text && e.clientX >= text.getBoundingClientRect().left + text.clientWidth)) return;
      active = { pointer: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, peak: 0,
        rect, paper, first: text.dataset.pageFirst };
    };
    const move = (e: PointerEvent) => {
      const g = active;
      if (!g || g.pointer !== e.pointerId) return;
      const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y);
      if ((dy > 10 && dy > Math.abs(dx) * .6) || (Math.abs(g.peak) > 12 &&
          (g.peak * dx < 0 || Math.abs(g.peak) - Math.abs(dx) > 14))) return cancel();
      if (Math.abs(dx) > Math.abs(g.peak)) g.peak = dx;
    };
    const up = (e: PointerEvent) => {
      move(e);
      const g = active;
      active = undefined;
      if (!g || g.pointer !== e.pointerId || !available()) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      if (!allowed(hit) || !g.paper.contains(hit)) return;
      const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y);
      const duration = e.timeStamp - g.time;
      const same = () => {
        const r = g.paper.getBoundingClientRect();
        const text = g.paper.querySelector<HTMLElement>('.reader-body-scroll');
        return available() && text?.dataset.pageFirst === g.first &&
          r.width === g.rect.width && r.height === g.rect.height && r.x === g.rect.x && r.y === g.rect.y;
      };
      if (!same()) return;
      if (Math.max(Math.abs(g.peak), dy) > 9) {
        const minimum = Math.max(32, Math.min(56, g.rect.width * .095));
        if (columns && Math.abs(dx) >= minimum && Math.abs(dx) >= 2 * dy && duration < 1200) {
          actions.current.step(dx < 0 ? 1 : -1);
        }
        return;
      }
      if (duration > 420) return;
      const x = (g.x - g.rect.left) / g.rect.width;
      const edge = x < .22 ? -1 : x > .78 ? 1 : 0;
      const tap = () => {
        if (!same()) return;
        if (!edge) actions.current.toggle();
        else if (columns) actions.current.step(edge);
      };
      // A mouse double-click is word selection, not two turns.
      if (e.pointerType === 'mouse' && hit?.closest('[data-reader-block],.reader-opening')) {
        delayed = window.setTimeout(tap, 260);
      } else tap();
    };
    const selected = () => { if (hasSelection()) cancel(); };
    const events = new AbortController();
    const options = { passive: true, capture: true, signal: events.signal };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointermove', move, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('selectionchange', selected, options);
    for (const name of ['scroll', 'pointercancel', 'lostpointercapture', 'contextmenu', 'keydown', 'visibilitychange']) {
      document.addEventListener(name, cancel, options);
    }
    // Capturing blur would also cancel the first mouse tap that moves
    // focus from a toolbar button or resize grip back onto the paper.
    for (const name of ['blur', 'resize', 'orientationchange', 'pagehide', 'popstate']) {
      window.addEventListener(name, cancel, { signal: events.signal });
    }
    window.visualViewport?.addEventListener('resize', cancel, options);
    return () => { cancel(); events.abort(); };
  }, [ref, enabled, chapter, columns]);
}
