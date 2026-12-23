import { KvbChapterRecord } from '../types/keyv';

const epubRoles=new Set(['cover','titlepage','copyright-page','dedication','preface','foreword','introduction','part','chapter','epilogue','afterword','appendix','toc']);
const types = new Set(['p', 'subhead', 'hr', 'quote', 'verse', 'callout', 'author_note', 'table', 'code', 'figure']);
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const optionalString = (value: unknown) => value === undefined || typeof value === 'string';
const stringList = (value: unknown): boolean => Array.isArray(value) && value.every(item => typeof item === 'string');

function validLink(value:unknown) {
  return value===undefined || (record(value) && typeof value.chapterIndex==='number' &&
    Number.isSafeInteger(value.chapterIndex) && value.chapterIndex>0 &&
    (value.anchor===undefined || (record(value.anchor) && typeof value.anchor.blockId==='string' &&
      !!value.anchor.blockId && typeof value.anchor.offset==='number' && Number.isSafeInteger(value.anchor.offset) &&
      value.anchor.offset>=0)));
}

export function isReaderChapter(value: unknown): value is KvbChapterRecord {
  if (!record(value) || typeof value.key !== 'string' || typeof value.bookId !== 'string' ||
    typeof value.title !== 'string' || typeof value.chapterIndex !== 'number' || !Number.isInteger(value.chapterIndex) ||
    value.chapterIndex < 1 || !optionalString(value.revision) || !Array.isArray(value.blocks)) return false;
  if (value.epubRole!==undefined && (typeof value.epubRole!=='string'||!epubRoles.has(value.epubRole))) return false;
  if (!optionalString(value.subtitle) || (value.footnotes !== undefined &&
    (!record(value.footnotes) || !Object.values(value.footnotes).every(note => typeof note === 'string')))) return false;
  const ids = new Set<string>();
  return value.blocks.every((block, i) => {
    if (!record(block) || typeof block.type !== 'string' || !types.has(block.type) ||
      !optionalString(block.id) || !optionalString(block.text) || !optionalString(block.caption) ||
      !optionalString(block.src) || !optionalString(block.alt)) return false;
    if(block.epubGapBefore!==undefined&&typeof block.epubGapBefore!=='boolean')return false;
    if(block.epubHeadingLevel!==undefined&&(block.type!=='subhead'||typeof block.epubHeadingLevel!=='number'||
      !Number.isInteger(block.epubHeadingLevel)||block.epubHeadingLevel<1||block.epubHeadingLevel>6))return false;
    const id = block.id || `${value.key}:block-${i}`;
    if (ids.has(id as string)) return false;
    ids.add(id as string);
    if (block.lines !== undefined && !stringList(block.lines)) return false;
    if (block.rows !== undefined && (!Array.isArray(block.rows) || !block.rows.every(stringList))) return false;
    if (block.runs !== undefined && (!Array.isArray(block.runs) || !block.runs.every(run =>
      record(run) && typeof run.text === 'string' && optionalString(run.footnote) && optionalString(run.ruby) && validLink(run.link) && !(run.link && run.footnote) &&
      ['bold','italic','code','underline','strike'].every(key=>run[key]===undefined||typeof run[key]==='boolean') &&
      (run.vertical===undefined||run.vertical==='super'||run.vertical==='sub')))) return false;
    return true;
  });
}
