import type { KvbChapterRecord } from '../types/keyv';
import { chapterCatalog, indexChapter, indexKey } from './chapterIndex';
import { chapterMeta, chapterOrder, firstChapter, sameMeta } from './chapterCatalog';

// Reconcile only the keys being opened/searched, never a full body scan.
// The body, old projection and readback are under one writer lock. A stale
// catalogue snapshot cannot overwrite a newer body's projection. Do not
// publish a repaired row on a request success: the commit can still abort.
export async function readChapterSlice(
  db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>, bookId: string, keys: string[],
  mode: 'open' | 'inspect' = 'open'
): Promise<(KvbChapterRecord | undefined)[]> {
  const owned = (key: string, chapter?: KvbChapterRecord) =>
    chapter?.bookId === bookId && chapter.key === key ? chapter : undefined;
  if (!db) return keys.map(key => owned(key, memory.get(key)));
  return new Promise((resolve, reject) => {
    // Shelf badges inspect a few candidates at boot. They must stay read-only
    // and must not consume the repair (or failure) meant for the actual open.
    const tx = mode === 'open' ? db.transaction(['chapters', 'assets_settings'], 'readwrite')
      : db.transaction('chapters');
    const chapters = tx.objectStore('chapters');
    const results: (KvbChapterRecord | undefined)[] = [];
    tx.oncomplete = () => resolve(results);
    tx.onabort = () => reject(tx.error || new Error('Chapter verification aborted'));
    for (const [i, key] of keys.entries()) {
      const body = chapters.get(key);
      if (mode === 'inspect') {
        body.onsuccess = () => { results[i] = owned(key, body.result); };
        continue;
      }
      const index = tx.objectStore('assets_settings');
      const entry = indexKey(bookId, key);
      const row = index.get(entry);
      row.onsuccess = () => {
        const chapter = results[i] = owned(key, body.result);
        if (!chapter) return;
        const actual = chapterMeta(chapter);
        if (sameMeta(row.result?.value, actual)) return;
        if (!indexChapter(tx, chapter)) return;
        const fresh = index.get(entry);
        fresh.onsuccess = () => {
          if (!sameMeta(fresh.result?.value, actual)) tx.abort();
        };
      };
    }
  });
}

export async function readReaderChapter(
  db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>, bookId: string, key?: string,
  mode: 'open' | 'inspect' = 'open'
): Promise<{ chapter?: KvbChapterRecord; exact: boolean }> {
  let target = key;
  if (target === undefined) {
    const items = await chapterCatalog(db, memory, bookId);
    // A 4F illustration may precede the first loaded text. Verify at most
    // one such key before the normal fallback; do not walk empty bodies.
    const known = firstChapter(items);
    const first = items.find(m => m.role === 'chapter' && !m.preview && m.revision);
    if (first && !first.downloaded && (!known || known.preview || chapterOrder(first, known) < 0)) {
      const [candidate] = await readChapterSlice(db, memory, bookId, [first.key], mode);
      if (candidate?.preview === false) {
        const live = chapterMeta(candidate);
        if (live.downloaded && live.revision && live.role === 'chapter' &&
            (!known || known.preview || chapterOrder(live, known) < 0)) return { chapter: candidate, exact: true };
      }
    }
    target = known?.key;
  }
  if (!target) return { exact: false };
  const [chapter] = await readChapterSlice(db, memory, bookId, [target], mode);
  // Never silently replace an explicitly chosen chapter or a reading marker.
  return chapter ? { chapter, exact: true } : { exact: false };
}
