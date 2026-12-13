/// <reference types="vite/client" />
import { chapterMeta } from '../db/chapterCatalog';
import { storageAdapter } from '../db/storageAdapter';
import type { KvbChapterMeta } from '../types/keyv';
import type { SearchBatch, SearchCursor, SearchPage } from './searchModel';
import SearchWorker from './search.worker?worker&inline';

function run(worker: Worker, batch: SearchBatch, signal: AbortSignal): Promise<SearchPage> {
  return new Promise((resolve, reject) => {
    const stop = () => reject(new Error('Đã dừng tìm.'));
    signal.addEventListener('abort', stop, { once: true });
    worker.onerror = () => {
      signal.removeEventListener('abort', stop);
      reject(new Error('Không thể mở bộ tìm kiếm.'));
    };
    worker.onmessage = ({ data }) => {
      signal.removeEventListener('abort', stop);
      if (data) resolve(data); else reject(new Error('Không thể đối chiếu chữ.'));
    };
    worker.postMessage(batch);
  });
}

export async function searchBook(items: KvbChapterMeta[], query: string, signal: AbortSignal,
  progress: (count: number) => void, cursor?: SearchCursor) {
  const result: SearchPage = { hits: [], skipped: 0 };
  const first = cursor ? items.findIndex(item => item.key === cursor.key) : 0;
  if (first < 0) throw new Error('Mục lục đã thay đổi.');
  const worker = new SearchWorker();
  try {
    for (let from = first; from < items.length; from += 8) {
      signal.throwIfAborted();
      const sliceItems = items.slice(from, from + 8);
      const chapters = await storageAdapter.getReaderSlice(sliceItems[0].bookId, sliceItems.map(m => m.key));
      const rows = sliceItems.map((meta, i) => {
        const chapter = chapters[i];
        return { meta: chapter ? chapterMeta(chapter) : meta, chapter };
      });
      signal.throwIfAborted();
      const slice = await run(worker, { rows, query, cursor, limit: 40 - result.hits.length }, signal);
      signal.throwIfAborted();
      result.hits.push(...slice.hits);
      result.skipped += slice.skipped;
      if (slice.next) return { ...result, next: slice.next };
      progress(from + rows.length);
    }
    return result;
  } finally { worker.terminate(); }
}
