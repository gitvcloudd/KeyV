import React, { useCallback, useEffect, useMemo, useState, useLayoutEffect, useRef } from 'react';
import { BOOK_PALETTES } from '../../data/catalog';
import { classifyBookLandscape, getAutoLightingByClock, LIGHTING_PRESETS } from '../../shaders/atmosphereConfigs';
import { useLibrary } from '../../store/LibraryContext';
import { useReader } from '../../reader/ReaderContext';
import { LandscapeId, LightingPresetId } from '../../types/keyv';
import { getShortSpineTitle, inferDefaultBinding, traySpineHeightDesktop, traySpineHeightMobile, traySpineHeightPortraitPc } from '../../utils/bookFormatting';
import { getPersonaBookPool,  } from '../../utils/seriesGrouping';
import { BookCuboid3D } from '../books/BookObjects';
import { EditorialDraftingMotif } from './EditorialDraftingMotif';
import { HeroEditorialCopy } from './HeroEditorialCopy';
import { HeroWayfindingBridge } from './HeroWayfindingBridge';

import { useHomeBooks } from './useHomeBooks';
import '../../styles/home.css';
import '../../styles/atelier.css';
import {useBookFlight} from './useBookFlight';

export const SanctuaryHero: React.FC = () => {
  const { active: reading, openReader } = useReader();
  const {
    books, prefs, anyModalOpen, landMenuOpen, setLandMenuOpen, closePopovers,
    setLighting, toggleLightingAuto, setWeather, setLandscapeMode,
    openDossier
  } = useLibrary();

  const [vw, setVw] = useState<number>(() => (typeof window !== 'undefined' ? window.innerWidth : 1440));
  const [autoLightTick, setAutoLightTick] = useState<LightingPresetId>(getAutoLightingByClock);


  useEffect(() => {
    const resize = () => setVw(window.innerWidth);
    window.addEventListener('resize',resize);
    return () => window.removeEventListener('resize',resize);
  }, []);
  const railRef = useRef<HTMLDivElement>(null);
  const [slots,setSlots] = useState(6);
  useLayoutEffect(() => {
    const rail = railRef.current!;
    const measure = () => {
      const style = getComputedStyle(rail);
      const spine = Math.max(44, Math.min(52, 44 + (rail.clientWidth - 660) / 55));
      rail.style.setProperty('--spine-width',spine+'px');
      const pitch = spine + parseFloat(style.columnGap);
      // Two 8px bookends, outer margins, end gaps and a glass lip on each side.
      const reserve = 30;
      setSlots(Math.max(1, Math.floor((rail.clientWidth - reserve) / pitch)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(rail);
    window.addEventListener('resize',measure);
    return () => {observer.disconnect(); window.removeEventListener('resize',measure);};
  }, []);
  const {trayBooks, latest, selected: editorialBook, entry, choose} = useHomeBooks(books,prefs.persona,slots,reading);
  const select=useBookFlight(railRef,editorialBook?.id,choose,anyModalOpen||reading);
  const [still,setStill]=useState(()=>{try{return localStorage.getItem('keyv.animate')!=='yes'}catch{return true}});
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

  const restingSpinePx = vw < 360 ? 40 : vw <= 640 ? 41 : vw <= 1080 ? 38 : Math.min(44, Math.max(36, Math.round(vw * 0.0285)));
  const activeAuraColor = editorialBook ? (BOOK_PALETTES[editorialBook.pal] || BOOK_PALETTES.fjord).bg : '#1D3557';

  const effectiveLighting: LightingPresetId = prefs.lightingAuto ? autoLightTick : (prefs.lighting || 'sunset');
  const activeLightSpec = LIGHTING_PRESETS[effectiveLighting] || LIGHTING_PRESETS.sunset;
  const detectedLandscape: LandscapeId = classifyBookLandscape(editorialBook ?? null);
  const effectiveLandscape: LandscapeId =
    !prefs.landscapeMode || prefs.landscapeMode === 'auto' ? detectedLandscape : prefs.landscapeMode;

  return (
    <section
      className="open-sanctuary-hero home-trial" data-light={effectiveLighting}
      style={{
        '--book-aura': activeAuraColor,
        '--shadow-dx': `${activeLightSpec.shadowDx}px`,
        '--spine-grad-dir': activeLightSpec.lightFromRight ? '-90deg' : '90deg'
      } as React.CSSProperties}
      aria-label="Không gian đọc hiện tại"
    >
      <EditorialDraftingMotif
        still={still}
        lighting={effectiveLighting}
        weather={prefs.weather || 'rain'}
        landscape={effectiveLandscape}
        paused={anyModalOpen || reading}
      />

      <div className="open-sanctuary-triad">

        <div className="home-resume">{latest && <button onClick={()=>openReader(latest.id,{mode:'resume'})}>Đọc tiếp · {latest.title}</button>}</div>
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
                  <BookCuboid3D book={resolvedPlacedBook} spinePx={restingSpinePx} />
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
          <div className="rail-tools">
            <span>Khay đọc nhanh · {trayBooks.length}</span>
            <button className="scenery" aria-pressed={!still} onClick={()=>{
              try{localStorage.setItem('keyv.animate',still?'yes':'no')}catch{}
              setStill(!still)
            }}>{still?'▷  Bật chuyển động nền':'Ⅱ  Dừng chuyển động nền'}</button>
          </div>
          <div className="crystal-shelf-unit">
            <div className="rail-spines-stage" ref={railRef}>
              <span className="crystal-bookend left" aria-hidden="true" />
              {trayBooks.map((b) => {
                const p = BOOK_PALETTES[b.pal] || BOOK_PALETTES.fjord;
                const selected = resolvedPlacedBook?.id === b.id;
                const isPorcelain = !b.autoSpineTheme && b.coverStyle === 'scholar-folio';
                const styleVars = {
                  '--th': `${traySpineHeightDesktop(b)}px`,
                  '--thp': `${traySpineHeightPortraitPc(b)}px`,
                  '--thm': `${traySpineHeightMobile(b)}px`,
                  '--sp-bg': b.autoSpineTheme ? b.autoSpineTheme.bgCss : p.bg,
                  '--sp-fg': b.autoSpineTheme ? b.autoSpineTheme.fg : p.fg
                } as React.CSSProperties;

                return (
                  <button
                    key={b.id}
                    aria-pressed={selected} aria-label={b.title}
                    type="button"
                    className={`tray-spine-btn ${selected ? 'is-selected' : ''}`}
                    style={styleVars}
                    onClick={() => select(selected ? null : b.id)}
                    title={selected?'Cất về kệ · '+b.title:b.title}
                  >
                    <span className={`tray-spine-body binding-${inferDefaultBinding(b)} ${isPorcelain ? 'style-porcelain' : ''}`}>
                      <span className="ts-title">{getShortSpineTitle(b)}</span>
                      <span className="ts-ornament-dot" />
                    </span>
                  {selected && <span className="return-mark" aria-hidden="true">↩</span>}
                  </button>
                );
              })}
              <span className="crystal-bookend right" aria-hidden="true" />
            </div>
            <div className="crystal-glass-ledge" />
          </div>
        </div>

      </div>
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
