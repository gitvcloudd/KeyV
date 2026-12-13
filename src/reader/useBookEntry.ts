import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { hasSelection } from './useReaderGestures';
import type { ReaderPhase } from './types';

type Touch = { id: number; x: number; y: number; peak: number; width: number };

/** Only the front cover and title sheet own these gestures. Scroll and
 * text selection in the chapter remain the responsibility of the reader. */
export function useBookEntry(phase: ReaderPhase, readable: boolean, change: (phase: ReaderPhase) => void,
  viewCover?: () => void) {
  const touch = useRef<Touch>();
  // A touch can turn the content on pointerup, then Chromium retargets
  // its compatibility click to the newly exposed title. Only accept a
  // physical click after THIS face received the complete stationary tap.
  const armedClick = useRef(false);
  const open = () => change('opening');
  const turn = (forward: boolean) => {
    if (phase === 'cover' && forward) open();
    if (phase === 'title' && (!forward || readable)) change(forward ? 'content' : 'closing');
  };
  const cancel = () => {
    if (touch.current) armedClick.current = false;
    touch.current = undefined;
  };
  useLayoutEffect(() => {
    armedClick.current = false;
    const events = new AbortController();
    for (const name of ['blur', 'resize', 'orientationchange', 'pagehide']) {
      window.addEventListener(name, cancel, { signal: events.signal });
    }
    document.addEventListener('visibilitychange', cancel, { signal: events.signal });
    return () => { events.abort(); cancel(); };
  }, [phase]);

  const move = (e: PointerEvent<HTMLElement>) => {
    const g = touch.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (hasSelection() || Math.abs(e.clientY - g.y) > Math.max(10, Math.abs(dx) / 2) ||
      (Math.abs(g.peak) > 12 && (dx * g.peak < 0 || Math.abs(g.peak) - Math.abs(dx) > 14))) return cancel();
    if (Math.abs(dx) > Math.abs(g.peak)) g.peak = dx;
  };
  const gestures = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button || touch.current) return cancel();
      armedClick.current = false;
      touch.current = { id: e.pointerId, x: e.clientX, y: e.clientY, peak: 0,
        width: e.currentTarget.getBoundingClientRect().width };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: move,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onPointerUp(e: PointerEvent<HTMLElement>) {
      move(e);
      const g = touch.current;
      if (!g || g.id !== e.pointerId) return;
      touch.current = undefined;
      if (Math.abs(g.peak) <= 9) {
        armedClick.current = true;
        return;
      }
      const dx = e.clientX - g.x;
      if (Math.abs(dx) >= Math.max(32, Math.min(56, g.width * .095))) turn(dx < 0);
    },
    onClick(e: MouseEvent<HTMLElement>) {
      // Keyboard and assistive technology activate via detail=0.
      const armed = armedClick.current;
      armedClick.current = false;
      if (e.detail && (!armed || hasSelection())) return;
      const box = e.currentTarget.getBoundingClientRect();
      turn(phase === 'cover' || !e.detail || e.clientX >= box.left + .22 * box.width);
    },
  };
  const key = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing || e.repeat || e.metaKey || e.ctrlKey || e.shiftKey ||
        !(e.target instanceof Element) || e.target.closest('dialog,input,select,textarea,[contenteditable]')) return;
    if (e.altKey) {
      if (viewCover && e.key === 'PageUp') { e.preventDefault(); viewCover(); }
      return;
    }
    const forward = e.key === 'ArrowRight' || e.key === 'PageDown' ||
      ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.reader-title-page'));
    const back = e.key === 'ArrowLeft' || e.key === 'PageUp';
    if ((phase === 'title' || phase === 'cover') && (forward || back) && !hasSelection()) {
      e.preventDefault();
      turn(forward);
    }
  };
  return { gestures, key, turn };
}
