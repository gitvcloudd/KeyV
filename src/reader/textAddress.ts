/// <reference lib="es2022.intl" />
import type { KvbChapterRecord, KvbSemanticBlock, KvbTextRun, ReadingProgressRecord } from '../types/keyv';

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

// A legacy writer can replace text without bumping the revision. Compare the
// mounted text and source boundaries directly, without a digest or new DB field.
// Table cells must match individually: flattening tabs/newlines can hide edits.
function sameBlock(a: KvbSemanticBlock, b: KvbSemanticBlock) {
  if (a.type !== b.type || !!a.epubGapBefore !== !!b.epubGapBefore || a.epubHeadingLevel!==b.epubHeadingLevel) return false;
  if (a.type === 'figure') return a.src === b.src && a.alt === b.alt && a.caption === b.caption;
  if (a.type === 'table') {
    const rows = a.rows ?? [], other = b.rows ?? [];
    return rows.length === other.length && rows.every((row, i) =>
      row.length === other[i].length && row.every((cell, j) => cell === other[i][j]));
  }
  if (a.runs?.length || b.runs?.length) {
    const left = a.runs ?? [], right = b.runs ?? [];
    if (left.length !== right.length || !left.every((run, i) => run.text === right[i].text &&
      run.ruby === right[i].ruby && run.footnote === right[i].footnote &&
      run.link?.chapterIndex === right[i].link?.chapterIndex &&
      run.link?.anchor?.blockId === right[i].link?.anchor?.blockId &&
      run.link?.anchor?.offset === right[i].link?.anchor?.offset &&
      !!run.code === !!right[i].code && run.bold === right[i].bold && run.italic === right[i].italic &&
      !!run.underline === !!right[i].underline && !!run.strike === !!right[i].strike && run.vertical === right[i].vertical)) return false;
  }
  return blockText(a) === blockText(b);
}

export function sameReaderSource(open: KvbChapterRecord, live: KvbChapterRecord) {
  const notes = open.footnotes ?? {}, other = live.footnotes ?? {};
  if (Object.keys(notes).length !== Object.keys(other).length ||
    Object.keys(notes).some(id => !Object.prototype.hasOwnProperty.call(other, id) || notes[id] !== other[id])) return false;
  return live.key === open.key && live.bookId === open.bookId && live.chapterIndex === open.chapterIndex &&
    (live.role ?? 'chapter') === (open.role ?? 'chapter') && live.subtitle === open.subtitle && live.epubRole===open.epubRole &&
    live.preview === false && open.preview === false && live.title === open.title && !!chapterRevision(live) &&
    chapterRevision(live) === chapterRevision(open) && live.blocks.length === open.blocks.length &&
    live.blocks.every((block, i) => blockKey(live, i) === blockKey(open, i) && sameBlock(block, open.blocks[i]));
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
// A source run may end inside a grapheme. Carry the complete cluster in
// the run where it starts, before any footnote/ruby decoration. Preserve
// the original run objects as note keys and keep the source text unchanged.
export function runTexts(runs: KvbTextRun[], source: string) {
  if (runs.length < 2 || !graphemes) return runs.map(run => run.text);
  const parts = graphemes.segment(source);
  let boundary = 0, next = 0;
  return runs.map(run => {
    boundary += run.text.length;
    const from = next;
    const part = parts.containing(boundary - 1);
    next = Math.max(from, part ? part.index + part.segment.length : boundary);
    return source.slice(from, next);
  });
}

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
  if (location.offset === undefined) return !!blockText(chapter.blocks[i]);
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
