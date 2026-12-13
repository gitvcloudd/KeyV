import { useLayoutEffect, useRef, useState } from 'react';
import { holdReaderUpdate } from '../pwa/readerUpdateGate';
import { storageAdapter } from '../db/storageAdapter';
import type { BookmarkRecord } from '../types/keyv';
import { useReaderNavigation } from './ReaderNavigation';
import { createBookmark } from './navigationModel';

export function NavigatorMarks({ select }: { select: (mark: BookmarkRecord) => void }) {
  const { session, read, memory } = useReaderNavigation();
  const [marks, setMarks] = useState<BookmarkRecord[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(true);
  const [confirm, setConfirm] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  const restored = useRef(false);
  const { book, chapter, preview } = session;
  useLayoutEffect(() => {
    if (preview) { setBusy(false); return; }
    let active = true;
    storageAdapter.bookmarks.list(book.id).then(items => {
      if (active) setMarks(items.sort((a, b) => b.createdAt - a.createdAt));
    }).catch(() => {
      if (active) setStatus('Không thể đọc dấu trang trên thiết bị.');
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [book.id, preview]);

  useLayoutEffect(() => {
    if (restored.current || busy) return;
    restored.current = true;
    list.current!.scrollTop = memory.scroll.marks ?? 0;
    const target = [...list.current!.querySelectorAll<HTMLButtonElement>('[data-bookmark]')]
      .find(b => b.dataset.bookmark === memory.focus);
    target?.focus({ preventScroll: true });
  }, [busy, memory]);

  const change = async (remove?: BookmarkRecord) => {
    if (busy || !chapter || preview) return;
    const release = holdReaderUpdate();
    setBusy(true);
    setConfirm(undefined);
    try {
      const point = read.current?.().point;
      if (!remove && !point) { setStatus('Trang này không có mốc chữ.'); return; }
      const bookmark = remove ?? await createBookmark(chapter, point!);
      if (!remove && marks.some(m => m.sourceHash === bookmark.sourceHash &&
          m.location?.chapterKey === chapter.key && m.location.blockId === point!.blockId &&
          m.location.offset === point!.offset)) {
        setStatus('Câu này đã có dấu trang.');
        return;
      }
      const ok = await storageAdapter.bookmarks.change(bookmark, remove ? undefined : chapter);
      if (!ok) { release(false); setStatus('Nội dung hoặc dấu trang đã thay đổi. Hãy mở lại sách.'); return; }
      setMarks(old => remove ? old.filter(m => m.id !== remove.id) : [bookmark, ...old]);
      if (!remove && list.current) list.current.scrollTop = 0;
      setStatus(remove ? 'Đã xóa dấu trang.' : 'Đã thêm dấu trang.');
    } catch { release(false); setStatus('Không lưu được thay đổi. Hãy thử lại.'); }
    finally { release(); setBusy(false); }
  };

  return <>
    <div className="nav-form"><button type="button" className="nav-action" disabled={busy || preview}
      onClick={() => change()}>Thêm dấu trang</button></div>
    <p className="nav-hint" role="status">{preview ? 'Không lưu dấu trang cho bản đọc thử.' :
      <>{status || (busy ? 'Đang đọc…' : marks.length ? marks.length + ' dấu trang' : 'Chưa có dấu trang.')}
        {storageAdapter.bookmarks.volatile && ' Chỉ giữ trong phiên này.'}</>}</p>
    <div className="nav-list" ref={list} onScroll={event => { memory.scroll.marks = event.currentTarget.scrollTop; }}>
      {marks.map(mark => <div className="nav-bookmark" key={mark.id}>
        <button type="button" data-bookmark={mark.id} className="nav-result"
          disabled={!mark.location || busy} onClick={() => {
            memory.focus = mark.id;
            memory.scroll.marks = list.current!.scrollTop;
            select(mark);
          }}>
          <small>{typeof mark.label === 'string' && mark.label || 'Dấu trang'}
            {!mark.location && ' · Dấu cũ, chưa có mốc chữ'}</small>
          <span>{typeof mark.excerpt === 'string' ? mark.excerpt : ''}</span>
        </button>
        <button type="button" className="nav-remove" aria-label={confirm === mark.id ? 'Xác nhận xóa' : 'Xóa dấu trang'}
          disabled={busy} onClick={() => confirm === mark.id ? change(mark) : setConfirm(mark.id)}
          onBlur={() => setConfirm(undefined)}>{confirm === mark.id ? 'Xóa?' : '×'}</button>
      </div>)}
    </div>
  </>;
}
