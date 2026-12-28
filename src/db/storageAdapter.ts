import {removeEdition,restoreEditionSet,type Prepared} from './personalLibrary';
import { commitImportedBook, originalSourceKey } from './importedBook';
import type { OriginalBookSource } from '../engine/bookModel';
import { readerBookmarks } from './readerBookmarks';
import { parseTextIntoKvbBlocks } from './parseTextBlocks';
import {
  BookmarkRecord, BookRecord, CloudCatalogItem, KvbChapterRecord, KvbSemanticBlock,
  LibraryBackupPayload, ReadingProgressRecord, StorageDiagnostics, UserPreferencesRecord
} from '../types/keyv';
import { INITIAL_BOOKS, SEED_CHAPTERS } from '../data/catalog';
import { readChapterSlice, readReaderChapter } from './chapterAccess';
import { readChapterBoundary } from './chapterBoundary';
import { backfillCatalog, chapterCatalog, putIndexedChapter } from './chapterIndex';
import { seedEmptyLibrary, repairSampleHeading } from './seedLibrary';
import { addCatalogBook, bookWithProgress, patchStoredBook, saveStoredProgress } from './bookMutations';

const DB_NAME = 'keyv_library_v2';
const DB_VERSION = 2;
export const DEFAULT_PREFERENCES: UserPreferencesRecord = {
  theme: 'day',
  lighting: 'morning',
  lightingAuto: true,
  weather: 'rain',
  landscapeMode: 'auto',
  deskBookId: 'tam-the-1',
  groupSeries: true,
  viewMode: 'grid25d',
  sortBy: 'recent',
  persona: 'returning',
  profileSignedIn: false,
  updatedAt: Date.now()
};

/**
 * 5-Store IndexedDB v2 StorageAdapter with O(1) Index Queries & Count Diagnostics
 * Stores: `books`, `chapters`, `progress`, `bookmarks`, `assets_settings`
 */
type InitResult = {
  books: BookRecord[];
  preferences: UserPreferencesRecord;
  diagnostics: StorageDiagnostics;
};

class KeyVStorageAdapter {
  private db: IDBDatabase | null = null;
  private useMemoryFallback = false;
  private fallbackReason?: string;
  private initializing?: Promise<InitResult>;
  private memBooks = new Map<string, BookRecord>();
  private memChapters = new Map<string, KvbChapterRecord>();
  private memProgress = new Map<string, ReadingProgressRecord>();
  private memBookmarks = new Map<string, BookmarkRecord>();
  private memSettings = new Map<string, unknown>();

  init(): Promise<InitResult> {
    // React StrictMode and concurrent consumers share one initialization.
    // Do not let two opens race to change the active database/RAM state.
    if (this.initializing) return this.initializing;
    const pending = this.initialize();
    this.initializing = pending;
    const clear = () => { if (this.initializing === pending) this.initializing = undefined; };
    pending.then(clear, clear);
    return pending;
  }

  private async initialize(): Promise<InitResult> {
    if (!this.db && !this.useMemoryFallback) {
      try {
        this.db = await this.openIndexedDB();
      } catch (error) {
        const name = error instanceof Error ? error.name : 'UnknownError';
        // Only explicit unavailability may use RAM. A failed open due to
        // corruption, quota, blocking or an unknown error is not a fresh library.
        if (!['NotSupportedError', 'SecurityError', 'NotAllowedError'].includes(name)) throw error;
        this.useMemoryFallback = true;
        this.fallbackReason = name;
        this.db = null;
      }
    }

    if (this.db) {
      await seedEmptyLibrary(this.db, INITIAL_BOOKS, SEED_CHAPTERS);
      const sample = SEED_CHAPTERS.find(chapter => chapter.key === 'kiem-lai:1');
      if (sample) await repairSampleHeading(this.db, sample);
      await backfillCatalog(this.db);
    }
    let books = await this.getAllBooks();
    let prefs = await this.getPreferences();

    if (!this.db && books.length === 0) {
      books = INITIAL_BOOKS.map((b) => ({ ...b }));
      await this.putBooksBatch(books);
      for (const ch of SEED_CHAPTERS) await this.putChapter(ch);
      for (const b of books) {
        if (b.pct > 0) {
          await this.putProgress({
            bookId: b.id, curCh: b.curCh, pct: b.pct, status: b.status, updatedAt: b.updatedAt
          });
        }
      }
    }

    if (!prefs) {
      prefs = { ...DEFAULT_PREFERENCES };
      await this.savePreferences(prefs);
    } else {
      prefs = { ...DEFAULT_PREFERENCES, ...prefs };
    }

    const diagnostics = await this.getDiagnostics();
    return { books, preferences: prefs, diagnostics };
  }

