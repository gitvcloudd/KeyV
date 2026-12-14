import type { KvbChapterMeta, KvbChapterRecord, ReadingLocation } from '../types/keyv';
import { excerpt, fingerprint, foldQuery, sourceLocation, validItem } from './navigationModel';
import { foldWithSource, indexChapter } from './textAddress';

export type Hit = ReturnType<typeof excerpt> & {
  meta: KvbChapterMeta; location: ReadingLocation; end: number; hash: string;
};
export type SearchCursor = { key: string; block: number; offset: number; hash: string };
export type SearchPage = { hits: Hit[]; next?: SearchCursor; skipped: number; unavailable: number };
export type SearchBatch = {
  rows: { meta: KvbChapterMeta; chapter?: KvbChapterRecord }[];
  query: string; limit: number; cursor?: SearchCursor;
};

// The main thread sends a bounded number of local chapters. Return a bounded
// slice, resuming by source offset, so a common word cannot fill memory.
export async function searchBatch({ rows, query, limit, cursor }: SearchBatch): Promise<SearchPage> {
  const needle = foldQuery(query.trim());
  const hits: Hit[] = [];
  let skipped = 0, unavailable = 0;
  if (!needle) return { hits, skipped, unavailable };
  if (!Intl.Segmenter) throw new Error('Không thể xác định cụm ký tự trên trình duyệt này.');
  for (const { meta, chapter } of rows) {
    if (chapter && !meta.downloaded && !meta.preview && meta.revision) { unavailable++; continue; }
    if (meta.preview || !meta.revision || !validItem(meta, chapter)) { skipped++; continue; }
    const blocks = indexChapter(chapter);
    const resume = cursor?.key === meta.key ? cursor : undefined;
    let hash = resume ? await fingerprint(chapter) : '';
    // A cursor is a position in one edition, not merely a chapter key.
    if (resume && hash !== resume.hash) { skipped++; continue; }
    for (let i = resume?.block ?? 0; i < blocks.length; i++) {
      const { text, id } = blocks[i];
      if (!foldQuery(text).includes(needle)) continue;
      const map = foldWithSource(text)!;
      const folded = map.folded.replace(/\s/g, ' ');
      let minimum = i === resume?.block ? resume.offset : 0;
      for (let at = folded.indexOf(needle); at >= 0; at = folded.indexOf(needle, at + needle.length)) {
        const offset = map.starts[at], end = map.ends[at + needle.length - 1];
        if (offset < minimum) continue;
        hash ||= await fingerprint(chapter);
        if (hits.length >= limit) return { hits, next: { key: meta.key, block: i, offset, hash }, skipped, unavailable };
        const location = sourceLocation(chapter, { blockId: id, offset });
        hits.push({ meta, location, end, hash, ...excerpt(text, offset, end) });
        minimum = end;
      }
    }
  }
  return { hits, skipped, unavailable };
}
