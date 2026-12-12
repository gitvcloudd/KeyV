import { KvbChapterRecord } from '../types/keyv';
import { chapterCatalog } from './chapterIndex';
import { firstChapter } from './chapterCatalog';

export async function readReaderChapter(
  db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>, bookId: string, key?: string
): Promise<{ chapter?: KvbChapterRecord; exact: boolean }> {
  const target = key === undefined ? firstChapter(await chapterCatalog(db, memory, bookId))?.key : key;
  if (!target) return { exact: false };
  const chapter = !db ? memory.get(target) : await new Promise<KvbChapterRecord | undefined>((resolve, reject) => {
    const request = db.transaction('chapters').objectStore('chapters').get(target);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  // Never silently replace an explicitly chosen chapter or a reading marker.
  return chapter?.bookId === bookId && chapter.key === target ? { chapter, exact: true } : { exact: false };
}
