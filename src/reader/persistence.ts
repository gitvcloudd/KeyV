import { storageAdapter } from '../db/storageAdapter';
import { BookRecord, KvbChapterRecord, ReadingProgressRecord } from '../types/keyv';
import { READER_PROGRESS_EVENT } from '../store/useReaderProgressSync';
import { chapterRevision, TextPoint } from './textAddress';

let writes: Promise<unknown> = Promise.resolve();

/** Never let a quick close/reopen read ahead of the write queued on exit. */
export function pendingReaderWrites() {
  return writes;
}

export function persistReaderPosition(book: BookRecord, chapter: KvbChapterRecord, point: TextPoint,
  withinChapterOffset: number) {
  const contentRevision = chapterRevision(chapter);
  if (book.id !== chapter.bookId || chapter.preview !== false || !contentRevision) return Promise.resolve();
  const progress: ReadingProgressRecord = {
    bookId: book.id, curCh: chapter.chapterIndex, pct: 0, pctKnown: false, status: 'reading',
    updatedAt: Date.now(),
    location: { chapterKey: chapter.key, blockId: point.blockId, offset: point.offset, contentRevision }
  };
  const action = async () => {
    // The adapter checks the current edition/revision and the catalog before
    // assigning any percentage. Never derive a book percentage from scrollTop.
    const updated = await storageAdapter.saveReaderProgress(progress, withinChapterOffset, chapter);
    if (!updated) throw new Error('Reader position was not committed');
    window.dispatchEvent(new CustomEvent(READER_PROGRESS_EVENT, { detail: updated }));
  };
  const result = writes.then(action);
  writes = result.catch(() => {});
  return result;
}
