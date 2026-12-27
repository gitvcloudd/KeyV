import { editionLabel } from './editionLabels';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KvbChapterMeta } from '../types/keyv';
import { chapterExtent } from '../db/chapterCatalog';
import { useReaderNavigation } from './ReaderNavigation';
import { chapterLabel, foldQuery } from './navigationModel';
import { searchBook } from './searchBook';
import type { Hit, SearchCursor } from './searchModel';

export function NavigatorSearch({ items, select, refresh }: {
  items: KvbChapterMeta[]; refresh: () => void; select: (hit: Hit) => void;
}) {
  const { session, memory } = useReaderNavigation();
  // A legacy writer may have filled a previously empty chapter. Inspect its
  // key only during a requested search; never scan text to open the panel.
  const scope = useMemo(() => items.filter(m => !m.preview && (m.role === 'chapter' || m.downloaded)), [items]);
  const loaded = scope.filter(m => m.downloaded && m.revision).length;
  const full = useMemo(() => !!chapterExtent(session.book, items, session.chapter?.key ?? ''),
    [session.book, session.chapter, items]);
  const [query, setQuery] = useState(memory.query);
  const [result, setResult] = useState(memory.result);
  const [count, setCount] = useState<number>();
  const [status, setStatus] = useState('');
  const controller = useRef<AbortController>();
  const list = useRef<HTMLDivElement>(null);
  const running = count !== undefined;

  function summary() {
    if (session.preview) return 'Bản đọc thử không tìm trong nội dung thật.';
    if (!scope.length) return 'Chưa tải nội dung để tìm.';
    if (running) return 'Đã kiểm tra ' + count + ' mục…';
    if (status) return status;
    const coverage = loaded + ' chương đã tải';
    if (!result) return coverage + (full ? '' : ' · Chỉ tìm trong phần đã tải');
    const matches = result.hits.length + ' kết quả' + (result.next ? ' · Còn kết quả' : '');
    if (result.skipped) return (result.hits.length ? matches : 'Chưa thể đối chiếu hết nội dung') +
      ' · ' + result.skipped + ' mục đã thay đổi hoặc không còn trên máy';
    if (!loaded && result.unavailable) return 'Chưa có nội dung đã tải để tìm.';
    if (!result.hits.length) return full ? 'Không tìm thấy trong sách.' : 'Không tìm thấy trong ' + coverage + '.';
    return matches + ' · ' + coverage + (full ? '' : ' · Chỉ tìm phần đã tải');
  }

  useLayoutEffect(() => {
    const el = list.current!;
    el.scrollTop = memory.scroll.find ?? 0;
    const target = [...el.querySelectorAll<HTMLButtonElement>('[data-hit]')]
      .find(button => button.dataset.hit === memory.focus);
    target?.focus({ preventScroll: true });
    return () => controller.current?.abort();
  }, [memory]);

  const search = async (cursor?: SearchCursor) => {
    controller.current?.abort();
    const { signal } = controller.current = new AbortController();
    if (!cursor) setResult(memory.result = undefined);
    memory.focus = undefined;
    setCount(0);
    setStatus('');
    try {
      const page = await searchBook(scope, query, signal, setCount, session.chapter, cursor);
      if (!signal.aborted) {
        setResult(memory.result = page);
        refresh();
        memory.scroll.find = list.current!.scrollTop = 0;
      }
    } catch {
      if (!signal.aborted) setStatus('Chưa thể tìm trong sách. Hãy đóng bảng rồi thử lại.');
    } finally { if (!signal.aborted) setCount(undefined); }
  };

  return <>
    <form className="nav-form" onSubmit={event => { event.preventDefault(); if (!running) search(); }}>
      <input type="search" maxLength={160} enterKeyHint="search" aria-label="Tìm trong sách"
        value={query} placeholder="Tìm từ hoặc câu trong sách" disabled={!scope.length || session.preview}
        onChange={event => {
          controller.current?.abort();
          setCount(undefined);
          setQuery(memory.query = event.target.value);
          setResult(memory.result = undefined);
          memory.focus = undefined;
          setStatus('');
        }} />
      {running ? <button type="button" key="cancel" onClick={() => {
        controller.current?.abort();
        setCount(undefined);
        setStatus('Đã hủy tìm.');
      }}>Hủy tìm</button> : <button type="submit" key="find" disabled={!foldQuery(query.trim()) ||
        !scope.length || session.preview}>Tìm</button>}
    </form>
    <p className="nav-hint" role="status">{summary()}</p>
    <div className="nav-list" ref={list} onScroll={event => { memory.scroll.find = event.currentTarget.scrollTop; }}>
      {result?.hits.map((hit, i) => <button type="button" className="nav-result" data-hit={i} key={i}
        disabled={running} onClick={() => {
          memory.scroll.find = list.current!.scrollTop;
          memory.focus = String(i);
          select(hit);
        }}>
        <small>{session.book.format==='EPUB' && session.book.id.startsWith('local-')
          ? editionLabel(hit.meta.title) || 'Phần ' + hit.meta.chapterIndex
          : <>{hit.meta.role === 'chapter' && hit.meta.title.trim() &&
          !/^chương\s/iu.test(hit.meta.title.trim()) ? 'Chương ' + hit.meta.chapterIndex + ' · ' : ''}
          {chapterLabel(hit.meta)}</>}</small>
        <span>{hit.before}<mark>{hit.match}</mark>{hit.after}</span>
      </button>)}
      {result?.next && <button type="button" className="nav-action" disabled={running}
        onClick={() => search(result.next)}>Tìm tiếp</button>}
    </div>
  </>;
}
