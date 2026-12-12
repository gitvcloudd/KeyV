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
  const [fontsReady, coverReady] = await Promise.all([withinDeadline(document.fonts.ready), withinDeadline(cover)]);
  if (image) { image.onload = null; image.onerror = null; if (!coverReady) image.removeAttribute('src'); }
  const notice = [!fontsReady && 'Phông chữ chưa sẵn sàng. Đang dùng phông dự phòng.',
    !coverReady && 'Ảnh bìa không tải được. Đang dùng bìa chữ thay thế.'].filter(Boolean).join(' ');
  return { coverFailed: !coverReady, notice: notice || undefined };
}
