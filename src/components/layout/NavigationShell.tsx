import { shelfWheelEnabled, setShelfWheel } from '../shelf/wheelPreference';
import React, { useEffect, useRef } from 'react';
import {
  LANDSCAPE_ORDER,
  LANDSCAPE_PRESETS,
  LIGHTING_PRESETS,
  WEATHER_ORDER,
  WEATHER_PRESETS
} from '../../shaders/atmosphereConfigs';
import { useLibrary } from '../../store/LibraryContext';
import { LightDial } from './LightDial';
import { LandscapeMode } from '../../types/keyv';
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
    effectiveLighting,
    setWeather,
    setLandscapeMode,
    setPaletteMenuOpen,
    closePopovers,
    setImportModalOpen,
    setSpotlightOpen,
    setProfileModalOpen
  } = useLibrary();

  const popoverWrapRef = useRef<HTMLDivElement | null>(null);
  const [wheelBooks, setWheelBooks] = React.useState(shelfWheelEnabled);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const viewport = document.getElementById('collection-viewport');
    const update = () => {
      const offset = window.scrollY || viewport?.scrollTop || 0;
      const bar = header.current;
      if (!bar) return;
      const blend = Math.min(1, Math.max(0, offset / 108));
      const value = String(Math.round(blend * 40) / 40);
      if (bar.style.getPropertyValue('--bar-fill') !== value) bar.style.setProperty('--bar-fill', value);

    };
    update();
    window.addEventListener('scroll', update, {passive: true});
    viewport?.addEventListener('scroll', update, {passive: true});
    return () => {
      window.removeEventListener('scroll', update);
      viewport?.removeEventListener('scroll', update);
    };
  }, [page]);
  const dirtyCount = books.filter((b) => b.dirty).length;

  const activeLightSpec = LIGHTING_PRESETS[effectiveLighting] || LIGHTING_PRESETS.sunset;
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
    <header className="top-nav-shell" ref={header}>
      <div className="brand-cluster">
        <button
          type="button"
          className="pure-liquid-glass brand-mark-btn"
          aria-current={page === 'shelf' ? 'page' : undefined}
          onClick={() => setPage('shelf')}
          title="KeyV · Trang chủ"
        >
          <span className="brand-dot-emblem">
            <svg width="27" height="25" viewBox="0 0 28 24" fill="currentColor" aria-hidden="true">
              <path d="M1 3Q7 2 13 6V22Q7 18 1 19Z M27 3Q21 2 15 6V22Q21 18 27 19Z"/>
              <path d="M15 4Q18 1 23 0L22 2Q18 3 15 5Z"/>
            </svg>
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
          aria-current={page === 'shelf' ? 'page' : undefined}
          onClick={() => setPage('shelf')}
        >
          <Icon name="home" />
          <span>Trang chủ</span>
        </button>
        <button
          type="button"
          className={`nav-pill-tab ${page === 'discover' ? 'active' : ''}`}
          aria-current={page === 'discover' ? 'page' : undefined}
          onClick={() => setPage('discover')}
        >
          <Icon name="shelf" />
          <span>Kho sách</span>
        </button>
        <button
          type="button"
          className={`nav-pill-tab ${page === 'sources' ? 'active' : ''}`}
          aria-label="Nguồn & Tệp"
          aria-current={page === 'sources' ? 'page' : undefined}
          onClick={() => setPage('sources')}
        >
          <Icon name="folder" />
          <span>Nguồn &amp; Tệp</span>
          {dirtyCount > 0 && <span className="nav-dirty-pip" title={`${dirtyCount} tệp cần kiểm tra`} />}
        </button>
      </nav>

      <div className="right-util-cluster" ref={popoverWrapRef}>
        <div className="pure-liquid-glass util-capsule">
          <button
            type="button"
            className="util-circle-btn header-search"
            onClick={() => {
              closePopovers();
              setSpotlightOpen(true);
            }}
            title="Tìm kiếm nhanh (/ hoặc ⌘K)"
            aria-label="Tìm kiếm"
          >
            <Icon name="search" size={15.5} />
            <span className="search-caption">{page === 'discover' ? 'Tìm tất cả' : 'Tìm sách'}</span>
            <kbd aria-hidden="true">/</kbd>
          </button>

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
              Không gian
            </span>
          </button>

          <button
            type="button"
            className="profile-chip-btn"
            onClick={() => {
              closePopovers();
              setProfileModalOpen(true);
            }}
            aria-label="Hồ sơ" title="Hồ sơ và sao lưu"
          >
            <span className="avatar-circle">
              <Icon name="user" size={13} />
              
            </span>
            <span className="prof-txt">Hồ sơ</span>
          </button>
        </div>

        {paletteMenuOpen && (
          <div className="water-bezel-popover top-theme-popover" role="dialog" aria-label="Không gian">
            <div className="water-bezel-popover-core">
              <LightDial />
              {page === 'shelf' && (
                <>
                  <div className="space-caption">Thời tiết</div>
                  <div className="popover-chip-grid three-cols" role="group" aria-label="Thời tiết">
                    {WEATHER_ORDER.map((wid) => {
                      const wSpec = WEATHER_PRESETS[wid];
                      const isAct = (prefs.weather || 'rain') === wid;
                      return (
                        <button
                          key={wid}
                          type="button"
                          aria-pressed={isAct}
                          className={`popover-mini-chip ${isAct ? 'active' : ''}`}
                          onClick={() => setWeather(wid)}
                        >
                          {wSpec.shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <label className="space-landscape">
                    Phong cảnh
                    <select value={prefs.landscapeMode || 'auto'}
                      onChange={e => setLandscapeMode(e.target.value as LandscapeMode)}>
                      <option value="auto">Theo sách</option>
                      {LANDSCAPE_ORDER.map(id =>
                        <option key={id} value={id}>{LANDSCAPE_PRESETS[id].shortLabel}</option>)}
                    </select>
                  </label>
                </>
              )}
              {page === 'shelf' && <button type="button" role="switch"
                className="background-motion-switch shelf-wheel-choice"
                aria-checked={wheelBooks} onClick={() => {
                  setShelfWheel(!wheelBooks);
                  setWheelBooks(!wheelBooks);
                }}>
                <span>Lăn chuột để đổi sách</span>
                <span className="motion-track" aria-hidden="true" />
              </button>}
              <button
                type="button"
                className="background-motion-switch"
                role="switch"
                aria-label="Chuyển động nền"
                aria-checked={backgroundMotion}
                onClick={() => onMotionChange(!backgroundMotion)}
              >
                <span>Chuyển động nền</span>
                <span className="motion-track" aria-hidden="true" />
              </button>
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
          aria-current={page === 'shelf' ? 'page' : undefined}
          onClick={() => setPage('shelf')}
        >
          <Icon name="home" />
          <span>Trang chủ</span>
        </button>
        <button
          type="button"
          className={`dock-item-btn ${page === 'discover' ? 'active' : ''}`}
          aria-current={page === 'discover' ? 'page' : undefined}
          onClick={() => setPage('discover')}
        >
          <Icon name="shelf" />
          <span>Kho sách</span>
        </button>
        <button
          type="button"
          className={`dock-item-btn ${page === 'sources' ? 'active' : ''}`}
          aria-label="Nguồn & Tệp"
          aria-current={page === 'sources' ? 'page' : undefined}
          onClick={() => setPage('sources')}
        >
          <Icon name="folder" />
          <span>Nguồn &amp; Tệp</span>
          {dirtyCount > 0 && <span className="nav-dirty-pip" />}
        </button>
      </div>
    </nav>
  );
};
