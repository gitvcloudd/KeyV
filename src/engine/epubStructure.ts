import type { KvbChapterRecord } from '../types/keyv';

// Prefer explicit semantic roles on a document or its sole content wrapper.
// A nested chapter inside a title page must not change the whole section role.
const roles=['cover','titlepage','copyright-page','dedication','preface','foreword','introduction','part','chapter','epilogue','afterword','appendix','toc'] as const;
export function sectionRole(tokens:readonly string[]):KvbChapterRecord['epubRole'] {
  const matches=roles.filter(role=>tokens.includes(role));
  return matches.length===1 ? matches[0] : undefined;
}
export function chooseSectionTitle(nav:string|undefined, heading:string|undefined, documentTitle:string|undefined, index:number) {
  const clean=(s:string|undefined)=>s?.replace(/\s+/gu,' ').trim()||'';
  const n=clean(nav), h=clean(heading), d=clean(documentTitle);
  // Replace only boilerplate labels, never editorial labels or anchor names.
  const generic=(s:string)=>/^(?:phần|section|chapter|chương|untitled|không tên|index)(?:\s+\d+)?$/iu.test(s);
  return n && !generic(n) ? n : h && h.length<=180 ? h : n || d || 'Phần '+index;
}

import type { EpubReadingToc } from './epubToc';
import { blockText } from '../reader/textAddress';
/** Supplemental outline, separate from nav/NCX. Only explicit headings
 * with an actual source block are eligible; no prose extraction or rewriting. */
export function supplementaryHeadings(chapters:Pick<KvbChapterRecord,'chapterIndex'|'title'|'blocks'>[], toc:EpubReadingToc[]) {
  const addressed=new Set<string>(), labels=new Set<string>();
  const normal=(s:string)=>s.normalize('NFC').replace(/\s+/gu,' ').trim().toLocaleLowerCase('vi');
  function visit(nodes:EpubReadingToc[]) {
    for(const node of nodes) {
      if(node.target) {
        const {chapterIndex,anchor}=node.target;
        labels.add(chapterIndex+'/'+normal(node.label));
        if(anchor)addressed.add(chapterIndex+'/'+anchor.blockId);
      }
      visit(node.children);
    }
  }
  visit(toc);
  let remaining=4096;
  const groups:EpubReadingToc[]=[];
  for(const chapter of chapters) {
    const children:EpubReadingToc[]=[];
    const stack:{level:number;node:EpubReadingToc}[]=[];
    for(let i=0;i<chapter.blocks.length&&remaining;i++) {
      const b=chapter.blocks[i], level=b.epubHeadingLevel;
      if(b.type!=='subhead'||!level||!b.id)continue;
      const label=blockText(b).replace(/\s+/gu,' ').trim();
      if(!label||label.length>180||i===0&&normal(chapter.title)===normal(label)||
        addressed.has(chapter.chapterIndex+'/'+b.id)||labels.has(chapter.chapterIndex+'/'+normal(label)))continue;
      const node:EpubReadingToc={label, target:{chapterIndex:chapter.chapterIndex,anchor:{blockId:b.id,offset:0}},children:[]};
      while(stack.length&&stack[stack.length-1].level>=level)stack.pop();
      (stack.length?stack[stack.length-1].node.children:children).push(node);
      stack.push({node,level});remaining--;
    }
    if(children.length)groups.push({label:chapter.title,target:{chapterIndex:chapter.chapterIndex},children});
    if(!remaining)break;
  }
  return groups;
}
