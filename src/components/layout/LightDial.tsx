import React from 'react';
import { LIGHTING_ORDER, LIGHTING_TIMES, LIGHTING_PRESETS } from '../../shaders/atmosphereConfigs';
import { useLibrary } from '../../store/LibraryContext';
import '../../styles/light-dial.css';

export function LightDial({compact = false}: {compact?: boolean}) {
  const {prefs, effectiveLighting, setLighting, toggleLightingAuto} = useLibrary();
  const active = LIGHTING_ORDER.indexOf(effectiveLighting);
  const auto = <button type="button" className="clock-mode" aria-pressed={!!prefs.lightingAuto}
    onClick={toggleLightingAuto} aria-label="Theo giờ máy">
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="8" />
      <path d="M10 5v5l3 2" />
    </svg>
    Theo giờ máy
  </button>;
  return <div className={compact ? 'light-dial pure-liquid-glass light-strip' : 'light-dial'}>
    {!compact && <div className="light-heading">Ánh sáng{auto}</div>}
    <div className="hour-scale tnum">
      <div className="hour-rail" aria-hidden="true">
        {LIGHTING_ORDER.map(id =>
          <span key={id} data-current={id === effectiveLighting}>{LIGHTING_TIMES[id]}</span>)}
      </div>
      <input type="range" aria-label="Giờ ánh sáng" min={0} max={LIGHTING_ORDER.length-1}
        value={active} step={1}
        aria-valuetext={LIGHTING_TIMES[effectiveLighting] + ', ' + LIGHTING_PRESETS[effectiveLighting].shortLabel}
        onChange={e=>setLighting(LIGHTING_ORDER[e.currentTarget.valueAsNumber])}/>
    </div>
    {compact && auto}
  </div>;
}
