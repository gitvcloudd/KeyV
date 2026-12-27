import { editionPaint } from './editionPaint';
import { useTurnNeighbor } from './useTurnNeighbor';
import { useReaderNavigation } from './ReaderNavigation';
import { useSearchHighlight } from './useSearchHighlight';
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookRecord, KvbChapterRecord, KvbInternalLink, ReadingLocation } from '../types/keyv';
import { useReadingLayout } from './useReadingLayout';
import { persistReaderPosition } from './persistence';
import { storageAdapter } from '../db/storageAdapter';
import { indexChapter } from './textAddress';
import type { ReaderPagination } from './paginationTypes';
import '../styles/reader-pagination.css';

import { epubLayout, epubBlockPresentation, regularEpubSpacing } from './epubPresentation';
import { Block, notesFor, Opening, Preface } from './ReaderContent';
import { Note, ReaderNote } from './ReaderNote';
import '../styles/reader-content.css';

const linkFormats=new Set(['EPUB','MOBI','PRC','AZW','AZW3']);

type BodyProps = {
  book: BookRecord; chapter?: KvbChapterRecord; preview: boolean; active: boolean;
  previous?: () => void; next?: () => void;
  pagination?: ReaderPagination; restore?: ReadingLocation; error?: string; onSaveError: (error: unknown) => void;
};
export function ReaderBody(props: BodyProps) {
  const { session } = useReaderNavigation();
  return <Body key={session.epoch} {...props} />;
}

const Body: React.FC<BodyProps> = ({ book, chapter, previous, next, preview, active, restore, error, onSaveError, pagination }) => {
  const viewport = useRef<HTMLDivElement>(null);
  const source = useMemo(() => chapter ? indexChapter(chapter) : [], [chapter]);
  const { read, session, searching, go } = useReaderNavigation();
  const navigate = useRef(go);
  navigate.current = go;
  const { pages, measure } = useTurnNeighbor(viewport, pagination);
  const capture = useReadingLayout(viewport, active, source, restore, (point, withinChapterOffset) => {
    if (active && chapter && !preview && !searching) {
      persistReaderPosition(book, chapter, point, withinChapterOffset).catch(onSaveError);
    }
  }, pages, session.restoreTop);
  useLayoutEffect(() => {
    read.current = capture;
    return () => { read.current = undefined; };
  });
  useSearchHighlight(viewport, active ? session.excursion?.hit : undefined, !!pagination?.columns);
  const columns = pagination?.columns ?? 0;
  useLayoutEffect(() => {
    const root = viewport.current;
    const opening = root?.querySelector('.reader-opening h1');
    if (!root || columns || !opening || !active) return;
    // Running furniture retains its space so a title coming into view
    // cannot itself change the line that is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-opening-visible', entry.isIntersecting);
    }, { root });
    observer.observe(opening);
    return () => { observer.disconnect(); root.removeAttribute('data-opening-visible'); };
  }, [active, chapter, columns]);
  const [note, setNote] = useState<Note>();
  const dismiss = useCallback(() => setNote(undefined), []);
  const request = useRef<AbortController>();
  const [linkError,setLinkError] = useState('');
  useLayoutEffect(() => () => request.current?.abort(), [book.id, chapter, active]);
  const visit = useCallback(async (target:KvbInternalLink) => {
    if(!active || preview || !chapter || !linkFormats.has(book.format) || !chapter.revision || book.id!=='local-'+chapter.revision) return;
    request.current?.abort();
    const {signal}=request.current=new AbortController();
    setLinkError('');
    try {
      const items=await storageAdapter.getChapterCatalog(book.id);
      signal.throwIfAborted();
      const meta=items.find(item=>item.chapterIndex===target.chapterIndex && item.revision===chapter.revision);
      if(!meta || !meta.downloaded || meta.preview) throw new Error();
      const location=target.anchor ? {chapterKey:meta.key,contentRevision:chapter.revision,...target.anchor} : undefined;
      await navigate.current({meta,location,link:true},signal);
    } catch {
      if(!signal.aborted) setLinkError('Không thể mở liên kết trong ấn bản này. Mốc đọc được giữ nguyên.');
    }
  },[active,preview,chapter,book.id,book.format]);
  const content = useMemo(() => {
    if (!chapter) return;
    const actions = { notes: notesFor(chapter), open: setNote, visit: !preview && linkFormats.has(book.format) ? visit : undefined };
    const layout = book.format==='EPUB' ? epubLayout(chapter,book.title) : undefined;
    const regularGaps=!!layout && regularEpubSpacing(chapter);
    const end = chapter.role === 'volume' ? 'Hết quyển' : chapter.role === 'part' ? 'Hết phần' : 'Hết chương';
    return <>
      {columns > 0 && (chapter.chapterIndex === (session.firstReadable ?? 1) || preview) && <Preface summary={book.summary}/>}
      {!layout?.omitGenerated && <Opening epub={!!layout} chapter={chapter} preview={preview} />}
      {chapter.blocks.map((block, i) => <div key={source[i].id} {...(layout ? editionPaint(block) : {})} data-epub-metadata={layout?.metadataPage || undefined} data-epub-gap={block.epubGapBefore && !regularGaps || undefined} data-reader-block={source[i].id}>
        <Block presentation={layout ? epubBlockPresentation(chapter,layout,i) : undefined} block={block} source={source[i].text} actions={actions} previous={chapter.blocks[i - 1]} />
      </div>)}
      {(!layout || preview) && <p className="reader-section-end">{preview ? 'Hết phần đọc thử' : end}</p>}
    </>;
  }, [chapter, source, preview, columns, book.summary, book.format, book.title, session.firstReadable, visit]);

  return <><div className={columns ? 'reader-body-scroll reader-pages' : 'reader-body-scroll'}
    data-columns={columns} ref={viewport} tabIndex={0} aria-label="Nội dung chương">
    {!columns && previous && <button type="button" className="flow-link flow-prev" onClick={previous}>
      ↑ {preview || chapter?.chapterIndex === (session.firstReadable ?? 1) ? book.summary?.trim() ? 'Giới thiệu' : 'Trang tên sách' : 'Chương trước'}
    </button>}
    {chapter ? <article className="reader-prose">
      {columns ? <div className="reader-page-flow">{content}</div> : content}
    </article> : <div className="reader-empty">
      <h1>{error ? 'Chưa thể hiển thị chương' : 'Chưa có nội dung sách'}</h1>
      <p>{error || 'Bìa và hồ sơ đã có trong tủ. Bạn cần nhập nội dung trước khi đọc ấn bản này.'}</p>
    </div>}
    {!columns && next && <button type="button" className="flow-link flow-next" onClick={next}>Chương sau ↓</button>}
  </div>
  {measure}
  {linkError && active && <div className="reader-link-error" role="alert">{linkError}<button type="button" onClick={()=>setLinkError('')}>Đóng</button></div>}
  {note && active && <ReaderNote note={note} dismiss={dismiss} />}
  </>;
};
