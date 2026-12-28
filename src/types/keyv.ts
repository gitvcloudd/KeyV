export type ThemeMode = 'day' | 'night';
export type GalleryPaletteId = 'snow' | 'alabaster' | 'pine' | 'sandstone' | 'lavender' | 'braun';
export type LightingPresetId = 'morning' | 'noon' | 'golden' | 'sunset' | 'night';
export type WeatherPresetId = 'clear' | 'rain' | 'snow';
export type LandscapeId =
  | 'xianxia'
  | 'scifi'
  | 'gothic'
  | 'winter_town'
  | 'coastal'
  | 'desert'
  | 'minimal';
export type LandscapeMode = 'auto' | LandscapeId;

export type AppPage = 'shelf' | 'discover' | 'sources';
export type ShelfFilter = 'all' | 'reading' | 'prose' | 'comic' | 'pdf';
export type SortMode = 'recent' | 'title' | 'chapters';
export type ViewMode = 'grid25d' | 'table';
export type PersonaMode = 'returning' | 'first_time' | 'few_books';
export type BookKind = 'prose' | 'comic' | 'pdf';
export type BookStatus = 'reading' | 'unread' | 'completed';
export type BindingMode = 'hardcover' | 'paperback';
export type ConnectorType = 'gdrive' | 'opds' | 'link';
export type BookPaletteKey =
  | 'fjord'
  | 'terracotta'
  | 'pine'
  | 'indigo'
  | 'amber'
  | 'plum'
  | 'charcoal'
  | 'walnut';

/**
 * 6 LaziBook-inspired genre-authentic physical book cover typologies
 */
export type CoverArchetype =
  | 'classic-thread'
  | 'wuxia-ink'
  | 'scholar-folio'
  | 'scifi-astral'
  | 'literary-card'
  | 'manga-tankobon';

/**
 * KeyV Book Standard v1: legacy JSONL exchange and internal semantic blocks.
 */
export type KvbBlockType =
  | 'p'
  | 'subhead'
  | 'hr'
  | 'quote'
  | 'verse'
  | 'callout'
  | 'author_note'
  | 'table'
  | 'code'
  | 'figure';

export interface KvbInternalLink {
  chapterIndex: number;
  anchor?: { blockId: string; offset: number };
}

export interface EpubPaint {
  ink?: string;
  paper?: string;
  align?: 'left' | 'right' | 'center' | 'justify';
  indent?: number;
  scale?: number;
  floated?: boolean;
}

export interface KvbTextRun {
  epubPaint?: EpubPaint;
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  underline?: boolean;
  strike?: boolean;
  vertical?: 'super' | 'sub';
  ruby?: string;
  footnote?: string;
  link?: KvbInternalLink;
}

export interface KvbSemanticBlock {
  /** Presentation hints from EPUB. Do not enter text coordinates. */
  epubGapBefore?: boolean;
  epubHeadingLevel?: number;
  id?: string;
  type: KvbBlockType;
  text?: string;
  runs?: KvbTextRun[];
  lines?: string[];
  caption?: string;
  /** Optional embedded raster, never a request for a file or remote URL. */
  src?: string;
  alt?: string;
  rows?: string[][];
}

export type ChapterRole = 'volume' | 'part' | 'chapter';

export interface KvbChapterRecord {
  /** Source reading order can include front matter, illustrations and notes. */
  sourceSection?: boolean;
  epubPaintVersion?: 1;
  epubRole?: 'cover' | 'titlepage' | 'copyright-page' | 'dedication' | 'preface' | 'foreword' | 'introduction' | 'part' | 'chapter' | 'epilogue' | 'afterword' | 'appendix' | 'toc';
  role?: ChapterRole;
  parentKey?: string;
  preview?: boolean;
  revision?: string;
  key: string;
  bookId: string;
  chapterIndex: number;
  title: string;
  subtitle?: string;
  /** A run may refer to a local key instead of holding the note itself. */
  footnotes?: Record<string, string>;
  blocks: KvbSemanticBlock[];
  updatedAt: number;
}

