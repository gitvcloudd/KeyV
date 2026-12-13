import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KvbChapterMeta } from '../types/keyv';
import { useReaderNavigation } from './ReaderNavigation';
import { chapterLabel, foldQuery } from './navigationModel';
import { searchBook } from './searchBook';
import type { Hit, SearchCursor } from './searchModel';

export function NavigatorSearch({ items, select }: {
  items: KvbChapterMeta[]; select: (hit: Hit) => void;
}) {
  const { session, memory } = useReaderNavigation();
  const scope = useMemo(() => items.filter(m => m.downloaded && !m.preview && m.revision), [items]);
  const [query, setQuery] = useState(memory.query);
  const [result, setResult] = useState(memory.result);
  const [count, setCount] = useState<number>();
  const [status, setStatus] = useState('');
  const controller = useRef<AbortController>();
  const list = useRef<HTMLDivElement>(null);
  const running = count !== undefined;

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
      const page = await searchBook(scope, query, signal, setCount, cursor);
      if (!signal.aborted) {
        setResult(memory.result = page);
        memory.scroll.find = list.current!.scrollTop = 0;
      }
    } catch {
      if (!signal.aborted) setStatus('Chưa thể tìm trong sách. Hãy đóng bảng rồi thử lại.');
    } finally { if (!signal.aborted) setCount(undefined); }
  };

  return <>
    <form className="nav-form" onSubmit={event => { event.preventDefault(); if (!running) search(); }}>
      <input type="search" maxLength={160} enterKeyHint="search" aria-label="Tìm trong sách"
        value={query} placeholder="Nhập từ hoặc câu" disabled={!scope.length || session.preview}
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
    <p className="nav-hint" role="status">
      {session.preview ? 'Bản đọc thử không tìm trong nội dung thật.' :
        <>Chỉ tìm trong {scope.length} chương đã tải
          {running ? ' · Đã kiểm tra ' + count : status ? ' · ' + status :
            result && <> · {result.hits.length} kết quả{result.next ? ' đầu' : ''}
              {result.skipped > 0 && ' · Bỏ qua ' + result.skipped + ' mục đã thay đổi'}</>}
        </>}
    </p>
    <div className="nav-list" ref={list} onScroll={event => { memory.scroll.find = event.currentTarget.scrollTop; }}>
      {result?.hits.map((hit, i) => <button type="button" className="nav-result" data-hit={i} key={i}
        disabled={running} onClick={() => {
          memory.scroll.find = list.current!.scrollTop;
          memory.focus = String(i);
          select(hit);
        }}>
        <small>{hit.meta.role === 'chapter' && hit.meta.title.trim() &&
          !/^chương\s/iu.test(hit.meta.title.trim()) ? 'Chương ' + hit.meta.chapterIndex + ' · ' : ''}
          {chapterLabel(hit.meta)}</small>
        <span>{hit.before}<mark>{hit.match}</mark>{hit.after}</span>
      </button>)}
      {result?.next && <button type="button" className="nav-action" disabled={running}
        onClick={() => search(result.next)}>Tìm tiếp</button>}
    </div>
  </>;
}
