/// <reference types="vite/client" />
import React, { useCallback, useEffect, useMemo, useState, useLayoutEffect, useRef } from 'react';
import { BOOK_PALETTES } from '../../data/catalog';
import { classifyBookLandscape, getAutoLightingByClock, LIGHTING_PRESETS } from '../../shaders/atmosphereConfigs';
import { useLibrary } from '../../store/LibraryContext';
import { useReader } from '../../reader/ReaderContext';
import { LandscapeId, LightingPresetId } from '../../types/keyv';
import { traySpineHeightDesktop, traySpineHeightMobile, traySpineHeightPortraitPc } from '../../utils/bookFormatting';
import { getPersonaBookPool,  } from '../../utils/seriesGrouping';
import { BookCuboid3D, bookDepthRatio } from '../books/BookObjects';
import { EditorialDraftingMotif } from './EditorialDraftingMotif';
import { HeroEditorialCopy } from './HeroEditorialCopy';
import { HeroWayfindingBridge } from './HeroWayfindingBridge';

import { useHomeBooks } from './useHomeBooks';
import '../../styles/home.css';
import '../../styles/atelier.css';
import '../../styles/physical-shelf.css';
import {useBookFlight} from './useBookFlight';

import { ShelfTrial } from './ShelfTrial';

const compareShelves = import.meta.env.MODE === 'shelf';

function clearShelfPress(event: React.SyntheticEvent<HTMLButtonElement>) {
  delete event.currentTarget.dataset.touchPressed;
}

