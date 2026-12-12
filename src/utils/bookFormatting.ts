import { AutoSpineTheme, BindingMode, BookRecord } from '../types/keyv';

export function foldVietnamese(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

export function hashString(s: string): number {
  let h = 2166136261;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function inferDefaultBinding(b: Pick<BookRecord, 'bindingMode' | 'coverStyle' | 'kind'>): BindingMode {
  if (b.bindingMode) return b.bindingMode;
  if (b.kind === 'comic') return 'paperback';
  if (
    b.coverStyle === 'classic-thread' ||
    b.coverStyle === 'scholar-folio' ||
    b.coverStyle === 'scifi-astral'
  ) {
    return 'hardcover';
  }
  return 'paperback';
}

export function computeForeEdgeThickness(b: Pick<BookRecord, 'kind' | 'chapters'>): number {
  const ch = Math.max(1, b.chapters || 20);
  if (b.kind === 'comic') return 4;
  if (b.kind === 'pdf') return Math.round(Math.min(8, Math.max(4, Math.log10(ch) * 2.8)));
  return Math.round(Math.min(9, Math.max(3, Math.log10(ch + 3) * 2.9)));
}

export function traySpineHeightDesktop(b: Pick<BookRecord, 'id' | 'kind'>): number {
  if (b.kind === 'comic') return 254;
  if (b.kind === 'pdf') return 282;
  const heights = [274, 262, 282, 258, 270, 254];
  return heights[hashString(b.id) % heights.length];
}

export function traySpineHeightPortraitPc(b: Pick<BookRecord, 'id' | 'kind'>): number {
  if (b.kind === 'comic') return 212;
  if (b.kind === 'pdf') return 234;
  const heights = [228, 218, 234, 214, 224, 212];
  return heights[hashString(b.id) % heights.length];
}

/**
 * Raised mobile spine height (134px–146px) so Vietnamese titles render cleanly without cramped clipping
 */
export function traySpineHeightMobile(b: Pick<BookRecord, 'id' | 'kind'>): number {
  if (b.kind === 'comic') return 134;
  if (b.kind === 'pdf') return 146;
  const heights = [142, 138, 146, 136, 140, 134];
  return heights[hashString(b.id) % heights.length];
}

/**
 * Word-boundary safe cover title wrapper (fixes false trailing ellipsis when line 3 fits within maxChars!)
 */
export function wrapCoverLines(title: string, maxChars: number): string[] {
  const words = String(title || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length === 2) {
        const rest = words.slice(i + 1).join(' ');
        if (rest) {
          const fullThird = `${cur} ${rest}`;
          if (fullThird.length <= maxChars) {
            cur = fullThird;
          } else {
            const room = Math.max(4, maxChars - 1);
            const sliced = fullThird.slice(0, room);
            const lastSpace = sliced.lastIndexOf(' ');
            cur = (lastSpace >= Math.floor(room * 0.55) ? sliced.slice(0, lastSpace) : sliced).trimEnd() + '…';
          }
        }
        break;
      }
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

export function getShortSpineTitle(b: Pick<BookRecord, 'title' | 'series' | 'vol'>): string {
  if (b.series && b.vol) return `${b.series} ${b.vol}`;
  return b.title
    .replace(/\s*\(Tập\s*\d+\)/i, '')
    .replace(/\s*—\s*Tập\s*\d+.*/i, '')
    .split(':')[0]
    .trim();
}

export function extractSpineThemeFromCoverImage(dataUrl: string): Promise<AutoSpineTheme | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const cv = document.createElement('canvas');
        cv.width = 18;
        cv.height = 36;
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, Math.max(1, img.width * 0.25), img.height, 0, 0, 18, 36);
        const d = ctx.getImageData(0, 0, 18, 36).data;
        const buckets = [
          [0, 0, 0, 0],
          [0, 0, 0, 0],
          [0, 0, 0, 0]
        ];
        for (let y = 0; y < 36; y++) {
          const bi = y < 12 ? 0 : y < 24 ? 1 : 2;
          for (let x = 0; x < 18; x++) {
            const idx = (y * 18 + x) * 4;
            if (d[idx + 3] < 40) continue;
            buckets[bi][0] += d[idx];
            buckets[bi][1] += d[idx + 1];
            buckets[bi][2] += d[idx + 2];
            buckets[bi][3] += 1;
          }
        }
        const stops = buckets.map((b) =>
          !b[3]
            ? [24, 32, 44]
            : [Math.round(b[0] / b[3]), Math.round(b[1] / b[3]), Math.round(b[2] / b[3])]
        );
        const mid = stops[1];
        const lum = (0.2126 * mid[0] + 0.7152 * mid[1] + 0.0722 * mid[2]) / 255;
        const isLight = lum > 0.54;
        resolve({
          bgCss: `linear-gradient(180deg, rgb(${stops[0].join(',')}) 0%, rgb(${stops[1].join(',')}) 50%, rgb(${stops[2].join(',')}) 100%)`,
          fg: isLight ? '#12151C' : '#F8FAFC',
          isLight
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}
