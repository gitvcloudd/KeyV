import { BookRecord, KvbChapterRecord } from '../types/keyv';
import { indexChapter } from './chapterIndex';

// Both tabs may open a new database concurrently. Decide and seed under a
// single write lock. Never overwrite existing chapter or progress records.
export function seedEmptyLibrary(db: IDBDatabase, books: BookRecord[], chapters: KvbChapterRecord[]) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(['books', 'chapters', 'progress', 'assets_settings'], 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Library seed aborted'));
    const count = tx.objectStore('books').count();
    count.onsuccess = () => {
      if (count.result) return;
      for (const book of books) {
        tx.objectStore('books').add(book);
        if (!book.pct) continue;
        const store = tx.objectStore('progress');
        const record = store.getKey(book.id);
        record.onsuccess = () => {
          if (record.result === undefined) store.add({
            bookId: book.id, curCh: book.curCh, pct: book.pct, status: book.status, updatedAt: book.updatedAt
          });
        };
      }
      for (const chapter of chapters) {
        const store = tx.objectStore('chapters');
        const record = store.getKey(chapter.key);
        record.onsuccess = () => {
          if (record.result !== undefined) return;
          store.add(chapter);
          indexChapter(tx, chapter);
        };
      }
    };
  });
}
