import { blockText } from './textAddress';
import type { KvbChapterRecord } from '../types/keyv';

type HeadingSource = Pick<KvbChapterRecord, 'title' | 'role' | 'chapterIndex' | 'sourceSection'>;

export function chapterHeading(chapter: HeadingSource) {
  const role = chapter.role ?? 'chapter';
  const kind = role === 'volume' ? 'Quyển' : role === 'part' ? 'Phần' : 'Chương';
  const title = chapter.title.trim();
  const match = /^(Chương|Phần|Quyển)\s+([0-9]+|[ivxlcdm]+)(?:\s*[:.·–—-]\s+(.+))?$/iu.exec(title);
  const printed = match?.[1].toLocaleLowerCase('vi') === kind.toLocaleLowerCase('vi') ? match : null;
  const label = !printed && chapter.sourceSection ? 'Phần ' + chapter.chapterIndex : printed ? kind + ' ' + printed[2] : role === 'chapter' ? kind + ' ' + chapter.chapterIndex : kind;
  // Keep an explicit title intact if it already supplies a heading without a parseable delimiter.
  const alreadyLabeled = title.toLocaleLowerCase('vi').startsWith(kind.toLocaleLowerCase('vi') + ' ');
  return {
    label,
    number: printed?.[2],
    title: printed?.[3] ?? title,
    kicker: printed?.[3] || !alreadyLabeled ? label : '',
  };
}

// Keep the addressable text in the body. Suppress only generated decoration,
// never the source block (which may include a link or a note).
export function redundantOpening(chapter:KvbChapterRecord){
  if(!chapter.sourceSection||chapter.subtitle?.trim())return false;
  const normalized=(text:string)=>text.normalize('NFC').replace(/\s+/g,' ').trim().toLowerCase();
  const title=normalized(chapter.title);
  if(title.length>140)return true;
  const first=chapter.blocks.slice(0,4).find(b=>blockText(b).trim());
  return !!first && normalized(blockText(first))===title;
}
