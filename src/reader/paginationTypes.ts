import type { MutableRefObject } from 'react';
import type { TextPoint } from './textAddress';

/** Inclusive physical page numbers, one-based. The last spread can be short. */
export type PageState = { first: number; last: number; total: number; ready: boolean };
export type ReaderPaginationApi = { step: (direction: -1 | 1) => void };
export type ReaderPagination = {
  columns: 0 | 1 | 2;
  locked: boolean;
  onPageState: (state: PageState) => void;
  onBoundary: (direction: -1 | 1, preferred?: TextPoint) => void;
  apiRef: MutableRefObject<ReaderPaginationApi | null>;
  /** Only for deliberate navigation across a chapter boundary. */
  enter?: 'start' | 'end';
};
