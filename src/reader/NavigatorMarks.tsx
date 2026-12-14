import { useLayoutEffect, useRef, useState } from 'react';
import { holdReaderUpdate } from '../pwa/readerUpdateGate';
import { storageAdapter } from '../db/storageAdapter';
import type { BookmarkRecord } from '../types/keyv';
import { useReaderNavigation } from './ReaderNavigation';
import { createBookmark } from './navigationModel';

export function NavigatorMarks({ select, onCount }: {
  select: (mark: BookmarkRecord) => void; onCount: (n: number | undefined) => void;
}) {
  const { session, read, memory } = useReaderNavigation();
  const [marks, setMarks] = useState<BookmarkRecord[]>([]);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(true);
  const [confirm, setConfirm] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>();
  const keep = useRef<HTMLButtonElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const restored = useRef(false);
  const { book, chapter, preview } = session;
  useLayoutEffect(() => {
    if (preview) { setBusy(false); return; }
    let active = true;
    storageAdapter.bookmarks.list(book.id).then(items => {
      if (!active) return;
      setMarks(items.sort((a, b) => b.createdAt - a.createdAt));
      onCount(items.length);
    }).catch(() => {
      if (active) {
        onCount(undefined);
        setStatus('Không thể đọc dấu trang trên thiết bị.');
      }
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [book.id, preview, onCount]);

  useLayoutEffect(() => {
    if (confirm !== undefined) keep.current?.focus();
    else if (!busy && trigger.current) {
      (trigger.current.isConnected ? trigger.current : add.current)?.focus();
      trigger.current = undefined;
    }
  }, [confirm, busy]);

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
      const next = remove ? marks.filter(m => m.id !== remove.id) : [bookmark, ...marks];
      setMarks(next);
      onCount(next.length);
      if (!remove && list.current) list.current.scrollTop = 0;
      setStatus(remove ? 'Đã xóa dấu trang.' : 'Đã thêm dấu trang.');
    } catch { release(false); setStatus('Không lưu được thay đổi. Hãy thử lại.'); }
    finally { release(); setBusy(false); }
  };

  return <>
    <div className="nav-form"><button type="button" ref={add} className="nav-action" disabled={busy || preview}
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
        <button type="button" className="nav-remove" aria-label="Xóa dấu trang"
          title="Xóa dấu trang" aria-expanded={confirm === mark.id} disabled={busy}
          onClick={event => {
            trigger.current = event.currentTarget;
            setConfirm(confirm === mark.id ? undefined : mark.id);
          }}>
          <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7" />
          </svg>
        </button>
        {confirm === mark.id && <div className="nav-confirm" role="group" aria-label="Xóa dấu trang này?">
          <span>Xóa dấu này?</span>
          <button type="button" ref={keep} data-keep-bookmark onClick={() => setConfirm(undefined)}>Giữ lại</button>
          <button type="button" aria-label="Xác nhận xóa" onClick={() => change(mark)}>Xóa</button>
        </div>}
      </div>)}
    </div>
  </>;
}
