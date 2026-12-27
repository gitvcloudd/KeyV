import type { KvbChapterRecord, KvbSemanticBlock } from '../types/keyv';
import { storageAdapter } from '../db/storageAdapter';
import { inspectEpub } from '../engine/epubPackage';
import { projectEpub } from '../engine/epubContent';

// A single verified archive, never a rewritten chapter or a second library.
let cached: {id:string; pkg:ReturnType<typeof inspectEpub>} | undefined;
async function verified(id:string) {
  const source=await storageAdapter.getOriginalSource(id);
  if(source?.format!=='EPUB'||id!=='local-'+source.sha256||source.blob.size>32*1024*1024) throw Error();
  const bytes=new Uint8Array(await source.blob.arrayBuffer());
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==source.sha256) throw Error();
  return inspectEpub(bytes);
}

export async function withEditionPaint(chapter:KvbChapterRecord):Promise<KvbChapterRecord> {
  const id=chapter.bookId;
  if(chapter.epubPaintVersion || !chapter.sourceSection || id!=='local-'+chapter.revision) return chapter;
  try {
    if(cached?.id!==id) cached={id,pkg:verified(id)};
    const pkg=await cached.pkg;
    const path=pkg.publication.spine[chapter.chapterIndex-1];
    if(!path) return chapter;
    const slice=await projectEpub({...pkg,cover:undefined,publication:{...pkg.publication,spine:[path],toc:[]}});
    const blocks=slice.chapters[0].blocks;
    if(blocks.length!==chapter.blocks.length) return chapter;
    const painted=chapter.blocks.map((b,i)=>{
      const other=blocks[i];
      if(b.type!==other.type||b.runs?.length!==other.runs?.length) throw Error();
      if(!b.runs) return b;
      return {...b,runs:b.runs.map((r,j)=>{
        const match=other.runs![j];
        if(r.text!==match.text) throw Error();
        return {...r,epubPaint:match.epubPaint};
      })};
    });
    return {...chapter,blocks:painted,epubPaintVersion:1};
  } catch {
    if(cached?.id===id) cached=undefined;
    return chapter;
  }
}

const rgb=/^rgb\(\d{1,3}, \d{1,3}, \d{1,3}\)$/;
function readableInk(bg:string,fg?:string) {
  const luminance=(rgb:string)=>{
    const [r,g,b]=rgb.match(/\d+/g)!.map(x=>{
      const channel=Number(x)/255;
      return channel<=.04045 ? channel/12.92 : ((channel+.055)/1.055)**2.4;
    });
    return .2126*r+.7152*g+.0722*b;
  };
  const a=luminance(bg);
  if(fg) {
    const b=luminance(fg);
    if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=3) return fg;
  }
  return a>.18?'black':'white';
}
export function editionPaint(block:KvbSemanticBlock) {
  const run=block.runs?.find(r=>r.text.trim());
  const paint=run?.epubPaint;
  if(!paint || !run) return {};
  const heading=block.type==='subhead';
  const initial=block.type==='p' && paint.floated===true && (paint.scale??0)>=2 &&
    /^\p{L}\p{M}*$/u.test(run.text) && !run.link && !run.footnote;
  const paper=paint.paper && rgb.test(paint.paper) ? paint.paper : undefined;
  const ink=paint.ink && rgb.test(paint.ink) ? paint.ink : undefined;
  const align=paint.align && ['left','right','center','justify'].includes(paint.align) ? paint.align : undefined;
  const style={
    '--edition-bg':paper,
    '--edition-ink':paper ? readableInk(paper,ink) : undefined,
    '--edition-align':align,
    '--edition-indent':Number.isFinite(paint.indent)?Math.max(0,Math.min(3,paint.indent!))+'em':undefined,
    '--edition-size':Number.isFinite(paint.scale)? Math.max(.8,Math.min(initial?5:2,paint.scale!))+'em':undefined,
  } as React.CSSProperties;
  return {style,'data-source-initial':initial || undefined,'data-source-band':heading && paper ? true : undefined,
    'data-source-paragraph':block.type==='p' || undefined};
}
