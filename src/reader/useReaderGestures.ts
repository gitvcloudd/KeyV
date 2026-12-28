import { RefObject, useLayoutEffect, useRef } from 'react';
import { turnEdge, trackPull, startsDrag, completesDrag, type TouchPolicy } from './turnEdge';
import type { ReaderPagination, ReaderPaginationApi } from './paginationTypes';

type Gesture = {
  link: boolean; pointer: number; x: number; y: number; peak: number; returning?: boolean; time: number;
  paper: HTMLElement; rect: DOMRect; first?: string; drag?: ReaderPaginationApi;
};

const protectedTarget = [
  'a', 'button', 'input', 'textarea', 'select', 'dialog', 'pre', 'code',
  '[contenteditable]', '[role="slider"]', '[role="button"]', '[role="link"]', '[data-reader-decoration]',
  '.reader-table-scroll', '.reader-resize-grip',
].join(',');

export function hasSelection() {
  return document.getSelection()?.isCollapsed === false;
}

// Observe the paper, not a transparent hit layer. Keep native scrolling,
// selection handles, pinch zoom, inline controls and nested tables intact.
export function useReaderGestures(ref: RefObject<HTMLElement>, enabled: boolean, chapter: unknown,
  columns: number, toggle: () => void, step: (direction: -1 | 1, corner?: number) => void, api: ReaderPagination['apiRef'], policy: TouchPolicy) {
  const preferences = useRef(policy);
  preferences.current = policy;
  const actions = useRef({ toggle, step });
  actions.current = { toggle, step };
  const interrupt = useRef<() => boolean>();
  useLayoutEffect(() => {
    const root = ref.current;
    if (!enabled || !root) return;
    let active: Gesture | undefined;
    let delayed = 0;
    const cancel = () => {
      const drag = active?.drag;
      active = undefined;
      clearTimeout(delayed);
      drag?.cancel();
      return !!drag;
    };
    interrupt.current = cancel;
    const available = () => !document.hidden && !hasSelection() && !root.querySelector('dialog[open]');
    const allowed = (el: Element | null) => !!el && !el.closest(protectedTarget);
    const swipeLink = (e: PointerEvent, el: Element | null) =>
      e.pointerType === 'touch' && columns && el?.closest('.reader-inline-link[role=link]') &&
      !el.closest('button,dialog,.reader-table-scroll,pre,code');
    const down = (e: PointerEvent) => {
      cancel();
      if (!e.isPrimary || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
          !(e.target instanceof Element) || !root.contains(e.target) || (!allowed(e.target) && !swipeLink(e, e.target)) ||
          !available() || api.current?.busy()) return;
      const paper = e.target.closest<HTMLElement>('.reader-content-page');
      if (!paper) return;
      const rect = paper.getBoundingClientRect();
      const text = paper.querySelector<HTMLElement>('.reader-body-scroll');
      if (!text || (e.target === text && e.clientX >= text.getBoundingClientRect().left + text.clientWidth)) return;
      // A mouse drag that starts on a blank margin can otherwise select
      // text several columns away as soon as it reaches the printed area.
      // Never suppress native selection when the press starts on prose.
      if (columns && e.pointerType === 'mouse' && (e.target === paper || e.target === text)) {
        e.preventDefault();
        text.focus({ preventScroll: true });
      }
      active = { link: !!swipeLink(e, e.target), pointer: e.pointerId, x: e.clientX, y: e.clientY, time: e.timeStamp, peak: 0,
        rect, paper, first: text.dataset.pageFirst };
    };
    const nearEdge = (g: Gesture, direction: number) =>
      (direction > 0 ? g.rect.right - g.x : g.x - g.rect.left) < Math.min(100, g.rect.width * .23);
    const move = (e: PointerEvent) => {
      const g = active;
      if (!g || g.pointer !== e.pointerId) return;
      const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y);
      if (dy > 10 && dy > Math.abs(dx) * .6) return cancel();
      trackPull(g, dx);
      if (g.returning) {
        if (!g.drag || g.drag !== api.current || !g.drag.busy() || !available()) return cancel();
        const distance = Math.max(0, dx * Math.sign(g.peak));
        const original = g.peak < 0 ? 1 : -1;
        g.drag.drag(original, distance / g.rect.width, (g.y - g.rect.top) / g.rect.height);
        // Once back in the starting dead zone, close even if the finger
        // rests there. This pointer cannot start another turn on lift.
        if (!completesDrag(distance, 0, g.rect.width, 0, preferences.current, nearEdge(g, original))) {
          active = undefined;
          g.drag.release(false);
        }
        return;
      }
      const direction = dx < 0 ? 1 : -1;
      if (!columns || !startsDrag(dx, dy, preferences.current, nearEdge(g, direction))) return;
      const driver = api.current;
      // If a reflow, source change or reduced-motion change invalidated the
      // drag, never start a second turn from this pointer's remaining events.
      if (!driver || !available()) return cancel();
      if (g.drag && (g.drag !== driver || !driver.busy())) return cancel();
      if (!g.drag && driver.busy()) return cancel();
      g.drag = driver;
      driver.drag(direction, Math.min(1, Math.abs(dx) / g.rect.width), (g.y - g.rect.top) / g.rect.height);
    };
    const up = (e: PointerEvent) => {
      move(e);
      const g = active;
      if (!g || g.pointer !== e.pointerId) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const dx = e.clientX - g.x, dy = Math.abs(e.clientY - g.y);
      // A full swipe can finish in the narrow gap between paper and
      // screen edge. Only accept it on the desk, never on controls.
      const pastEdge = g.drag && hit?.closest('.reader-stage') && Math.abs(dx) >= g.rect.width / 4 &&
        e.clientY >= g.rect.top && e.clientY <= g.rect.bottom;
      if ((!allowed(hit) && !swipeLink(e, hit)) || (!g.paper.contains(hit) && !pastEdge)) return cancel();
      const duration = e.timeStamp - g.time;
      const same = () => {
        const r = g.paper.getBoundingClientRect();
        const text = g.paper.querySelector<HTMLElement>('.reader-body-scroll');
        return available() && text?.dataset.pageFirst === g.first &&
          r.width === g.rect.width && r.height === g.rect.height && r.x === g.rect.x && r.y === g.rect.y;
      };
      if (!same()) return cancel();
      active = undefined;
      if (g.drag) {
        // Preserve the flick threshold. A slow, deliberate drag can also
        // turn the page; a hand left resting near the edge cannot.
        g.drag.release(!g.returning && completesDrag(dx, dy, g.rect.width, duration, preferences.current, nearEdge(g, dx < 0 ? 1 : -1)));
        return;
      }
      if (g.link || !allowed(hit) || Math.max(Math.abs(g.peak), dy) > 9 || duration > 420) return;
      const edge = columns ? turnEdge(g.x, g.y, g.rect, preferences.current) : 0;
      const tap = () => {
        if (!same() || api.current?.busy()) return;
        if (!edge) actions.current.toggle();
        else if (columns) actions.current.step(edge, (g.y - g.rect.top) / g.rect.height);
      };
      // A mouse double-click is word selection, not two turns.
      if (e.pointerType === 'mouse' && hit?.closest('[data-reader-block],.reader-opening')) {
        delayed = window.setTimeout(tap, 260);
      } else tap();
    };
    const selected = () => { if (hasSelection()) cancel(); };
    const events = new AbortController();
    const options = { passive: true, capture: true, signal: events.signal };
    document.addEventListener('pointerdown', down, { ...options, passive: false });
    document.addEventListener('pointermove', move, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('selectionchange', selected, options);
    // Back and Escape go through closeLayer, consuming only the in-flight
    // turn rather than also closing focus mode or leaving the room.
    document.addEventListener('keydown', e => { if (e.key !== 'Escape') cancel(); }, options);
    document.addEventListener('scroll', e => {
      // Restoring a table's horizontal offset on a temporary face fires
      // its own scroll event. It isn't a second gesture on the live page.
      if (e.target instanceof Element && e.target.closest('.reader-paper-turn,.reader-turn-measure')) return;
      cancel();
    }, options);
    for (const name of ['pointercancel', 'lostpointercapture', 'contextmenu', 'visibilitychange']) {
      document.addEventListener(name, cancel, options);
    }
    // Capturing blur would also cancel the first mouse tap that moves
    // focus from a toolbar button or resize grip back onto the paper.
    for (const name of ['blur', 'resize', 'orientationchange', 'pagehide']) {
      window.addEventListener(name, cancel, { signal: events.signal });
    }
    window.visualViewport?.addEventListener('resize', cancel, options);
    return () => { interrupt.current = undefined; cancel(); events.abort(); };
  }, [ref, enabled, chapter, columns, api]);
  return () => interrupt.current?.() ?? false;
}
