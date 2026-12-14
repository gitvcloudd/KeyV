import { useEffect, useState } from 'react';

export function useSystemDark() {
  const [media] = useState(() => matchMedia('(prefers-color-scheme: dark)'));
  const [dark, setDark] = useState(media.matches);
  useEffect(() => {
    const update = () => setDark(media.matches);
    update();
    media.addEventListener('change', update);
    // Mobile WebViews can suspend the page while system appearance changes.
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('focus', update);
    return () => {
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('focus', update);
    };
  }, [media]);
  return dark;
}
