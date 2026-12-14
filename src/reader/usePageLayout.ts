import { MutableRefObject, RefObject, useLayoutEffect, useRef } from 'react';
import { captureCoverInside } from './coverInside';
import { turnDriver } from './turnDriver';
import { proseSignature, watchProse } from './proseLayout';
import { ProsePaginator } from './ProsePaginator';
import { ReaderPagination, ReaderPaginationApi } from './paginationTypes';
import { VisiblePoint } from './textViewport';
import { TextBlock, TextPoint } from './textAddress';

type Save = (point: TextPoint, withinChapterOffset: number) => void;

export function usePageLayout(ref: RefObject<HTMLDivElement>, active: boolean, source: TextBlock[],
  anchor: MutableRefObject<VisiblePoint | undefined>, save: Save, pagination?: ReaderPagination) {
  const latest = useRef({ pagination, save });
  latest.current = { pagination, save };
  const entered = useRef(false);
  const visual = useRef<string>();
  const pagePoint = useRef<VisiblePoint>();
  const action = useRef<ReaderPaginationApi['step']>();
  const turn = useRef<ReaderPaginationApi>();
  const check = useRef<() => void>();
  const coverFace = useRef<() => HTMLElement | undefined>();
  const columns = pagination?.columns ?? 0;
  const locked = !!pagination?.locked;
  const apiRef = pagination?.apiRef;

  // A font-size change need not resize a fixed-height multicol element.
  // Check the style signature after React commits the toolbar preference.
  useLayoutEffect(() => { check.current?.(); });
  useLayoutEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      step: direction => action.current?.(direction),
      drag: (...args) => turn.current?.drag(...args),
      release: commit => turn.current?.release(commit),
      cancel: () => turn.current?.cancel(),
      busy: () => !!turn.current?.busy(),
      coverFace: () => coverFace.current?.(),
    };
    return () => { apiRef.current = null; };
  }, [apiRef]);

  useLayoutEffect(() => {
    const root = ref.current;
    const article = root?.querySelector('article');
    if (!active || !root || !article || !columns || !source.length || locked) return;
    let cancelled = false, first = 0, signature = '';
    let map: ReturnType<typeof ProsePaginator>;
    let preferred = anchor.current;
    const size = () => proseSignature(root, article);
    const show = (index: number, deliberate: boolean) => {
      if (!map || cancelled || document.hidden || latest.current.pagination?.locked) return;
      const { point, state, absolute, image } = map.render(index, preferred);
      first = index;
      pagePoint.current = point && { ...point, top: 'top' in point ? Number(point.top) : 18 };
      if (deliberate || !point) visual.current = image;
      if (point && deliberate) {
        anchor.current = { ...point, top: 'top' in point ? Number(point.top) : 18 };
        latest.current.save(point, absolute);
      }
      if (deliberate) latest.current.pagination?.onMovement?.();
      latest.current.pagination?.onPageState(state);
    };
    const layout = () => {
      turn.current?.cancel();
      if (cancelled || document.hidden || !root.clientHeight || latest.current.pagination?.locked) return;
      const start = performance.now();
      const next = ProsePaginator(root, article, source, columns);
      if (!next) return;
      signature = size();
      map = next;
      preferred = anchor.current;
      const enter = !entered.current && latest.current.pagination?.enter;
      // A return hint must never skip text. Enter at the requested edge;
      // render uses the preferred point only on the spread that contains it.
      const target = enter === 'end' ? map.end : enter === 'start' ? 0 :
        map.findImage(visual.current) ?? (preferred ? map.find(preferred) : 0);
      show(target, !!enter);
      if (enter) entered.current = true;
      root.dataset.layoutMs = (performance.now() - start).toFixed(2);
    };
    coverFace.current = () => columns === 2 && map ? captureCoverInside(root, map.leaf(first)) : undefined;
    const driver = turnDriver(root, columns, () => {
      const prefs = latest.current.pagination;
      if (!prefs || cancelled || document.hidden || !root.clientHeight || prefs.locked) return;
      if (signature !== size()) layout();
      if (!map) return;
      const snapshot = map;
      return {
        current: { key: prefs.faces?.key ?? '', title: prefs.faces?.title ?? '', first, leaf: map.leaf },
        end: map.end, prefs,
        valid: () => !cancelled && !document.hidden && root.isConnected && !latest.current.pagination?.locked &&
          prefs.motion === latest.current.pagination?.motion && snapshot === map && signature === size(),
        commit: (next, expected) => {
          if (next < 0 || next > snapshot.end) {
            return latest.current.pagination?.onBoundary(next < 0 ? -1 : 1,
              preferred && snapshot.isInterior(preferred) ? preferred : undefined, expected);
          }
          show(next, true);
        }
      };
    });
    turn.current = driver.api;
    const step = driver.api.step;
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented ||
        (event.target as Element).closest('.reader-table-scroll,pre,.reader-note-ref') || !document.getSelection()?.isCollapsed) return;
      if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' || event.key === 'PageUp' ? -1 : 1);
    };
    root.scrollTop = 0;
    action.current = step;
    layout();
    const opening = latest.current.pagination?.fromTitle;
    if (opening?.current) {
      opening.current = false;
      driver.reveal();
    }
    check.current = () => { if (!cancelled && signature !== size()) layout(); };
    const observer = new ResizeObserver(check.current);
    observer.observe(root);
    observer.observe(article);
    root.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', layout);
    const unwatch = watchProse(article, layout);
    return () => {
      cancelled = true;
      driver.destroy();
      turn.current = undefined;
      check.current = undefined;
      action.current = undefined;
      observer.disconnect();
      coverFace.current = undefined;
      root.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', layout);
      unwatch();
    };
  }, [ref, source, active, columns, locked, anchor]);

  return { latest, entered, action, columns, locked, visual, pagePoint };
}

