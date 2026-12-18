import React, { useEffect, useState } from 'react';
import { MobileLiquidDock, TopLiquidNav } from './components/layout/NavigationShell';
import { OverlayPortals } from './components/modals/OverlayPortals';
import { DiscoverPage } from './components/pages/DiscoverPage';
import { SourcesHubPage } from './components/pages/SourcesHubPage';
import { LibraryShowcase } from './components/shelf/LibraryShowcase';
import { SanctuaryHero } from './components/shelf/SanctuaryHero';
import { LibraryProvider, useLibrary } from './store/LibraryContext';
import { ReaderProvider, useReader } from './reader/ReaderContext';
import { usePwaNotice } from './pwa/usePwaNotice';

const motionKey = 'keyv.animate';

function readBackgroundMotion() {
  try {
    return localStorage.getItem(motionKey) !== 'no';
  } catch {
    return true;
  }
}

const QuietGalleryShell: React.FC = () => {
  const { active: reading } = useReader();
  const notice = usePwaNotice();
  const {
    page,
    toastMessage,
    paletteMenuOpen,
    optionsMenuOpen,
    landMenuOpen,
    closePopovers,
    closeAllModals,
    setSpotlightOpen,
    ingestFiles
  } = useLibrary();

  const [windowDragging, setWindowDragging] = useState(false);
  const [backgroundMotion, setBackgroundMotion] = useState(readBackgroundMotion);

  function changeBackgroundMotion(enabled: boolean) {
    setBackgroundMotion(enabled);
    try {
      localStorage.setItem(motionKey, enabled ? 'yes' : 'no');
    } catch {
      // The setting still applies for this session when storage is unavailable.
    }
  }

  useEffect(() => {
    const syncMotion = (event: StorageEvent) => {
      if (event.key === motionKey || event.key === null) setBackgroundMotion(readBackgroundMotion());
    };
    window.addEventListener('storage', syncMotion);
    return () => window.removeEventListener('storage', syncMotion);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const glass = target?.closest?.('.pure-liquid-glass') as HTMLElement | null;
      if (!glass) return;
      const r = glass.getBoundingClientRect();
      glass.style.setProperty('--lx', `${(e.clientX - r.left).toFixed(0)}px`);
      glass.style.setProperty('--ly', `${(e.clientY - r.top).toFixed(0)}px`);
    };
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => document.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (reading || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') {
        if (paletteMenuOpen || optionsMenuOpen || landMenuOpen) {
          closePopovers();
        } else {
          closeAllModals();
        }
        return;
      }
      if (document.querySelector('#overlay-root [aria-modal="true"]')) return;
      const activeEl = document.activeElement as HTMLElement | null;
      const activeTag = activeEl?.tagName;
      if (
        (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) &&
        activeTag !== 'INPUT' &&
        activeTag !== 'TEXTAREA' &&
        activeTag !== 'SELECT' &&
        !activeEl?.isContentEditable
      ) {
        e.preventDefault();
        setSpotlightOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [closeAllModals, closePopovers, landMenuOpen, optionsMenuOpen, paletteMenuOpen, setSpotlightOpen, reading]);

  useEffect(() => {
    let dragDepth = 0;
    const hasFiles = (e: DragEvent) =>
      Array.from(e.dataTransfer?.types || []).includes('Files');

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (reading) return;
      dragDepth += 1;
      setWindowDragging(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
    };
    const onDragLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setWindowDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      setWindowDragging(false);
      if (reading) return;
      if (e.target instanceof Element && e.target.closest(".drop-hub")) return;
      if (e.dataTransfer?.files?.length) {
        ingestFiles(e.dataTransfer.files);
      }
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [ingestFiles, reading]);

  return (
    <div id="library-shell" data-page={page} aria-hidden={reading || undefined}>
      <TopLiquidNav backgroundMotion={backgroundMotion} onMotionChange={changeBackgroundMotion} />

      <div id="collection-viewport">
      {page === 'shelf'  && (
        <main className="gallery-container">
          <SanctuaryHero backgroundMotion={backgroundMotion}>{notice}</SanctuaryHero>
          <LibraryShowcase />
        </main>
      )}
      {page === 'discover' && <DiscoverPage />}
      {page === 'sources' && <SourcesHubPage />}

      </div>
      <MobileLiquidDock />
      <OverlayPortals />

      {windowDragging && (
        <div className="global-drop-veil" aria-hidden="true">
          <div className="global-drop-card">
            <strong>Thả tệp hoặc thư mục sách vào đây</strong>
            <span>Thêm tối đa 16 tệp mỗi lần vào tủ trên thiết bị</span>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="kv-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <LibraryProvider>
    <ReaderProvider><QuietGalleryShell /></ReaderProvider>
  </LibraryProvider>
);

export default App;
