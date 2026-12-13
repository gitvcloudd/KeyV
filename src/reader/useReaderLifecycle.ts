import { RefObject, useLayoutEffect } from 'react';

export function useReaderLifecycle(ref: RefObject<HTMLElement>, exit: () => void, phase: string) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const shell = document.getElementById('library-shell');
    const previous = { overflow: document.body.style.overflow, inert: shell?.inert,
      reading: document.documentElement.dataset.reading };
    document.body.style.overflow = 'hidden';
    document.documentElement.dataset.reading = 'true';
    if (shell) shell.inert = true;
    const controls = () => [...root.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"], a[href]')]
      .filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert], [aria-hidden="true"]'));
    const focusInside = () => {
      if (!root.contains(document.activeElement)) controls()[0]?.focus({ preventScroll: true });
    };
    const keyboard = (event: KeyboardEvent) => {
      if (root.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); exit(); return; }
      if (event.key === 'Tab') {
        const items = controls();
        if (!items.length) { event.preventDefault(); root.focus(); return; }
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', keyboard, true);
    document.addEventListener('focusin', focusInside);
    focusInside();
    return () => {
      document.removeEventListener('keydown', keyboard, true);
      document.removeEventListener('focusin', focusInside);
      document.body.style.overflow = previous.overflow;
      if (shell) shell.inert = !!previous.inert;
      if (previous.reading === undefined) delete document.documentElement.dataset.reading;
      else document.documentElement.dataset.reading = previous.reading;
    };
  }, [ref, exit]);

  useLayoutEffect(() => {
    const root = ref.current, active = document.activeElement as HTMLElement | null;
    if (!root) return;
    if (phase!=='cover' && phase!=='content' && phase!=='title' && active && root.contains(active) && active.getClientRects().length &&
      !active.closest('[inert], [hidden], [aria-hidden="true"], :disabled')) return;
    const target = root.querySelector<HTMLElement>(phase === 'cover' ? '.reader-open-cover'
      : phase === 'content' ? '.reader-body-scroll' : phase === 'title' ? '.reader-title-page' : '.reader-tool');
    target?.focus({ preventScroll: true });
  }, [ref, phase]);
}
