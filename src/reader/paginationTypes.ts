import type { MutableRefObject } from 'react';
import type { KvbChapterRecord } from '../types/keyv';
import type { Spread } from './pageFaces';
import type { TextPoint } from './textAddress';

/** Inclusive physical page numbers, one-based. The last spread can be short. */
export type PageState = { first: number; last: number; total: number; ready: boolean };
export type PageMotion = 'flip' | 'slide' | 'none';
export type TurnDirection = -1 | 1;
export type BoundaryGuard = { chapter?: KvbChapterRecord; blocked?: string; signal: AbortSignal };
export type NeighborView = {
  spread?: Spread; chapter?: KvbChapterRecord; blocked?: string; dispose?: () => void;
};
export type ReaderPaginationApi = {
  step: (direction: TurnDirection, corner?: number) => void;
  drag: (direction: TurnDirection, progress: number, corner?: number) => void;
  release: (commit: boolean) => void;
  cancel: () => void;
  busy: () => boolean;
  coverFace?: () => HTMLElement | undefined;
};
export type ReaderPagination = {
  fromTitle?: MutableRefObject<boolean>;
  columns: 0 | 1 | 2;
  locked: boolean;
  motion?: PageMotion;
  faces?: {
    key: string; title: string;
    prepare: (direction: TurnDirection, signal: AbortSignal) => Promise<NeighborView>;
  };
  onPageState: (state: PageState) => void;
  onMovement?: () => void;
  onBoundary: (direction: TurnDirection, preferred?: TextPoint, expected?: BoundaryGuard) => void | Promise<void>;
  apiRef: MutableRefObject<ReaderPaginationApi | null>;
  /** Only for deliberate navigation across a chapter boundary. */
  enter?: 'start' | 'end';
};
