import type { EpubReadingToc } from '../engine/epubToc';
import type { BookRecord, KvbChapterRecord, KvbChapterMeta } from '../types/keyv';
import { blockText } from './textAddress';
import { storageAdapter } from '../db/storageAdapter';
import { isReaderChapter } from './validateContent';

// Hide a redundant cover only in the reading order. Original keys, cross-links,
// explicit deep links and saved positions continue to address the same spine.
export async function firstReadable(book: BookRecord) {
  if (book.format !== 'EPUB' || !book.customCoverUrl || book.chapters < 2 || !book.id.startsWith('local-')) return 1;
  const keys = [book.id + ':1', book.id + ':2'];
  const [first, next] = await storageAdapter.getReaderSlice(book.id, keys);
  if (!isReaderChapter(first) || !isReaderChapter(next) ||
      ![first,next].every((c,i)=>c.sourceSection && c.bookId===book.id && c.key===keys[i] &&
        c.chapterIndex===i+1 && !c.preview && 'local-'+c.revision===book.id && c.blocks.length)) return 1;
  const [image] = first.blocks;
  return first.blocks.length===1 && image.type==='figure' && !image.caption?.trim() &&
    image.src===book.customCoverUrl ? 2 : 1;
}

const normalize = (s:string) => s.normalize('NFC').toLocaleLowerCase('vi')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function epubLayout(chapter: KvbChapterRecord, bookTitle:string) {
  const edition=(value:string)=>normalize(value).replace(/(?:^| )(?:tập |quyển )?[0-9]+(?= |$)/gu,'').trim();
  const book=edition(bookTitle);
  const front=chapter.chapterIndex<=3 && book.length>=6 && edition(chapter.title)===book;
  const [first,second] = chapter.blocks;
  const line = first && blockText(first).trim();
  if (!line || !['p','subhead'].includes(first.type) || line.length>160) return {omitGenerated:front || chapter.epubRole==='titlepage', titlePage:chapter.epubRole==='titlepage'};
  const name=normalize(line);
  const heading=normalize(chapter.title);
  const title=normalize(bookTitle);
  const matches=!!name && name===heading;
  const bold = first.runs?.some(r=>r.text.trim() && r.bold) &&
    first.runs.every(r=>!r.text.trim() || r.bold);
  const titlePage=chapter.epubRole==='titlepage' || (chapter.chapterIndex<=3 && chapter.blocks.length<=30 &&
    chapter.blocks.every(b=>blockText(b).length<180) &&
    (name===title || (front && edition(line)===book) || (title.length>=6 && name.endsWith(' '+title)) ||
      (name.length>=6 && name!==heading && heading.replace(/\b\d+\b/g,'').replace(/ +/g,' ').trim()===name && !!bold)));
  const isHeading = titlePage || matches || first.type==='subhead' ||
    (!!bold && line.length<=90 && line===line.toLocaleUpperCase('vi') && !!second);
  return { titlePage, isHeading, omitGenerated: front || titlePage || matches || (isHeading && /^(phần|chương|section|chapter) [0-9]+$/.test(heading)) };
}


export type BlockPresentation = 'heading' | 'title' | 'credit' | 'body' | 'scene' | 'prose';
export function epubBlockPresentation(chapter:KvbChapterRecord, layout:ReturnType<typeof epubLayout>, index:number):BlockPresentation|undefined {
  const block=chapter.blocks[index];
  const text=blockText(block).trim();
  const isScene=block.type==='p' && /^[*＊•·▪◆◇✶❋❖⁕~—–_-](?:\s*[*＊•·▪◆◇✶❋❖⁕~—–_-]){1,8}$/u.test(text);
  if(isScene)return 'scene';
  if(layout.titlePage)return index===0 ? 'title' : text.length<180 ? 'credit':'prose';
  if(chapter.epubRole==='copyright-page'||chapter.epubRole==='dedication')return block.type==='subhead'?'heading':'prose';
  if(layout.isHeading&&index===0)return 'heading';
  if(block.type==='subhead')return undefined;
  if(block.type==='p') {
    // The first actual prose follows any number of headings, images, rules
    // or short ornaments. A scene break mid-chapter does not start a new drop cap.
    let lead=true;
    for(let i=0;i<index;i++) {
      const b=chapter.blocks[i];
      if(!((i===0&&layout.isHeading)||b.type==='subhead'||b.type==='figure'||b.type==='hr'||
        (b.type==='p'&&/^[*＊•·▪◆◇✶❋❖⁕~—–_\s-]{2,12}$/u.test(blockText(b).trim())))) {lead=false;break;}
    }
    return lead?'body':undefined;
  }
  return undefined;
}
export function readerOutline(items:EpubReadingToc[], first=1, catalog:KvbChapterMeta[]=[], revision?:string) {
  let count=0;
  function project(nodes:EpubReadingToc[]):EpubReadingToc[] {
    const rows:EpubReadingToc[]=[];
    for(const item of nodes) {
      const children=project(item.children);
      if(item.target && item.target.chapterIndex<first) {
        rows.push(...children);
        continue;
      }
      const label=item.label.replace(/\s+/gu,' ').trim();
      const prev=rows[rows.length-1];
      if(prev && item.target && prev.label===label && !children.length && !prev.children.length &&
        prev.target?.chapterIndex===item.target.chapterIndex &&
        prev.target.anchor?.blockId===item.target.anchor?.blockId &&
        prev.target.anchor?.offset===item.target.anchor?.offset) continue;
      rows.push({...item,label,children});
      count++;
    }
    return rows;
  }
  const projected=project(items);
  const covered=new Set<number>();
  function collect(nodes:EpubReadingToc[]) {
    for(const item of nodes) {
      if(item.target)covered.add(item.target.chapterIndex);
      collect(item.children);
    }
  }
  collect(projected);
  const missing=catalog.filter(m=>m.chapterIndex>=first && m.downloaded && !m.preview &&
    m.revision===revision && !covered.has(m.chapterIndex))
    .map(m=>({label:m.title.trim() || 'Phần '+m.chapterIndex, target:{chapterIndex:m.chapterIndex},children:[]}));
  if(missing.length) {
    projected.push({label:items.length?'Các phần bổ sung từ sách':'Các phần theo thứ tự sách',children:missing});
    count+=missing.length+1;
  }
  return {items:projected,count,supplemented:missing.length};
}
