import { useLayoutEffect, useRef } from 'react';

// One transient, content-free history entry per reading session. A Back
// closes only the top layer. Do not stack history on every search or sheet.
export function useReaderBack(closeLayer: () => boolean, exit: () => void) {
  const current = useRef({ closeLayer, exit });
  current.current = { closeLayer, exit };
  useLayoutEffect(() => {
    const key = 'reader-' + performance.now();
    let disposed = false;
    let armed = false;
    const arm = () => {
      if (disposed) return;
      try {
        // A reload or Forward may restore our own transient history entry
        // without restoring React. Reuse only that exact marker.
        const old = history.state;
        if (typeof old?.keyvReader === 'string' && /^reader-\d+(?:\.\d+)?$/.test(old.keyvReader) &&
            Object.keys(old).length === 1) history.replaceState({ keyvReader: key }, '');
        else history.pushState({ keyvReader: key }, '');
        armed = true;
      } catch {
        // Some embedded file viewers disallow pushState. The explicit
        // back control, Escape and native modal cancellation still work.
      }
    };
    const pop = () => {
      if (!armed || history.state?.keyvReader === key) return;
      armed = false;
      if (current.current.closeLayer()) arm();
      else current.current.exit();
    };
    window.addEventListener('popstate', pop);
    queueMicrotask(arm);
    return () => {
      disposed = true;
      window.removeEventListener('popstate', pop);
      if (armed && history.state?.keyvReader === key) history.back();
    };
  }, []);
}
