import { runningTitle } from './editionLabels';
import type { KvbChapterRecord } from '../types/keyv';
import { indexChapter } from './textAddress';
import { ProsePaginator } from './ProsePaginator';
import { turnRenderer } from './turnRenderer';
import { clampTurn, turnDuration } from './pageFold';

// The chapter is already mounted under the title. Measure it for this pull
// without activating progress, duplicating the chapter or changing phase.
export function titlePull(sheet: HTMLElement, chapter: KvbChapterRecord, startY: number, motion: 'slide' | 'flip' = 'flip') {
  const shell = sheet.closest<HTMLElement>('.reader-book-shell');
  const paper = shell?.querySelector<HTMLElement>('.reader-content-page[hidden]');
  const body = paper?.querySelector<HTMLElement>('.reader-pages');
  const article = body?.querySelector<HTMLElement>('article');
  if (!shell || !paper || !body || !article || !chapter.blocks.length ||
    matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const columns = shell.dataset.columns === '2' ? 2 : 1;
  const box = shell.getBoundingClientRect();
  if (!box.width || !box.height) return;
  let layer;
  paper.dataset.prepareTitle = 'true';
  try {
    const map = ProsePaginator(body, article, indexChapter(chapter), columns);
    if (!map) return;
    layer = turnRenderer(body, columns, 1, motion,
      { titleSheet:true, key:'title', title:'', first:0, leaf:()=>undefined },
      { key:chapter.key, title:runningTitle(chapter), first:0, leaf:map.leaf }, shell);
  } finally {
    delete paper.dataset.prepareTitle;
  }

  const corner = clampTurn((startY - box.top) / box.height);
  let progress = 0, frame = 0;
  return {
    move(distance: number) {
      progress = clampTurn(distance / box.width);
      layer.draw(progress, corner);
    },
    cancel() {
      cancelAnimationFrame(frame);
      layer.clear();
    },
    settle(commit: boolean, done: () => void) {
      const target = commit ? 1 : 0;
      const duration = Math.max(1, Math.abs(target-progress) * turnDuration);
      if (layer.play(progress, target, corner, duration, () => { layer.clear(); done(); })) return;
      const start = performance.now();
      const tick = (now:number) => {
        const u = clampTurn((now-start)/duration);
        layer.draw(progress + (target-progress)*u*u*(3-2*u),corner);
        if (u < 1) frame=requestAnimationFrame(tick);
        else {
          layer.clear();
          done();
        }
      };
      frame = requestAnimationFrame(tick);
    },
  };
}
