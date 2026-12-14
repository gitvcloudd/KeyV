import type { KvbChapterRecord } from '../types/keyv';

type HeadingSource = Pick<KvbChapterRecord, 'title' | 'role' | 'chapterIndex'>;

export function chapterHeading(chapter: HeadingSource) {
  const role = chapter.role ?? 'chapter';
  const kind = role === 'volume' ? 'Quyển' : role === 'part' ? 'Phần' : 'Chương';
  const title = chapter.title.trim();
  const match = /^(Chương|Phần|Quyển)\s+([0-9]+|[ivxlcdm]+)(?:\s*[:.·–—-]\s*(.+))?$/iu.exec(title);
  const printed = match?.[1].toLocaleLowerCase('vi') === kind.toLocaleLowerCase('vi') ? match : null;
  const label = printed ? kind + ' ' + printed[2] : role === 'chapter' ? kind + ' ' + chapter.chapterIndex : kind;
  // Keep an explicit title intact if it already supplies a heading without a parseable delimiter.
  const alreadyLabeled = title.toLocaleLowerCase('vi').startsWith(kind.toLocaleLowerCase('vi') + ' ');
  return {
    label,
    number: printed?.[2],
    title: printed?.[3] ?? chapter.title,
    kicker: printed?.[3] || !alreadyLabeled ? label : '',
  };
}
