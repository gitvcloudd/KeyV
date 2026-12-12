import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { KvbChapterMeta } from '../../types/keyv';
import { useReader } from '../../reader/ReaderContext';
import { chaptersForDossier } from '../../reader/contentBridge';
import { chapterMeta } from '../../db/chapterCatalog';

// The bundled Tam Thể excerpt does not live in IndexedDB. The dossier only
// holds its projection, and real local text supersedes this preview.
const excerpt = chapterMeta(chaptersForDossier('tam-the-1', [])[0]);
function dossierItems(bookId: string, rows: KvbChapterMeta[]) {
  const entries = rows.filter(m => m.bookId === bookId && (m.downloaded || m.role !== 'chapter'));
  if (bookId !== excerpt.bookId) return entries;
  return entries.some(m => m.downloaded && !m.preview)
    ? entries.filter(m => !m.preview || !m.downloaded) : [excerpt];
}

// Structural levels are bounded. An orphan, invalid parent or cyclic link
// never hides a readable chapter or changes its linear reading position.
function treeRows(items: KvbChapterMeta[], folded: Set<string>) {
  const byKey = new Map(items.map(item => [item.key, item]));
  const children = new Map<string, KvbChapterMeta[]>();
  const roots: KvbChapterMeta[] = [];
  for (const item of items) {
    const parent = item.parentKey && byKey.get(item.parentKey);
    if (parent && (parent.role === 'volume' && item.role !== 'volume' ||
      parent.role === 'part' && item.role === 'chapter')) {
      const list = children.get(parent.key) ?? [];
      list.push(item);
      children.set(parent.key, list);
    } else roots.push(item);
  }
  const out: { item: KvbChapterMeta; depth: number; group: boolean }[] = [];
  function visit(item: KvbChapterMeta, depth: number) {
    const nested = children.get(item.key);
    if (item.downloaded || nested) out.push({ item, depth, group: !!nested && !item.downloaded });
    if (item.downloaded || !folded.has(item.key)) nested?.forEach(child => visit(child, depth + 1));
  }
  roots.forEach(item => visit(item, 0));
  return out;
}

const PAGE = 12;
export function DossierToc({ bookId, catalog }: { bookId: string; catalog: KvbChapterMeta[] | null }) {
  const { openReader, returnChapter } = useReader();
  const [folded, setFolded] = useState(new Set<string>());
  const [page, setPage] = useState(0);
  const items = useMemo(() => catalog ? dossierItems(bookId, catalog) : [], [bookId, catalog]);
  const rows = useMemo(() => treeRows(items, folded), [items, folded]);
  const count = items.filter(m => m.downloaded).length;
  const start = Math.min(page, Math.max(0, Math.ceil(rows.length / PAGE) - 1)) * PAGE;
  const restored = useRef(false);
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!returnChapter || restored.current) return;
    const index = rows.findIndex(r => r.item.key === returnChapter);
    if (index < 0) return;
    if (index < start || index >= start + PAGE) { setPage(Math.floor(index / PAGE)); return; }
    const button = grid.current?.querySelectorAll('button')[index - start];
    if (button) {
      restored.current = true;
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: 'nearest' });
    }
  }, [returnChapter, rows, start]);
  function toggle(key: string) {
    const next = new Set(folded);
    if (next.has(key)) next.delete(key); else next.add(key);
    setFolded(next);
  }
  return <div className="kvb-preview-box">
    <div className="kvb-preview-head">
      <strong>Mục lục</strong>
      <span>{!catalog ? 'Đang đọc mục lục…' : count ? count + ' chương trên thiết bị' : 'Chưa có chương trên thiết bị'}</span>
    </div>
    <div ref={grid} className="toc-mini-grid">
      {rows.slice(start, start + PAGE).map(({ item, depth, group }) => (
        <button key={item.key} type="button" data-chapter-key={group ? undefined : item.key}
          className="toc-chip-btn" title={item.title} aria-expanded={group ? !folded.has(item.key) : undefined}
          style={{ paddingInlineStart: 11 + 12 * depth, gridColumn: group ? '1 / -1' : undefined }}
          onClick={() => group ? toggle(item.key) : openReader(bookId, { mode: 'chapter', chapterKey: item.key })}>
          <span className="toc-chip-txt">{item.title || 'Chương ' + item.chapterIndex}</span>
          <span>{group ? (folded.has(item.key) ? 'Mở rộng' : 'Thu gọn') : item.preview ? 'Đọc thử' : '→'}</span>
        </button>
      ))}
    </div>
    {rows.length > PAGE && <div className="kvb-preview-head">
      <button type="button" className="btn-quiet-pill" disabled={!start}
        onClick={() => setPage(start / PAGE - 1)}>Trước</button>
      <span aria-live="polite">{start + 1}–{Math.min(rows.length, start + PAGE)} / {rows.length}</span>
      <button type="button" className="btn-quiet-pill" disabled={start + PAGE >= rows.length}
        onClick={() => setPage(start / PAGE + 1)}>Tiếp</button>
    </div>}
  </div>;
}
