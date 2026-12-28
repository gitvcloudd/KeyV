import type { BookRecord, KvbChapterRecord } from '../types/keyv';
import type { OriginalBookSource } from '../engine/bookModel';
import { indexChapter } from './chapterIndex';

export const originalSourceKey = (id: string) => ['keyv:source:1',id];

export function commitImportedBook(db: IDBDatabase, book: BookRecord, chapters: KvbChapterRecord[], source: OriginalBookSource, signal?: AbortSignal) {
  return new Promise<boolean>((resolve,reject)=>{
    signal?.throwIfAborted();
    const tx = db.transaction(['books','chapters','assets_settings'],'readwrite');
    const books = tx.objectStore('books');
    const assets = tx.objectStore('assets_settings');
    let imported = false;
    let writeError: unknown;
    const stop = () => {
      try { tx.abort(); } catch { /* A completed transaction owns the result. */ }
    };
    signal?.addEventListener('abort',stop,{once:true});
    const cleanup = () => signal?.removeEventListener('abort',stop);
    tx.oncomplete = () => { cleanup(); resolve(imported); };
    tx.onabort = () => { cleanup(); reject(writeError || tx.error || new Error('Không thể lưu sách.')); };
    const check = books.get(book.id);
    check.onsuccess = () => {
      if (check.result && !check.result.detached) return;
      if(check.result && check.result.format!==book.format){tx.abort();return;}
      try {
        if(check.result) books.put({...check.result,detached:false,chapters:chapters.length,updatedAt:Date.now()});
        else books.add(book);
        assets.add({key:originalSourceKey(book.id),value:source});
        // Queue the next slice inside a request callback to keep a single
        // atomic transaction while allowing the browser to handle input.
        const store = tx.objectStore('chapters');
        let at = 0;
        const enqueue = () => {
          try {
            if (signal?.aborted) return stop();
            const end = Math.min(chapters.length, at+48);
            while (at < end) {
              const chapter = chapters[at++];
              const request = store.add(chapter);
              if (!indexChapter(tx,chapter)) return;
              if (at === end && at < chapters.length) request.onsuccess = enqueue;
            }
            imported = at === chapters.length;
          } catch (error) { writeError = error; stop(); }
        };
        enqueue();
      } catch (error) { writeError = error; stop(); }
    };
  });
}
