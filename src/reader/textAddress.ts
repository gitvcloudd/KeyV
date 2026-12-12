/// <reference lib="es2022.intl" />
import type { KvbChapterRecord, KvbSemanticBlock, ReadingProgressRecord } from '../types/keyv';

/** KVB source coordinates, not decorated DOM text. Preserve NFD and count UTF-16
 * units. A run's text is its base; ruby/footnote labels never occupy offsets.
 * No artificial delimiter between blocks or trailing newline after a verse. */
export function blockText(block: KvbSemanticBlock): string {
  if (block.type === 'hr') return '';
  if (block.type === 'figure') return block.caption || '';
  if (block.type === 'table') return block.rows?.map(row => row.join('\t')).join('\n') || '';
  if (block.type === 'verse' && block.lines?.length) return block.lines.join('\n');
  if (block.runs?.length) return block.runs.map(run => run.text).join('');
  return block.text || block.lines?.join('\n') || '';
}

export function chapterLength(chapter: KvbChapterRecord): number {
  return chapter.blocks.reduce((sum, block) => sum + blockText(block).length, 0);
}

export function chapterRevision(chapter: KvbChapterRecord): string {
  return chapter.revision || (Number.isFinite(chapter.updatedAt) ? `legacy:${chapter.updatedAt}` : '');
}

export function blockKey(chapter: KvbChapterRecord, i: number): string {
  return chapter.blocks[i].id || `${chapter.key}:block-${i}`;
}

export type TextPoint = { blockId: string; offset: number };
export type TextBlock = { id: string; text: string; start: number };

export function indexChapter(chapter: KvbChapterRecord): TextBlock[] {
  let start = 0;
  return chapter.blocks.map((block, i) => {
    const entry = { id: blockKey(chapter, i), text: blockText(block), start };
    start += entry.text.length;
    return entry;
  });
}

const graphemes = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter('vi', { granularity: 'grapheme' })
  : undefined;

/** If Unicode segmentation isn't available, only block-start is provably safe.
 * Never guess a UTF-16 boundary by walking one code unit at a time. */
export function sourceGlyph(text: string, offset: number) {
  const part = graphemes?.segment(text).containing(offset);
  if (part) return { start: part.index, end: part.index + part.segment.length };
}

export function graphemeStart(text: string, offset: number): number {
  return sourceGlyph(text, offset)?.start ?? 0;
}

export function matchesLocation(chapter: KvbChapterRecord, location: ReadingProgressRecord['location']): boolean {
  if (!location?.contentRevision || location.chapterKey !== chapter.key ||
      location.contentRevision !== chapterRevision(chapter)) return false;
  const i = chapter.blocks.findIndex((_, i) => blockKey(chapter, i) === location.blockId);
  if (i < 0) return false;
  if (location.offset === undefined) return true;
  const { offset } = location;
  const text = blockText(chapter.blocks[i]);
  return Number.isSafeInteger(offset) && offset >= 0 && offset < text.length && graphemeStart(text, offset) === offset;
}

/** Match coordinates stay in the original, potentially decomposed KVB string:
 * both ends of a folded match expand to whole source graphemes. */
export function foldWithSource(text: string) {
  const starts: number[] = [];
  const ends: number[] = [];
  let folded = '';
  if (!graphemes) return undefined;
  for (const { segment, index } of graphemes.segment(text)) {
    const part = segment.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd');
    folded += part;
    for (let i = 0; i < part.length; i++) {
      starts.push(index);
      ends.push(index + segment.length);
    }
  }
  return { folded, starts, ends };
}
