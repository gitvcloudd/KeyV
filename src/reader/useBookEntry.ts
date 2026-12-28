import { turnEdge, trackPull, startsDrag, completesDrag, type TouchPolicy } from './turnEdge';
import { titlePull } from './titlePull';
import type { KvbChapterRecord } from '../types/keyv';
import { useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { hasSelection } from './useReaderGestures';
import type { ReaderPhase } from './types';

type Touch = { id: number; x: number; y: number; peak: number; returning?: boolean; time: number; box: DOMRect };

/** Only the front cover and title sheet own these gestures. Scroll and
 * text selection in the chapter remain the responsibility of the reader. */
export function useBookEntry(phase: ReaderPhase, policy: TouchPolicy, readable: boolean, change: (phase: ReaderPhase) => void,
  viewCover?: () => void, pull?: { chapter: KvbChapterRecord; commit: () => void }, toggleTools?: () => void) {
  const leaf = useRef<ReturnType<typeof titlePull>>();
  const clearPull = () => {
    leaf.current?.cancel();
    leaf.current = undefined;
  };
  const touch = useRef<Touch>();
  // A touch can turn the content on pointerup, then Chromium retargets
  // its compatibility click to the newly exposed title. Only accept a
  // physical click after THIS face received the complete stationary tap.
  const armedClick = useRef(false);
  const open = () => change('opening');
  const turn = (forward: boolean) => {
    if (leaf.current) return;
    // Long front matter stays reachable without allowing wheel overscroll
    // to advance into a chapter. Each explicit step retains a line of context.
    const sheet = phase === 'title' && document.querySelector<HTMLElement>('[data-keyv-reader][data-mode=scroll] .reader-title-page');
    if (phase === 'title' && sheet) {
      const room = forward ? sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop : sheet.scrollTop;
      if (room > 1) {
        sheet.scrollTop += (forward ? 1 : -1) * Math.max(1, sheet.clientHeight - 42);
        return;
      }
    }
    if (phase === 'cover' && forward) open();
    if (phase === 'title' && (!forward || readable)) change(forward ? 'content' : 'closing');
  };
  const cancel = () => {
    clearPull();
    if (touch.current) armedClick.current = false;
    touch.current = undefined;
  };
  useLayoutEffect(() => {
    armedClick.current = false;
    const events = new AbortController();
    for (const name of ['blur', 'resize', 'orientationchange', 'pagehide']) {
      window.addEventListener(name, cancel, { signal: events.signal });
    }
    const interrupt = (e: KeyboardEvent) => {
      if (!leaf.current) return;
      cancel();
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', interrupt, {capture:true, signal:events.signal});
    window.addEventListener('pointerdown', () => { if (leaf.current) cancel(); },
      {capture:true, signal:events.signal});
    document.addEventListener('visibilitychange', cancel, { signal: events.signal });
    return () => { events.abort(); cancel(); };
  }, [phase, policy.motion]);

  const nearEdge = (g: Touch, dx: number) =>
    (dx < 0 ? g.box.right - g.x : g.x - g.box.left) < Math.min(100, g.box.width * .23);
  const move = (e: PointerEvent<HTMLElement>) => {
    const g = touch.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (hasSelection() || Math.abs(e.clientY - g.y) > Math.max(10, Math.abs(dx) * .6)) return cancel();
    trackPull(g, dx);
    if (g.returning) {
      leaf.current?.move(Math.max(0, -dx));
      return;
    }
    if (pull && dx < 0 && phase === 'title' && startsDrag(dx, e.clientY - g.y, policy, nearEdge(g, dx))) {
      leaf.current ??= titlePull(e.currentTarget, pull.chapter, g.y, policy.motion === 'slide' ? 'slide' : 'flip');
      leaf.current?.move(-dx);
    }
  };
  const gestures = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button || touch.current) return cancel();
      armedClick.current = false;
      const box = e.currentTarget.getBoundingClientRect();
      const side = turnEdge(e.clientX, e.clientY, box, policy);
      if (pull && side === 1 && e.pointerType === 'mouse') e.preventDefault();
      touch.current = { box, id: e.pointerId, x: e.clientX, y: e.clientY, peak: 0,
        time: e.timeStamp };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: move,
    onPointerCancel: cancel,
    onLostPointerCapture: () => { if (touch.current) cancel(); },
    onPointerUp(e: PointerEvent<HTMLElement>) {
      move(e);
      const g = touch.current;
      if (!g || g.id !== e.pointerId) return;
      touch.current = undefined;
      if (Math.abs(g.peak) <= 9) {
        armedClick.current = e.timeStamp - g.time <= 420 && Math.abs(e.clientY - g.y) <= 9;
        return;
      }
      const dx = e.clientX - g.x;
      const commit = !g.returning && completesDrag(dx, e.clientY - g.y, g.box.width, e.timeStamp - g.time, policy, nearEdge(g, dx));
      if (leaf.current && pull) {
        leaf.current.settle(commit, () => {
          leaf.current = undefined;
          if (commit) pull.commit();
        });
      } else if (commit) turn(dx < 0);
    },
    onClick(e: MouseEvent<HTMLElement>) {
      // Keyboard and assistive technology activate via detail=0.
      const armed = armedClick.current;
      armedClick.current = false;
      if (e.detail && (!armed || hasSelection())) return;
      if (phase === 'title' && e.currentTarget.closest('[data-mode=scroll]')) {
        if (e.detail) toggleTools?.();
        return;
      }
      const box = e.currentTarget.getBoundingClientRect();
      const side = turnEdge(e.clientX, e.clientY, box, policy);
      // A touch in the center reveals or hides controls. The outer
      // margins continue to turn leaves, as they do in the chapter.
      const pointer = 'pointerType' in e.nativeEvent ? e.nativeEvent.pointerType : undefined;
      if (toggleTools && e.detail && pointer === 'touch') {
        if (!side) toggleTools();
        else turn(side === 1);
        return;
      }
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