export const SanctuaryHero: React.FC<{ backgroundMotion: boolean; children?: React.ReactNode }> = ({ backgroundMotion, children }) => {
  const { active: reading, openReader } = useReader();
  const {
    books, prefs, anyModalOpen, landMenuOpen, setLandMenuOpen, closePopovers,
    setLighting, toggleLightingAuto, setWeather, setLandscapeMode,
    openDossier
  } = useLibrary();

  const [autoLightTick, setAutoLightTick] = useState<LightingPresetId>(getAutoLightingByClock);

  const railRef = useRef<HTMLDivElement>(null);
  const [slots,setSlots] = useState(compareShelves ? 23 : 6);
  useLayoutEffect(() => {
    if (compareShelves) return;
    const rail = railRef.current!;
    const measure = () => {
      const style = getComputedStyle(rail);
      const spine = Math.max(44, Math.min(52, 44 + (rail.clientWidth - 660) / 55));
      rail.style.setProperty('--spine-width',spine+'px');
      const pitch = spine + parseFloat(style.columnGap);
      // Two 8px bookends, outer margins, end gaps and a glass lip on each side.
      const reserve = 30;
      setSlots(Math.max(11, Math.floor((rail.clientWidth - reserve) / pitch)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    window.addEventListener('resize',measure);
    return () => {observer.disconnect(); window.removeEventListener('resize',measure);};
  }, []);
  const {trayBooks, latest, selected: editorialBook, entry, choose} = useHomeBooks(books,prefs.persona,slots,reading);
  const select=useBookFlight(railRef,editorialBook?.id,choose,anyModalOpen||reading);
  const resolvedPlacedBook = editorialBook;
  const handleOpenLecternDossier = (id:string) => openDossier(id);
  const totalPoolCount = useMemo(() => getPersonaBookPool(books, prefs.persona).length, [books, prefs.persona]);

  useEffect(() => {
    if (!prefs.lightingAuto) return;
    setAutoLightTick(getAutoLightingByClock());
    const id = window.setInterval(() => setAutoLightTick(getAutoLightingByClock()), 60000);
    return () => window.clearInterval(id);
  }, [prefs.lightingAuto]);

  const handleScrollToArchive = useCallback(() => {
    const el = document.getElementById('library-archive-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const activeAuraColor = editorialBook ? (BOOK_PALETTES[editorialBook.pal] || BOOK_PALETTES.fjord).bg : '#1D3557';

  const effectiveLighting: LightingPresetId = prefs.lightingAuto ? autoLightTick : (prefs.lighting || 'sunset');
  const activeLightSpec = LIGHTING_PRESETS[effectiveLighting] || LIGHTING_PRESETS.sunset;
  const detectedLandscape: LandscapeId = classifyBookLandscape(editorialBook ?? null);
  const effectiveLandscape: LandscapeId =
    !prefs.landscapeMode || prefs.landscapeMode === 'auto' ? detectedLandscape : prefs.landscapeMode;

  return (
    <section
      className="open-sanctuary-hero home-trial" data-shelf-trial={compareShelves || undefined} data-light={effectiveLighting}
      style={{
        '--book-aura': activeAuraColor,
        '--shadow-dx': `${activeLightSpec.shadowDx}px`,
        '--spine-grad-dir': activeLightSpec.lightFromRight ? '-90deg' : '90deg'
      } as React.CSSProperties}
      aria-label="Không gian đọc hiện tại"
    >
      <EditorialDraftingMotif
        still={!backgroundMotion}
        lighting={effectiveLighting}
        weather={prefs.weather || 'rain'}
        landscape={effectiveLandscape}
        paused={anyModalOpen || reading}
      />

      {children}
      {compareShelves ? (
        <ShelfTrial books={trayBooks} selected={editorialBook} choose={choose}
          active={!anyModalOpen && !reading} motion={backgroundMotion}
          onInfo={openDossier}>
          <HeroEditorialCopy book={editorialBook} entry={entry} empty={!trayBooks.length}
            onRead={()=> editorialBook && openReader(editorialBook.id,{mode:entry?.progress?'resume':'start'})}
            onInfo={()=> editorialBook && openDossier(editorialBook.id)} />
          {latest && latest.id !== editorialBook?.id && (
            <button className="kv-resume" onClick={()=>openReader(latest.id,{mode:'resume'})}>
              Đọc tiếp · {latest.title}
            </button>
          )}
        </ShelfTrial>
      ) : <div className="open-sanctuary-triad">

        <div className="home-resume" data-current={Boolean(latest && latest.id === resolvedPlacedBook?.id)}>
          {latest && <button onClick={()=>openReader(latest.id,{mode:'resume'})}>Đọc tiếp · {latest.title}</button>}
        </div>
        <div className="sanctuary-showcase-field">
          <div className="lectern-pedestal-stage">
            <div className="lectern-floor-shadow" />
            <div className="tilted-acrylic-easel">
              <div className={`easel-contact-shadow ${!resolvedPlacedBook ? 'is-hidden' : ''}`} />
              <div className={`lectern-empty-cue ${resolvedPlacedBook ? 'is-hidden' : ''}`}>Giá pha lê</div>
              <div className="easel-front-lip" />
            </div>

            <div className="lectern-book-anchor">
              {resolvedPlacedBook && (
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Xem hồ sơ ấn bản ${resolvedPlacedBook.title}`}
                  key={resolvedPlacedBook.id} className="lectern-resting-cuboid" data-book-id={resolvedPlacedBook.id}
                  onClick={() => handleOpenLecternDossier(resolvedPlacedBook.id)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpenLecternDossier(resolvedPlacedBook.id); } }}
                  title="Chạm để xem Hồ sơ chi tiết ấn bản"
                >
                  <BookCuboid3D book={resolvedPlacedBook} />
                </div>
              )}
            </div>
          </div>

          <div className="showcase-editorial-copy" aria-live="polite">

            <HeroEditorialCopy book={editorialBook} entry={entry} empty={!trayBooks.length}
              onRead={()=> editorialBook && openReader(editorialBook.id,{mode:entry?.progress?'resume':'start'})}
              onReturn={()=>select(null)} onInfo={()=> editorialBook && openDossier(editorialBook.id)} />
          </div>
        </div>
        <div className="sanctuary-rail-field">
          <div className="rail-caption">Khay đọc nhanh · {trayBooks.length}</div>
          <div className="crystal-shelf-unit">
            <div className="rail-spines-stage" ref={railRef} role="group" aria-label="Khay đọc nhanh">
              <div className="shelf-track">
              <span className="crystal-bookend left" aria-hidden="true" />
              {trayBooks.map((b) => {
                const selected = resolvedPlacedBook?.id === b.id;
                const styleVars = {
                  '--th': `${traySpineHeightDesktop(b)}px`,
                  '--thp': `${traySpineHeightPortraitPc(b)}px`,
                  '--thm': `${traySpineHeightMobile(b)}px`,
                  '--book-depth-ratio': bookDepthRatio(b)
                } as React.CSSProperties;

                return (
                  <button
                    key={b.id} data-book-id={b.id}
                    aria-pressed={selected} aria-label={b.title}
                    type="button"
                    className={`tray-spine-btn ${selected ? 'is-selected' : ''}`}
                    style={styleVars}
                    onPointerDown={event => {
                      if (event.pointerType === 'touch' && event.isPrimary) {
                        event.currentTarget.dataset.touchPressed = '';
                      }
                    }}
                    onPointerUp={clearShelfPress}
                    onPointerCancel={clearShelfPress}
                    onLostPointerCapture={clearShelfPress}
                    onContextMenu={clearShelfPress}
                    onClick={() => select(selected ? null : b.id)}
                    title={selected?'Cất về kệ · '+b.title:b.title}
                  >
                    <span className="shelf-book-anchor" aria-hidden="true">
                      <span className="shelf-book-pose"><BookCuboid3D book={b} /></span>
                    </span>
                  {selected && <span className="return-mark" aria-hidden="true">↩︎</span>}
                  </button>
                );
              })}
              <span className="crystal-bookend right" aria-hidden="true" />
              </div>
            </div>
            <div className="crystal-glass-ledge" />
          </div>
        </div>

      </div>}
      <HeroWayfindingBridge
        totalBooks={totalPoolCount}
        effectiveLighting={effectiveLighting}
        lightingAuto={Boolean(prefs.lightingAuto)}
        weather={prefs.weather || 'rain'}
        landscapeMode={prefs.landscapeMode || 'auto'}
        detectedLandscape={detectedLandscape}
        effectiveLandscape={effectiveLandscape}
        landMenuOpen={landMenuOpen}
        setLandMenuOpen={setLandMenuOpen}
        closeOtherPopovers={closePopovers}
        onSelectLighting={setLighting}
        onToggleLightingAuto={toggleLightingAuto}
        onSelectWeather={setWeather}
        onSelectLandscapeMode={setLandscapeMode}
        onScrollToArchive={handleScrollToArchive}
      />

    </section>
  );
};