// A projection, never the KVB source: old flat records default to 'chapter'.
export interface KvbChapterMeta {
  key: string;
  bookId: string;
  title: string;
  chapterIndex: number;
  role: ChapterRole;
  parentKey?: string;
  revision: string;
  preview: boolean;
  downloaded: boolean;
  textLength: number;
}

export interface AutoSpineTheme {
  bgCss: string;
  fg: string;
  isLight: boolean;
}

export interface BookRecord {
  detached?: boolean;
  id: string;
  title: string;
  series?: string;
  seriesOrder?: number;
  vol?: string;
  author: string;
  translator?: string;
  edition?: string;
  genre: string;
  kind: BookKind;
  format: string;
  chapters: number;
  curCh: number;
  pct: number;
  /** v2 compatibility: pct is not a whole-book estimate when this is false. */
  pctKnown?: boolean;
  status: BookStatus;
  pinned?: boolean;
  showcase?: boolean;
  dirty?: boolean;
  bindingMode?: BindingMode;
  pal: BookPaletteKey;
  coverStyle: CoverArchetype;
  hours: string;
  quote: string;
  summary: string;
  size?: string;
  customCoverUrl?: string;
  coverAspect?: number;
  autoSpineTheme?: AutoSpineTheme | null;
  updatedAt: number;
}

export interface CloudCatalogItem {
  id: string;
  title: string;
  vol?: string;
  author: string;
  translator?: string;
  edition?: string;
  genre: string;
  cat: 'history' | 'fantasy' | 'classic' | 'comic';
  kind: BookKind;
  format: string;
  size: string;
  chapters: number;
  pal: BookPaletteKey;
  coverStyle: CoverArchetype;
  summary: string;
}

/** Together with the enclosing bookId, a stable address into one edition.
 * Omitted offset denotes the start of a block in 2.3.9 backups. */
export interface ReadingLocation {
  chapterKey: string;
  blockId: string;
  contentRevision: string;
  offset?: number;
}

export interface CompletedReading {
  curCh: number;
  pct: number;
  pctKnown?: boolean;
  recordedAt?: number;
  location?: ReadingProgressRecord['location'];
}

export interface ReadingProgressRecord {
  location?: ReadingLocation;
  bookId: string;
  curCh: number;
  pct: number;
  /** v2 compatibility: pct is not a whole-book estimate when this is false. */
  pctKnown?: boolean;
  status: BookStatus;
  completionHistory?: CompletedReading[];
  updatedAt: number;
}

export interface BookmarkRecord {
  sourceHash?: string;
  location?: ReadingLocation;
  id: string;
  bookId: string;
  chapterIndex: number;
  label: string;
  excerpt: string;
  createdAt: number;
}

export interface UserPreferencesRecord {
  theme: ThemeMode;
  lighting: LightingPresetId;
  lightingAuto?: boolean;
  weather: WeatherPresetId;
  landscapeMode: LandscapeMode;
  deskBookId: string | null;
  groupSeries: boolean;
  viewMode: ViewMode;
  sortBy: SortMode;
  persona: PersonaMode;
  profileSignedIn: boolean;
  updatedAt: number;
}

export interface StorageDiagnostics {
  engine: 'IndexedDB v2 (5 kho)' | 'Bộ nhớ đệm RAM (Fallback)';
  dbName: string;
  version: number;
  fallbackReason?: string;
  booksCount: number;
  chaptersCount: number;
  progressCount: number;
  bookmarksCount: number;
  lastSyncedAt: number;
}

export interface LibraryBackupPayload {
  schema: 'keyv-backup-v2';
  exportedAt: number;
  preferences: UserPreferencesRecord;
  books: BookRecord[];
  progress: ReadingProgressRecord[];
  bookmarks: BookmarkRecord[];
}

export type DisplayLibraryItem =
  | { type: 'single'; book: BookRecord }
  | {
      type: 'series';
      seriesName: string;
      leadBook: BookRecord;
      volumes: BookRecord[];
      avgPct: number;
    };
