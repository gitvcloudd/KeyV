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

export function ToolsIcon({ kind }: { kind: 'contents' | 'focus' | 'full' | 'restore' }) {
  const d = {
    contents: 'M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5',
    focus: 'M2 8h20M2 16h20M9 2l3 3 3-3M9 22l3-3 3 3',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    restore: 'M4 9h5V4M15 4v5h5M20 15h-5v5M9 20v-5H4',
  }[kind];
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>;
}


// Preserve the 44 px controls on a narrow phone. Font sizes stay available
// in Aa. Wider screens can also show the two one-tap shortcuts.
export function useRoomForShortcuts() {
  const [media] = useState(() => matchMedia('(min-width: 580px)'));
  const [room, setRoom] = useState(media.matches);
  useLayoutEffect(() => {
    const update = () => setRoom(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [media]);
  return room;
}
