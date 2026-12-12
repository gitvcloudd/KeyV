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
 * KeyV Book Standard v1 (.kvb.jsonl) — 100% interoperable with SPEDIT V2.2.0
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

export interface KvbTextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  ruby?: string;
  footnote?: string;
}

export interface KvbSemanticBlock {
  id?: string;
  type: KvbBlockType;
  text?: string;
  runs?: KvbTextRun[];
  lines?: string[];
  caption?: string;
  rows?: string[][];
}

export interface KvbChapterRecord {
  preview?: boolean;
  revision?: string;
  key: string;
  bookId: string;
  chapterIndex: number;
  title: string;
  blocks: KvbSemanticBlock[];
  updatedAt: number;
}

export interface AutoSpineTheme {
  bgCss: string;
  fg: string;
  isLight: boolean;
}

export interface BookRecord {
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

export interface ReadingProgressRecord {
  location?: { chapterKey: string; blockId: string; contentRevision: string };
  bookId: string;
  curCh: number;
  pct: number;
  status: BookStatus;
  updatedAt: number;
}

export interface BookmarkRecord {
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
