import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKey, PointerEvent as ReactPointer, RefObject } from 'react';

export type ReadingMode = 'scroll' | 'auto' | 'single' | 'double';
const modes: ReadingMode[] = ['scroll', 'auto', 'single', 'double'];
const modeKey = 'keyv.reader.mode';
const widthKey = 'keyv.reader.paperRatio';

function local(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key: string, value?: string) {
  try {
    if (value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { /* Private contexts retain this choice for the current reader only. */ }
}

function frame() {
  const compact = matchMedia('(max-width:760px),(max-height:520px)').matches;
  return {
    compact,
    width: Math.max(1, innerWidth - (compact ? 40 : 104)),
    height: Math.max(1, innerHeight - (compact ? 190 : 202)),
    handles: innerWidth >= 900 && innerHeight >= 560,
  };
}

function fitPair(width: number, fontSize: number, paired: boolean) {
  // Same metric as the column flow: an outer inset and half a gutter.
  const margin = Math.max(16, Math.min(52, width * .045));
  const measure = width / 2 - 2 * margin;
  return measure >= Math.max(275, 15 * fontSize) + (paired ? 0 : 24);
}

type Drag = {
  start: number; width: number; side: -1 | 1; id: number; target: HTMLElement;
  frame: number; next: number;
};

export function usePaperSize(shell: RefObject<HTMLDivElement>, font: number, isContent: boolean) {
  const [bounds, setBounds] = useState(frame);
  const [mode, setMode] = useState<ReadingMode>(() => {
    const stored = local(modeKey) as ReadingMode;
    return modes.includes(stored) ? stored : 'scroll';
  });
  const [ratio, setRatio] = useState(() => {
    const value = Number(local(widthKey));
    return value > 0 && value <= 1 ? value : undefined;
  });
  const [draft, setDraft] = useState<number>();
  const drag = useRef<Drag>();
  const paired = useRef(false);
  const paged = isContent && mode !== 'scroll';
  const { width: available, height, compact, handles } = bounds;
  const minimum = Math.min(available, 380);
  const limit = (value: number) => Math.max(minimum, Math.min(available, value));
  const auto = mode === 'single' ? Math.max(530, Math.min(900, height * .78))
    : Math.max(940, Math.min(1800, height * 1.58));
  const width = handles ? limit(draft ?? (ratio ? available * ratio : auto)) : available;
  const fits = !compact && fitPair(width, font, paired.current);
  const columns = !paged ? 0 : mode === 'single' || !fits ? 1 : 2;
  const canPair = !compact && fitPair(available, font, false);
  const canDrag = handles && paged;
  const locked = draft !== undefined;

  useLayoutEffect(() => {
    if (!locked && paged) paired.current = columns === 2;
  }, [columns, locked, paged]);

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
          old.compact === next.compact && old.handles === next.handles ? old : next);
      }
    };
    const resize = () => { cancel(); measure(); };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    measure();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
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

  function commit(value?: number) {
    const saved = value === undefined ? undefined : limit(value) / available;
    setRatio(saved);
    remember(widthKey, saved?.toString());
  }

  function select(next: ReadingMode) {
    if (locked || !modes.includes(next)) return;
    window.dispatchEvent(new Event('keyv:flush-reader'));
    if (next === 'double' && canPair && ratio && !fitPair(available * ratio, font, false)) commit();
    setMode(next);
    remember(modeKey, next);
  }

  function handle(side: -1 | 1) {
    const position = (d: Drag, clientX: number) => limit(d.width + 2 * side * (clientX - d.start));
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
        drag.current = { id: e.pointerId, start: e.clientX, width, target, side, next: width, frame: 0 };
        setDraft(width);
      },
      onPointerMove: (e: ReactPointer) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        d.next = position(d, e.clientX);
        if (!d.frame) d.frame = requestAnimationFrame(() => { d.frame = 0; setDraft(d.next); });
      },
      onPointerUp: (e: ReactPointer) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (Math.abs(e.clientX - d.start) >= 1) commit(position(d, e.clientX));
        cancel();
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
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
  return { mode, columns, canPair, canDrag, handle, select, locked, paged,
    style: paged && !compact ? {
      '--paper-width': width + 'px', '--paper-leaf': leaf + 'px', '--paper-height': leaf * 1.4 + 'px',
      '--paper-shift': leaf * 2 / width,
    } : {},
  } as const;
}
