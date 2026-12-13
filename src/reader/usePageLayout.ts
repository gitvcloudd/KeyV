import { MutableRefObject, RefObject, useLayoutEffect, useRef } from 'react';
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
  const action = useRef<ReaderPaginationApi['step']>();
  const check = useRef<() => void>();
  const columns = pagination?.columns ?? 0;
  const locked = !!pagination?.locked;
  const apiRef = pagination?.apiRef;

  // A font-size change need not resize a fixed-height multicol element.
  // Check the style signature after React commits the toolbar preference.
  useLayoutEffect(() => { check.current?.(); });
  useLayoutEffect(() => {
    if (!apiRef) return;
    apiRef.current = { step: direction => action.current?.(direction) };
    return () => { apiRef.current = null; };
  }, [apiRef]);

  useLayoutEffect(() => {
    const root = ref.current;
    const article = root?.querySelector('article');
    if (!active || !root || !article || !columns || !source.length || locked) return;
    let cancelled = false, first = 0, signature = '';
    let map: ReturnType<typeof ProsePaginator>;
    let preferred = anchor.current;
    const size = () => {
      const box = root.getBoundingClientRect();
      const css = getComputedStyle(article);
      return [box.width, box.height, css.fontSize, css.lineHeight, css.fontFamily,
        css.fontWeight, css.columnGap, css.letterSpacing].join('/');
    };
    const show = (index: number, deliberate: boolean) => {
      if (!map || cancelled || document.hidden || latest.current.pagination?.locked) return;
      const { point, state, absolute } = map.render(index, preferred);
      first = index;
      if (point && deliberate) {
        anchor.current = { ...point, top: 'top' in point ? Number(point.top) : 18 };
        latest.current.save(point, absolute);
      }
      latest.current.pagination?.onPageState(state);
    };
    const layout = () => {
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
      const target = enter === 'end' ? map.end : enter === 'start' ? 0 : preferred ? map.find(preferred) : 0;
      show(target, !!enter);
      if (enter) entered.current = true;
      root.dataset.layoutMs = (performance.now() - start).toFixed(2);
    };
    const step: ReaderPaginationApi['step'] = direction => {
      if (cancelled || document.hidden || !root.clientHeight || latest.current.pagination?.locked) return;
      if (signature !== size()) layout();
      if (!map) return;
      const next = first + direction * columns;
      if (next < 0 || next > map.end) {
        latest.current.pagination?.onBoundary(direction, preferred && map.isInterior(preferred) ? preferred : undefined);
      } else show(next, true);
    };
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.defaultPrevented ||
        (event.target as Element).closest('.reader-table-scroll,pre') || !document.getSelection()?.isCollapsed) return;
      if (!['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(event.key)) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' || event.key === 'PageUp' ? -1 : 1);
    };
    root.scrollTop = 0;
    action.current = step;
    layout();
    check.current = () => { if (!cancelled && signature !== size()) layout(); };
    const observer = new ResizeObserver(check.current);
    observer.observe(root);
    observer.observe(article);
    root.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', layout);
    document.fonts.addEventListener('loadingdone', layout);
    document.fonts.addEventListener('loadingerror', layout);
    return () => {
      cancelled = true;
      check.current = undefined;
      action.current = undefined;
      observer.disconnect();
      root.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', layout);
      document.fonts.removeEventListener('loadingdone', layout);
      document.fonts.removeEventListener('loadingerror', layout);
    };
  }, [ref, source, active, columns, locked, anchor]);

  return { latest, entered, action, columns, locked };
}

