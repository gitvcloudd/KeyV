import type { KvbChapterRecord } from '../types/keyv';

/** Internal model, independent of file serialization and UI. P5.1 handles
 * reflowable text first; additional formats have separate adapters. */
export interface OriginalBookSource {
  name: string;
  format: string;
  sha256: string;
  blob: Blob;
}

export interface ReflowBook {
  layout: 'reflow';
  title: string;
  chapters: Omit<KvbChapterRecord, 'key' | 'bookId' | 'updatedAt' | 'revision' | 'preview'>[];
}

export interface FormatAdapter {
  parse(bytes: Uint8Array, title: string): ReflowBook;
}

export type ImportStatus = 'imported' | 'duplicate' | 'unsupported' | 'error';
