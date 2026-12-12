import React, { useEffect, useRef } from 'react';
import {
  classifyBookLandscape,
  getAutoLightingByClock,
  LANDSCAPE_ORDER,
  LANDSCAPE_PRESETS,
  LIGHTING_ORDER,
  LIGHTING_PRESETS,
  WEATHER_ORDER,
  WEATHER_PRESETS
} from '../../shaders/atmosphereConfigs';
import { useLibrary } from '../../store/LibraryContext';
import { Icon } from '../common/Icons';

interface TopLiquidNavProps {
  backgroundMotion: boolean;
  onMotionChange: (enabled: boolean) => void;
}

export const TopLiquidNav: React.FC<TopLiquidNavProps> = ({ backgroundMotion, onMotionChange }) => {
  const {
    books,
    prefs,
    page,
    paletteMenuOpen,
    setPage,
    setLighting,
    toggleLightingAuto,
    setWeather,
    setLandscapeMode,
    setPaletteMenuOpen,
    closePopovers,
    setImportModalOpen,
    setSpotlightOpen,
    setProfileModalOpen,
    findBookById
  } = useLibrary();

  const popoverWrapRef = useRef<HTMLDivElement | null>(null);
  const dirtyCount = books.filter((b) => b.dirty).length;

  const activeBook = findBookById(prefs.deskBookId) || null;
  const detectedLand = classifyBookLandscape(activeBook);
  const effectiveLighting = prefs.lightingAuto
    ? getAutoLightingByClock()
    : (prefs.lighting || 'sunset');
  const activeLightSpec = LIGHTING_PRESETS[effectiveLighting] || LIGHTING_PRESETS.sunset;
  const activeWeatherSpec = WEATHER_PRESETS[prefs.weather || 'rain'] || WEATHER_PRESETS.rain;

  useEffect(() => {
    if (!paletteMenuOpen) return;
    const onDocDown = (e: PointerEvent) => {
      if (popoverWrapRef.current && !popoverWrapRef.current.contains(e.target as Node)) {
        setPaletteMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [paletteMenuOpen, setPaletteMenuOpen]);

  return (
    <header className="top-nav-shell">
      <div className="brand-cluster">
        <button
          type="button"
          className="pure-liquid-glass brand-mark-btn"
          onClick={() => setPage('shelf')}
          title="KeyV v2 — Không gian ấn bản cá nhân"
        >
          <span className="brand-dot-emblem">
            <Icon name="key" size={13} />
          </span>
          <span className="brand-serif-name">KeyV</span>
        </button>
      </div>

      <nav
        className="pure-liquid-glass center-nav-capsule"
        aria-label="Điều hướng không gian chính"
      >
        <button
          type="button"
          className={`nav-pill-tab ${page === 'shelf' ? 'active' : ''}`}
          onClick={() => setPage('shelf')}
        >
          <Icon name="shelf" />
          <span>Kệ sách</span>
        </button>
        <button
          type="button"
          className={`nav-pill-tab ${page === 'discover' ? 'active' : ''}`}
          onClick={() => setPage('discover')}
        >
          <Icon name="compass" />
          <span>Khám phá</span>
        </button>
        <button
          type="button"
          className={`nav-pill-tab ${page === 'sources' ? 'active' : ''}`}
          onClick={() => setPage('sources')}
        >
          <Icon name="folder" />
          <span>Nguồn &amp; Tệp</span>
          {dirtyCount > 0 && <span className="nav-dirty-pip" title={`${dirtyCount} tệp cần lọc rác`} />}
        </button>
      </nav>

      <div className="right-util-cluster" ref={popoverWrapRef}>
        <div className="pure-liquid-glass util-capsule">
          <button
            type="button"
            className="util-circle-btn util-quick-add-btn"
            onClick={() => {
              closePopovers();
              setImportModalOpen(true);
            }}
            title="Nhập nhanh tệp hoặc thư mục sách"
            aria-label="Nhập nhanh"
          >
            <Icon name="plus" size={15.5} />
          </button>

          <button
            type="button"
            className="util-circle-btn"
            onClick={() => {
              closePopovers();
              setSpotlightOpen(true);
            }}
            title="Tìm kiếm nhanh (/ hoặc ⌘K)"
            aria-label="Tìm kiếm"
          >
            <Icon name="search" size={15.5} />
          </button>

          <button
            type="button"
            className={`theme-nav-chip-btn ${paletteMenuOpen ? 'active' : ''}`}
            onClick={() => {
              const next = !paletteMenuOpen;
              closePopovers();
              setPaletteMenuOpen(next);
            }}
            title="Tùy chỉnh chuyển động nền, ánh sáng, thời tiết và phong cảnh"
            aria-expanded={paletteMenuOpen}
            aria-haspopup="dialog"
            aria-label="Không gian"
          >
            <span
              className="theme-orb-nav-indicator"
              style={{ background: activeLightSpec.orbCss }}
            />
            <span className="mobile-theme-chip-lbl">
              {page === 'shelf'
                ? `${activeLightSpec.shortLabel} · ${activeWeatherSpec.shortLabel}`
                : activeLightSpec.shortLabel}
            </span>
          </button>

          <button
            type="button"
            className="profile-chip-btn"
            onClick={() => {
              closePopovers();
              setProfileModalOpen(true);
            }}
            title="Hồ sơ độc giả, IndexedDB v2 & Sao lưu"
          >
            <span className="avatar-circle">
              {prefs.profileSignedIn ? 'KV' : <Icon name="user" size={13} />}
              <span className="online-pip" />
            </span>
            <span className="prof-txt">{prefs.profileSignedIn ? 'Đã nối' : 'Hồ sơ'}</span>
          </button>
        </div>

        {paletteMenuOpen && (
          <div className="water-bezel-popover top-theme-popover" role="dialog" aria-label="Tùy chỉnh Không gian Kính Toàn Cảnh">
            <div className="water-bezel-popover-core">
              <div className="popover-head-row">
                <strong>Không Gian Kính Toàn Cảnh</strong>
                <span>WebGL 2-Pass</span>
              </div>

              <button
                type="button"
                className="background-motion-switch"
                role="switch"
                aria-label="Chuyển động nền"
                aria-checked={backgroundMotion}
                onClick={() => onMotionChange(!backgroundMotion)}
              >
                <span>Chuyển động nền</span>
                <span className="motion-status" aria-hidden="true">{backgroundMotion ? 'Bật' : 'Tắt'}</span>
                <span className="motion-track" aria-hidden="true" />
              </button>
              {backgroundMotion && (
                <span className="motion-system-note" role="status">
                  Nền đang đứng yên theo cài đặt giảm chuyển động của thiết bị.
                </span>
              )}

              <div className="popover-sub-label">1. Kiểu ánh sáng &amp; nền bảo tàng</div>
              <div className="palette-list-stack">
                {LIGHTING_ORDER.map((lid) => {
                  const spec = LIGHTING_PRESETS[lid];
                  const isAct = !prefs.lightingAuto && effectiveLighting === lid;
                  return (
                    <button
                      key={lid}
                      type="button"
                      className={`palette-row-btn ${isAct ? 'active' : ''}`}
                      onClick={() => setLighting(lid)}
                    >
                      <div className="palette-row-left">
                        <span
                          className="pal-preview-circle"
                          style={{ background: spec.orbCss }}
                        />
                        <div className="palette-row-texts">
                          <div className="pal-name">{spec.label}</div>
                          <div className="pal-desc">{spec.desc}</div>
                        </div>
                      </div>
                      {isAct && <span className="pal-check">✓</span>}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className={`popover-mini-chip ${prefs.lightingAuto ? 'active' : ''}`}
                onClick={toggleLightingAuto}
              >
                {prefs.lightingAuto ? '✓ Đang tự chuyển ánh sáng theo giờ thực' : 'Tự động đổi ánh sáng theo giờ thực'}
              </button>

              {page === 'shelf' && (
                <>
                  <div className="popover-sub-label">2. Kiểu thời tiết trên kính</div>
                  <div className="popover-chip-grid three-cols">
                    {WEATHER_ORDER.map((wid) => {
                      const wSpec = WEATHER_PRESETS[wid];
                      const isAct = (prefs.weather || 'rain') === wid;
                      return (
                        <button
                          key={wid}
                          type="button"
                          className={`popover-mini-chip ${isAct ? 'active' : ''}`}
                          onClick={() => setWeather(wid)}
                        >
                          {wSpec.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <div className="popover-sub-label">3. Kiểu phong cảnh ngoài vách kính</div>
                  <button
                    type="button"
                    className={`popover-mini-chip ${(!prefs.landscapeMode || prefs.landscapeMode === 'auto') ? 'active' : ''}`}
                    onClick={() => setLandscapeMode('auto')}
                  >
                    {(!prefs.landscapeMode || prefs.landscapeMode === 'auto')
                      ? `✓ Tự động theo sách (${LANDSCAPE_PRESETS[detectedLand].shortLabel})`
                      : `Tự động theo sách (${LANDSCAPE_PRESETS[detectedLand].shortLabel})`}
                  </button>
                  <div className="popover-chip-grid two-cols">
                    {LANDSCAPE_ORDER.map((lid) => {
                      const lSpec = LANDSCAPE_PRESETS[lid];
                      const isAct = prefs.landscapeMode === lid;
                      return (
                        <button
                          key={lid}
                          type="button"
                          className={`popover-mini-chip ${isAct ? 'active' : ''}`}
                          onClick={() => setLandscapeMode(lid)}
                          title={lSpec.genreHint}
                        >
                          {lSpec.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export const MobileLiquidDock: React.FC = () => {
  const { books, page, setPage } = useLibrary();
  const dirtyCount = books.filter((b) => b.dirty).length;

  return (
    <nav className="mobile-bottom-dock" aria-label="Điều hướng di động">
      <div className="pure-liquid-glass dock-glass-capsule">
        <button
          type="button"
          className={`dock-item-btn ${page === 'shelf' ? 'active' : ''}`}
          onClick={() => setPage('shelf')}
        >
          <Icon name="shelf" />
          <span>Kệ sách</span>
        </button>
        <button
          type="button"
          className={`dock-item-btn ${page === 'discover' ? 'active' : ''}`}
          onClick={() => setPage('discover')}
        >
          <Icon name="compass" />
          <span>Khám phá</span>
        </button>
        <button
          type="button"
          className={`dock-item-btn ${page === 'sources' ? 'active' : ''}`}
          onClick={() => setPage('sources')}
        >
          <Icon name="folder" />
          <span>Nguồn</span>
          {dirtyCount > 0 && <span className="nav-dirty-pip" />}
        </button>
      </div>
    </nav>
  );
};
