import type { BookRecord, LibraryBackupPayload, UserPreferencesRecord } from '../types/keyv';
import { bookWithProgress } from './bookMutations';
import { indexChapter, indexKey } from './chapterIndex';
import { originalSourceKey } from './importedBook';
import type { prepareBook } from '../engine/importBook';

export type Prepared = Awaited<ReturnType<typeof prepareBook>>;
const stores=['books','chapters','assets_settings','progress','bookmarks'];
export function removeEdition(db:IDBDatabase,id:string,erase:boolean) {
  return new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(stores,'readwrite');
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error||new Error('Không thể cập nhật tủ sách.'));
    const books=tx.objectStore('books'), assets=tx.objectStore('assets_settings');
    const q=books.get(id);
    q.onsuccess=()=>{
      if(!q.result)return;
      if(erase){
        books.delete(id);
        tx.objectStore('progress').delete(id);
        const marks=tx.objectStore('bookmarks');
        const keys=marks.index('by_bookId').getAllKeys(id);
        keys.onsuccess=()=>keys.result.forEach(k=>marks.delete(k));
        const prefs=assets.get('user_prefs');
        prefs.onsuccess=()=>{
          if(prefs.result?.value.deskBookId===id)assets.put({key:'user_prefs',value:{...prefs.result.value,deskBookId:null}});
        };
      }else books.put({...q.result,detached:true,pinned:false,updatedAt:Date.now()});
      assets.delete(originalSourceKey(id));
      const chapters=tx.objectStore('chapters');
      const keys=chapters.index('by_bookId').getAllKeys(id);
      keys.onsuccess=()=>keys.result.forEach(k=>{
        chapters.delete(k);assets.delete(indexKey(id,String(k)));
      });
    };
  });
}

// Read and write in a single transaction. Concurrent additions always win.
export function restoreEditionSet(db:IDBDatabase,payload:LibraryBackupPayload,prepared:Map<string,Prepared>){
  return new Promise<number>((resolve,reject)=>{
    const tx=db.transaction(stores,'readwrite');
    const books=tx.objectStore('books'),assets=tx.objectStore('assets_settings');
    const progress=tx.objectStore('progress'),marks=tx.objectStore('bookmarks');
    const current=books.getAll(),oldMarks=marks.getAllKeys(),oldProgress=progress.getAllKeys();
    const prefs=assets.get('user_prefs');
    let count=0;
    tx.oncomplete=()=>resolve(count);
    tx.onabort=()=>reject(tx.error||new Error('Đã hoàn tác khôi phục.'));
    prefs.onsuccess=()=>{
      try{
        const known=new Map<string,BookRecord>(current.result.map(b=>[b.id,b]));
        const progressIds=new Set(oldProgress.result),markIds=new Set(oldMarks.result);
        const incoming=new Map(payload.progress.filter(p=>!progressIds.has(p.bookId)).map(p=>[p.bookId,p]));
        for(const book of payload.books){
          const old=known.get(book.id), source=prepared.get(book.id);
          const added=incoming.get(book.id);
          const base=added?bookWithProgress(old||book,added):(old||book);
          if(old && !(old.detached && source)){
            if(added)books.put(base);
            continue;
          }
          books.put({...base,detached:book.id.startsWith('local-')&&!source,
            chapters:source?.chapters.length??book.chapters});
          count++;
          if(source){
            assets.add({key:originalSourceKey(book.id),value:source.source});
            for(const ch of source.chapters){
              tx.objectStore('chapters').add(ch);
              if(!indexChapter(tx,ch))return;
            }
          }
        }
        for(const p of payload.progress)if(!progressIds.has(p.bookId))progress.add(p);
        for(const b of payload.bookmarks)if(!markIds.has(b.id))marks.add(b);
        const oldPrefs:UserPreferencesRecord=prefs.result?.value;
        if(payload.preferences && (!oldPrefs||payload.preferences.updatedAt>=oldPrefs.updatedAt)){
          assets.put({key:'user_prefs',value:{...oldPrefs,...payload.preferences,profileSignedIn:false}});
        }
      }catch{tx.abort();}
    };
  });
}
