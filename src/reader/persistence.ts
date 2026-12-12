import { storageAdapter } from '../db/storageAdapter';
import { BookRecord, KvbChapterRecord, ReadingProgressRecord } from '../types/keyv';
import { READER_PROGRESS_EVENT } from '../store/useReaderProgressSync';

let writes: Promise<unknown> = Promise.resolve();
export function persistReaderPosition(book: BookRecord, chapter: KvbChapterRecord, blockId: string, fraction: number) {
  const action = async () => {
    const progress: ReadingProgressRecord = {
      bookId: book.id, curCh: chapter.chapterIndex,
      pct: Math.min(100, Math.max(0, Math.round(((chapter.chapterIndex - 1 + fraction) / Math.max(1, book.chapters, chapter.chapterIndex)) * 100))),
      status: 'reading', updatedAt: Date.now(),
      location: { chapterKey: chapter.key, blockId, contentRevision: chapter.revision || `legacy:${chapter.updatedAt}` }
    };
    const updated = await storageAdapter.saveReaderProgress(progress);
    if (updated) {
      window.dispatchEvent(new CustomEvent(READER_PROGRESS_EVENT, { detail: updated }));
    }
  };
  const result = writes.then(action, action);
  writes = result.catch(() => {});
  return result;
}
