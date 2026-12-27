import { withEditionPaint } from './editionPaint';
import { firstReadable } from './epubPresentation';
import { pendingReaderWrites } from './persistence';
import { storageAdapter } from '../db/storageAdapter';
import { BookRecord, KvbChapterRecord, ReadingProgressRecord } from '../types/keyv';
import fixture from './tamTheFixture.json';
import { ReaderContentData, ReaderIntent } from './types';
import { isReaderChapter } from './validateContent';
import { chapterMeta } from '../db/chapterCatalog';
import { chapterRevision, matchesLocation } from './textAddress';

export function resolveReaderIntent(book: BookRecord, requested: ReaderIntent, progress?: ReadingProgressRecord): ReaderIntent {
  if (requested.mode !== 'auto') return requested;
  const started = progress?.status === 'reading' && progress.bookId === book.id && !!progress.location;
  return { mode: started ? 'resume' : 'start' };
}

export const SAMPLE_NOTICE = 'Tam Thể · Chương đọc thử từ EPUB · Không lưu tiến độ.';
const sample = fixture as KvbChapterRecord;

export function chaptersForDossier(bookId:string, chapters:KvbChapterRecord[]) {
  const available=chapters.filter(c=>isReaderChapter(c) && c.bookId===bookId && c.blocks.length);
  if(bookId!==sample.bookId) return available;
  const real=available.filter(c=>c.preview===false);
  return real.length ? real : [sample];
}

export async function loadReaderContent(book: BookRecord, requested: ReaderIntent) {
  await pendingReaderWrites();
  const progress = await storageAdapter.getReaderProgress(book.id);
  const intent = resolveReaderIntent(book, requested, progress);
  const first = await firstReadable(book).catch(()=>1);
  const target: ReaderIntent = first===2 && intent.mode==='start'
    ? {mode:'chapter',chapterKey:book.id+':2'} : intent;
  return { ...await loadChapterContent(book.id, target, progress), intent, firstReadable:first };
}

export async function loadChapterContent(bookId: string, intent: ReaderIntent, progress?: ReadingProgressRecord,
  mode: 'open' | 'inspect' = 'open'): Promise<ReaderContentData> {
  // A link is an explicit chapter, never a hint to substitute the last
  // chapter. Restore a matching local marker only, including 0% progress.
  const linked = intent.mode === 'chapter' && intent.linked;
  const location = (intent.mode === 'resume' || linked) && progress?.bookId === bookId
    ? progress.location : undefined;
  const key = intent.mode === 'chapter' ? intent.chapterKey :
    typeof location?.chapterKey === 'string' && location.chapterKey ? location.chapterKey : undefined;
  const { chapter, exact } = await storageAdapter.getReaderChapter(bookId, key, mode);
  if (intent.mode==='chapter' && !(exact && chapter?.key===key && chapter?.bookId===bookId)) {
    if(!linked && bookId===sample.bookId && key===sample.key && chapter?.preview!==false)
      return {chapter:sample,preview:true,notice:SAMPLE_NOTICE};
    return {preview:true,contentError:'Không tìm thấy chương đã chọn.',notice:'Chương này không còn trên thiết bị. Hãy mở lại mục lục.'};
  }
  if (intent.mode === 'resume' && key && (!exact || chapter?.key !== key || chapter.bookId !== bookId)) {
    return { preview: true, contentError: 'Không tìm thấy chương đang đọc trên thiết bị.',
      notice: 'Mốc cũ được giữ nguyên. Hãy kiểm tra lại mục lục hoặc bản tải về.' };
  }
  if (chapter && (!isReaderChapter(chapter) || chapter.bookId !== bookId)) return { preview: true,
    contentError: 'Cấu trúc chương KVB không hợp lệ. Nội dung và tiến độ cũ được giữ nguyên; hãy kiểm tra lại tệp nguồn.',
    notice: 'Chưa thể đọc chương trên thiết bị. Dữ liệu cũ không bị thay đổi.' };
  if (bookId === sample.bookId && chapter?.preview !== false && intent.mode!=='chapter') {
    return { chapter: sample, preview: true,
      notice: SAMPLE_NOTICE };
  }
  if (!chapter || !chapterMeta(chapter).downloaded) {
    const reason = chapter?.blocks.some(block => block.type === 'figure' && block.src)
      ? 'Không hiển thị được hình minh họa. Hãy kiểm tra lại tệp ảnh.'
      : 'Chưa có nội dung chương trên thiết bị.';
    return { preview: true, notice: linked ? reason : reason + ' Mốc cũ được giữ nguyên.' };
  }
  const preview = chapter.preview !== false || !chapterRevision(chapter);
  const valid = !preview && progress?.status === 'reading' && exact && matchesLocation(chapter, location);
  const notice = preview
    ? 'Nội dung mẫu hoặc chưa được xác nhận đầy đủ · Không ghi thay tiến độ đọc.'
    : !valid && (intent.mode === 'resume' || linked && location?.chapterKey === key)
      ? 'Chưa có mốc đọc chính xác phù hợp với bản nội dung này. Đang mở chương khả dụng; mốc cũ được giữ cho tới khi bạn đọc tiếp.'
      : undefined;
  return { chapter:mode==='open' ? await withEditionPaint(chapter) : chapter, preview, notice, restore: valid ? location : undefined };
}
