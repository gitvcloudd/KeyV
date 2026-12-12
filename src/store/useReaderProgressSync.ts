import { Dispatch, SetStateAction, useEffect } from 'react';
import { BookRecord } from '../types/keyv';

export const READER_PROGRESS_EVENT = 'keyv:reader-progress';
export function useReaderProgressSync(setBooks: Dispatch<SetStateAction<BookRecord[]>>) {
  useEffect(() => {
    const update = (event: Event) => {
      const book = (event as CustomEvent<BookRecord>).detail;
      setBooks(previous => previous.map(b => b.id === book.id
        ? { ...b, curCh: book.curCh, pct: book.pct, pctKnown: book.pctKnown, status: book.status } : b));
    };
    window.addEventListener(READER_PROGRESS_EVENT, update);
    return () => window.removeEventListener(READER_PROGRESS_EVENT, update);
  }, [setBooks]);
}
