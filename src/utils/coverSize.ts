import type { BookRecord } from '../types/keyv';

export const standardCover = 5 / 7;

// Only constrain the physical carrier. Extreme artwork fits inside it intact.
export function carrierRatio(book: Pick<BookRecord, 'customCoverUrl' | 'coverAspect'>) {
  const ratio = book.coverAspect;
  return book.customCoverUrl && ratio && Number.isFinite(ratio) && ratio > 0
    ? Math.min(1.35, Math.max(.44, ratio)) : standardCover;
}

export async function coverAspect(url?: string) {
  if (!url || typeof Image === 'undefined') return;
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
    if (image.naturalHeight && image.naturalWidth) return image.naturalWidth / image.naturalHeight;
  } catch { /* An unreadable cover must not prevent importing the book. */ }
}
