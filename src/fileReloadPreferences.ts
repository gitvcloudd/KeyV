// A file: reload can lose recent localStorage writes even after a successful
// read-back. Carry only bounded, non-content choices across that one reload.
// Always prefer an existing value, including choices made in another tab.
if (location.protocol === 'file:') {
  const slot = 'keyv.file.reload.v1';
  const valid = (key: string, value: string) => {
    if (key === 'keyv.shelf.wheel') return value === 'books' || value === 'page';
    const match = /^keyv\.reader\.book\.v1\.[\w-]{1,128}\.(mode|pageMode|frame|motion)$/.exec(key);
    if (!match) return false;
    switch (match[1]) {
      case 'frame': return /^(physical|flat)$/.test(value);
      case 'motion': return /^(flip|slide|none)$/.test(value);
      case 'pageMode': return /^(auto|single|double)$/.test(value);
      default: return /^(auto|single|double|scroll)$/.test(value);
    }
  };
  try {
    const saved = sessionStorage.getItem(slot);
    sessionStorage.removeItem(slot);
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
    if (saved && saved.length <= 65536 && nav?.type === 'reload') {
      const entries: unknown = JSON.parse(saved);
      if (Array.isArray(entries)) for (const pair of entries.slice(0,256)) {
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        const [key,value] = pair;
        if (typeof key === 'string' && typeof value === 'string' && valid(key,value)
          && localStorage.getItem(key) === null) localStorage.setItem(key,value);
      }
    }
  } catch { /* Storage can be disabled for local files. */ }
  window.addEventListener('pagehide', () => {
    try {
      sessionStorage.removeItem(slot);
      const entries: [string,string][] = [];
      for (let i=0; i<localStorage.length && entries.length<256; i++) {
        const key = localStorage.key(i);
        if (!key || !(key === 'keyv.shelf.wheel' || key.startsWith('keyv.reader.book.v1.'))) continue;
        const value = localStorage.getItem(key);
        if (value !== null && valid(key,value)) entries.push([key,value]);
      }
      if (entries.length) sessionStorage.setItem(slot,JSON.stringify(entries));
    } catch { /* Preserve normal localStorage behavior if the tab store is unavailable. */ }
  });
}
export {};
