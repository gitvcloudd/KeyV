import type { BookRecord, KvbChapterRecord } from '../types/keyv';
import type { OriginalBookSource } from '../engine/bookModel';
import { indexChapter } from './chapterIndex';

export const originalSourceKey = (id: string) => ['keyv:source:1',id];

export function commitImportedBook(db: IDBDatabase, book: BookRecord, chapters: KvbChapterRecord[], source: OriginalBookSource) {
  return new Promise<boolean>((resolve,reject)=>{
    const tx = db.transaction(['books','chapters','assets_settings'],'readwrite');
    const books = tx.objectStore('books');
    const assets = tx.objectStore('assets_settings');
    let imported = false;
    tx.oncomplete = () => resolve(imported);
    tx.onabort = () => reject(tx.error || new Error('Không thể lưu sách.'));
    const check = books.get(book.id);
    check.onsuccess = () => {
      if (check.result && !check.result.detached) return;
      if(check.result && check.result.format!==book.format){tx.abort();return;}
      try {
        if(check.result) books.put({...check.result,detached:false,chapters:chapters.length,updatedAt:Date.now()});
        else books.add(book);
        assets.add({key:originalSourceKey(book.id),value:source});
        for (const chapter of chapters) {
          tx.objectStore('chapters').add(chapter);
          if (!indexChapter(tx,chapter)) return;
        }
        imported = true;
      } catch { tx.abort(); }
    };
  });
}
