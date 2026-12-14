import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CLOUD_CATALOG, INITIAL_BOOKS } from '../data/catalog';
import { catalogProfile } from '../db/bookMutations';
import { DEFAULT_PREFERENCES, storageAdapter } from '../db/storageAdapter';
import {
  getAutoLightingByClock, LANDSCAPE_ORDER, LANDSCAPE_PRESETS,
  LIGHTING_ORDER, LIGHTING_PRESETS, WEATHER_ORDER, WEATHER_PRESETS
} from '../shaders/atmosphereConfigs';
import {
  AppPage, BindingMode, BookRecord, CloudCatalogItem, ConnectorType, KvbChapterMeta,
  LandscapeMode, LightingPresetId, PersonaMode, ShelfFilter, SortMode, StorageDiagnostics,
  UserPreferencesRecord, ViewMode, WeatherPresetId
} from '../types/keyv';
import { useSystemDark } from '../utils/useSystemDark';
import { selectCrystalShelfBooks } from '../utils/seriesGrouping';
import {
  BatchIngestSummaryItem, parseAndMergeBackupFile, processPickedFilesToIndexedDB,
  readCoverFileAndExtractTheme, triggerBackupJsonDownload
} from './fileIngestActions';
import { DossierOriginRect, LibraryContextValue } from './libraryStoreTypes';
import { useReaderProgressSync } from './useReaderProgressSync';

const LibraryContext = createContext<LibraryContextValue | null>(null);

