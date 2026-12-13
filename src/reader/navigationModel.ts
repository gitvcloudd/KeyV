import { chapterMeta } from '../db/chapterCatalog';
import type { BookmarkRecord, KvbChapterMeta, KvbChapterRecord, ReadingLocation } from '../types/keyv';
import { chapterRevision, graphemeStart, indexChapter, sourceGlyph, type TextPoint } from './textAddress';
import { isReaderChapter } from './validateContent';

export function foldQuery(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').replace(/\s/g, ' ');
}

export function chapterLabel(item: KvbChapterMeta) {
  return item.title.trim() || (item.role === 'volume' ? 'Tập' :
    item.role === 'part' ? 'Phần' : 'Chương ' + item.chapterIndex);
}

// Shallow by construction: volume → part → chapter. Unrelated keys and
// orphaned nodes remain roots; never use tree order for reading or search.
export function treeRows(items: KvbChapterMeta[], folded: Set<string>, filter = '') {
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
  const query = foldQuery(filter.trim());
  const out: { item: KvbChapterMeta; depth: number; group: boolean }[] = [];
  function visit(item: KvbChapterMeta, depth: number) {
    const nested = children.get(item.key);
    const group = !!nested && !item.downloaded;
    if ((item.downloaded || nested || item.role === 'chapter') &&
      (!query || foldQuery(chapterLabel(item)).includes(query))) out.push({ item, depth, group });
    if (query || !group || !folded.has(item.key)) nested?.forEach(child => visit(child, depth + 1));
  }
  roots.forEach(item => visit(item, 0));
  return out;
}

export function validItem(meta: KvbChapterMeta, chapter?: KvbChapterRecord): chapter is KvbChapterRecord {
  if (!isReaderChapter(chapter) || !meta.downloaded) return false;
  const actual = chapterMeta(chapter);
  return (Object.keys(actual) as (keyof KvbChapterMeta)[]).every(k => meta[k] === actual[k]);
}

// Old v2 writers can reuse chapterKey, revision, block ids and lengths.
// Store one content fingerprint per referenced chapter, not a book copy.
export async function fingerprint(chapter: KvbChapterRecord) {
  const { updatedAt: _, ...body } = chapter;
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  if (!globalThis.crypto?.subtle) throw new Error('Thiết bị chưa hỗ trợ đối chiếu nội dung.');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest, n => n.toString(16).padStart(2, '0')).join('');
}

export function sourceLocation(chapter: KvbChapterRecord, point: TextPoint): ReadingLocation {
  return { chapterKey: chapter.key, blockId: point.blockId, contentRevision: chapterRevision(chapter), offset: point.offset };
}

export function excerpt(text: string, start: number, end: number) {
  const from = graphemeStart(text, Math.max(0, start - 32));
  const to = sourceGlyph(text, end + 50)?.end ?? text.length;
  return { before: (from ? '…' : '') + text.slice(from, start), match: text.slice(start, end),
    after: text.slice(end, to) + (to < text.length ? '…' : '') };
}

export async function createBookmark(chapter: KvbChapterRecord, point: TextPoint): Promise<BookmarkRecord> {
  const location = sourceLocation(chapter, point);
  const block = indexChapter(chapter).find(item => item.id === point.blockId);
  if (!block || !sourceGlyph(block.text, point.offset)) throw new Error('Vị trí này không có chữ.');
  const snippet = excerpt(block.text, point.offset, point.offset);
  return { id: crypto.randomUUID(), bookId: chapter.bookId, createdAt: Date.now(),
    chapterIndex: chapter.chapterIndex, label: chapterLabel(chapterMeta(chapter)),
    excerpt: snippet.before + snippet.after, location, sourceHash: await fingerprint(chapter) };
}
