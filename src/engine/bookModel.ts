import type { EpubReadingToc } from './epubToc';
import type { EpubPublication } from './epubPackage';
import type { KvbChapterRecord } from '../types/keyv';

/** Internal model, independent of file serialization and UI. P5.1 handles
 * reflowable text first; additional formats have separate adapters. */
export interface OriginalBookSource {
  name: string;
  format: string;
  sha256: string;
  blob: Blob;
  wordReflow?: true;
  publication?: EpubPublication;
  readingToc?: EpubReadingToc[];
  supplementalToc?: EpubReadingToc[];
  warnings?: string[];
}

export interface ReflowBook {
  layout: 'reflow';
  title: string;
  author?: string;
  cover?: string;
  publication?: EpubPublication;
  readingToc?: EpubReadingToc[];
  supplementalToc?: EpubReadingToc[];
  warnings?: string[];
  chapters: Omit<KvbChapterRecord, 'key' | 'bookId' | 'updatedAt' | 'revision' | 'preview'>[];
}

export type ImportTask = {
  wordReflow?: boolean;
  signal?: AbortSignal;
  report?: (message: string) => void;
};

export interface FormatAdapter {
  parse(bytes: Uint8Array, title: string, task?: ImportTask): ReflowBook | Promise<ReflowBook>;
}

export type ImportStatus = 'imported' | 'duplicate' | 'unsupported' | 'error';
