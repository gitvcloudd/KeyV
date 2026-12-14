import { BookRecord } from '../types/keyv';

async function withinDeadline(asset: Promise<unknown>): Promise<boolean> {
  let timer = 0;
  try {
    return await Promise.race([
      asset.then(() => true, () => false),
      new Promise<boolean>(resolve => { timer = window.setTimeout(() => resolve(false), 3500); })
    ]);
  } finally { window.clearTimeout(timer); }
}

export async function prepareReaderAssets(book: BookRecord): Promise<{ coverFailed: boolean; notice?: string }> {
  let image: HTMLImageElement | undefined;
  const cover = !book.customCoverUrl ? Promise.resolve() : new Promise<void>((resolve, reject) => {
    image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('Cover unavailable'));
    image.src = book.customCoverUrl!;
  });
  // Opening can expose the title before it receives focus or is visible to
  // the font loader. Request the actual Vietnamese glyphs while on the cover.
  const fonts = document.fonts;
  const introduction = [book.author, book.translator, book.edition, book.summary].filter(Boolean).join(' ');
  const titleFonts = Promise.all([fonts.ready,
    fonts.load?.('600 24px Literata', book.title),
    fonts.load?.('400 16px Literata', introduction || 'Thư phòng cá nhân'),
  ]);
  const [fontsReady, coverReady] = await Promise.all([withinDeadline(titleFonts), withinDeadline(cover)]);
  if (image) { image.onload = null; image.onerror = null; if (!coverReady) image.removeAttribute('src'); }
  const notice = [!fontsReady && 'Phông chữ chưa sẵn sàng. Đang dùng phông dự phòng.',
    !coverReady && 'Ảnh bìa không tải được. Đang dùng bìa chữ thay thế.'].filter(Boolean).join(' ');
  return { coverFailed: !coverReady, notice: notice || undefined };
}
