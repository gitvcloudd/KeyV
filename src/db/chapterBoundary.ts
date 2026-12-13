import type { KvbChapterMeta, KvbChapterRecord } from '../types/keyv';
import { sameReaderSource } from '../reader/textAddress';
import { isReaderChapter } from '../reader/validateContent';
import { chapterMeta } from './chapterCatalog';
import { catalogInTransaction, chapterCatalog, indexChapter } from './chapterIndex';

type Boundary = { catalog: KvbChapterMeta[]; chapter?: KvbChapterRecord };

function targetKey(catalog: KvbChapterMeta[], source: KvbChapterRecord, index: number) {
  // The source's own stale ordinal must not obscure an otherwise unique neighbor.
  const targets = catalog.filter(c => c.key !== source.key && c.chapterIndex === index &&
    (c.role === 'chapter' || c.downloaded));
  return targets.length === 1 ? targets[0].key : undefined;
}

function needsRepair(catalog: KvbChapterMeta[], chapter: KvbChapterRecord) {
  const row = catalog.find(item => item.key === chapter.key);
  const actual = chapterMeta(chapter);
  return !row || (Object.keys(actual) as (keyof KvbChapterMeta)[]).some(k => row[k] !== actual[k]);
}

// Read only the open key and a unique candidate, under the same lock as the
// metadata repair. Re-query the projection at most once and expose no result
// until commit (including when a later IndexedDB write aborts the transaction).
export async function readChapterBoundary(db: IDBDatabase | null, memory: Map<string, KvbChapterRecord>,
  source: KvbChapterRecord, index: number): Promise<Boundary | undefined> {
  const { bookId } = source;
  if (!db) {
    const catalog = await chapterCatalog(null, memory, bookId);
    const live = memory.get(source.key);
    if (!isReaderChapter(live) || !sameReaderSource(source, live)) return;
    const key = targetKey(catalog, source, index);
    return { catalog, chapter: key ? memory.get(key) : undefined };
  }
  return new Promise<Boundary | undefined>((resolve, reject) => {
    const tx = db.transaction(['chapters', 'assets_settings'], 'readwrite');
    const chapters = tx.objectStore('chapters');
    let snapshot: Boundary | undefined;
    tx.oncomplete = () => resolve(snapshot);
    tx.onabort = () => reject(tx.error || new Error('Chapter verification aborted'));
    const open = chapters.get(source.key);
    catalogInTransaction(tx, bookId, catalog => {
      // The open request precedes both catalog requests on this transaction.
      const live = open.result;
      if (!isReaderChapter(live) || !sameReaderSource(source, live)) return;
      const key = targetKey(catalog, source, index);
      const verify = (chapter?: KvbChapterRecord) => {
        const touched = chapter ? [live, chapter] : [live];
        const repairs = touched.filter(c => needsRepair(catalog, c));
        if (!repairs.length) { snapshot = { catalog, chapter }; return; }
        for (const body of repairs) indexChapter(tx, body);
        catalogInTransaction(tx, bookId, fresh => {
          if (repairs.some(c => needsRepair(fresh, c))) { tx.abort(); return; }
          snapshot = { catalog: fresh, chapter };
        });
      };
      if (!key) return verify();
      const target = chapters.get(key);
      target.onsuccess = () => {
        const candidate = target.result;
        if (isReaderChapter(candidate) && candidate.bookId === bookId && candidate.key === key) verify(candidate);
      };
    });
  });
}
