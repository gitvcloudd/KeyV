import { BookRecord, ReadingProgressRecord } from '../types/keyv';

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

export function saveStoredProgress(db: IDBDatabase | null, books: Map<string, BookRecord>,
  progress: Map<string, ReadingProgressRecord>, next: ReadingProgressRecord) {
  const merge = (book?: BookRecord, previous?: ReadingProgressRecord) => {
    const status = previous?.status === 'completed' || book?.status === 'completed' ? 'completed' : next.status;
    const saved = { ...next, status };
    const updated = book && { ...book, curCh: saved.curCh, pct: saved.pct, status };
    return { saved, updated };
  };
  if (!db) {
    const { saved, updated } = merge(books.get(next.bookId), progress.get(next.bookId));
    progress.set(next.bookId, saved);
    if (updated) books.set(next.bookId, updated);
    return Promise.resolve(updated);
  }
  return new Promise<BookRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(['books', 'progress'], 'readwrite');
    const bookStore = tx.objectStore('books'), progressStore = tx.objectStore('progress');
    const bookRequest = bookStore.get(next.bookId), progressRequest = progressStore.get(next.bookId);
    let ready = 0, updated: BookRecord | undefined;
    const write = () => {
      if (++ready !== 2) return;
      const result = merge(bookRequest.result, progressRequest.result);
      updated = result.updated;
      progressStore.put(result.saved);
      if (updated) bookStore.put(updated);
    };
    bookRequest.onsuccess = progressRequest.onsuccess = write;
    tx.oncomplete = () => resolve(updated);
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Progress update aborted'));
  });
}
