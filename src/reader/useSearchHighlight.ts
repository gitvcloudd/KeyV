import { useLayoutEffect, useRef, type RefObject } from 'react';
import type { Hit } from './searchModel';
import { fragments } from './textViewport';

export function useSearchHighlight(root: RefObject<HTMLElement>, hit?: Hit, paged?: boolean) {
  const expires = useRef(0);
  useLayoutEffect(() => {
    if (!root.current || !hit) return;
    const body = root.current;
    const { blockId, offset = 0 } = hit.location;
    const block = [...body.querySelectorAll<HTMLElement>('[data-reader-block]')]
      .find(item => item.dataset.readerBlock === blockId);
    if (!block) return;
    // The block may span styled runs, ruby, table cells and footnotes.
    // One range per source fragment excludes generated text; no DOM mutation.
    const ranges: Range[] = [];
    for (const { node, start } of fragments(block)) {
      const left = Math.max(offset, start), right = Math.min(hit.end, start + node.length);
      if (left >= right) continue;
      const range = document.createRange();
      range.setStart(node, left - start);
      range.setEnd(node, right - start);
      ranges.push(range);
    }
    if (!ranges.length) return;
    expires.current ||= performance.now() + 8000;
    const remaining = expires.current - performance.now();
    if (remaining <= 0) return;
    body.dataset.found = JSON.stringify({ blockId, offset, end: hit.end });
    if (typeof Highlight !== 'undefined' && CSS.highlights) CSS.highlights.set('keyv-found', new Highlight(...ranges));
    else block.classList.add('reader-found-block');
    const clear = () => {
      delete body.dataset.found;
      CSS.highlights?.delete('keyv-found');
      block.classList.remove('reader-found-block');
    };
    const timer = window.setTimeout(clear, remaining);
    return () => { window.clearTimeout(timer); clear(); };
  }, [root, hit, paged]);
}
