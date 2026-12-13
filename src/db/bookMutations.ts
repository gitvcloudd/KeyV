import { BookRecord, CloudCatalogItem, KvbChapterMeta, KvbChapterRecord, ReadingProgressRecord } from '../types/keyv';
import { chapterRevision, matchesLocation, sameReaderSource } from '../reader/textAddress';
import { isReaderChapter } from '../reader/validateContent';
import { chapterExtent, chapterMeta, chapterOrder } from './chapterCatalog';
import { catalogInTransaction } from './chapterIndex';

export function patchStoredBook(db: IDBDatabase | null, memory: Map<string, BookRecord>, id: string, patch: Partial<BookRecord>) {
  if (!db) {
    const book = memory.get(id);
    const updated = book && { ...book, ...patch, id };
    if (updated) memory.set(id, updated);
    return Promise.resolve(updated);
  }
  return new Promise<BookRecord | undefined>((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite'), store = tx.objectStore('books');
    let updated: BookRecord | undefined;
    const request = store.get(id);
    request.onsuccess = () => {
      if (request.result) { updated = { ...request.result, ...patch, id }; store.put(updated); }
    };
    tx.oncomplete = () => resolve(updated);
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Book update aborted'));
  });
}

export function catalogProfile(item: CloudCatalogItem): BookRecord {
  return { ...item, curCh: 0, pct: 0, status: 'unread', hours: '', quote: item.summary, updatedAt: Date.now() };
}

// Check and add in one transaction: a second tab with a stale shelf must not
// reset a real 5% or any other progress. Saving a listing downloads no chapter.
export async function addCatalogBook(db: IDBDatabase | null, memory: Map<string, BookRecord>, item: CloudCatalogItem) {
  const book = { ...catalogProfile(item), pinned: true };
  if (!db) {
    if (memory.has(book.id)) return;
    memory.set(book.id, book);
    return book;
  }
  return new Promise<BookRecord | undefined>((resolve, reject) => {
    const tx = db.transaction('books', 'readwrite');
    const store = tx.objectStore('books');
    const existing = store.getKey(book.id);
    existing.onsuccess = () => {
      if (existing.result === undefined) store.add(book);
    };
    tx.oncomplete = () => resolve(existing.result === undefined ? book : undefined);
    tx.onabort = () => reject(tx.error || new Error('Catalog insert aborted'));
  });
}

export class ChangedChapterError extends Error {}

function movedPosition(book: BookRecord | undefined, previous: ReadingProgressRecord | undefined,
  next: ReadingProgressRecord, chapter: KvbChapterRecord | undefined, catalog: KvbChapterMeta[], offset: number,
  mounted?: KvbChapterRecord) {
  if (!isReaderChapter(chapter) || chapter.preview !== false || chapter.bookId !== next.bookId ||
      next.curCh !== chapter.chapterIndex || chapterRevision(chapter) !== next.location?.contentRevision ||
      (mounted && !sameReaderSource(mounted, chapter))) {
    throw new ChangedChapterError('Reading source has changed');
  }
  if (!book || chapter.bookId !== book.id || !matchesLocation(chapter, next.location) ||
      !Number.isSafeInteger(offset) || offset < 0 || previous && previous.updatedAt > next.updatedAt) {
    throw new Error('Reading target has changed');
  }
  const current = chapterMeta(chapter);
  if (offset >= current.textLength) throw new Error('Invalid chapter offset');
  const items = catalog.map(m => m.key === current.key ? current : m).sort(chapterOrder);
  const extent = chapterExtent(book, items, current.key);
  // Reading a character is never evidence of having *finished* a book.
  const pct = extent ? Math.min(99, Math.floor(100 * (extent.before + offset) / extent.total)) : 0;
  const saved: ReadingProgressRecord = { ...next, status: 'reading', pct, pctKnown: !!extent };
  if (previous?.completionHistory) saved.completionHistory = previous.completionHistory;
  if (previous?.status === 'completed' || book.status === 'completed') {
    const completed = previous?.status === 'completed' ? previous : undefined;
    const source = completed ?? book;
    saved.completionHistory = [...(saved.completionHistory ?? []), {
      curCh: source.curCh, pct: source.pct, pctKnown: source.pctKnown,
      recordedAt: completed?.updatedAt, location: completed?.location
    }];
  }
  return saved;
}

export function bookWithProgress(book: BookRecord, p: ReadingProgressRecord): BookRecord {
  return { ...book, curCh: p.curCh, pct: p.pct, pctKnown: p.pctKnown, status: p.status };
}

export async function saveStoredProgress(db: IDBDatabase | null, books: Map<string, BookRecord>,
  progress: Map<string, ReadingProgressRecord>, next: ReadingProgressRecord, offset?: number,
  chapters?: Map<string, KvbChapterRecord>, mounted?: KvbChapterRecord) {
  const merge = (book?: BookRecord, previous?: ReadingProgressRecord,
    chapter?: KvbChapterRecord, catalog: KvbChapterMeta[] = []) => {
    // Legacy metadata updates carry no movement evidence. Preserve status.
    const saved: ReadingProgressRecord = offset !== undefined
      ? movedPosition(book, previous, next, chapter, catalog, offset, mounted)
      : { ...previous, ...next, status: previous?.status === 'completed' || book?.status === 'completed'
          ? 'completed' : next.status };
    return { saved, updated: book && bookWithProgress(book, saved) };
  };
  const key = next.location?.chapterKey;
  if (offset !== undefined && !key) throw new Error('Missing chapter key');
  if (!db) {
    const metadata = chapters && [...chapters.values()].filter(c => c.bookId === next.bookId).map(chapterMeta);
    const { saved, updated } = merge(books.get(next.bookId), progress.get(next.bookId),
      key ? chapters?.get(key) : undefined, metadata);
    progress.set(next.bookId, saved);
    if (updated) books.set(next.bookId, updated);
    return updated;
  }
  return new Promise<BookRecord | undefined>((resolve, reject) => {
    const stores = ['books', 'progress'];
    if (offset !== undefined) stores.push('chapters', 'assets_settings');
    const tx = db.transaction(stores, 'readwrite');
    const bookStore = tx.objectStore('books'), progressStore = tx.objectStore('progress');
    const bookRequest = bookStore.get(next.bookId), progressRequest = progressStore.get(next.bookId);
    const body = offset === undefined ? undefined : tx.objectStore('chapters').get(key!);
    let catalog: KvbChapterMeta[] = [];
    let pending = body ? 4 : 2;
    let updated: BookRecord | undefined;
    const write = () => {
      if (--pending) return;
      try {
        const result = merge(bookRequest.result, progressRequest.result, body?.result, catalog);
        updated = result.updated;
        progressStore.put(result.saved);
        if (updated) bookStore.put(updated);
      } catch (err) {
        tx.abort();
        reject(err);
      }
    };
    bookRequest.onsuccess = progressRequest.onsuccess = write;
    if (body) {
      body.onsuccess = write;
      catalogInTransaction(tx, next.bookId, items => { catalog = items; write(); });
    }
    tx.oncomplete = () => resolve(updated);
    tx.onabort = () => reject(tx.error || new Error('Progress update aborted'));
  });
}
