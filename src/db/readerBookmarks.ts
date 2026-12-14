import type { BookmarkRecord, KvbChapterRecord } from '../types/keyv';
import { matchesLocation, sameReaderSource } from '../reader/textAddress';
import { isReaderChapter } from '../reader/validateContent';

export function readerBookmarks(db: IDBDatabase | null, memory: Map<string, BookmarkRecord>,
  chapters: Map<string, KvbChapterRecord>) {
  const list = (bookId: string): Promise<BookmarkRecord[]> => {
    if (!db) return Promise.resolve([...memory.values()].filter(mark => mark.bookId === bookId));
    return new Promise((resolve, reject) => {
      const request = db.transaction('bookmarks').objectStore('bookmarks').index('by_bookId').getAll(bookId);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  };

  const count = (bookId: string): Promise<number> => {
    if (!db) return list(bookId).then(items => items.length);
    return new Promise((resolve, reject) => {
      const request = db.transaction('bookmarks').objectStore('bookmarks').index('by_bookId').count(bookId);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  };

  // Compare and write in a single transaction. A failed write or a stale
  // cross-tab action must not destroy an existing (including legacy) bookmark.
  const change = async (mark: BookmarkRecord, mounted?: KvbChapterRecord) => {
    const check = (live: unknown) => {
      if (!mounted) return JSON.stringify(mark) === JSON.stringify(live);
      return isReaderChapter(live) && live.bookId === mark.bookId &&
        sameReaderSource(mounted, live) && matchesLocation(live, mark.location);
    };
    if (!db) {
      if (!check(mounted ? chapters.get(mounted.key) : memory.get(mark.id))) return false;
      if (mounted) memory.set(mark.id, mark); else memory.delete(mark.id);
      return true;
    }
    return new Promise<boolean>((resolve, reject) => {
      const tx = db.transaction(mounted ? ['chapters', 'bookmarks'] : ['bookmarks'], 'readwrite');
      const marks = tx.objectStore('bookmarks');
      const request = mounted ? tx.objectStore('chapters').get(mounted.key) : marks.get(mark.id);
      let changed = false;
      request.onsuccess = () => {
        if (!check(request.result)) return;
        if (mounted) marks.add(mark); else marks.delete(mark.id);
        changed = true;
      };
      tx.oncomplete = () => resolve(changed);
      tx.onabort = () => reject(tx.error || new Error('Bookmark change aborted'));
    });
  };
  return { list, count, change, volatile: !db };
}
