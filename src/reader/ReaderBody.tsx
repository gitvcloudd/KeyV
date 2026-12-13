import React, { useCallback, useMemo, useRef, useState } from 'react';
import { BookRecord, KvbChapterRecord, ReadingLocation } from '../types/keyv';
import { useReadingLayout } from './useReadingLayout';
import { persistReaderPosition } from './persistence';
import { indexChapter } from './textAddress';
import type { ReaderPagination } from './paginationTypes';
import '../styles/reader-pagination.css';

import { Block, notesFor, Opening } from './ReaderContent';
import { Note, ReaderNote } from './ReaderNote';
import '../styles/reader-content.css';

export const ReaderBody: React.FC<{
  book: BookRecord; chapter?: KvbChapterRecord; preview: boolean; active: boolean;
  pagination?: ReaderPagination; restore?: ReadingLocation; error?: string; onSaveError: (error: unknown) => void;
}> = ({ book, chapter, preview, active, restore, error, onSaveError, pagination }) => {
  const viewport = useRef<HTMLDivElement>(null);
  const source = useMemo(() => chapter ? indexChapter(chapter) : [], [chapter]);
  useReadingLayout(viewport, active, source, restore, (point, withinChapterOffset) => {
    if (active && chapter && !preview) {
      persistReaderPosition(book, chapter, point, withinChapterOffset).catch(onSaveError);
    }
  }, pagination);
  const columns = pagination?.columns ?? 0;
  const [note, setNote] = useState<Note>();
  const dismiss = useCallback(() => setNote(undefined), []);
  const content = useMemo(() => {
    if (!chapter) return;
    const actions = { notes: notesFor(chapter), open: setNote };
    const end = chapter.role === 'volume' ? 'Hết quyển' : chapter.role === 'part' ? 'Hết phần' : 'Hết chương';
    return <>
      <Opening chapter={chapter} preview={preview} />
      {chapter.blocks.map((block, i) => <div key={source[i].id} data-reader-block={source[i].id}>
        <Block block={block} source={source[i].text} actions={actions} />
      </div>)}
      <p className="reader-section-end">{preview ? 'Hết phần đọc thử' : end}</p>
    </>;
  }, [chapter, source, preview]);

  return <><div className={columns ? 'reader-body-scroll reader-pages' : 'reader-body-scroll'}
    data-columns={columns} ref={viewport} tabIndex={0} aria-label="Nội dung chương">
    {chapter ? <article className="reader-prose">
      {columns ? <div className="reader-page-flow">{content}</div> : content}
    </article> : <div className="reader-empty">
      <h1>{error ? 'Chưa thể hiển thị chương' : 'Chưa có nội dung sách'}</h1>
      <p>{error || 'Bìa và hồ sơ đã có trong tủ. Bạn cần nhập nội dung trước khi đọc ấn bản này.'}</p>
    </div>}
  </div>
  {note && active && <ReaderNote note={note} dismiss={dismiss} />}
  </>;
};
