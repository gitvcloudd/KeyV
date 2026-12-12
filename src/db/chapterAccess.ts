import { KvbChapterRecord } from '../types/keyv';

export async function readReaderChapter(
  db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>, bookId: string, key?: string
): Promise<{ chapter?: KvbChapterRecord; exact: boolean }> {
  if (!db) {
    const wanted = memory.get(key || `${bookId}:1`);
    if (wanted?.bookId === bookId) return { chapter: wanted, exact: true };
    return { chapter: [...memory.values()].filter(c => c.bookId === bookId)
      .sort((a, b) => a.chapterIndex - b.chapterIndex)[0], exact: false };
  }
  return new Promise((resolve, reject) => {
    const store = db.transaction('chapters').objectStore('chapters');
    const request = store.get(key || `${bookId}:1`);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const chapter = request.result as KvbChapterRecord | undefined;
      if (chapter?.bookId === bookId) { resolve({ chapter, exact: true }); return; }
      const cursor = store.index('by_bookId').openCursor(IDBKeyRange.only(bookId));
      cursor.onerror = () => reject(cursor.error);
      cursor.onsuccess = () => resolve({ chapter: cursor.result?.value, exact: false });
    };
  });
}
