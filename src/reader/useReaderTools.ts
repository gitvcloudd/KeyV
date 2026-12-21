import { RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { ReaderPagination } from './paginationTypes';
import type { TouchPolicy } from './turnEdge';
import { hasSelection, useReaderGestures } from './useReaderGestures';

export function useReaderTools(root: RefObject<HTMLElement>, options: {
  policy: TouchPolicy; active: boolean; frontMatter?: boolean; sharedControls?: boolean; locked: boolean; searching: boolean; chapter: unknown; columns: number;
  api: ReaderPagination['apiRef']; step: (direction: -1 | 1, corner?: number) => void; goBack: () => void;
}) {
  const { active, locked, chapter, columns, step, searching } = options;
  const [quiet, setQuiet] = useState(false);
  const [full, setFull] = useState(false);
  const [warning, setWarning] = useState('');
  const fullBusy = useRef(false);
  const frontMatter = !!options.frontMatter;
  const { sharedControls = false } = options;
  const automaticQuiet = !sharedControls && (frontMatter || active && matchMedia('(max-width:760px),(max-height:520px)').matches);
  const focused = (active || frontMatter || sharedControls) && quiet && !searching;
  const canFull = !!document.fullscreenEnabled && !!HTMLElement.prototype.requestFullscreen;
  const text = () => root.current?.querySelector<HTMLElement>('.reader-body-scroll');
  const toggle = () => {
    if ((!active && !frontMatter && !sharedControls) || locked || searching) return;
    if (!focused) text()?.focus({ preventScroll: true });
    setQuiet(!focused);
  };
  const fullscreen = useCallback(async () => {
    if (!root.current || fullBusy.current) return;
    fullBusy.current = true;
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen();
      else await root.current.requestFullscreen();
    } catch {
      setWarning('Trình duyệt chưa cho phép toàn màn hình.');
    } finally {
      fullBusy.current = false;
    }
  }, [root]);
  useLayoutEffect(() => {
    const change = () => {
      setFull(document.fullscreenElement === root.current);
      setWarning('');
    };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, [root]);
  useLayoutEffect(() => {
    setQuiet(automaticQuiet);
  }, [automaticQuiet, sharedControls]);

  useLayoutEffect(() => {
    if (active && !root.current?.contains(document.activeElement)) text()?.focus({ preventScroll: true });
  }, [active, chapter, searching, root]);
  useLayoutEffect(() => {
    if (!warning) return;
    const timer = window.setTimeout(() => setWarning(''), 4000);
    return () => clearTimeout(timer);
  }, [warning]);

  // A narrow screen has no outer gutter for the floating controls.
  // Keep inline chapter links in the flow and reveal tools with a centre tap.
  useLayoutEffect(() => {
    if (!active || columns || searching) return;
    const body = root.current?.querySelector<HTMLElement>('.reader-body-scroll');
    if (!body || !matchMedia('(max-width:760px),(max-height:520px)').matches) return;
    const quietOnScroll = () => {
      if (body.scrollTop > 4 && !root.current?.querySelector('dialog[open]')) setQuiet(true);
    };
    body.addEventListener('scroll',quietOnScroll,{passive:true});
    return () => body.removeEventListener('scroll',quietOnScroll);
  }, [active, columns, searching, chapter, root]);
  useLayoutEffect(() => {
    if (!active && !columns) setQuiet(false);
  }, [active,columns]);

  const cancelGesture = useReaderGestures(root, active && !locked, chapter, columns, toggle, step, options.api, options.policy);
  const closeLayer = () => {
    const dialog = root.current?.querySelector('dialog[open]');
    const keep = dialog?.querySelector<HTMLButtonElement>('[data-keep-bookmark]');
    if (keep) keep.click();
    else if (dialog) dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    else if (cancelGesture()) return true;
    else if (options.api.current?.busy()) options.api.current.cancel();
    else if (document.fullscreenElement === root.current) void fullscreen();
    else if (active && searching) options.goBack();
    else if (focused) setQuiet(false);
    else return false;
    return true;
  };

  // Reader keyboard commands never apply inside a modal, form, table or
  // resize grip. The existing layout hooks own navigation inside the text.
  const key = (event: KeyboardEvent) => {
    if (event.isComposing || event.defaultPrevented) return;
    const el = event.target instanceof Element ? event.target : null;
    const dialog = root.current?.querySelector('dialog[open]');
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat && !closeLayer()) toggle();
      return;
    }
    if (dialog || (!active && !frontMatter && !sharedControls) || locked) return;
    if (event.key === 'Tab' && focused) {
      event.preventDefault();
      setQuiet(false);
      window.requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.reader-toolbar:not([hidden]) .reader-tool, .reader-page-tools button')?.focus({ preventScroll: true }));
      return;
    }
    if ((frontMatter || sharedControls) && event.key === 'F2') {
      event.preventDefault();
      if (!event.repeat) toggle();
      return;
    }
    if (!active) return;
    if (event.ctrlKey || event.altKey || event.metaKey || !el) return;
    if (el.closest('[contenteditable],input,select,textarea,pre,.reader-table-scroll,[role=slider]')) return;
    if (event.key === ' ' && columns && el === text() && !hasSelection()) {
      event.preventDefault();
      if (!event.repeat) step(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.shiftKey) return;
    if (hasSelection() || event.repeat && columns) {
      if (['ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp'].includes(event.key)) event.stopPropagation();
      return;
    }
    const tool = el.closest('.reader-page-tools button, .reader-toolbar button, .reader-footer button');
    if ((!columns || tool) && !el.closest('.reader-note-ref,[role=link]') && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      if (!event.repeat) step(event.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (event.key === 'F2' || event.key === 'Enter' && el === text()) {
      event.preventDefault();
      if (!event.repeat) toggle();
    }
  };
  return { focused, toggle, full, fullscreen, warning, canFull, key, closeLayer };
}