  private openIndexedDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new DOMException('IndexedDB unavailable', 'NotSupportedError'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        if (blocked) { req.transaction?.abort(); return; }
        const db = req.result;
        if (!db.objectStoreNames.contains('books')) {
          const s = db.createObjectStore('books', { keyPath: 'id' });
          s.createIndex('by_series', 'series', { unique: false });
          s.createIndex('by_kind', 'kind', { unique: false });
          s.createIndex('by_updatedAt', 'updatedAt', { unique: false });
        }
        if (!db.objectStoreNames.contains('chapters')) {
          const s = db.createObjectStore('chapters', { keyPath: 'key' });
          s.createIndex('by_bookId', 'bookId', { unique: false });
        }
        if (!db.objectStoreNames.contains('progress')) {
          db.createObjectStore('progress', { keyPath: 'bookId' });
        }
        if (!db.objectStoreNames.contains('bookmarks')) {
          const s = db.createObjectStore('bookmarks', { keyPath: 'id' });
          s.createIndex('by_bookId', 'bookId', { unique: false });
        }
        if (!db.objectStoreNames.contains('assets_settings')) {
          db.createObjectStore('assets_settings', { keyPath: 'key' });
        }
      };
      let blocked = false;
      req.onblocked = () => {
        blocked = true;
        reject(new DOMException('Đang mở phiên KeyV cũ. Hãy đóng các thẻ cũ rồi tải lại.', 'BlockedError'));
      };
      req.onsuccess = () => {
        const db = req.result;
        if (blocked) { db.close(); return; }
        db.onversionchange = () => db.close();
        resolve(db);
      };
      req.onerror = () => reject(req.error || new Error('IDB open error'));
    });
  }

  private txGetAll<T>(storeName: string): Promise<T[]> {
    if (!this.db || this.useMemoryFallback) return Promise.resolve([]);
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  }

  private txCount(storeName: string): Promise<number> {
    if (!this.db || this.useMemoryFallback) return Promise.resolve(0);
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => reject(req.error);
    });
  }

  private txGet<T>(storeName: string, key: IDBValidKey): Promise<T | undefined> {
    if (!this.db || this.useMemoryFallback) return Promise.resolve(undefined);
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  }

  private txPut(storeName: string, value: unknown): Promise<void> {
    if (!this.db || this.useMemoryFallback) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('Write aborted'));
    });
  }

  async getAllBooks(): Promise<BookRecord[]> {
    return (this.useMemoryFallback || !this.db) ? Array.from(this.memBooks.values()) : this.txGetAll<BookRecord>('books');
  }

  async putBook(book: BookRecord): Promise<void> {
    if (this.useMemoryFallback || !this.db) { this.memBooks.set(book.id, book); return; }
    await this.txPut('books', book);
  }

  patchBook(id: string, patch: Partial<BookRecord>) {
    return patchStoredBook(this.db, this.memBooks, id, patch);
  }
  saveReaderProgress(progress: ReadingProgressRecord, withinChapterOffset: number, mounted: KvbChapterRecord) {
    return saveStoredProgress(this.db, this.memBooks, this.memProgress, progress,
      withinChapterOffset, this.memChapters, mounted);
  }

  get durableStorage() { return !!this.db && !this.useMemoryFallback; }

  async storeImportedBook(book: BookRecord, chapters: KvbChapterRecord[], source: OriginalBookSource, signal?: AbortSignal): Promise<boolean> {
    if (this.initializing) await this.initializing;
    signal?.throwIfAborted();
    if (this.db && !this.useMemoryFallback) return commitImportedBook(this.db, book, chapters, source, signal);
    if (!this.useMemoryFallback) throw new Error('Kho sách chưa mở; chưa lưu tệp.');
    if (this.memBooks.has(book.id)) return false;
    this.memBooks.set(book.id, book);
    chapters.forEach(chapter => this.memChapters.set(chapter.key,chapter));
    this.memSettings.set(originalSourceKey(book.id).join(':'),source);
    return true;
  }

  async offlineIds(){
    const all=await this.getAllBooks();
    if(!this.db){
      const result=new Set<string>();
      for(const b of all){
        const rows=await this.getChapterCatalog(b.id);
        if(rows.length && rows.length===b.chapters && rows.every(c=>c.downloaded&&!c.preview))result.add(b.id);
      }
      return result;
    }
    return new Promise<Set<string>>((resolve,reject)=>{
      const tx=this.db!.transaction(['assets_settings','chapters']);
      const keys=tx.objectStore('chapters').getAllKeys();
      const rows=tx.objectStore('assets_settings').getAll(IDBKeyRange.bound(['keyv:toc:1'],['keyv:toc:1',[]]));
      tx.onabort=()=>reject(tx.error);
      tx.oncomplete=()=>{
        const known=new Set(keys.result);
        const counts=new Map<string,number>();
        for(const {value:c} of rows.result){
          if(known.has(c.key)&&c.downloaded&&!c.preview)counts.set(c.bookId,(counts.get(c.bookId)??0)+1);
        }
        resolve(new Set(all.filter(b=>b.chapters>0&&counts.get(b.id)===b.chapters).map(b=>b.id)));
      };
    });
  }

  async removePersonalBook(id:string,erase:boolean){
    if(!this.db)throw new Error('Cần lưu trữ IndexedDB để thay đổi hồ sơ.');
    return removeEdition(this.db,id,erase);
  }
  async restorePersonal(payload:LibraryBackupPayload,prepared:Map<string,Prepared>){
    if(!this.db)throw new Error('Cần lưu trữ IndexedDB để khôi phục.');
    const mergedCount=await restoreEditionSet(this.db,payload,prepared);
    return {mergedCount,books:await this.getAllBooks(),preferences:(await this.getPreferences())??undefined};
  }
  async getOriginalSource(bookId: string): Promise<OriginalBookSource | undefined> {
    const key = originalSourceKey(bookId);
    if (!this.db || this.useMemoryFallback) return this.memSettings.get(key.join(':')) as OriginalBookSource | undefined;
    const record = await this.txGet<{value: OriginalBookSource}>('assets_settings',key);
    return record?.value;
  }

  async putBooksBatch(books: BookRecord[]): Promise<void> {
    if (this.useMemoryFallback || !this.db) {
      books.forEach((b) => this.memBooks.set(b.id, b));
      return;
    }
    return new Promise((resolve, reject) => {
      const tx = this.db!.transaction('books', 'readwrite');
      const store = tx.objectStore('books');
      books.forEach((b) => store.put(b));
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('Write aborted'));
    });
  }

  get bookmarks() { return readerBookmarks(this.db, this.memBookmarks, this.memChapters); }

  getChapterCatalog(bookId: string) {
    return chapterCatalog(this.db, this.memChapters, bookId);
  }

  addCatalogBook(item: CloudCatalogItem) {
    return addCatalogBook(this.db, this.memBooks, item);
  }

  getChapterBoundary(source: KvbChapterRecord, index: number) {
    return readChapterBoundary(this.db, this.memChapters, source, index);
  }

  getReaderSlice(bookId: string, keys: string[]) {
    return readChapterSlice(this.db, this.memChapters, bookId, keys);
  }
  getReaderChapter(bookId: string, key?: string, mode: 'open' | 'inspect' = 'open') {
    return readReaderChapter(this.db, this.memChapters, bookId, key, mode);
  }
  async listProgress() {
    return !this.db || this.useMemoryFallback ? [...this.memProgress.values()] : this.txGetAll<ReadingProgressRecord>('progress');
  }

  getReaderProgress(bookId: string): Promise<ReadingProgressRecord | undefined> {
    return !this.db ? Promise.resolve(this.memProgress.get(bookId)) : this.txGet('progress', bookId);
  }

  async putChapter(ch: KvbChapterRecord): Promise<void> {
    if (this.useMemoryFallback || !this.db) { this.memChapters.set(ch.key, ch); return; }
    await putIndexedChapter(this.db, ch);
  }

  async putProgress(prog: ReadingProgressRecord): Promise<void> {
    if (this.useMemoryFallback || !this.db) { this.memProgress.set(prog.bookId, prog); return; }
    await this.txPut('progress', prog);
  }

  async getPreferences(): Promise<UserPreferencesRecord | null> {
    if (this.useMemoryFallback || !this.db) {
      return (this.memSettings.get('user_prefs') as UserPreferencesRecord) || null;
    }
    const rec = await this.txGet<{ key: string; value: UserPreferencesRecord }>('assets_settings', 'user_prefs');
    return rec ? rec.value : null;
  }

  async savePreferences(prefs: UserPreferencesRecord): Promise<void> {
    if (this.useMemoryFallback || !this.db) {
      this.memSettings.set('user_prefs', prefs);
      return;
    }
    await this.txPut('assets_settings', { key: 'user_prefs', value: prefs });
  }

  async getDiagnostics(): Promise<StorageDiagnostics> {
    if (this.useMemoryFallback || !this.db) {
      return {
        engine: 'Bộ nhớ đệm RAM (Fallback)', dbName: DB_NAME, version: DB_VERSION, fallbackReason: this.fallbackReason,
        booksCount: this.memBooks.size, chaptersCount: this.memChapters.size,
        progressCount: this.memProgress.size, bookmarksCount: this.memBookmarks.size,
        lastSyncedAt: Date.now()
      };
    }
    const [bCount, cCount, pCount, mCount] = await Promise.all([
      this.txCount('books'), this.txCount('chapters'), this.txCount('progress'), this.txCount('bookmarks')
    ]);
    return {
      engine: 'IndexedDB v2 (5 kho)', dbName: DB_NAME, version: DB_VERSION,
      booksCount: bCount, chaptersCount: cCount, progressCount: pCount, bookmarksCount: mCount,
      lastSyncedAt: Date.now()
    };
  }

  parseTextIntoKvbBlocks(rawText: string, fileName: string): KvbSemanticBlock[] {
    return parseTextIntoKvbBlocks(rawText, fileName);
  }

  async exportBackupPayload(prefs: UserPreferencesRecord): Promise<LibraryBackupPayload> {
    if(this.db && !this.useMemoryFallback){
      return new Promise((resolve,reject)=>{
        const tx=this.db!.transaction(['books','progress','bookmarks']);
        const books=tx.objectStore('books').getAll(),progress=tx.objectStore('progress').getAll();
        const bookmarks=tx.objectStore('bookmarks').getAll();
        tx.onabort=()=>reject(tx.error);
        tx.oncomplete=()=>resolve({schema:'keyv-backup-v2',exportedAt:Date.now(),preferences:prefs,
          books:books.result,progress:progress.result,bookmarks:bookmarks.result});
      });
    }
    const books = await this.getAllBooks();
    const progress = this.useMemoryFallback
      ? Array.from(this.memProgress.values())
      : await this.txGetAll<ReadingProgressRecord>('progress');
    const bookmarks = this.useMemoryFallback
      ? Array.from(this.memBookmarks.values())
      : await this.txGetAll<BookmarkRecord>('bookmarks');
    return { schema: 'keyv-backup-v2', exportedAt: Date.now(), preferences: prefs, books, progress, bookmarks };
  }

  async mergeBackupPayload(payload: LibraryBackupPayload): Promise<{
    mergedCount: number;
    books: BookRecord[];
    preferences?: UserPreferencesRecord;
  }> {
    const current = await this.getAllBooks();
    const map = new Map<string, BookRecord>(current.map((b) => [b.id, b]));
    const curProgs = this.useMemoryFallback || !this.db
      ? Array.from(this.memProgress.values())
      : await this.txGetAll<ReadingProgressRecord>('progress');
    const progMap = new Map<string, ReadingProgressRecord>(curProgs.map((p) => [p.bookId, p]));
    let mergedCount = 0;

    for (const incoming of payload.books || []) {
      if (!incoming || !incoming.id) continue;
      const existing = map.get(incoming.id);
      if (!existing || (incoming.updatedAt || 0) >= (existing.updatedAt || 0)) {
        map.set(incoming.id, incoming);
        mergedCount += 1;
      }
    }
    for (const prog of payload.progress || []) {
      if (!prog || !prog.bookId) continue;
      const existingProg = progMap.get(prog.bookId);
      if (!existingProg || (prog.updatedAt || 0) >= (existingProg.updatedAt || 0)) {
        await this.putProgress(prog);
        progMap.set(prog.bookId, prog);
      }
    }
    for (const [id, prog] of progMap) {
      const bk = map.get(id);
      if (bk) map.set(id, bookWithProgress(bk, prog));
    }
    for (const bm of payload.bookmarks || []) {
      if (bm && bm.id) {
        if (this.useMemoryFallback || !this.db) this.memBookmarks.set(bm.id, bm);
        else await this.txPut('bookmarks', bm);
      }
    }

    let restoredPrefs: UserPreferencesRecord | undefined;
    if (payload.preferences) {
      const curPrefs = await this.getPreferences();
      if (!curPrefs || (payload.preferences.updatedAt || 0) >= (curPrefs.updatedAt || 0)) {
        restoredPrefs = { ...DEFAULT_PREFERENCES, ...payload.preferences };
        await this.savePreferences(restoredPrefs);
      }
    }

    const nextBooks = Array.from(map.values());
    await this.putBooksBatch(nextBooks);
    return { mergedCount, books: nextBooks, preferences: restoredPrefs };
  }
}

export const storageAdapter = new KeyVStorageAdapter();
