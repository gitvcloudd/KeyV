import type { EpubToc } from './epubPackage';

export type EpubAnchor = { blockId: string; offset: number };
export type EpubReadingTarget = { chapterIndex: number; anchor?: EpubAnchor };
export type EpubReadingToc = { label: string; target?: EpubReadingTarget; children: EpubReadingToc[] };

/** A projection for the Reader. The unmodified nav/NCX stays in publication.
 * Missing fragments stay unavailable rather than jumping to a chapter start. */
export function readingToc(toc: EpubToc[], spine: string[], anchors: Map<string, Map<string, EpubAnchor>>) {
  const order = new Map(spine.map((p,i)=>[p,i+1]));
  let count=0, unresolved=0;
  function visit(items: EpubToc[]): EpubReadingToc[] {
    return items.map(item=>{
      if (++count > 4096) throw new Error('EPUB: mục lục vượt 4096 mục.');
      const chapterIndex=item.target && order.get(item.target.path);
      const anchor=item.target?.fragment ? anchors.get(item.target.path)?.get(item.target.fragment) : undefined;
      const target=chapterIndex && (!item.target?.fragment || anchor) ? {chapterIndex,anchor} : undefined;
      if(item.target && !target) unresolved++;
      return {label:item.label, target, children:visit(item.children)};
    });
  }
  return {toc:visit(toc), unresolved};
}
