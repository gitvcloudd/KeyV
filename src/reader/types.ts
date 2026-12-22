import { BookRecord, KvbChapterRecord, ReadingProgressRecord } from '../types/keyv';

export type ReaderPhase = 'preparing' | 'arriving' | 'opening' | 'title' | 'content' | 'closing' | 'cover';
export type ReaderIntent = { mode: 'auto' | 'start' | 'resume' } | { mode: 'chapter'; chapterKey: string; linked?: boolean };
export interface ReaderContentData {
  chapter?: KvbChapterRecord;
  preview: boolean;
  notice?: string;
  contentError?: string;
  restore?: ReadingProgressRecord['location'];
}
export interface ReaderSession extends ReaderContentData {
  firstReadable?: number;
  book: BookRecord;
  bindingEditable: boolean;
  phase: ReaderPhase;
  intent: ReaderIntent;
  pageView: 'title' | 'content';
  origin?: { left: number; top: number; width: number; height: number };
}
