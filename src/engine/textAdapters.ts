import type { KvbChapterRecord, KvbSemanticBlock } from '../types/keyv';
import { isReaderChapter } from '../reader/validateContent';
import { chapterLength } from '../reader/textAddress';
import { readerRaster } from '../reader/readerRaster';
import type { FormatAdapter, ReflowBook } from './bookModel';

export function decodeText(bytes: Uint8Array) {
  // Do not replace undecodable sequences with U+FFFD; keep the original
  // source intact and ask the user for a supported encoding.
  const utf16le = bytes[0] === 255 && bytes[1] === 254;
  const utf16be = bytes[0] === 254 && bytes[1] === 255;
  const text = new TextDecoder(utf16le ? 'utf-16le' : utf16be ? 'utf-16be' : 'utf-8', {fatal:true}).decode(bytes);
  if (!text.trim() || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text)) throw new Error('Tệp văn bản trống hoặc chứa dữ liệu nhị phân.');
  return text;
}

function chapter(title: string, blocks: KvbSemanticBlock[]): KvbChapterRecord {
  return {key:'input:1', bookId:'input', chapterIndex:1,title,blocks, updatedAt:0};
}

function readable(ch: KvbChapterRecord) {
  return chapterLength(ch) > 0 || ch.blocks.some(b=>b.type==='figure' && !!readerRaster(b.src));
}

function validate(ch: unknown): asserts ch is KvbChapterRecord {
  if (!isReaderChapter(ch) || !readable(ch) || ch.blocks.some(b => b.type === 'figure' && b.src && !readerRaster(b.src)))
    throw new Error('KVB chứa khối nội dung không hợp lệ hoặc ảnh chưa hỗ trợ.');
}
const reflow = (title: string, chapters: ReflowBook['chapters']): ReflowBook =>
  ({layout:'reflow',title,chapters});

export const textAdapter = {
  parse(bytes: Uint8Array, title: string) {
    const blocks: KvbSemanticBlock[] = decodeText(bytes).split(/\r\n|\n|\r/).map(text=>({type:'p',text}));
    return reflow(title,[chapter(title,blocks)]);
  },
} satisfies FormatAdapter;

export const kvbAdapter = {
  parse(bytes: Uint8Array, title: string) {
    let rows: unknown[];
    try {
      rows = decodeText(bytes).split(/\r\n|\n|\r/).filter(line=>line.trim()).map(line=>JSON.parse(line));
    } catch { throw new Error('KVB JSONL không hợp lệ.'); }
    if (!rows.length) throw new Error('KVB không có nội dung.');
    const records = rows.every(r=>r && typeof r==='object' && 'blocks' in r);
    if (!records) {
      const ch = chapter(title,rows as KvbSemanticBlock[]);
      validate(ch);
      return reflow(title,[ch]);
    }
    const chapters = rows.map(r=>{ validate(r); return r; }).sort((a,b)=>a.chapterIndex-b.chapterIndex);
    // The initial compatible chapter-record variant contains consecutive
    // linear chapters. Structural KVB packages need a later dedicated adapter.
    if (chapters.some((c,i)=>c.chapterIndex!==i+1 || c.preview===true || (c.role && c.role!=='chapter') ||
      c.parentKey || c.bookId!==chapters[0].bookId) || new Set(chapters.map(c=>c.key)).size!==chapters.length)
      throw new Error('KVB có thứ tự, phần hoặc chương không hợp lệ/chưa hỗ trợ.');
    return reflow(title,chapters);
  },
} satisfies FormatAdapter;
