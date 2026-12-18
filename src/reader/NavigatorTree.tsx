import { chapterHeading } from './chapterHeading';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { KvbChapterMeta } from '../types/keyv';
import { chapterHash } from './chapterLink';
import { chapterLabel, treeRows } from './navigationModel';
import { useReaderNavigation } from './ReaderNavigation';

const height = 60;

export function NavigatorTree({ items, select }: {
  items: KvbChapterMeta[]; select: (meta: KvbChapterMeta) => void;
}) {
  const { memory, session } = useReaderNavigation();
  const [folded, setFolded] = useState(memory.folded);
  const [filter, setFilter] = useState(memory.filter);
  const rows = useMemo(() => treeRows(items, folded, filter), [items, folded, filter]);
  const [offset, setOffset] = useState(memory.scroll.toc ?? 0);
  const [size, setSize] = useState(600);
  const [focus, setFocus] = useState<string>();
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const dialog = list.current?.closest('dialog');
    dialog?.style.setProperty('--index-rows', Math.max(2, rows.length) * height + 'px');
    return () => { dialog?.style.removeProperty('--index-rows'); };
  }, [rows.length]);
  const pending = useRef(memory.focus);
  const reveal = useRef<string>();
  const current = session.chapter?.key;
  const start = Math.max(0, Math.floor(offset / height) - 3);
  const end = Math.min(rows.length, Math.ceil((offset + size) / height) + 3);

  useLayoutEffect(() => {
    const el = list.current!;
    const resize = () => setSize(el.clientHeight);
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const index = rows.findIndex(row => row.item.key === current);
    el.scrollTop = memory.scroll.toc ?? Math.max(0, index * height - el.clientHeight / 3);
    setOffset(memory.scroll.toc = el.scrollTop);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (reveal.current) {
      const index = rows.findIndex(row => row.item.key === reveal.current);
      list.current!.scrollTop = Math.max(0, index * height);
      setOffset(memory.scroll.toc = list.current!.scrollTop);
      pending.current = reveal.current;
      reveal.current = undefined;
    }
    if (!pending.current) return;
    const button = [...list.current!.querySelectorAll<HTMLElement>('[data-toc-key]')]
      .find(b => b.dataset.tocKey === pending.current);
    if (button) {
      button.focus({ preventScroll: true });
      pending.current = undefined;
    }
  });

  const toggle = ({ key, parentKey }: KvbChapterMeta) => {
    const next = new Set(folded);
    if (filter.trim()) {
      // A structural title has no text. Reveal it and its children in the
      // unfiltered tree, including the parent volume if it was collapsed.
      next.delete(key);
      if (parentKey) next.delete(parentKey);
      reveal.current = key;
      setFilter(memory.filter = '');
    } else if (next.has(key)) next.delete(key); else next.add(key);
    setFolded(memory.folded = next);
  };

  function disabled({ group, item }: (typeof rows)[number]) {
    if (group) return false;
    return session.preview || item.preview || !item.revision || !item.downloaded;
  }

  const row = (index: number) => {
    const { item, depth, group } = rows[index];
    const label = chapterLabel(item);
    const expanded = !filter.trim() && !folded.has(item.key);
    const verify = !group && !session.preview && !item.preview && !!item.revision && !item.downloaded;
    const secondary = group ? (expanded ? 'Thu gọn' : 'Mở rộng') :
      item.key === current ? 'Đang đọc' : verify ? 'Kiểm tra' : !item.downloaded ? 'Chưa tải' :
        item.preview ? 'Đọc thử' : !item.revision ? 'Chưa xác nhận' :
        item.role === 'volume' ? 'Tập' : item.role === 'part' ? 'Phần' : chapterHeading(item).number ?? String(item.chapterIndex);
    // Keep the plain tap inside this reader. Native open-in-new-tab and
    // copy-link on a real chapter address the local edition, not a server.
    const href = !group && !disabled(rows[index]) && /^https?:$/.test(location.protocol)
      ? chapterHash(session.book.id, item.key) : undefined;
    const visit = () => {
      if (group) toggle(item);
      else {
        memory.focus = item.key;
        memory.scroll.toc = list.current!.scrollTop;
        select(item);
      }
    };
    const props = {
      'data-toc-key': item.key,
      title: verify ? label + ' · Kiểm tra trên thiết bị' : label,
      'data-toc-role': item.role,
      'data-verify': verify || undefined,
      className: 'nav-chapter',
      'aria-current': current === item.key ? 'location' as const : undefined,
      style: { paddingInlineStart: 12 + 14 * depth },
      onFocus: () => setFocus(memory.focus = item.key),
      onBlur: () => setFocus(undefined),
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
        if (href && event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) visit();
          return;
        }
        if (group && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
          event.preventDefault();
          if ((event.key === 'ArrowLeft') === expanded) toggle(item);
          return;
        }
        const step = Math.max(1, Math.floor(size / height) - 1);
        const moves: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1,
          Home: 0, End: rows.length - 1, PageUp: index - step, PageDown: index + step };
        if (!(event.key in moves)) return;
        event.preventDefault();
        const direction = ['Home', 'PageDown', 'ArrowDown'].includes(event.key) ? 1 : -1;
        const ideal = Math.max(0, Math.min(rows.length - 1, moves[event.key]));
        let dest = ideal;
        while (rows[dest] && disabled(rows[dest])) dest += direction;
        // A partial final page may end with unavailable rows. Seek back
        // towards the focused row, not past the end of the virtual list.
        if (!rows[dest]) {
          dest = ideal;
          while (dest !== index && disabled(rows[dest])) dest += Math.sign(index - dest);
        }
        if (dest === index) return;
        const el = list.current!;
        pending.current = rows[dest].item.key;
        if (dest * height < el.scrollTop) el.scrollTop = dest * height;
        else if ((dest + 1) * height > el.scrollTop + size) el.scrollTop = (dest + 1) * height - size;
        setOffset(memory.scroll.toc = el.scrollTop);
        setFocus(pending.current);
      }
    };
    const caption = <>
      {group && <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d={expanded ? 'M3 6l5 5 5-5' : 'M6 3l5 5-5 5'} fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>}
      <span>{label}</span><small>{secondary}</small>
    </>;
    return <div role="listitem" aria-posinset={index + 1} aria-setsize={rows.length} key={item.key}
      style={{ position: 'absolute', insetInline: 0, top: height * index, height }}>
      {href ? <a {...props} href={href} rel="noreferrer" onClick={event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        visit();
      }}>{caption}</a> :
        <button type="button" {...props} aria-expanded={group ? expanded : undefined}
          disabled={!verify && disabled(rows[index])} onClick={visit}>{caption}</button>}
    </div>;
  };
  const held = focus ? rows.findIndex(r => r.item.key === focus) : -1;
  return <>
    <div className="nav-form">
      <input type="search" value={filter} aria-label="Lọc tiêu đề" placeholder="Lọc tiêu đề"
        onChange={event => {
          setFilter(memory.filter = event.target.value);
          setOffset(memory.scroll.toc = list.current!.scrollTop = 0);
          pending.current = memory.focus = undefined;
        }} />
    </div>
    <p className="nav-hint" role="status">{filter.trim() ? rows.length + ' tiêu đề phù hợp' :
      session.preview ? 'Đọc thử · Không lưu tiến độ' :
        items.length + ' mục · ' + items.filter(m => m.downloaded && !m.preview && m.revision).length +
          ' đã tải trên thiết bị'}</p>
    <div className="nav-list" ref={list} role="list" aria-label="Danh sách chương"
      onScroll={event => setOffset(memory.scroll.toc = event.currentTarget.scrollTop)}>
      <div role="presentation" style={{ position: 'relative', height: rows.length * height }}>
        {held >= 0 && held < start && row(held)}
        {rows.slice(start, end).map((_, i) => row(start + i))}
        {held >= end && row(held)}
      </div>
    </div>
  </>;
}
