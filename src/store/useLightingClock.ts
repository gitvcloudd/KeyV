import { useLayoutEffect, useState } from 'react';
import { getAutoLightingByClock } from '../shaders/atmosphereConfigs';
import { UserPreferencesRecord } from '../types/keyv';

export function useLightingClock(prefs: UserPreferencesRecord) {
  const [clock, setClock] = useState(() => getAutoLightingByClock());
  useLayoutEffect(() => {
    if (!prefs.lightingAuto) return;
    let timer: number;
    const sync = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setClock(getAutoLightingByClock(now));
      if (!document.hidden) {
        timer = window.setTimeout(sync, 60000 - now.getSeconds() * 1000 - now.getMilliseconds());
      }
    };
    sync();
    window.addEventListener('pageshow', sync);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [prefs.lightingAuto]);
  const light = prefs.lightingAuto ? clock : prefs.lighting;
  useLayoutEffect(() => {
    document.documentElement.dataset.lighting = light;
    document.documentElement.dataset.theme = light === 'night' ? 'night' : 'day';
  }, [light]);
  return light;
}
