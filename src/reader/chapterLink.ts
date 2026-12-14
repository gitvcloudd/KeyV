// Only explicit chapter links use a fragment. No title, quote, progress,
// offset or query string goes to the worker/server or the history state.
export type ChapterLink = { hash: string; arrivedInPage: boolean };

export function chapterLink(hash: string, arrivedInPage = false): ChapterLink | undefined {
  return hash === '#/read' || hash.startsWith('#/read/') ? { hash, arrivedInPage } : undefined;
}

const usable = (id: string) => !!id.trim() && !/[\u0000-\u001f\u007f]/.test(id);
export function chapterHash(book: string, chapter: string): string | undefined {
  if (!usable(book) || !usable(chapter)) return;
  try {
    const hash = '#/read/' + encodeURIComponent(book) + '/' + encodeURIComponent(chapter);
    return hash.length <= 8192 ? hash : undefined;
  } catch {
    // A damaged imported ID (e.g. an unpaired surrogate) stays local.
    return;
  }
}

export function readChapterHash(hash: string) {
  if (hash.length > 8192 || !hash.startsWith('#/read/')) return;
  const parts = hash.slice('#/read/'.length).split('/');
  if (parts.length !== 2) return;
  try {
    const [bookId, chapterKey] = parts.map(decodeURIComponent);
    if (usable(bookId) && usable(chapterKey)) return { bookId, chapterKey };
  } catch {
    // Invalid percent escapes are not book IDs.
  }
}
