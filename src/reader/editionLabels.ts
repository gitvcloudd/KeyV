import type { EpubReadingToc } from '../engine/epubToc';

// Only repair whitespace in projected labels. Never interpret arbitrary entities,
// rewrite source strings or use the resulting label as a storage key.
export function editionLabel(text: string) {
  return text.normalize('NFC')
    .replace(/&(?:nbsp|#0*160|#x0*a0);/gi, ' ')
    .replace(/\s+/gu, ' ').replace(/\s+([:.,])/gu, '$1').trim();
}

export function sectionLabel(text: string) {
  const title = editionLabel(text);
  const printed = /^(chương|phần|quyển|tập)\s+(\d+[a-z]?|[ivxlcdm]+)(?=$|[\s:.,·–—-])/iu.exec(title);
  if (printed) return printed[1][0].toUpperCase() + printed[1].slice(1).toLowerCase() + ' ' + printed[2];
  const numbered = /^(\d{1,5})[.)]\s+\S/u.exec(title);
  if (numbered) return 'Chương ' + numbered[1];
  return title && title.length <= 38 ? title : 'Đang đọc';
}

// A longer navigation label may include a series name before the same
// numbered heading. Accept only a complete suffix at the section opening.
export function sameOpening(a: string, b: string) {
  const split = (s: string) => /^(\d+[.)])\s+(.+)$/u.exec(s);
  const left = editionLabel(a).toLocaleLowerCase('vi');
  const right = editionLabel(b).toLocaleLowerCase('vi');
  if (left === right) return true;
  // The navigation may abbreviate "Chương VI." to "§VI.".
  // Require both the printed ordinal and the complete trailing label.
  const numbered=(s:string)=>/^(?:§\s*|chương\s+|chapter\s+)([ivxlcdm]+|\d+)[.:]?\s+(.+)$/u.exec(s);
  if(left.startsWith('§')!==right.startsWith('§')) {
    const l=numbered(left), r=numbered(right);
    if(l && r && l[1]===r[1] && l[2]===r[2]) return true;
  }
  const x = split(left), y = split(right);
  if (!x || !y || x[1] !== y[1]) return false;
  const suffix = (full: string, short: string) =>
    full.endsWith(': ' + short) || (short.split(' ').length >= 4 && full.endsWith(', ' + short));
  return suffix(x[2], y[2]) || suffix(y[2], x[2]);
}

// Older imports may have a synthetic group and a redundant heading at
// the first block. A different block/offset remains a distinct destination.
export function displayedToc(source: EpubReadingToc[], extra: EpubReadingToc[] = []) {
  const openings = new Map<number, Set<string>>();
  function key(s: string) { return editionLabel(s).toLocaleLowerCase('vi'); }
  function collect(items: EpubReadingToc[]) {
    for (const {target, label, children} of items) {
      if (target && (!target.anchor || (target.anchor.blockId === 'b1' && target.anchor.offset === 0))) {
        const labels = openings.get(target.chapterIndex) ?? new Set<string>();
        labels.add(key(label));
        openings.set(target.chapterIndex, labels);
      }
      collect(children);
    }
  }
  collect(source);
  const groups: EpubReadingToc[] = [];
  for (const group of extra) {
    const index = group.target?.chapterIndex;
    const labels = index === undefined ? undefined : openings.get(index);
    const children = group.children.flatMap(item => {
      const anchor = item.target?.anchor;
      if (item.target?.chapterIndex === index && anchor?.blockId === 'b1' && anchor.offset === 0 &&
          labels && [...labels].some(label => sameOpening(label, item.label))) return item.children;
      return [item];
    });
    if (children.length) groups.push({...group, children});
  }
  return groups.length ? [...source, {label:'Tiêu đề bổ sung từ nội dung', children:groups}] : source;
}

export function runningTitle(chapter?: {title: string; sourceSection?: boolean} | null) {
  return chapter?.sourceSection ? editionLabel(chapter.title) : chapter?.title.trim() ?? '';
}

// Some exports repeat the book's <title> on every unlabelled spine item.
// Preserve named sections and all destination keys, including fragments.
export function editionCatalog<T extends {title:string;chapterIndex:number}>(items:T[], bookTitle:string):T[] {
  const normalize=(s:string)=>editionLabel(s).toLocaleLowerCase('vi')
    .replace(/\b(?:tập|quyển)\s+(?=\d)/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
  const book=normalize(bookTitle);
  const repeats=(item:T)=>normalize(item.title)===book;
  if(!book || items.filter(repeats).length<2) return items;
  return items.map(item=>repeats(item) ? {...item,title:'Phần '+item.chapterIndex} : item);
}