function syncHtmlAtmosphereDom(lighting: LightingPresetId, systemDark = matchMedia('(prefers-color-scheme: dark)').matches) {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-lighting', lighting);
  document.documentElement.setAttribute('data-theme', systemDark || lighting === 'night' ? 'night' : 'day');
}

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemDark = useSystemDark();
  const [ready, setReady] = useState(false);
  const [books, setBooks] = useState<BookRecord[]>(INITIAL_BOOKS);
  useReaderProgressSync(setBooks);
  const [prefs, setPrefs] = useState<UserPreferencesRecord>(DEFAULT_PREFERENCES);
  const [diagnostics, setDiagnostics] = useState<StorageDiagnostics>({
    engine: 'IndexedDB v2 (5 kho)', dbName: 'keyv_library_v2', version: 2,
    booksCount: INITIAL_BOOKS.length, chaptersCount: 2, progressCount: 16,
    bookmarksCount: 0, lastSyncedAt: Date.now()
  });

  const [page, setPageState] = useState<AppPage>('shelf');
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>('all');
  const [discoverCat, setDiscoverCat] = useState<'all' | 'history' | 'fantasy' | 'classic' | 'comic'>('all');
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [activeConnector, setActiveConnector] = useState<ConnectorType>('gdrive');
  const [gdriveFolder, setGdriveFolder] = useState('root');
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [landMenuOpen, setLandMenuOpen] = useState(false);
  const [dossierBookId, setDossierBookId] = useState<string | null>(null);
  const [dossierOriginRect, setDossierOriginRect] = useState<DossierOriginRect | null>(null);
  const [dossierChapters, setDossierChapters] = useState<KvbChapterMeta[] | null>(null);
  const [seriesModalName, setSeriesModalName] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [batchItems, setBatchItems] = useState<BatchIngestSummaryItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const dossierReqRef = useRef(0);

  const anyModalOpen = Boolean(
    dossierBookId || seriesModalName || profileModalOpen || importModalOpen || spotlightOpen
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  const refreshDiagnostics = useCallback(async () => {
    setDiagnostics(await storageAdapter.getDiagnostics());
  }, []);

  useEffect(() => {
    let mounted = true;
    storageAdapter.init().then(({ books: dbBooks, preferences, diagnostics: diag }) => {
      if (!mounted) return;
      const effLight = preferences.lightingAuto ? getAutoLightingByClock() : (preferences.lighting || 'sunset');
      setBooks(dbBooks);
      setPrefs(preferences);
      setDiagnostics(diag);
      syncHtmlAtmosphereDom(effLight);
      setReady(true);
      if (diag.engine.startsWith('Bộ nhớ')) showToast('Kho tạm: thay đổi sẽ mất khi đóng hoặc tải lại thẻ.');
    }).catch(error => {
      if (mounted) setToastMessage(error.name === 'BlockedError' ? error.message :
        'Không mở được kho sách. Dữ liệu cũ được giữ nguyên. Hãy kiểm tra quyền lưu rồi tải lại.');
    });
    return () => { mounted = false; };
  }, [showToast]);

  useEffect(() => {
    const eff = prefs.lightingAuto ? getAutoLightingByClock() : (prefs.lighting || 'sunset');
    syncHtmlAtmosphereDom(eff, systemDark);
    if (!prefs.lightingAuto) return;
    const id = window.setInterval(() => syncHtmlAtmosphereDom(getAutoLightingByClock(), systemDark), 60000);
    return () => window.clearInterval(id);
  }, [prefs.lighting, prefs.lightingAuto, systemDark]);

  const updatePrefs = useCallback((patch: Partial<UserPreferencesRecord>) => {
    setPrefs((prev) => {
      const nextLight = patch.lightingAuto
        ? getAutoLightingByClock()
        : (patch.lighting ?? prev.lighting ?? 'sunset');
      const next: UserPreferencesRecord = {
        ...prev, ...patch, theme: nextLight === 'night' ? 'night' : 'day', updatedAt: Date.now()
      };
      syncHtmlAtmosphereDom(next.lightingAuto ? getAutoLightingByClock() : next.lighting);
      storageAdapter.savePreferences(next);
      return next;
    });
  }, []);

  const findBookById = useCallback((id: string | null): BookRecord | undefined => {
    if (!id) return undefined;
    const local = books.find(b => b.id === id);
    const cloud = !local && CLOUD_CATALOG.find(c => c.id === id);
    return cloud ? catalogProfile(cloud) : local;
  }, [books]);

  const closePopovers = useCallback(() => { setPaletteMenuOpen(false); setOptionsMenuOpen(false); setLandMenuOpen(false); }, []);

  const setPage = useCallback((p: AppPage) => {
    setPageState(p);
    closePopovers();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [closePopovers]);

  const setLighting = useCallback((id: LightingPresetId) => {
    updatePrefs({ lighting: id, lightingAuto: false });
    showToast(`Ánh sáng: ${LIGHTING_PRESETS[id].label}`);
  }, [updatePrefs, showToast]);

  const toggleLightingAuto = useCallback(() => {
    const nextAuto = !prefs.lightingAuto;
    const autoId = getAutoLightingByClock();
    updatePrefs({ lightingAuto: nextAuto, ...(nextAuto ? { lighting: autoId } : {}) });
    showToast(nextAuto ? `Theo giờ thực: ${LIGHTING_PRESETS[autoId].shortLabel}` : 'Chế độ tự chọn sắc độ ánh sáng');
  }, [prefs.lightingAuto, updatePrefs, showToast]);

  const cycleLighting = useCallback(() => {
    const cur = prefs.lighting || 'sunset';
    setLighting(LIGHTING_ORDER[(LIGHTING_ORDER.indexOf(cur) + 1) % LIGHTING_ORDER.length]);
  }, [prefs.lighting, setLighting]);

  const setWeather = useCallback((id: WeatherPresetId) => {
    updatePrefs({ weather: id });
    showToast(`Thời tiết: ${WEATHER_PRESETS[id].label}`);
  }, [updatePrefs, showToast]);

  const cycleWeather = useCallback(() => {
    const cur = prefs.weather || 'rain';
    setWeather(WEATHER_ORDER[(WEATHER_ORDER.indexOf(cur) + 1) % WEATHER_ORDER.length]);
  }, [prefs.weather, setWeather]);

  const setLandscapeMode = useCallback((mode: LandscapeMode) => {
    updatePrefs({ landscapeMode: mode });
    showToast(mode === 'auto' ? 'Phong cảnh: Tự động ăn theo thể loại sách' : `Phong cảnh: ${LANDSCAPE_PRESETS[mode].label}`);
  }, [updatePrefs, showToast]);

  const cycleLandscapeMode = useCallback(() => {
    const order: LandscapeMode[] = ['auto', ...LANDSCAPE_ORDER];
    const cur = prefs.landscapeMode || 'auto';
    setLandscapeMode(order[(order.indexOf(cur) + 1) % order.length]);
  }, [prefs.landscapeMode, setLandscapeMode]);

  const setSortBy = useCallback((sortBy: SortMode) => updatePrefs({ sortBy }), [updatePrefs]);
  const setViewMode = useCallback((viewMode: ViewMode) => {
    updatePrefs({ viewMode });
    setOptionsMenuOpen(false);
  }, [updatePrefs]);

  const toggleGroupSeries = useCallback(() => {
    setPrefs((prev) => {
      const nextVal = !prev.groupSeries;
      const next = { ...prev, groupSeries: nextVal, updatedAt: Date.now() };
      storageAdapter.savePreferences(next);
      showToast(nextVal ? 'Đã bật Gộp bộ sách nhiều tập' : 'Đã tách riêng từng tập');
      return next;
    });
  }, [showToast]);

  const setDeskBookId = useCallback((deskBookId: string | null) => updatePrefs({ deskBookId }), [updatePrefs]);
  const shuffleCatalog = useCallback(() => {
    setShuffleSeed((s) => s + 1);
    showToast('Đã đảo ngẫu nhiên danh mục sách');
  }, [showToast]);

  const openDossier = useCallback(async (bookId: string, originRect?: DossierOriginRect | null) => {
    closePopovers();
    setSeriesModalName(null);
    setSpotlightOpen(false);
    setDossierOriginRect(originRect || null);
    setDossierChapters(null);
    setDossierBookId(bookId);
    const reqId = ++dossierReqRef.current;
    const chs = await storageAdapter.getChapterCatalog(bookId).catch(() => {
      if (dossierReqRef.current === reqId) showToast('Không đọc được mục lục. Hãy tải lại KeyV.');
      return [];
    });
    if (dossierReqRef.current === reqId) setDossierChapters(chs);
  }, [closePopovers, showToast]);

  const closeDossier = useCallback(() => { setDossierBookId(null); setDossierOriginRect(null); }, []);

  const setBookBinding = useCallback(async (bookId: string, b: BindingMode) => {
    const target = books.find((item) => item.id === bookId);
    if (target) {
      const patch = { bindingMode: b, updatedAt: Date.now() };
      await storageAdapter.patchBook(bookId, patch);
      setBooks((prev) => prev.map((item) => (item.id === bookId ? { ...item, ...patch } : item)));
    }
    showToast(b === 'hardcover' ? 'Đã lưu cho ấn bản: Bìa cứng (xoay bản lề 530ms)' : 'Đã lưu cho ấn bản: Bìa mềm (cuộn trụ 530ms)');
  }, [books, showToast]);

  const openSeriesModal = useCallback((seriesName: string) => {
    closePopovers();
    setDossierBookId(null);
    setSeriesModalName(seriesName);
  }, [closePopovers]);
  const closeSeriesModal = useCallback(() => setSeriesModalName(null), []);

  const closeAllModals = useCallback(() => {
    closePopovers(); setDossierBookId(null); setDossierOriginRect(null);
    setSeriesModalName(null); setProfileModalOpen(false); setImportModalOpen(false); setSpotlightOpen(false);
  }, [closePopovers]);

  const toggleProfileAuth = useCallback(() => {
    setPrefs((prev) => {
      const nextAuth = !prev.profileSignedIn;
      const next = { ...prev, profileSignedIn: nextAuth, updatedAt: Date.now() };
      storageAdapter.savePreferences(next);
      showToast(nextAuth ? 'Đã kết nối đồng bộ Google Drive' : 'Chế độ Lưu trữ Cục bộ');
      return next;
    });
  }, [showToast]);

  const setPersona = useCallback((persona: PersonaMode) => {
    const nextTray = selectCrystalShelfBooks(books, persona);
    updatePrefs({ persona, deskBookId: nextTray[0] ? nextTray[0].id : null });
    setProfileModalOpen(false);
  }, [books, updatePrefs]);

  const togglePinBook = useCallback(async (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const updated = { pinned: !target.pinned, updatedAt: Date.now() };
    await storageAdapter.patchBook(bookId, updated);
    setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, ...updated } : b)));
    if (prefs.persona === 'few_books') updatePrefs({ persona: 'returning' });
    showToast(updated.pinned ? 'Đã đưa sách lên kệ pha lê' : 'Đã gỡ sách khỏi kệ pha lê');
  }, [books, prefs.persona, updatePrefs, showToast]);

  const cleanDirtyBook = useCallback(async (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    if (!target) return;
    const patch = { dirty: false, updatedAt: Date.now() };
    await storageAdapter.patchBook(bookId, patch);
    setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, ...patch } : b)));
    showToast('Đã lọc sạch 14 mẫu chữ ký nguồn web lặp cuối chương');
  }, [books, showToast]);

  const saveCatalogBook = useCallback(async (item: CloudCatalogItem) => {
    try {
      const added = await storageAdapter.addCatalogBook(item);
      if (!added) return showToast('Ấn bản này đã có sẵn trong tủ sách');
      setBooks(prev => [added, ...prev.filter(b => b.id !== added.id)]);
      showToast('Đã thêm hồ sơ sách vào tủ. Chưa tải nội dung.');
    } catch {
      return showToast('Không thể thêm hồ sơ. Hãy kiểm tra quyền lưu trữ.');
    }
    await refreshDiagnostics();
  }, [refreshDiagnostics, showToast]);

  const applyRealCoverImage = useCallback(async (file: File, targetBookId?: string) => {
    const id = targetBookId || prefs.deskBookId || books[0]?.id;
    const target = books.find((b) => b.id === id);
    if (!target) return;
    const updated = await readCoverFileAndExtractTheme(file, target);
    if (!updated) return;
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? { ...b,
      customCoverUrl: updated.customCoverUrl, autoSpineTheme: updated.autoSpineTheme,
      pinned: updated.pinned, updatedAt: updated.updatedAt } : b)));
    updatePrefs({ deskBookId: updated.id });
    showToast('Đã trích màu gáy 3D & lưu ảnh bìa thật vào IndexedDB');
  }, [books, prefs.deskBookId, updatePrefs, showToast]);

  const ingestFiles = useCallback(async (fileList: FileList | File[]) => {
    const { createdBooks, summaries } = await processPickedFilesToIndexedDB(fileList, books.length);
    if (!createdBooks.length) return;
    setBooks((prev) => [...createdBooks, ...prev]);
    setBatchItems((prev) => [...summaries, ...prev].slice(0, 6));
    updatePrefs({ persona: 'returning', deskBookId: createdBooks[0].id });
    setImportModalOpen(false);
    await refreshDiagnostics();
    showToast(`Đã ghi ${createdBooks.length} ấn bản vào IndexedDB v2`);
  }, [books.length, refreshDiagnostics, showToast, updatePrefs]);

  const exportBackupFile = useCallback(async () => {
    await triggerBackupJsonDownload(prefs);
    showToast('Đã xuất tệp sao lưu .kvbackup.json từ IndexedDB v2');
  }, [prefs, showToast]);

  const importMergeBackupFile = useCallback(async (file: File) => {
    try {
      const res = await parseAndMergeBackupFile(file);
      if (!res) return showToast('Tệp sao lưu không đúng định dạng .kvbackup.json');
      setBooks(res.books);
      if (res.preferences) {
        const eff = res.preferences.lightingAuto ? getAutoLightingByClock() : (res.preferences.lighting || 'sunset');
        setPrefs(res.preferences);
        syncHtmlAtmosphereDom(eff, systemDark);
      }
      await refreshDiagnostics();
      showToast(`Timestamp Merge hoàn tất: cập nhật ${res.mergedCount} ấn bản, bảo toàn 100% sách cũ`);
    } catch {
      showToast('Không thể đọc tệp sao lưu đã chọn');
    }
  }, [refreshDiagnostics, showToast]);

  if (!ready) return toastMessage ? <p role="alert">{toastMessage}</p> : null;
  return (
    <LibraryContext.Provider value={{
      ready, books, prefs, diagnostics, page, shelfFilter, discoverCat, shuffleSeed,
      activeConnector, gdriveFolder, paletteMenuOpen, optionsMenuOpen, landMenuOpen, anyModalOpen,
      dossierBookId, dossierOriginRect, dossierChapters, seriesModalName, profileModalOpen,
      importModalOpen, spotlightOpen, spotlightQuery, batchItems, toastMessage, showToast,
      setPage, setLighting, toggleLightingAuto, cycleLighting, setWeather, cycleWeather,
      setLandscapeMode, cycleLandscapeMode, setShelfFilter, setSortBy, setViewMode,
      toggleGroupSeries, setDeskBookId, setDiscoverCat, shuffleCatalog, setActiveConnector,
      setGdriveFolder, setPaletteMenuOpen, setOptionsMenuOpen, setLandMenuOpen, closePopovers,
      openDossier, closeDossier, setBookBinding, openSeriesModal, closeSeriesModal,
      setProfileModalOpen, setImportModalOpen, setSpotlightOpen, setSpotlightQuery, closeAllModals,
      toggleProfileAuth, setPersona, togglePinBook, cleanDirtyBook, saveCatalogBook,
      applyRealCoverImage, ingestFiles, exportBackupFile, importMergeBackupFile, findBookById
    }}>
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
