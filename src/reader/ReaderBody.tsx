import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { BookRecord, KvbChapterRecord, KvbSemanticBlock, ReadingProgressRecord } from '../types/keyv';
import { useReadingLayout } from './useReadingLayout';
import { persistReaderPosition } from './persistence';

function Block({ block }: { block: KvbSemanticBlock }) {
  const text = block.runs?.length ? block.runs.map((run, i) => {
    const content = run.code ? <code>{run.text}</code> : run.text;
    return <span key={i} style={{ fontWeight: run.bold ? 700 : undefined, fontStyle: run.italic ? 'italic' : undefined }}>{content}</span>;
  }) : block.text;
  if (block.type === 'hr') return <hr />;
  if (block.type === 'subhead') return <h2>{text}</h2>;
  if (block.type === 'verse') return <blockquote className="reader-verse">{(block.lines || []).map((line, i) => <span key={i}>{line}<br /></span>)}</blockquote>;
  if (block.type === 'quote') return <blockquote>{text || block.lines?.join('\n')}</blockquote>;
  if (block.type === 'table') return <div className="reader-table-scroll"><table><tbody>{block.rows?.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
  if (block.type === 'code') return <pre>{block.text || block.lines?.join('\n')}</pre>;
  if (block.type === 'figure') return <figure><figcaption>{block.caption || 'Ảnh minh họa sẽ được hỗ trợ trong phòng đọc đầy đủ.'}</figcaption></figure>;
  return <p className={block.type === 'author_note' ? 'reader-author-note' : undefined}>{text || block.lines?.join('\n')}</p>;
}

export const ReaderBody: React.FC<{
  book: BookRecord; chapter?: KvbChapterRecord; preview: boolean; active: boolean;
  restore?: ReadingProgressRecord['location']; error?: string; onSaveError: () => void;
}> = ({ book, chapter, preview, active, restore, error, onSaveError }) => {
  const viewport = useRef<HTMLDivElement>(null);
  const positioned = useRef(false);
  const timer = useRef(0);
  const touched = useRef(false);
  const lastSaved = useRef('');
  const flushing = useRef<() => void>(() => {});

  flushing.current = () => {
    window.clearTimeout(timer.current);
    const root = viewport.current;
    if (!active || !root || !chapter || preview || !touched.current) return;
    const top = root.getBoundingClientRect().top;
    const blocks = [...root.querySelectorAll<HTMLElement>('[data-reader-block]')];
    const block = blocks.find(node => node.getBoundingClientRect().bottom > top + 24);
    const blockId = block?.dataset.readerBlock;
    if (!blockId) return;
    const fraction = Math.min(1, root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight));
    const marker = `${chapter.key}:${blockId}:${Math.round(fraction * 100)}`;
    if (lastSaved.current === marker) return;
    lastSaved.current = marker;
    persistReaderPosition(book, chapter, blockId, fraction).catch(() => { lastSaved.current = ''; onSaveError(); });
  };

  useLayoutEffect(() => {
      if (positioned.current || !chapter || !viewport.current?.clientHeight) return;
      const root = viewport.current;
      if (!root) return;
      const target = restore && [...root.querySelectorAll<HTMLElement>('[data-reader-block]')]
        .find(node => node.dataset.readerBlock === restore.blockId);
      // The cover may still be scaled. Restore in untransformed scroll coordinates.
      if (target) root.scrollTop = target.offsetTop - 18;
      positioned.current = true;
  }, [active, chapter, restore]);

  const step=useReadingLayout(viewport,active);
  useEffect(() => {
    const flush = () => flushing.current();
    const visibility = () => { if (document.hidden) flush(); };
    window.addEventListener('pagehide', flush);
    window.addEventListener('keyv:flush-reader', flush);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      flush(); window.clearTimeout(timer.current);
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('keyv:flush-reader', flush);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  // Navigation flushes before the phase changes. A hidden page can reflow
  // during rotation and must never replace the last visible reading position.
  useLayoutEffect(() => {
    if (!active) {
      window.clearTimeout(timer.current);
      touched.current = false;
    }
  }, [active]);
  return <div className="reader-body-scroll" ref={viewport} tabIndex={0} aria-label="Nội dung chương"
    onWheel={() => { touched.current = true; }} onTouchMove={() => { touched.current = true; }}
    onPointerDown={() => { touched.current = true; }} onKeyDown={e => {
      if(e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if(['ArrowDown','ArrowUp','Home','End','PageDown','PageUp',' '].includes(e.key)) touched.current=true;
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
      if((e.target as Element).closest('.reader-table-scroll,pre')) return;
      e.preventDefault();
      touched.current=true;
      e.currentTarget.scrollTop += (e.key==='ArrowLeft'?-1:1)*(step.current || e.currentTarget.clientHeight);
    }}
    onScroll={() => {
      if (!active || !positioned.current || !touched.current) return;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => flushing.current(), 220);
    }}>
    {chapter ? <article className="reader-prose">
      <p className="reader-page-kicker">{preview ? 'Bản đọc thử' : `Chương ${chapter.chapterIndex}`}</p>
      <h1>{chapter.title}</h1>
      <span className="reader-title-rule" aria-hidden="true">◆</span>
      {chapter.blocks.map((block, i) => <div key={block.id || i} data-reader-block={block.id || `${chapter.key}:block-${i}`}>
        <Block block={block} />
      </div>)}
      <p className="reader-section-end">Hết phần nội dung có trên thiết bị</p>
    </article> : <div className="reader-empty">
      <h1>{error ? 'Chưa thể hiển thị chương' : 'Chưa có nội dung sách'}</h1>
      <p>{error || 'Bìa và hồ sơ đã có trong tủ. Bạn cần nhập nội dung trước khi đọc ấn bản này.'}</p>
    </div>}
  </div>;
};
