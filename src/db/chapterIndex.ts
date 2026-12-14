import { KvbChapterMeta, KvbChapterRecord } from '../types/keyv';
import { chapterMeta, chapterOrder } from './chapterCatalog';

// v2's assets_settings keyPath accepts arrays. No upgrade/version lock and no
// collisions with string settings. The sidecar is disposable, not a backup.
const TAG = 'keyv:toc:1';
export const indexKey = (bookId: string, key: string) => [TAG, bookId, key];
const stores = ['chapters', 'assets_settings'];
const range = (prefix: string[]) => IDBKeyRange.bound(prefix, [...prefix, []]);
type Entry = { key: string[]; value: KvbChapterMeta };

export function indexChapter(tx: IDBTransaction, chapter: KvbChapterRecord) {
  // put() itself may throw before IndexedDB returns a request. Do not let
  // that escape a success callback as an uncaught exception or partial write.
  try {
    const value = chapterMeta(chapter);
    tx.objectStore('assets_settings').put({ key: indexKey(value.bookId, value.key), value });
    return true;
  } catch {
    tx.abort();
    return false;
  }
}

export function putIndexedChapter(db: IDBDatabase, chapter: KvbChapterRecord) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(stores, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('Chapter transaction aborted'));
    try {
      tx.objectStore('chapters').put(chapter);
      indexChapter(tx, chapter);
    } catch (err) {
      tx.abort();
      reject(err);
    }
  });
}

// For legacy databases and older writers: enumerate keys, not bodies. Read
// unindexed sources once, in small transactions. Legacy unversioned samples
// can be replaced under the same key and must be revalidated at startup.
export async function backfillCatalog(db: IDBDatabase) {
  const pending = await new Promise<string[]>((resolve, reject) => {
    const tx = db.transaction(stores);
    const keys = tx.objectStore('chapters').getAllKeys();
    const entries = tx.objectStore('assets_settings').getAll(range([TAG]));
    tx.onabort = () => reject(tx.error || new Error('Chapter inventory aborted'));
    tx.oncomplete = () => {
      const cached = new Set((entries.result as Entry[])
        .map(e => e.value)
        .filter(m => !m.preview || (m.revision && !m.revision.startsWith('legacy:')))
        .map(m => m.key));
      resolve(keys.result.filter((k): k is string => typeof k === 'string' && !cached.has(k)));
    };
  });
  for (let i = 0; i < pending.length; i += 16) {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(stores, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('Chapter index aborted'));
      for (const key of pending.slice(i, i + 16)) {
        const read = tx.objectStore('chapters').get(key);
        read.onsuccess = () => {
          if (typeof read.result?.bookId === 'string') indexChapter(tx, read.result);
        };
      }
    });
  }
}

// Kept inside the caller's transaction so stale keys cannot establish a fake
// whole-book denominator. No chapter values are fetched here.
export function catalogInTransaction(tx: IDBTransaction, bookId: string, done: (items: KvbChapterMeta[]) => void) {
  const refs = tx.objectStore('chapters').index('by_bookId').getAllKeys(bookId);
  const rows = tx.objectStore('assets_settings').getAll(range([TAG, bookId]));
  let pending = 2;
  refs.onsuccess = rows.onsuccess = () => {
    if (--pending) return;
    const keys = new Set(refs.result);
    const items = (rows.result as Entry[]).map(e => e.value)
      .filter(meta => meta.bookId === bookId && keys.has(meta.key));
    done(items.sort(chapterOrder));
  };
}

export function chapterCatalog(db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>, id: string) {
  if (!db) return Promise.resolve([...memory.values()].filter(c => c.bookId === id).map(chapterMeta).sort(chapterOrder));
  return new Promise<KvbChapterMeta[]>((resolve, reject) => {
    const tx = db.transaction(stores);
    tx.onabort = () => reject(tx.error || new Error('Chapter catalog aborted'));
    catalogInTransaction(tx, id, resolve);
  });
}
