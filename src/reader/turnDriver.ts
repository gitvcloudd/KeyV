import { clampTurn, turnDuration } from './pageFold';
import type { Spread } from './pageFaces';
import type { BoundaryGuard, NeighborView, ReaderPagination, ReaderPaginationApi, TurnDirection } from './paginationTypes';
import { turnRenderer } from './turnRenderer';

type Model = {
  current: Spread; end: number; prefs: ReaderPagination;
  valid: () => boolean;
  commit: (to: number, expected?: BoundaryGuard) => void | Promise<void>;
};
type Turn = {
  model: Model; direction: TurnDirection; to: number;
  controller: AbortController; frame: number;
  position: number; corner: number; settling?: boolean; waiting?: boolean;
  layer?: ReturnType<typeof turnRenderer>; expected?: BoundaryGuard;
};

/** One outstanding turn for every input path. The live paginator is
 * untouched until the last frame. A stale drag or async neighbour cannot
 * finish a subsequent turn or write a marker after cleanup. */
export function turnDriver(root: HTMLElement, columns: 1 | 2, model: () => Model | undefined) {
  let active: Turn | undefined;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clear = (turn: Turn) => {
    if (active !== turn) return;
    active = undefined;
    cancelAnimationFrame(turn.frame);
    turn.layer?.clear();
  };
  const cancel = () => {
    if (!active) return;
    active.controller.abort();
    clear(active);
  };
  const valid = (turn: Turn) => {
    if (turn !== active) return false;
    if (!turn.model.valid() || !document.getSelection()?.isCollapsed || root.closest('[inert]')) {
      cancel();
      return false;
    }
    return true;
  };
  const finish = (turn: Turn, commit: boolean) => {
    if (!valid(turn)) return;
    if (!commit) return cancel();
    // Opening from the title reveals the already measured live spread.
    // It must never count as navigating one spread further or writing progress.
    if (turn.model.current.titleSheet) return clear(turn);
    const done = turn.model.commit(turn.to, turn.expected);
    if (done && turn.expected) {
      // Keep the last, flat frame while the chapter transaction rechecks
      // both live bodies; React's chapter replacement will own cleanup.
      done.finally(() => {
        if (active === turn) turn.frame = requestAnimationFrame(() => clear(turn));
      });
    } else clear(turn);
  };
  const settle = (turn: Turn) => {
    if (turn.waiting) return;
    if (!valid(turn)) return;
    const commit = !!turn.settling;
    if (!turn.layer) return finish(turn, commit);
    const from = turn.position, to = commit ? 1 : 0;
    const duration = turnDuration * Math.abs(to - from);
    if (duration < 1) return finish(turn, commit);
    if (turn.layer.play(from, to, turn.corner, duration, () => {
      if (active !== turn) return;
      turn.layer!.draw(to, turn.corner);
      finish(turn, commit);
    })) return;
    // The same completion path owns both renderers and all persistence.
    let last = performance.now(), elapsed = 0;
    const tick = (now: number) => {
      if (active !== turn) return;
      elapsed += Math.min(38, Math.max(0, now - last));
      last = now;
      const u = clampTurn(elapsed / duration);
      const t = from + (to - from) * (u * u * (3 - 2 * u));
      turn.layer!.draw(t, turn.corner);
      if (u < 1) turn.frame = requestAnimationFrame(tick);
      else finish(turn, commit);
    };
    turn.frame = requestAnimationFrame(tick);
  };
  const begin = (direction: TurnDirection, corner?: number): Turn | undefined => {
    const state = model();
    if (!state || !state.valid()) return;
    const { current, prefs } = state;
    const to = current.first + direction * columns;
    const turn: Turn = {
      direction, model: state, to, corner: clampTurn(corner ?? .86), position: 0, frame: 0, controller: new AbortController()
    };
    active = turn;
    const motion = prefs.motion;
    if (!motion || motion === 'none' || reduced.matches || !prefs.faces) return turn;
    const mount = (target: Spread) => {
      turn.layer = turnRenderer(root, columns, direction, motion, current, target);
      turn.layer.draw(turn.position, turn.corner);
    };
    if (to >= 0 && to <= state.end) mount({ ...current, first: to });
    else {
      const { signal } = turn.controller;
      turn.waiting = true;
      const ready = (view: NeighborView) => {
        try {
          if (!valid(turn)) return;
          turn.waiting = false;
          turn.expected = { signal, chapter: view.chapter, blocked: view.blocked };
          if (view.spread) mount(view.spread);
          if (turn.settling !== undefined) settle(turn);
        } finally { view.dispose?.(); }
      };
      prefs.faces.prepare(direction, signal).then(ready, () => ready({ blocked: 'Chưa mở được chương. Hãy thử lại.' }));
    }
    return turn;
  };
  const release = (commit: boolean) => {
    if (!active || active.settling !== undefined) return;
    if (!commit && active.waiting) return cancel();
    active.settling = commit;
    settle(active);
  };
  const reveal = () => {
    const state = model();
    const motion = state?.prefs.motion;
    if (!state || !motion || motion === 'none' || reduced.matches || active) return;
    const title: Spread = { key: 'title', title: '', first: 0, titleSheet: true, leaf: () => undefined };
    const layer = turnRenderer(root, columns, 1, motion, title, state.current);
    layer.draw(0, .92);
    active = { direction: 1, model: { ...state, current: title }, to: state.current.first,
      controller: new AbortController(), frame: 0, position: 0, corner: .92, settling: true, layer };
    settle(active);
  };
  const api: ReaderPaginationApi = {
    busy: () => !!active,
    cancel, release,
    step(direction, corner) {
      if (!active && begin(direction, corner)) release(true);
    },
    drag(direction, progress, corner = .86) {
      if (active?.settling !== undefined) return;
      if (active && active.direction !== direction) cancel();
      const turn = active ?? begin(direction);
      if (!turn) return;
      turn.corner = clampTurn(corner);
      turn.position = clampTurn(progress);
      turn.layer?.draw(turn.position, turn.corner);
    }
  };
  const controller = new AbortController();
  const options = { signal: controller.signal };
  reduced.addEventListener('change', cancel, options);
  for (const name of ['keyv:flush-reader', 'resize', 'orientationchange', 'pagehide', 'blur']) {
    window.addEventListener(name, cancel, options);
  }
  window.visualViewport?.addEventListener('resize', cancel, options);
  document.addEventListener('visibilitychange', cancel, options);
  document.addEventListener('selectionchange', () => {
    if (!document.getSelection()?.isCollapsed) cancel();
  }, options);
  return { api, reveal, destroy() { controller.abort(); cancel(); } };
}
