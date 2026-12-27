import { withEditionPaint } from './editionPaint';
import { storageAdapter } from '../db/storageAdapter';
import type { ReaderSession } from './types';
import { chapterRevision } from './textAddress';

export type ChapterEntry = 'start' | 'end';
type Neighbor = { message: string } | { chapter: NonNullable<ReaderSession['chapter']>; enter: ChapterEntry };

// Only catalog records (not chapter bodies) may be traversed here. An empty
// volume/part is a heading; an empty, missing or ambiguous chapter is a stop.
export async function adjacentChapter(session: ReaderSession, direction: -1 | 1): Promise<Neighbor> {
  const { book, chapter: source, preview } = session;
  if (preview) return { message: direction === 1 ? 'Hết phần đọc thử · Không lưu tiến độ.'
    : 'Đầu phần đọc thử · Không lưu tiến độ.' };
  if (!source) return { message: 'Chưa có nội dung trên thiết bị.' };
  const index = source.chapterIndex + direction;
  if (index < 1) return { message: 'Đã ở đầu sách.' };
  const invalid = { message: 'Mục lục đã thay đổi. Hãy mở lại sách.' };
  if (source.bookId !== book.id || source.preview !== false) return invalid;
  const boundary = await storageAdapter.getChapterBoundary(source, index);
  if (!boundary) return invalid;
  const { catalog, chapter } = boundary;
  const order = catalog.filter(c => c.role === 'chapter' || c.downloaded);
  const current = order.filter(c => c.chapterIndex === source.chapterIndex);
  const next = order.filter(c => c.chapterIndex === index);
  if (current.length !== 1 || current[0].key !== source.key || current[0].preview ||
      current[0].revision !== chapterRevision(source) || next.length > 1) return invalid;
  const target = next[0];
  if (!target || !target.downloaded) {
    if (!target && direction === 1 && source.chapterIndex === book.chapters &&
        !order.some(item => item.chapterIndex > source.chapterIndex)) return { message: 'Đã ở cuối sách.' };
    return { message: 'Chương ' + index + ' chưa có trên thiết bị.' };
  }
  if (target.preview || !target.revision) return { message: 'Chương ' + index + ' chỉ có bản đọc thử.' };
  if (!chapter || chapter.preview !== false || chapter.bookId !== book.id ||
    chapter.key !== target.key || chapter.chapterIndex !== index ||
    chapterRevision(chapter) !== target.revision) return invalid;
  return { chapter:await withEditionPaint(chapter), enter: direction === 1 ? 'start' : 'end' };
}
