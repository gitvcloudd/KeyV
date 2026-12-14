import { useLayoutEffect, useRef } from 'react';
import { chapterLink, type ChapterLink } from './chapterLink';

function readerEntry() {
  const old = history.state;
  return typeof old?.keyvReader === 'string' && /^reader-\d+(?:\.\d+)?$/.test(old.keyvReader) &&
    (Object.keys(old).length === 1 || (Object.keys(old).length === 2 && old.keyvParentReader === true));
}

// Exactly one transient entry while reading. A plain shelf visit keeps its
// address clean. An explicit local link needs a shelf to go back to even
// when the PWA starts cold in a new window, but not on every reload.
export function useReaderBack(active: boolean, exit: () => void, link: ChapterLink | undefined,
  openLink: (next: ChapterLink) => void, chapter?: string) {
  const layer = useRef<() => boolean>();
  const current = useRef({ active, exit, openLink });
  current.current = { active, exit, openLink };
  const address = useRef<string>();
  const armedKey = useRef<string>();
  const parentReader = useRef(false);

  useLayoutEffect(() => {
    const changed = (event: HashChangeEvent) => {
      if (location.href !== event.newURL || (armedKey.current && history.state?.keyvReader === armedKey.current)) return;
      const next = chapterLink(location.hash, true);
      if (next) {
        parentReader.current = readerEntry() ? !!history.state.keyvParentReader : current.current.active;
        current.current.openLink(next);
      }
    };
    window.addEventListener('hashchange', changed);
    return () => window.removeEventListener('hashchange', changed);
  }, []);

  useLayoutEffect(() => {
    if (!active) return;
    const key = 'reader-' + performance.now();
    let disposed = false;
    address.current = link?.hash;
    if (!link) parentReader.current = false;
    else if (readerEntry()) parentReader.current = !!history.state.keyvParentReader;
    const arm = (rearming = false) => {
      if (disposed) return;
      try {
        const marker = parentReader.current ? { keyvReader: key, keyvParentReader: true } : { keyvReader: key };
        const destination = address.current;
        if (!rearming && (readerEntry() || link?.arrivedInPage)) {
          history.replaceState(marker, '', destination);
        } else {
          if (link && !rearming) history.replaceState(history.state, '', location.href.split('#')[0]);
          history.pushState(marker, '', destination);
        }
        armedKey.current = key;
      } catch {
        // Embedded viewers can disallow history changes. The explicit
        // exit button and Escape remain available.
      }
    };
    const pop = () => {
      if (armedKey.current !== key || history.state?.keyvReader === key) return;
      armedKey.current = undefined;
      // A freshly pasted link dispatches its own hashchange. Browser Back
      // to an earlier linked chapter still closes the top panel first.
      const another = chapterLink(location.hash);
      if (another && !readerEntry()) return;
      if (layer.current?.()) arm(true);
      else if (!another) current.current.exit();
    };
    window.addEventListener('popstate', pop);
    queueMicrotask(() => arm());
    return () => {
      disposed = true;
      window.removeEventListener('popstate', pop);
      if (armedKey.current === key && history.state?.keyvReader === key) {
        // An explicit exit always means “Về thư viện”. If B was pasted
        // inside A, keep A accessible by Back without reopening it now.
        if (parentReader.current) history.replaceState(null, '', location.href.split('#')[0]);
        else history.back();
      }
      armedKey.current = undefined;
    };
  }, [active, link]);

  // Crossing chapters updates the URL of an explicit link, never the Back
  // stack. Search previews do not replace the reader's last destination.
  useLayoutEffect(() => {
    if (!link || !chapter || !armedKey.current || history.state?.keyvReader !== armedKey.current) return;
    if (location.hash !== address.current || chapter === address.current) return;
    try {
      history.replaceState(history.state, '', chapter);
      address.current = chapter;
    } catch { /* A blocked history API must not block reading. */ }
  }, [link, chapter]);
  return layer;
}
