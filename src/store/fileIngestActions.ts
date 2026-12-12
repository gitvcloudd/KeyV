import { BOOK_PALETTES } from '../data/catalog';
import { storageAdapter } from '../db/storageAdapter';
import {
  BookPaletteKey,
  BookRecord,
  CoverArchetype,
  LibraryBackupPayload,
  UserPreferencesRecord
} from '../types/keyv';
import { extractSpineThemeFromCoverImage } from '../utils/bookFormatting';

export interface BatchIngestSummaryItem {
  name: string;
  size: string;
  blocksCount: number;
}

const ARCHETYPES: CoverArchetype[] = [
  'literary-card',
  'wuxia-ink',
  'scholar-folio',
  'classic-thread',
  'scifi-astral'
];

function downscaleCoverToCompactDataUrl(rawUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const maxW = 540;
        const maxH = 756;
        const scale = Math.min(1, maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.width * scale));
        cv.height = Math.max(1, Math.round(img.height * scale));
        const ctx = cv.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        resolve(cv.toDataURL('image/jpeg', 0.84));
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export async function processPickedFilesToIndexedDB(
  fileList: FileList | File[],
  existingCount: number
): Promise<{
  createdBooks: BookRecord[];
  summaries: BatchIngestSummaryItem[];
}> {
  const valid = Array.from(fileList || []).filter(
    (f) => f && f.name && !f.name.startsWith('.')
  );
  if (!valid.length) return { createdBooks: [], summaries: [] };

  const palKeys = Object.keys(BOOK_PALETTES) as BookPaletteKey[];
  const createdBooks: BookRecord[] = [];
  const summaries: BatchIngestSummaryItem[] = [];

  for (let i = 0; i < Math.min(valid.length, 16); i++) {
    const f = valid[i];
    const ext = (f.name.split('.').pop() || 'EPUB').toUpperCase();
    const baseName = f.name
      .replace(/(\.kvb)?\.[^.]+$/i, '')
      .replace(/[_-]+/g, ' ')
      .trim();
    const relPath =
      (f as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    const pathSegments = relPath.split('/').filter(Boolean);
    const inferredSeries =
      pathSegments.length >= 2 ? pathSegments[pathSegments.length - 2] : undefined;

    const kind =
      ext === 'CBZ' || ext === 'CBR' || ext === 'ZIP'
        ? 'comic'
        : ext === 'PDF'
        ? 'pdf'
        : 'prose';
    const sizeStr =
      f.size > 1048576
        ? `${(f.size / 1048576).toFixed(1).replace('.', ',')} MB`
        : `${Math.max(1, Math.round(f.size / 1024))} KB`;

    const id = `local-${Date.now()}-${i}`;
    let blocksCount = 2;
    if (
      (ext === 'TXT' || ext === 'MD' || ext === 'JSONL' || ext === 'KVB') &&
      f.size < 2500000
    ) {
      try {
        const rawText = await f.text();
        const blocks = storageAdapter.parseTextIntoKvbBlocks(rawText, f.name);
        blocksCount = blocks.length;
        await storageAdapter.putChapter({
          key: `${id}:1`,
          bookId: id,
          chapterIndex: 1,
          title: `Chương 1 — ${baseName || f.name}`,
          blocks,
          updatedAt: Date.now()
        });
      } catch {
        // binary package; keep metadata record
      }
    }

    const coverStyle: CoverArchetype =
      kind === 'comic'
        ? 'manga-tankobon'
        : kind === 'pdf'
        ? 'scholar-folio'
        : ARCHETYPES[(existingCount + i) % ARCHETYPES.length];

    createdBooks.push({
      id,
      title: baseName || `Ấn bản mới #${i + 1}`,
      series: inferredSeries,
      seriesOrder: inferredSeries ? i + 1 : undefined,
      vol: kind === 'comic' ? String(i + 1).padStart(2, '0') : undefined,
      author: 'Tệp cá nhân',
      edition: sizeStr,
      genre:
        kind === 'comic'
          ? 'Truyện tranh'
          : kind === 'pdf'
          ? 'Chuyên khảo PDF'
          : 'Ấn bản lưu trữ',
      kind,
      format: f.name.toLowerCase().endsWith('.kvb.jsonl') ? 'KVB' : ext.slice(0, 4),
      chapters: kind === 'comic' ? 196 : kind === 'pdf' ? 240 : Math.max(1, blocksCount),
      curCh: 1,
      pct: 6,
      status: 'reading',
      pinned: true,
      pal: palKeys[(existingCount + i) % palKeys.length],
      coverStyle,
      hours: 'còn ~4,5 giờ',
      quote: `Tệp ${f.name} (${sizeStr}) đã được bóc tách và ghi vào IndexedDB v2.`,
      summary: `Ấn bản cục bộ nạp từ thiết bị (${sizeStr}), tương thích chuẩn KeyV Book Standard v1.`,
      updatedAt: Date.now() + i
    });
    summaries.push({ name: f.name, size: sizeStr, blocksCount });
  }

  await storageAdapter.putBooksBatch(createdBooks);
  return { createdBooks, summaries };
}

export async function readCoverFileAndExtractTheme(
  file: File,
  target: BookRecord
): Promise<BookRecord | null> {
  const rawUrl = await new Promise<string | null>((res) => {
    const rd = new FileReader();
    rd.onload = () => res(typeof rd.result === 'string' ? rd.result : null);
    rd.onerror = () => res(null);
    rd.readAsDataURL(file);
  });
  if (!rawUrl) return null;
  const compactUrl = await downscaleCoverToCompactDataUrl(rawUrl);
  const spineTheme = await extractSpineThemeFromCoverImage(compactUrl);
  const patch = {
    customCoverUrl: compactUrl,
    autoSpineTheme: spineTheme,
    pinned: true,
    updatedAt: Date.now()
  };
  return (await storageAdapter.patchBook(target.id, patch)) || null;
}

export async function triggerBackupJsonDownload(prefs: UserPreferencesRecord): Promise<void> {
  const payload = await storageAdapter.exportBackupPayload(prefs);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `keyv-library-${new Date().toISOString().slice(0, 10)}.kvbackup.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseAndMergeBackupFile(file: File): Promise<{
  mergedCount: number;
  books: BookRecord[];
  preferences?: UserPreferencesRecord;
} | null> {
  const text = await file.text();
  const parsed = JSON.parse(text) as LibraryBackupPayload;
  if (!parsed || !Array.isArray(parsed.books)) return null;
  return storageAdapter.mergeBackupPayload(parsed);
}
