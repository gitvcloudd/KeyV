import { editionLabel, sectionLabel, sameOpening } from './editionLabels';
import { blockText } from './textAddress';
import type { KvbChapterRecord } from '../types/keyv';

type HeadingSource = Pick<KvbChapterRecord, 'title' | 'role' | 'chapterIndex' | 'sourceSection'>;

export function chapterHeading(chapter: HeadingSource) {
  const role = chapter.role ?? 'chapter';
  const kind = role === 'volume' ? 'Quyển' : role === 'part' ? 'Phần' : 'Chương';
  const title = chapter.sourceSection ? editionLabel(chapter.title) : chapter.title.trim();
  const match = /^(Chương|Phần|Quyển)\s+([0-9]+|[ivxlcdm]+)(?:\s*[:.·–—-]\s+(.+))?$/iu.exec(title);
  const printed = match?.[1].toLocaleLowerCase('vi') === kind.toLocaleLowerCase('vi') ? match : null;
  const sourceLabel = /^\d{1,5}[.)]\s+\S/u.test(title) ? sectionLabel(title) : 'Phần ' + chapter.chapterIndex;
  const label = !printed && chapter.sourceSection ? sourceLabel : printed ? kind + ' ' + printed[2] : role === 'chapter' ? kind + ' ' + chapter.chapterIndex : kind;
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
  const normalized=(text:string)=>editionLabel(text).toLocaleLowerCase('vi');
  const title=normalized(chapter.title);
  if(title.length>140)return true;
  const first=chapter.blocks.slice(0,4).find(b=>blockText(b).trim());
  if (first && normalized(blockText(first)) === title) return true;
  if (first?.type === 'subhead' && sameOpening(title, blockText(first))) return true;
  // Short credits may precede the real heading. Only suppress decoration.
  for (const block of chapter.blocks.slice(0, 8)) {
    if (block.type === 'subhead') return normalized(blockText(block)) === title;
    if (blockText(block).length > 100) break;
  }
  return false;
}
