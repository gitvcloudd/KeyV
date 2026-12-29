import { editionCatalog } from '../reader/editionLabels';
import { firstReadable } from '../reader/epubPresentation';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CLOUD_CATALOG, INITIAL_BOOKS } from '../data/catalog';
import { catalogProfile } from '../db/bookMutations';
import { DEFAULT_PREFERENCES, storageAdapter } from '../db/storageAdapter';
import {
  getAutoLightingByClock, LANDSCAPE_ORDER, LANDSCAPE_PRESETS,
  LIGHTING_ORDER, WEATHER_ORDER, WEATHER_PRESETS
} from '../shaders/atmosphereConfigs';
import {
  AppPage, BindingMode, BookRecord, CloudCatalogItem, KvbChapterMeta,
  LandscapeMode, LightingPresetId, ShelfFilter, SortMode, StorageDiagnostics,
  UserPreferencesRecord, ViewMode, WeatherPresetId
} from '../types/keyv';
import {
  BatchIngestSummaryItem, parseAndMergeBackupFile, processPickedFilesToIndexedDB,
  readCoverFileAndExtractTheme, triggerBackupJsonDownload
} from './fileIngestActions';
import { DossierOriginRect, LibraryContextValue } from './libraryStoreTypes';
import { useReaderProgressSync } from './useReaderProgressSync';

import { useLightingClock } from './useLightingClock';

