import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKey, PointerEvent as ReactPointer, RefObject } from 'react';

import { changeMode, initialMode, isReadingMode, loadMeasures, saveMeasure } from './paperPreferences';
import type { PaperChoice, ReadingMode } from './paperPreferences';
export type { ReadingMode } from './paperPreferences';

function frame() {
  const compact = matchMedia('(max-width:760px),(max-height:520px)').matches;
  return {
    compact,
    full: !!document.fullscreenElement,
    width: Math.max(1, innerWidth - (compact ? 40 : 104)),
    height: Math.max(1, innerHeight - (compact ? 190 : document.fullscreenElement ? 36 : 76)),
    handles: innerWidth >= 900 && innerHeight >= 560,
  };
}

function autoMargin(width: number, full: boolean) {
  return full ? Math.max(16, Math.min(52, width * .045))
    : Math.max(40, Math.min(84, width * .065));
}

function fitPair(width: number, fontSize: number, paired: boolean, inset: number, full: boolean) {
  // Same metric as the column flow: an outer inset and half a gutter.
  const margin = inset ? Math.max(16, Math.min(inset, width * .12))
    : autoMargin(width, full);
  const measure = width / 2 - 2 * margin;
  return measure >= Math.max(275, 15 * fontSize) + (paired ? 0 : 24);
}

type ViewportHistory = {
  mode: ReadingMode; choice?: PaperChoice; font: number; inset: number; origin: number; paired: boolean;
};
type Draft = { width: number; paired: boolean };
type Drag = {
  start: number; width: number; side: -1 | 1; id: number; target: HTMLElement;
  frame: number; next: Draft; startedPaired: boolean;
};

