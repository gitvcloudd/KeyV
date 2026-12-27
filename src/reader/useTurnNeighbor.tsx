import { editionPaint } from './editionPaint';
import { runningTitle } from './editionLabels';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { KvbChapterRecord } from '../types/keyv';
import { adjacentChapter } from './adjacentChapter';
import { useReaderNavigation } from './ReaderNavigation';
import { indexChapter } from './textAddress';
import { ProsePaginator } from './ProsePaginator';
import { epubLayout, epubBlockPresentation, regularEpubSpacing } from './epubPresentation';
import { Block, notesFor, Opening, Preface } from './ReaderContent';
import type { ReaderPagination, NeighborView } from './paginationTypes';

type Stage = {
  chapter: KvbChapterRecord; columns: 1 | 2; end: boolean; height: number;
  signal: AbortSignal; ready: (view: NeighborView) => void;
};
const unavailable = 'Chưa mở được chương. Hãy thử lại.';

/** Only at a chapter edge, lay out the adjacent chapter in the actual
 * paper's inherited typography. No reading hooks, controls or save path.
 * Release it as soon as the requested one or two faces are copied. */
export function useTurnNeighbor(viewport: RefObject<HTMLElement>, pagination?: ReaderPagination) {
  const { session, searching } = useReaderNavigation();
  const { chapter, book } = session;
  const columns = pagination?.columns;
  const [stage, setStage] = useState<Stage>();
  const prepare = async (direction: -1 | 1, signal: AbortSignal): Promise<NeighborView> => {
    if (!columns || searching) return { blocked: 'Chọn “Đọc từ đây” để chuyển chương hoặc quay về câu cũ.' };
    if (direction < 0 && (session.preview || chapter?.chapterIndex === (session.firstReadable ?? 1))) {
      return { spread: { titleSheet: true, key: 'title', title: book.title, first: 0, leaf: () => undefined } };
    }
    const neighbor = await adjacentChapter(session, direction);
    if ('message' in neighbor) return { blocked: neighbor.message };
    const root = viewport.current;
    if (signal.aborted || !root) return { blocked: unavailable };
    return new Promise(resolve => {
      const clear = () => setStage(old => old?.signal === signal ? undefined : old);
      const cancel = () => {
        clear();
        resolve({ blocked: unavailable });
      };
      signal.addEventListener('abort', cancel, { once: true });
      setStage({
        chapter: neighbor.chapter, columns, end: neighbor.enter === 'end',
        height: root.getBoundingClientRect().height, signal,
        ready: view => {
          signal.removeEventListener('abort', cancel);
          resolve({ ...view, dispose: clear });
        },
      });
    });
  };
  const pages = pagination && chapter && {
    ...pagination, faces: { key: chapter.key, title: runningTitle(chapter) || book.title.trim(), prepare },
  };
  const measure = stage && <Measure summary={book.summary} stage={stage} fallback={book.title.trim()} />;
  return { pages: pages || pagination, measure };
}

function Measure({ stage, fallback, summary }: { stage: Stage; fallback: string; summary?:string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { chapter, signal, columns, end } = stage;
  const {session}=useReaderNavigation();
  const layout=session.book.format==='EPUB' ? epubLayout(chapter,fallback) : undefined;
  const regularGaps=!!layout && regularEpubSpacing(chapter);
  const source = indexChapter(chapter);
  const actions = { notes: notesFor(chapter), open: () => {} };
  useLayoutEffect(() => {
    const root = ref.current!;
    root.inert = true;
    const run = () => {
      if (signal.aborted || !root.isConnected) return;
      const map = source.length && ProsePaginator(root, root.querySelector('article')!, source, columns);
      if (!map) return stage.ready({ blocked: unavailable });
      stage.ready({ chapter, spread: {
        key: chapter.key, title: runningTitle(chapter) || fallback, first: end ? map.end : 0, leaf: map.leaf,
      } });
    };
    const pending = [...root.querySelectorAll('img')].filter(image => !image.complete);
    // Force layout to request only the faces used by this neighbour.
    root.getBoundingClientRect();
    if (!pending.length && document.fonts.status === 'loaded') run();
    else Promise.allSettled([document.fonts.ready, ...pending.map(image => image.decode())]).then(run);
  }, [stage]);
  return <div ref={ref} className="reader-body-scroll reader-pages reader-turn-measure" data-columns={columns}
    aria-hidden="true" style={{ height: stage.height }}>
    <article className="reader-prose"><div className="reader-page-flow">
      {chapter.chapterIndex === (session.firstReadable ?? 1) && <Preface summary={summary}/>}
      {!layout?.omitGenerated && <Opening epub={!!layout} chapter={chapter} preview={false} />}
      {chapter.blocks.map((block, i) => <div key={source[i].id} {...(layout ? editionPaint(block) : {})} data-epub-metadata={layout?.metadataPage || undefined} data-epub-gap={block.epubGapBefore && !regularGaps || undefined} data-reader-block={source[i].id}>
        <Block presentation={layout ? epubBlockPresentation(chapter,layout,i) : undefined} block={block} source={source[i].text} actions={actions} previous={chapter.blocks[i - 1]} />
      </div>)}
    </div></article>
  </div>;
}
