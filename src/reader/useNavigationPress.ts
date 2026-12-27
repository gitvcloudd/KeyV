import { useLayoutEffect } from 'react';

// Browsers may dispatch a click after a drag that ends back on the same row.
// Keep this independent from page turns, which can be cancelled mid-gesture.
export function useNavigationPress() {
  useLayoutEffect(() => {
    const targets = '.reader-inline-link[role=link],.reader-note-ref,.reader-nav-inner .nav-list button';
    let press: { id: number; x: number; y: number; moved: boolean } | undefined;
    const events = new AbortController();
    const options = { capture: true, signal: events.signal };
    document.addEventListener('pointerdown', e => {
      if (!e.isPrimary) {
        if (press) press.moved = true;
        return;
      }
      press = e.button === 0 && e.target instanceof Element && e.target.closest(targets)
        ? { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false } : undefined;
    }, options);
    const track = (e: PointerEvent) => {
      if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9)
        press.moved = true;
    };
    document.addEventListener('pointermove', track, options);
    document.addEventListener('pointerup', track, options);
    document.addEventListener('pointercancel', e => {
      if (press && e.pointerId === press.id) press.moved = true;
    }, options);
    document.addEventListener('click', e => {
      if (!e.detail || !press) return; // keyboard and assistive activation
      const blocked = press.moved;
      press = undefined;
      if (blocked && e.target instanceof Element && e.target.closest(targets)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, options);
    return () => events.abort();
  }, []);
}