export function usePaperSize(bookId: string, shell: RefObject<HTMLDivElement>, font: number, isContent: boolean, inset = 0) {
  const [bounds, setBounds] = useState(frame);
  const [mode, setMode] = useState(() => initialMode(bookId));
  const [preferences, setPreferences] = useState(() => loadMeasures(mode));
  const saved = preferences.measures[mode];
  const [draft, setDraft] = useState<Draft>();
  const drag = useRef<Drag>();
  const paged = mode !== 'scroll';
  const { width: available, height, compact, handles, full } = bounds;
  const minimum = Math.min(available, 380);
  const limit = (value: number) => Math.max(minimum, Math.min(available, value));
  // Keep prose to a comfortable measure on high-resolution desktops.
  // The user can always drag past this default, independently in each mode.
  const portrait = !compact && innerHeight > innerWidth * 1.15;
  const auto = portrait && mode !== 'double' ? Math.min(full ? 860 : 780, available, height / 1.42)
    : mode === 'scroll' ? Math.max(580, Math.min(810, height * .9))
    : mode === 'single' ? Math.max(530, Math.min(full ? 900 : 820, height / 1.42))
    : Math.min(full ? 2280 : 2120, available, height * 1.58);
  const width = handles ? limit(draft?.width ?? (saved ? available * saved.ratio : auto)) : available;
  const pairAt = (value: number, paired: boolean) =>
    mode !== 'single' && mode !== 'scroll' && !compact && !(portrait && mode === 'auto' && !saved) && fitPair(value, font, paired, inset, full);
  // A desktop window resize has its own transient branch. Do not let
  // mobile fallback, a different mode, or a cancelled drag overwrite it.
  const viewport = useRef<ViewportHistory>();
  const last = viewport.current;
  const sameChoice = last && last.mode === mode && last.choice === saved && last.font === font && last.inset === inset;
  const origin = sameChoice ? last.origin : available;
  const prior = sameChoice && handles && available !== origin ? last.paired : saved?.paired ?? false;
  const paired = draft?.paired ?? pairAt(width, prior);
  const columns = !paged ? 0 : paired ? 2 : 1;
  const canPair = !compact && fitPair(available, font, false, inset, full);
  const canDrag = handles && isContent;
  const locked = draft !== undefined;

  useLayoutEffect(() => {
    if (locked) return;
    viewport.current = paged && handles ? { mode, choice: saved, font, inset, origin, paired } : undefined;
  }, [locked, paged, handles, mode, saved, font, inset, origin, paired]);

  function cancel() {
    const d = drag.current;
    if (!d) return;
    drag.current = undefined;
    cancelAnimationFrame(d.frame);
    if (d.target.hasPointerCapture(d.id)) d.target.releasePointerCapture(d.id);
    setDraft(undefined);
  }

  useLayoutEffect(() => {
    const stage = shell.current?.parentElement;
    if (!stage) return;
    const measure = () => {
      const box = getComputedStyle(stage);
      const next = frame();
      next.width = stage.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
      next.height = stage.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom);
      if (next.width > 0 && next.height > 0) {
        setBounds(old => old.width === next.width && old.height === next.height &&
          old.compact === next.compact && old.handles === next.handles && old.full === next.full ? old : next);
      }
    };
    const resize = () => { cancel(); measure(); };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    measure();
    window.addEventListener('resize', resize);
    document.addEventListener('fullscreenchange', resize);
    window.addEventListener('orientationchange', resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('fullscreenchange', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, [shell]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !drag.current) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      cancel();
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('blur', cancel);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('blur', cancel);
      if (drag.current) cancelAnimationFrame(drag.current.frame);
    };
  }, []);

  function commit(value?: number, previous = paired) {
    const choice = value === undefined ? undefined : {
      ratio: limit(value) / available,
      paired: pairAt(limit(value), previous),
    };
    setPreferences(saveMeasure(preferences, mode, choice));
  }

  function setWidth(value: number) {
    if (locked || !canDrag || !Number.isFinite(value)) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    commit(value > 0 ? value : undefined);
  }

  function select(next: ReadingMode) {
    if (locked || !isReadingMode(next)) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    const legacyFits = !preferences.legacy || !canPair || fitPair(available * preferences.legacy, font, false, inset, full);
    setPreferences(changeMode(preferences, next, legacyFits, bookId));
    setMode(next);
  }

  function handle(side: -1 | 1) {
    const position = (d: Drag, clientX: number) => limit(d.width + 2 * d.side * (clientX - d.start));
    const cancelPointer = (e: ReactPointer) => {
      if (drag.current?.id === e.pointerId) cancel();
    };
    return {
      role: 'slider', tabIndex: 0, 'aria-orientation': 'horizontal' as const,
      'aria-label': side === 1 ? 'Chỉnh khổ giấy bên phải' : 'Chỉnh khổ giấy bên trái',
      'aria-valuemin': minimum, 'aria-valuemax': Math.round(available), 'aria-valuenow': Math.round(width),
      'aria-valuetext': Math.round(width) + ' px',
      title: 'Kéo để đổi khổ giấy · Nhấp đúp để đặt lại',
      onPointerDown: (e: ReactPointer) => {
        if (!canDrag || drag.current || !e.isPrimary || e.button !== 0) return;
        window.dispatchEvent(new Event('keyv:flush-reader'));
        const target = e.currentTarget as HTMLElement;
        target.setPointerCapture(e.pointerId);
        const next = { width, paired };
        drag.current = { id: e.pointerId, start: e.clientX, width, target, side, next, frame: 0, startedPaired: paired };
        setDraft(next);
      },
      onPointerMove: (e: ReactPointer) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        // Track every threshold crossing, even across moves coalesced into
        // one paint. Draft history is isolated from the committed choice.
        const value = position(d, e.clientX);
        d.next = { width: value, paired: pairAt(value, d.next.paired) };
        if (!d.frame) d.frame = requestAnimationFrame(() => {
          d.frame = 0;
          if (drag.current === d) setDraft(d.next);
        });
      },
      onPointerUp: (e: ReactPointer) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const value = position(d, e.clientX);
        if (Math.abs(e.clientX - d.start) >= 1 || pairAt(value, d.next.paired) !== d.startedPaired) {
          commit(value, d.next.paired);
        }
        cancel();
      },
      onPointerCancel: cancelPointer,
      onLostPointerCapture: cancelPointer,
      onDoubleClick: () => { window.dispatchEvent(new Event('keyv:flush-reader')); commit(); },
      onKeyDown: (e: ReactKey) => {
        if (locked || !['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
        e.preventDefault();
        window.dispatchEvent(new Event('keyv:flush-reader'));
        commit(e.key === 'Home' ? undefined : width + (e.key === 'ArrowRight' ? 32 : -32) * side);
      },
    };
  }

  const faces = columns === 2 ? 2 : 1;
  const leaf = Math.min(width / faces, height / 1.4);
  return { compact, mode, columns, canPair, canDrag, handle, select, locked, paged,
    width: Math.round(width), minWidth: minimum, maxWidth: Math.round(available), setWidth,
    style: !compact ? {
      '--reader-auto-margin': (full || columns === 2 ? autoMargin(width, full) : Math.max(28, Math.min(72, width * .09))) + 'px',
      '--paper-canvas-height': ((mode === 'auto' || mode === 'double') && !portrait ? auto / 1.58 : leaf * 1.4) + 'px',
      '--paper-width': width + 'px', '--paper-leaf': leaf + 'px', '--paper-height': leaf * 1.4 + 'px',
      '--paper-shift': leaf * 2 / width,
    } : {},
  } as const;
}