const LibraryContext = createContext<LibraryContextValue | null>(null);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
  const abortImport=useRef<AbortController|null>(null);
  const importLock = useRef(false);
  const [importing, setImporting] = useState(false);
  const [importStep, setImportStep] = useState('');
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
      setBooks(dbBooks);
      setPrefs(preferences);
      setDiagnostics(diag);
      setReady(true);
      if (diag.engine.startsWith('Bộ nhớ')) showToast('Kho tạm: thay đổi sẽ mất khi đóng hoặc tải lại thẻ.');
    }).catch(error => {
      if (mounted) console.warn('KeyV storage initialization failed:', error instanceof Error ? error.name : 'UnknownError');
      if (mounted) setToastMessage(error.name === 'BlockedError' ? error.message :
        'Không mở được kho sách. Dữ liệu cũ được giữ nguyên. Hãy kiểm tra quyền lưu rồi tải lại.');
    });
    return () => { mounted = false; };
  }, [showToast]);

  const effectiveLighting = useLightingClock(prefs);

  const updatePrefs = useCallback((patch: Partial<UserPreferencesRecord>) => {
    setPrefs(prev => {
      const next = { ...prev, ...patch, updatedAt: Date.now() };
      if (next.lightingAuto) next.lighting = getAutoLightingByClock();
      next.theme = next.lighting === 'night' ? 'night' : 'day';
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

  const positions=useRef(new Map<AppPage,[number,number]>());
  React.useLayoutEffect(()=>{
    const [inner,outer]=positions.current.get(page)??[0,0];
    document.getElementById('collection-viewport')?.scrollTo({top:inner,behavior:'instant'});
    window.scrollTo({top:outer,behavior:'instant'});
  },[page]);
  const setPage = useCallback((p: AppPage) => {
    if(page!==p)positions.current.set(page,[document.getElementById('collection-viewport')?.scrollTop??0,window.scrollY]);
    setPageState(p);
    closePopovers();
    document.getElementById('collection-viewport')?.scrollTo({ top: 0, behavior: 'instant' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [closePopovers,page]);

  const setLighting = useCallback((id: LightingPresetId) => {
    updatePrefs({ lighting: id, lightingAuto: false });
  }, [updatePrefs]);

  const toggleLightingAuto = useCallback(() => {
    updatePrefs({lightingAuto: !prefs.lightingAuto, lighting: effectiveLighting});
  }, [prefs.lightingAuto, effectiveLighting, updatePrefs]);

  const cycleLighting = useCallback(() => {
    setLighting(LIGHTING_ORDER[(LIGHTING_ORDER.indexOf(effectiveLighting) + 1) % LIGHTING_ORDER.length]);
  }, [effectiveLighting, setLighting]);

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
    const book=books.find(b=>b.id===bookId);
    const first=book ? await firstReadable(book).catch(()=>1) : 1;
    const rows=book?.format==='EPUB' ? editionCatalog(chs, book.title) : chs;
    if (dossierReqRef.current === reqId) setDossierChapters(first===2 ? rows.filter(c=>c.chapterIndex!==1) : rows);
  }, [books, closePopovers, showToast]);

  const closeDossier = useCallback(() => { setDossierBookId(null); setDossierOriginRect(null); }, []);

  const setBookBinding = useCallback(async (bookId: string, b: BindingMode) => {
    const target = books.find((item) => item.id === bookId);
    if (target) {
      const patch = { bindingMode: b, updatedAt: Date.now() };
      await storageAdapter.patchBook(bookId, patch);
      setBooks((prev) => prev.map((item) => (item.id === bookId ? { ...item, ...patch } : item)));
    }
    showToast(b === 'hardcover' ? 'Đã lưu cho ấn bản: Bìa cứng' : 'Đã lưu cho ấn bản: Bìa mềm');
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
    showToast('Đã đánh dấu kiểm tra. Nội dung sách được giữ nguyên.');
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
      customCoverUrl: updated.customCoverUrl, coverAspect: updated.coverAspect, autoSpineTheme: updated.autoSpineTheme,
      pinned: updated.pinned, updatedAt: updated.updatedAt } : b)));
    updatePrefs({ deskBookId: updated.id });
    showToast('Đã trích màu gáy 3D & lưu ảnh bìa thật vào IndexedDB');
  }, [books, prefs.deskBookId, updatePrefs, showToast]);

  const ingestFiles = useCallback(async (fileList: FileList | File[], wordReflow=false) => {
    if (importLock.current) { showToast('Đang nhập sách. Hãy chọn lại tệp sau khi hoàn tất.'); return; }
    importLock.current = true;
    abortImport.current=new AbortController();
    const pending = wordReflow ? batchItems.filter(item =>
      item.wordOption && item.retry && item.retry !== fileList[0]) : [];
    setImportStep(''); setImporting(true); setBatchItems(pending);
    try {
    const { createdBooks, summaries } = await processPickedFilesToIndexedDB(fileList, books.length,
      item => setBatchItems(prev => [...prev, item]),abortImport.current.signal,setImportStep,wordReflow);
    setImportStep('Cập nhật tủ sách');
    setBatchItems([...pending,...summaries]);
    if (createdBooks.length) {
      setBooks(await storageAdapter.getAllBooks());
      updatePrefs({ persona: 'returning', deskBookId: createdBooks[0].id });
      await refreshDiagnostics();
    }
    const failed = summaries.filter(item => item.status === 'error' || item.status === 'unsupported').length;
    const duplicate = summaries.filter(item => item.status === 'duplicate').length;
    if (createdBooks.length && !failed && !duplicate && !pending.length) setImportModalOpen(false);
    if (summaries.length && !(summaries.length===1 && summaries[0].wordOption)) showToast(`Đã nhập ${createdBooks.length} sách · ${duplicate} trùng · ${failed} chưa nhập`);
    } finally { importLock.current = false; setImporting(false); }
  }, [books.length, batchItems, refreshDiagnostics, showToast, updatePrefs]);

  const removePersonal=async(id:string,erase:boolean)=>{
    const book=books.find(b=>b.id===id);
    if(!book||importLock.current)return;
    if(!window.confirm((erase?'Xóa hồ sơ, nội dung, tiến độ và dấu trang của ':'Gỡ nội dung trên máy, giữ hồ sơ, tiến độ và dấu trang của ')+book.title+'?'))return;
    try{
      await storageAdapter.removePersonalBook(id,erase);
      closeAllModals();
      setBooks(await storageAdapter.getAllBooks());
      if(prefs.deskBookId===id)updatePrefs({deskBookId:null});
      await refreshDiagnostics();
      showToast(erase?'Đã xóa hồ sơ':'Đã gỡ nội dung. Nhập lại đúng tệp để đọc tiếp.');
    }catch{showToast('Không thể thay đổi tủ sách.');}
  };
  const exportBackupFile = useCallback(async (includeSources=false) => {
    try{await triggerBackupJsonDownload(prefs,includeSources);}
    catch(e){showToast(e instanceof Error?e.message:'Không thể xuất bản sao');return;}
    showToast('Đã xuất bản sao .kvbackup.json');
  }, [prefs, showToast]);

  const importMergeBackupFile = useCallback(async (file: File) => {
    try {
      const res = await parseAndMergeBackupFile(file);
      if (!res) return showToast('Đã hủy khôi phục');
      setBooks(res.books);
      if (res.preferences) setPrefs(res.preferences);
      await refreshDiagnostics();
      showToast(`Đã gộp bản sao và cập nhật ${res.mergedCount} ấn bản`);
    } catch {
      showToast('Không thể đọc tệp sao lưu đã chọn');
    }
  }, [refreshDiagnostics, showToast]);

  if (!ready) return toastMessage ? <p role="alert">{toastMessage}</p> : null;
  return (
    <LibraryContext.Provider value={{
      ready, books, prefs, effectiveLighting, diagnostics, page, shelfFilter,
      paletteMenuOpen, optionsMenuOpen, landMenuOpen, anyModalOpen,
      dossierBookId, dossierOriginRect, dossierChapters, seriesModalName, profileModalOpen,
      importModalOpen, spotlightOpen, spotlightQuery, batchItems, importStep, importing, toastMessage, showToast,
      setPage, setLighting, toggleLightingAuto, cycleLighting, setWeather, cycleWeather,
      setLandscapeMode, cycleLandscapeMode, setShelfFilter, setSortBy, setViewMode,
      toggleGroupSeries, setDeskBookId,
      setPaletteMenuOpen, setOptionsMenuOpen, setLandMenuOpen, closePopovers,
      openDossier, closeDossier, setBookBinding, openSeriesModal, closeSeriesModal,
      setProfileModalOpen, setImportModalOpen, setSpotlightOpen, setSpotlightQuery, closeAllModals,
      togglePinBook, cleanDirtyBook, saveCatalogBook,
      applyRealCoverImage, removePersonal,cancelImport:()=>abortImport.current?.abort(), ingestFiles, exportBackupFile, importMergeBackupFile, findBookById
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
