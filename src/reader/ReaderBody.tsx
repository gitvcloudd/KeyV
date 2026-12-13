import React, { useMemo, useRef } from 'react';
import { BookRecord, KvbChapterRecord, KvbSemanticBlock, ReadingLocation } from '../types/keyv';
import { useReadingLayout } from './useReadingLayout';
import { persistReaderPosition } from './persistence';
import { indexChapter } from './textAddress';
import type { ReaderPagination } from './paginationTypes';
import '../styles/reader-pagination.css';

function Block({ block, source }: { block: KvbSemanticBlock; source: string }) {
  if (block.type === 'hr') return <hr />;
  if (block.type === 'table') {
    let offset = 0;
    return <div className="reader-table-scroll"><table><tbody>
      {block.rows?.map((row, i) => {
        const rowStart = offset;
        offset += row.join('\t').length + 1;
        let at = rowStart;
        return <tr key={i}>{row.map((cell, j) => {
          const start = at;
          at += cell.length + 1;
          return <td key={j} data-source-start={start}>{cell}</td>;
        })}</tr>;
      })}
    </tbody></table></div>;
  }
  if (block.type === 'figure') return <figure>
    <figcaption data-reader-decoration={source ? undefined : true}>
      {source || 'Ảnh minh họa sẽ được hỗ trợ trong phòng đọc đầy đủ.'}
    </figcaption>
  </figure>;

  const useRuns = block.runs?.length && !(block.type === 'verse' && block.lines?.length);
  const text = useRuns ? block.runs?.map((run, i) => {
    const content = run.code ? <code>{run.text}</code> : run.text;
    return <span key={i} style={{
      fontWeight: run.bold ? 700 : undefined, fontStyle: run.italic ? 'italic' : undefined
    }}>{content}</span>;
  }) : source;
  if (block.type === 'subhead') return <h2>{text}</h2>;
  if (block.type === 'verse') return <blockquote className="reader-verse">{text}</blockquote>;
  if (block.type === 'quote') return <blockquote>{text}</blockquote>;
  if (block.type === 'code') return <pre>{text}</pre>;
  return <p className={block.type === 'author_note' ? 'reader-author-note' : undefined}>{text}</p>;
}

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
  const content = useMemo(() => chapter && <>
      <p className="reader-page-kicker">{preview ? 'Bản đọc thử' : `Chương ${chapter.chapterIndex}`}</p>
      <h1>{chapter.title}</h1>
      <span className="reader-title-rule" aria-hidden="true">◆</span>
      {chapter.blocks.map((block, i) => <div key={source[i].id} data-reader-block={source[i].id}>
        <Block block={block} source={source[i].text} />
      </div>)}
      <p className="reader-section-end">{preview ? 'Hết phần đọc thử' : 'Hết chương'}</p>
    </>, [chapter, source, preview]);

  return <div className={columns ? 'reader-body-scroll reader-pages' : 'reader-body-scroll'}
    data-columns={columns} ref={viewport} tabIndex={0} aria-label="Nội dung chương">
    {chapter ? <article className="reader-prose">
      {columns ? <div className="reader-page-flow">{content}</div> : content}
    </article> : <div className="reader-empty">
      <h1>{error ? 'Chưa thể hiển thị chương' : 'Chưa có nội dung sách'}</h1>
      <p>{error || 'Bìa và hồ sơ đã có trong tủ. Bạn cần nhập nội dung trước khi đọc ấn bản này.'}</p>
    </div>}
  </div>;
};
