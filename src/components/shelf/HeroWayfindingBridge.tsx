import React, { useEffect, useRef } from 'react';
import {
  LANDSCAPE_ORDER,
  LANDSCAPE_PRESETS,
  LIGHTING_ORDER,
  LIGHTING_PRESETS,
  WEATHER_ORDER,
  WEATHER_PRESETS
} from '../../shaders/atmosphereConfigs';
import {
  LandscapeId,
  LandscapeMode,
  LightingPresetId,
  WeatherPresetId
} from '../../types/keyv';

/**
 * 3-Axis Atmospheric Theme Studio Colophon Bar (`v6.0`):
 * - Desktop (`> 1080px`): Left (`Ánh sáng` 5 modes + `Giờ thực`), Center (`Tủ sách`), Right (`Thời tiết` + `Phong cảnh ▴`).
 * - Mobile (`<= 640px`): Hidden completely at bottom so the 6-spine `140px` Crystal Shelf breathes cleanly above `.mobile-bottom-dock`
 *   (all 3 axes are accessed via the top-right `[● Hoàng hôn]` capsule button in `TopLiquidNav`!).
 */
export const HeroWayfindingBridge: React.FC<{
  totalBooks: number;
  effectiveLighting: LightingPresetId;
  lightingAuto: boolean;
  weather: WeatherPresetId;
  landscapeMode: LandscapeMode;
  detectedLandscape: LandscapeId;
  effectiveLandscape: LandscapeId;
  landMenuOpen: boolean;
  setLandMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  closeOtherPopovers: () => void;
  onSelectLighting: (id: LightingPresetId) => void;
  onToggleLightingAuto: () => void;
  onSelectWeather: (id: WeatherPresetId) => void;
  onSelectLandscapeMode: (mode: LandscapeMode) => void;
  onScrollToArchive: () => void;
}> = ({
  totalBooks,
  effectiveLighting,
  lightingAuto,
  weather,
  landscapeMode,
  detectedLandscape,
  effectiveLandscape,
  landMenuOpen,
  setLandMenuOpen,
  closeOtherPopovers,
  onSelectLighting,
  onToggleLightingAuto,
  onSelectWeather,
  onSelectLandscapeMode,
  onScrollToArchive
}) => {
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!landMenuOpen) return;
    const onDocDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLandMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [landMenuOpen, setLandMenuOpen]);

  const activeLandSpec = LANDSCAPE_PRESETS[effectiveLandscape] || LANDSCAPE_PRESETS.scifi;
  const detectedSpec = LANDSCAPE_PRESETS[detectedLandscape] || LANDSCAPE_PRESETS.scifi;

  return (
    <div
      className={`hero-colophon-bar ${landMenuOpen ? 'has-open-menu' : ''}`}
      role="region"
      aria-label="Bộ điều khiển 3 trục: Ánh sáng, Thời tiết và Phong cảnh"
    >
      <div className="colophon-side colophon-left">
        <div className="pure-liquid-glass light-studio-capsule" role="radiogroup" aria-label="Chọn kiểu ánh sáng">
          {LIGHTING_ORDER.map((lid) => {
            const spec = LIGHTING_PRESETS[lid];
            const isAct = !lightingAuto && effectiveLighting === lid;
            return (
              <button
                key={lid}
                type="button"
                role="radio"
                aria-checked={isAct}
                className={`light-studio-pill light-orb-pill ${isAct ? 'active' : ''}`}
                onClick={() => onSelectLighting(lid)}
                title={`${spec.label} — ${spec.desc}`}
              >
                <span className="lighting-orb-swatch" style={{ background: spec.orbCss }} aria-hidden="true" />
                <span>{spec.shortLabel}</span>
              </button>
            );
          })}
          <span className="studio-capsule-sep" aria-hidden="true" />
          <button
            type="button"
            className={`light-studio-pill ${lightingAuto ? 'active' : ''}`}
            onClick={onToggleLightingAuto}
            title="Tự động chuyển sắc độ ánh sáng theo giờ thực trên máy"
          >
            Giờ thực
          </button>
        </div>
      </div>

      <button
        type="button"
        className="pure-liquid-glass wayfinding-scroll-capsule tnum"
        onClick={onScrollToArchive}
        title="Cuộn xuống toàn bộ Tủ sách cá nhân"
      >
        <span className="wayfinding-capsule-dot" aria-hidden="true" />
        <span>Tủ sách · {totalBooks} ấn bản</span>
        <span className="wayfinding-chevron" aria-hidden="true">↓</span>
      </button>

      <div className="colophon-side colophon-right" ref={menuRef}>
        <div className="pure-liquid-glass light-studio-capsule desktop-weather-land-bar">
          {WEATHER_ORDER.map((wid) => {
            const wSpec = WEATHER_PRESETS[wid];
            const isAct = weather === wid;
            return (
              <button
                key={wid}
                type="button"
                className={`light-studio-pill ${isAct ? 'active' : ''}`}
                onClick={() => onSelectWeather(wid)}
                title={`${wSpec.label} — ${wSpec.desc}`}
              >
                {wSpec.shortLabel}
              </button>
            );
          })}

          <span className="studio-capsule-sep" aria-hidden="true" />

          <button
            type="button"
            className={`light-studio-pill landscape-trigger-pill ${landMenuOpen || landscapeMode !== 'auto' ? 'active' : ''}`}
            onClick={() => {
              const next = !landMenuOpen;
              closeOtherPopovers();
              setLandMenuOpen(next);
            }}
            title="Chọn thế giới phong cảnh bên ngoài lớp kính"
          >
            <span>
              {landscapeMode === 'auto'
                ? `Theo sách · ${activeLandSpec.shortLabel}`
                : activeLandSpec.shortLabel}
            </span>
            <span className="pill-caret" aria-hidden="true">▴</span>
          </button>
        </div>

        {landMenuOpen && (
          <div className="landscape-upward-popover" role="dialog" aria-label="Chọn phong cảnh thế giới truyện">
            <div className="landscape-upward-core">
              <div className="popover-head-row">
                <strong>Phong Cảnh Sau Lớp Kính</strong>
                <span>Sa bàn 2-Pass</span>
              </div>

              <button
                type="button"
                className={`landscape-option-row ${landscapeMode === 'auto' ? 'active' : ''}`}
                onClick={() => {
                  onSelectLandscapeMode('auto');
                  setLandMenuOpen(false);
                }}
              >
                <div className="land-opt-texts">
                  <div className="land-opt-title">Tự động theo thể loại sách</div>
                  <div className="land-opt-sub">Đang khớp: {detectedSpec.label}</div>
                </div>
                {landscapeMode === 'auto' && <span className="pal-check">✓</span>}
              </button>

              <div className="landscape-options-grid">
                {LANDSCAPE_ORDER.map((lid) => {
                  const lSpec = LANDSCAPE_PRESETS[lid];
                  const isAct = landscapeMode === lid;
                  return (
                    <button
                      key={lid}
                      type="button"
                      className={`landscape-option-row ${isAct ? 'active' : ''}`}
                      onClick={() => {
                        onSelectLandscapeMode(lid);
                        setLandMenuOpen(false);
                      }}
                    >
                      <div className="land-opt-texts">
                        <div className="land-opt-title">{lSpec.label}</div>
                        <div className="land-opt-sub">{lSpec.genreHint}</div>
                      </div>
                      {isAct && <span className="pal-check">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
