import React from 'react';
import {
  AppPage,
  BindingMode,
  BookRecord,
  CloudCatalogItem,
  ConnectorType,
  KvbChapterMeta,
  LandscapeMode,
  LightingPresetId,
  PersonaMode,
  ShelfFilter,
  SortMode,
  StorageDiagnostics,
  UserPreferencesRecord,
  ViewMode,
  WeatherPresetId
} from '../types/keyv';
import { BatchIngestSummaryItem } from './fileIngestActions';

export interface DossierOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
  fromLectern?: boolean;
}

export interface LibraryContextValue {
  ready: boolean;
  effectiveLighting: LightingPresetId;
  books: BookRecord[];
  prefs: UserPreferencesRecord;
  diagnostics: StorageDiagnostics;
  page: AppPage;
  shelfFilter: ShelfFilter;
  discoverCat: 'all' | 'history' | 'fantasy' | 'classic' | 'comic';
  shuffleSeed: number;
  activeConnector: ConnectorType;
  gdriveFolder: string;
  paletteMenuOpen: boolean;
  optionsMenuOpen: boolean;
  landMenuOpen: boolean;
  anyModalOpen: boolean;
  dossierBookId: string | null;
  dossierOriginRect: DossierOriginRect | null;
  dossierChapters: KvbChapterMeta[] | null;
  seriesModalName: string | null;
  profileModalOpen: boolean;
  importModalOpen: boolean;
  spotlightOpen: boolean;
  spotlightQuery: string;
  batchItems: BatchIngestSummaryItem[];
  toastMessage: string | null;

  showToast: (msg: string) => void;
  setPage: (p: AppPage) => void;
  setLighting: (id: LightingPresetId) => void;
  toggleLightingAuto: () => void;
  cycleLighting: () => void;
  setWeather: (id: WeatherPresetId) => void;
  cycleWeather: () => void;
  setLandscapeMode: (mode: LandscapeMode) => void;
  cycleLandscapeMode: () => void;
  setShelfFilter: (f: ShelfFilter) => void;
  setSortBy: (s: SortMode) => void;
  setViewMode: (v: ViewMode) => void;
  toggleGroupSeries: () => void;
  setDeskBookId: (id: string | null) => void;
  setDiscoverCat: (c: 'all' | 'history' | 'fantasy' | 'classic' | 'comic') => void;
  shuffleCatalog: () => void;
  setActiveConnector: (c: ConnectorType) => void;
  setGdriveFolder: (f: string) => void;
  setPaletteMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setOptionsMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setLandMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  closePopovers: () => void;
  openDossier: (bookId: string, originRect?: DossierOriginRect | null) => void;
  closeDossier: () => void;
  setBookBinding: (bookId: string, b: BindingMode) => Promise<void>;
  openSeriesModal: (seriesName: string) => void;
  closeSeriesModal: () => void;
  setProfileModalOpen: (v: boolean) => void;
  setImportModalOpen: (v: boolean) => void;
  setSpotlightOpen: (v: boolean) => void;
  setSpotlightQuery: (q: string) => void;
  closeAllModals: () => void;
  toggleProfileAuth: () => void;
  setPersona: (p: PersonaMode) => void;
  togglePinBook: (bookId: string) => void;
  cleanDirtyBook: (bookId: string) => void;
  saveCatalogBook: (item: CloudCatalogItem) => void;
  applyRealCoverImage: (file: File, targetBookId?: string) => Promise<void>;
  ingestFiles: (files: FileList | File[]) => Promise<void>;
  exportBackupFile: () => Promise<void>;
  importMergeBackupFile: (file: File) => Promise<void>;
  findBookById: (id: string | null) => BookRecord | undefined;
}
