import { BookRecord, KvbChapterMeta, KvbChapterRecord } from '../types/keyv';
import { chapterLength, chapterRevision } from '../reader/textAddress';
import { readerRaster } from '../reader/readerRaster';
import { isReaderChapter } from '../reader/validateContent';

export function chapterMeta(chapter: KvbChapterRecord): KvbChapterMeta {
  const valid = isReaderChapter(chapter);
  const textLength = valid ? chapterLength(chapter) : 0;
  return {
    key: chapter.key, bookId: chapter.bookId,
    chapterIndex: valid ? chapter.chapterIndex : Number.MAX_SAFE_INTEGER,
    title: valid ? chapter.title : '',
    role: valid && (chapter.role === 'part' || chapter.role === 'volume') ? chapter.role : 'chapter',
    parentKey: typeof chapter.parentKey === 'string' ? chapter.parentKey : undefined,
    revision: valid ? chapterRevision(chapter) : '',
    preview: chapter.preview !== false,
    // An illustration is viewable without introducing a character, bookmark
    // or progress unit for the image or its accessibility label.
    downloaded: textLength > 0 || (valid && chapter.blocks.some(b => b.type === 'figure' && !!readerRaster(b.src))),
    textLength
  };
}

export function sameMeta(row: KvbChapterMeta | undefined, actual: KvbChapterMeta) {
  return !!row && (Object.keys(actual) as (keyof KvbChapterMeta)[]).every(k => row[k] === actual[k]);
}

// Equal ordinals use IndexedDB's string-key ordering, never a device locale.
export function chapterOrder(a: KvbChapterMeta, b: KvbChapterMeta) {
  return a.chapterIndex - b.chapterIndex || (a.key === b.key ? 0 : a.key < b.key ? -1 : 1);
}

export function firstChapter(catalog: KvbChapterMeta[]) {
  return catalog.find(c => c.downloaded && !c.preview) ?? catalog.find(c => c.downloaded);
}

// Structural nodes with no text are not part of the linear reading order.
// Missing, duplicate or preview chapters are NOT a complete edition.
export function chapterExtent(book: Pick<BookRecord, 'chapters'>, catalog: KvbChapterMeta[], key: string) {
  if (!Number.isSafeInteger(book.chapters) || book.chapters < 1) return;
  let ordinal = 0, total = 0, before: number | undefined;
  for (const item of catalog) {
    if (item.role !== 'chapter' && !item.downloaded) continue;
    if (!item.downloaded || item.preview || !item.revision || item.chapterIndex !== ++ordinal) return;
    if (item.key === key) before = total;
    total += item.textLength;
  }
  if (ordinal !== book.chapters || before === undefined || total < 1 || !Number.isSafeInteger(total)) return;
  return { before, total };
}
