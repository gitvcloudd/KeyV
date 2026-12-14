import React, { useLayoutEffect, useState } from 'react';
import { BookRecord } from '../types/keyv';
import { READER_PROGRESS_EVENT } from '../store/useReaderProgressSync';

// Never calculate whole-book progress from a scroll thumb, a preview,
// or the position of the currently visible page in a chapter.
export function useSavedPosition(book: BookRecord) {
  const [saved, setSaved] = useState(book);
  useLayoutEffect(() => {
    const update = (e: Event) => {
      const value = (e as CustomEvent<BookRecord>).detail;
      if (value?.id === book.id) setSaved(value);
    };
    window.addEventListener(READER_PROGRESS_EVENT, update);
    return () => window.removeEventListener(READER_PROGRESS_EVENT, update);
  }, [book.id]);
  return saved.pctKnown && saved.status === 'reading'
    ? saved.pct + '% toàn sách · Đã lưu trên thiết bị' : 'Vị trí đọc được lưu trên thiết bị';
}

export function ToolsIcon({ kind }: { kind: 'contents' | 'book' | 'close' | 'mark' | 'find' | 'full' | 'restore' | 'hide' | 'plus' | 'gesture' }) {
  const d = {
    contents: 'M9 6h10M9 12h10M9 18h10M5 6h.5M5 12h.5M5 18h.5',
    gesture: 'M8 13V6a1.5 1.5 0 0 1 3 0v5-1a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6h-2c-2 0-3-.6-4.5-2L4 16a1.6 1.6 0 0 1 2-2.5l2 1.4V13M4 7H2M5 3 4 2M14 4l1-1',
    plus: 'M12 5v14M5 12h14',
    close: 'M5 5l14 14M5 19L19 5',
    book: 'M19 3H7a3 3 0 0 0-3 3v12.5A2.5 2.5 0 0 1 6.5 16H19V3ZM4 18.5A2.5 2.5 0 0 0 6.5 21H19M17 16v5',
    mark: 'M6 3h12v18l-6-4-6 4V3Z',
    find: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-2 5L21 21',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    hide: 'M6 9l6 6 6-6',
    restore: 'M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4',
  }[kind];
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>;
}


// During search the return actions need the toolbar on a narrow phone.
export function useWideToolbar() {
  const [media] = useState(() => matchMedia('(min-width: 580px)'));
  const [room, setRoom] = useState(media.matches);
  useLayoutEffect(() => {
    const update = () => setRoom(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [media]);
  return room;
}
