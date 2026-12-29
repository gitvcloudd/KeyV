import {staticFigure,pngReadingCopy} from './epubFigures';
import { sectionRole, chooseSectionTitle, supplementaryHeadings } from './epubStructure';
import type { KvbSemanticBlock, KvbTextRun } from '../types/keyv';
import { blockText, graphemeStart } from '../reader/textAddress';
import { readingToc, type EpubAnchor } from './epubToc';
import { readerRaster } from '../reader/readerRaster';
import { epubStyleReader } from './epubStyles';
import { children, descendants, inspectEpub, readEpubXml, resolveEpubTarget, semantic, MAX_EPUB_SPINE, type EpubTarget } from './epubPackage';

type Package = Awaited<ReturnType<typeof inspectEpub>>;
const normal = (s: string) => s.replace(/[\t\r\n ]+/g,' ');
const noteKind = (el: Element) => semantic(el).some(x=>['footnote','endnote','rearnote'].includes(x)) ||
  ['doc-footnote','doc-endnote'].includes(el.getAttribute('role')||'');
const blockNames = new Set(['p','h1','h2','h3','h4','h5','h6','blockquote','pre','li','dt','dd','div','section','article','aside','nav','header','footer','main','body','ol','ul','dl','figure','table','hr']);

// An EPUB cover often uses SVG solely as a scalable wrapper for a raster.
// Never render SVG markup, CSS, event handlers or external URLs. A vector,
// composite, transformed or interactive SVG still needs a dedicated renderer.
function svgRaster(el:Element):{href:string;alt?:string}|undefined {
  const svg='http://www.w3.org/2000/svg', xlink='http://www.w3.org/1999/xlink';
  if(el.namespaceURI!==svg) return;
  const allowedRoot=new Set(['id','class','version','width','height','viewBox','preserveAspectRatio','role','aria-label','aria-labelledby','aria-describedby']);
  const allowedImage=new Set(['id','class','width','height','x','y','preserveAspectRatio','href','role','aria-label','aria-labelledby','aria-describedby']);
  function attrs(node:Element,allowed:Set<string>) {
    return Array.from(node.attributes).every(a=>
      a.namespaceURI==='http://www.w3.org/2000/xmlns/' ||
      (!a.namespaceURI && allowed.has(a.name)) ||
      (node.localName==='image' && a.namespaceURI===xlink && a.localName==='href'));
  }
  if(!attrs(el,allowedRoot)) return;
  const nodes=Array.from(el.children);
  const images=nodes.filter(n=>n.namespaceURI===svg&&n.localName==='image');
  if(images.length!==1 || nodes.some(n=>n.namespaceURI!==svg||
    !['title','desc','image'].includes(n.localName)||n.children.length>0)) return;
  if(Array.from(el.childNodes).some(n=>[3,4].includes(n.nodeType)&&n.textContent?.trim())) return;
  const image=images[0];
  if(!attrs(image,allowedImage) || image.textContent?.trim()) return;
  if(nodes.some(n=>n!==image&& !attrs(n,new Set(['id'])))) return;
  const href=image.getAttribute('href'), legacy=image.getAttributeNS(xlink,'href');
  if(href&&legacy&&href!==legacy) return;
  const src=href||legacy;
  if(!src) return;
  const alt=el.getAttribute('aria-label')||image.getAttribute('aria-label')||nodes.find(n=>n.localName==='title')?.textContent?.trim()||undefined;
  return {href:src,alt};
}

export async function projectEpub(pkg: Package, task?: import('./bookModel').ImportTask) {
  const {archive,publication}=pkg;
  const warnings=new Set<string>();
  // Most long novels contain one XHTML entry per chapter. Keep only a
  // small working set of parsed documents, not thousands of live DOMs.
  type CachedDoc={doc:Document;ids:Map<string,Element>;bytes:number};
  const docs=new Map<string,CachedDoc>();
  const maxCachedDocs=12,maxCachedBytes=16*1024*1024;
  const maxWorkBytes=384*1024*1024,maxReads=MAX_EPUB_SPINE*3;
  let cachedBytes=0,workBytes=0,reads=0;
  class DocumentBudgetError extends Error {}
  const images=new Map<string,string>();
  let imageBudget=0;
  const manifest=new Map(publication.resources.map(r=>[r.path,r]));
  async function docFor(path:string) {
    const hit=docs.get(path);
    if(hit){docs.delete(path);docs.set(path,hit);return hit;}
    if (manifest.get(path)?.mediaType!=='application/xhtml+xml') throw new Error('EPUB: mục XHTML không có trong manifest.');
    if(++reads>maxReads) throw new DocumentBudgetError('EPUB: vượt ngân sách đọc lại XHTML.');
    let bytes=0;
    const doc=await readEpubXml(archive,path,size=>{
      bytes=size;workBytes+=size;
      if(workBytes>maxWorkBytes) throw new DocumentBudgetError('EPUB: vượt ngân sách xử lý XHTML 384 MiB.');
    });
    const map=new Map<string,Element>();
    for(const el of Array.from(doc.getElementsByTagName('*'))) {
      const id=el.getAttribute('id') || el.getAttributeNS('http://www.w3.org/XML/1998/namespace','id');
      if(id) {
        const first=map.get(id);
        if(first){
          // Some editors emit a redundant empty bookmark after a named
          // link, or copy a TOC heading's ID onto following paragraphs.
          const empty=first.localName==='a' && first.textContent?.trim() &&
            el.localName==='a'&&!el.children.length&&!el.textContent?.trim()&&!el.hasAttribute('href');
          const heading=/^h[1-6]$/.test(first.localName)&&el.localName==='p'&&
            first.parentElement===el.parentElement&&tocEntries.some(t=>t.path===path&&t.fragment===id&&
              t.label.trim()===first.textContent?.trim());
          if(!empty&&!heading)throw new Error('EPUB: ID trùng trong '+path);
          warnings.add('Mốc trùng trong EPUB. Giữ liên kết có chữ hoặc tiêu đề khớp mục lục.');
          continue;
        }
        map.set(id,el);
      }
    }
    while(docs.size>=maxCachedDocs || cachedBytes+bytes>maxCachedBytes){
      const oldest=docs.keys().next().value!;
      cachedBytes-=docs.get(oldest)!.bytes;docs.delete(oldest);
    }
    const entry={doc,ids:map,bytes};
    docs.set(path,entry);cachedBytes+=bytes;
    return entry;
  }
  async function raster(path:string) {
    if(images.has(path)) return images.get(path)!;
    const mime=manifest.get(path)?.mediaType;
    if(mime==='image/svg+xml'){
      const source=await archive.read(path,2*1024*1024);
      const result=await staticFigure(source);
      imageBudget+=Math.ceil(result.length*.75);
      if(imageBudget>32*1024*1024)throw new Error('EPUB: ảnh vượt giới hạn bản nhập thử.');
      warnings.add('Hình SVG tĩnh hiển thị dưới dạng ảnh PNG.');
      images.set(path,result);
      return result;
    }
    if(!mime || !/^image\/(png|jpeg|gif|webp|avif)$/.test(mime)) throw new Error('EPUB: hình ảnh chưa được hỗ trợ: '+path);
    const rawBytes=await archive.read(path);
    const bytes=mime==='image/png'?pngReadingCopy(rawBytes):rawBytes;
    if(bytes!==rawBytes)warnings.add('Bản đọc bỏ byte thừa sau ảnh PNG đã kiểm tra.');
    imageBudget+=bytes.length;
    if(bytes.length>8*1024*1024 || imageBudget>32*1024*1024) throw new Error('EPUB: ảnh vượt giới hạn bản nhập thử.');
    let raw='';
    for(let i=0;i<bytes.length;i+=16384) raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
    const url='data:'+mime+';base64,'+btoa(raw);
    if(!readerRaster(url)) throw new Error('EPUB: ảnh không hợp lệ: '+path);
    images.set(path,url);return url;
  }
  const tocEntries: {label:string;path:string;fragment:string}[]=[];
  function collect(items:typeof publication.toc) {
    for(const item of items) {
      if(item.target) tocEntries.push({label:item.label,...item.target});
      collect(item.children);
    }
  }
  collect(publication.toc);
  const anchors=new Map<string,Map<string,EpubAnchor>>();
  const spineOrder=new Map(publication.spine.map((path,i)=>[path,i+1]));
  const requests=new Map<string,Set<string>>();
  function request(target:EpubTarget) {
    if(!target.fragment || !spineOrder.has(target.path)) return;
    let set=requests.get(target.path);
    if(!set) requests.set(target.path,set=new Set());
    set.add(target.fragment);
  }
  tocEntries.forEach(request);
  // Collect forward and backward references before projecting text, so a
  // fragment need not appear in the nav document to be addressable.
  // Retain targets and a per-section link budget, never DOM element
  // references across passes. Reconstruct the small WeakMap for the
  // current section after it is parsed again.
  const allowedLinks=new Map<string,number>();
  const maxLinks=16_384;
  let linkCount=0;
  // Stored ZIP entries can chain microtasks without yielding to touch events.
  let yielded=performance.now(), reported=-Infinity;
  async function checkpoint(label:string, done:number) {
    task?.signal?.throwIfAborted();
    const now=performance.now();
    if(!done || now-reported>=250) {
      task?.report?.(label+' · '+done+'/'+publication.spine.length+' phần');
      reported=now;
    }
    if(now-yielded>=80) {
      await new Promise(resolve=>setTimeout(resolve,0));
      yielded=performance.now();
      task?.signal?.throwIfAborted();
    }
  }
  outer: for(const [index,path] of publication.spine.entries()) {
    if(task) await checkpoint('Kiểm tra liên kết',index);
    let sectionLinks=0;
    for(const el of descendants((await docFor(path)).doc,'a')) {
      const href=el.getAttribute('href');
      if(!href) continue;
      if(++linkCount>maxLinks) {
        warnings.add('Liên kết vượt giới hạn '+maxLinks+'; giữ nhãn và nguồn của các liên kết còn lại.');
        allowedLinks.set(path,sectionLinks);
        break outer;
      }
      sectionLinks++;
      try {
        const target=resolveEpubTarget(path,href);
        if(spineOrder.has(target.path)) request(target);
      } catch { /* external or invalid: keep text */ }
    }
    allowedLinks.set(path,sectionLinks);
  }
  const pending=new WeakMap<KvbTextRun,EpubTarget>();
  const stylesFor=epubStyleReader(pkg,warnings);
  if(publication.resources.some(r=>/font|opentype|truetype/.test(r.mediaType)))
    warnings.add('Phông nhúng giữ trong EPUB. Có thể chọn tệp phông nội bộ được hỗ trợ trong tùy chỉnh đọc; CSS phông nguồn không tự áp dụng.');
  const chapters=[];
  for(const [index,path] of publication.spine.entries()) {
    if(task) await checkpoint('Đọc nội dung',index);
    const {doc,ids}=await docFor(path);
    const links=new WeakMap<Element,EpubTarget>();
    let remaining=allowedLinks.get(path)??0;
    for(const el of descendants(doc,'a')){
      const href=el.getAttribute('href');
      if(!href)continue;
      if(remaining--<=0)break;
      try {
        const target=resolveEpubTarget(path,href);
        if(spineOrder.has(target.path)) links.set(el,target);
      } catch { /* preserve label */ }
    }
    const styleFor=await stylesFor(doc,path);
    const body=descendants(doc,'body')[0];
    if(!body) throw new Error('EPUB: thiếu body XHTML.');
    const navTitle=tocEntries.find(t=>t.path===path && !t.fragment)?.label ||
      tocEntries.find(t=>t.path===path)?.label;
    const heading=(descendants(body,'h1')[0]||descendants(body,'h2')[0])?.textContent?.trim();
    const title=chooseSectionTitle(navTitle,heading,descendants(doc,'title')[0]?.textContent?.trim(),index+1);
    const wrapper=body.children.length===1 ? body.children[0] : undefined;
    const epubRole=sectionRole(semantic(body)) || (wrapper && sectionRole(semantic(wrapper)));
    const blocks:KvbSemanticBlock[]=[];
    const footnotes:Record<string,string>=Object.create(null);
    let seq=0, gapBefore=false, headingLevel:number|undefined;
    const requested=requests.get(path) ?? new Set();
    const chapterAnchors=new Map<string,EpubAnchor>();
    anchors.set(path,chapterAnchors);
    let marks: {id:string; run:number}[]=[];
    const mark=(el:Element,run:number)=>{
      const id=el.getAttribute('id') || el.getAttributeNS('http://www.w3.org/XML/1998/namespace','id');
      if(id && requested.has(id) && ids.get(id)===el) marks.push({id,run});
    };
    const add=(block:KvbSemanticBlock, runs:KvbTextRun[] = [])=>{
      const id='b'+(++seq);
      const text=blockText(block);
      const offsets=[0];
      for(const run of runs) offsets.push(offsets[offsets.length-1]+run.text.length);
      for(const m of marks) {
        const offset=offsets[m.run];
        if(offset!==undefined && offset<text.length)
          chapterAnchors.set(m.id,{blockId:id,offset:graphemeStart(text,offset)});
      }
      marks=[];
      blocks.push({id,...block,
        ...(gapBefore ? {epubGapBefore:true} : {}),
        ...(block.type==='subhead' && headingLevel ? {epubHeadingLevel:headingLevel} : {})});
      gapBefore=false;
    };
    let buffer:KvbTextRun[]=[];
    let kind:KvbSemanticBlock['type']='p';
    const flush=()=>{
      if(buffer.map(r=>r.text).join('').trim() || buffer.some(r=>r.footnote)) {
        // HTML collapsible whitespace only; NBSP/NFD retained.
        for(let i=1;i<buffer.length;i++) if(buffer[i-1].text.endsWith(' ') && buffer[i].text.startsWith(' '))
          buffer[i].text=buffer[i].text.slice(1);
        add({type:kind,runs:buffer.filter(r=>r.text.length>0)},buffer);
      }
      else if(buffer.length) {
        if(buffer.some(r=>/[\n\u00a0]/u.test(r.text)))gapBefore=true;
        marks=marks.map(m=>({...m,run:0}));
      }
      buffer=[];
    };
    function append(run:KvbTextRun,link?:EpubTarget) {
      if(link) pending.set(run,link);
      buffer.push(run);
    }
    // A single XHTML table of contents can link thousands of sections.
    let visited=0;
    async function walk(node:Node,style:Omit<KvbTextRun,'text'>={},depth=0,link?:EpubTarget):Promise<void> {
      if(task && ++visited%64===0) await checkpoint('Đọc nội dung',index);
      if(depth>120) throw new Error('EPUB: XHTML lồng quá sâu.');
      if(node.nodeType===3 || node.nodeType===4) {
        const text=node.nodeValue||'';
        if(text) append({...style,text:kind==='code'?text:normal(text)},link);
        return;
      }
      if(node.nodeType!==1) return;
      const el=node as Element,tag=el.localName.toLowerCase();
      if(['script','style','link'].includes(tag)) {
        warnings.add('Kiểu trang/mã nhúng không được thực thi; vẫn giữ trong nguồn.');
        return;
      }
      if(tag==='svg') {
        const image=svgRaster(el);
        if(!image) throw new Error('EPUB: nội dung SVG phức tạp cần renderer chuyên biệt.');
        const target=resolveEpubTarget(path,image.href);
        if(target.fragment) throw new Error('EPUB: SVG ảnh có đích fragment chưa hỗ trợ.');
        flush();mark(el,0);
        add({type:'figure',src:await raster(target.path),alt:image.alt});
        warnings.add('SVG bọc một ảnh raster được trình bày bằng ảnh gốc; giữ nguyên SVG trong nguồn.');
        return;
      }
      if(['audio','video','object','iframe','math','canvas','input','form'].includes(tag))
        throw new Error('EPUB: nội dung '+tag+' cần renderer chuyên biệt.');
      const isBlock=blockNames.has(tag)||tag==='figcaption'||tag==='img';
      if(isBlock) flush();
      mark(el,buffer.length);
      if(tag==='img') {
        const src=el.getAttribute('src');
        if(!src) throw new Error('EPUB: ảnh thiếu nguồn.');
        const figure=el.parentElement?.localName==='figure'?el.parentElement:undefined;
        add({type:'figure',src:await raster(resolveEpubTarget(path,src).path),alt:el.getAttribute('alt')||undefined,
          caption:undefined});
        // Figure caption remains a separate source block in its exact order.
        if(figure && children(figure,'figcaption').length) warnings.add('Chú thích ảnh được giữ ở đoạn riêng.');
        return;
      }
      if(tag==='hr') {add({type:'hr'});return;}
      if(tag==='br') {append({...style,text:'\n'},link);return;}
      if(tag==='table') {
        if(descendants(el,'table').length || descendants(el,'img').length) throw new Error('EPUB: bảng lồng/ảnh trong bảng chưa hỗ trợ.');
        if(Array.from(el.getElementsByTagName('*')).some(x=>x.hasAttribute('colspan')||x.hasAttribute('rowspan')))
          warnings.add('Bảng có ô gộp được trình bày dưới dạng ô văn bản.');
        for(const caption of children(el,'caption')) if(caption.textContent?.trim()) add({type:'p',text:caption.textContent});
        const rows=descendants(el,'tr').map(row=>Array.from(row.children).filter(c=>['td','th'].includes(c.localName)).map(c=>c.textContent||''));
        if(rows.length && rows.some(row=>row.length)) add({type:'table',rows});
        else if(el.textContent?.trim()) add({type:'p',text:el.textContent});
        return;
      }
      const next=styleFor(el,style);
      if(tag==='ruby') {
        const rt=children(el,'rt').map(e=>e.textContent||'').join(' ');
        const base=Array.from(el.childNodes).filter(n=>n.nodeType!==1||!['rt','rp'].includes((n as Element).localName)).map(n=>n.textContent||'').join('');
        if(base) append({...next,text:base,ruby:rt||undefined},link);
        return;
      }
      if(tag==='a' && el.hasAttribute('href')) {
        const href=el.getAttribute('href')!;
        try {
          const to=resolveEpubTarget(path,href);
          if(to.fragment && manifest.get(to.path)?.mediaType==='application/xhtml+xml') {
            const target=(await docFor(to.path)).ids.get(to.fragment);
            if(target && (noteKind(target)||semantic(el).includes('noteref')||el.getAttribute('role')==='doc-noteref')) {
              const content=target.textContent?.trim();
              if(content && !descendants(el,'img').length) {
                const key='note'+(Object.keys(footnotes).length+1);
                footnotes[key]=content;
                buffer.push({...next,text:normal(el.textContent||''),footnote:key});
                return;
              }
            }
          }
        } catch(e) {
          if(e instanceof DocumentBudgetError)throw e;
          /* keep visible anchor label; do not navigate */
        }
        link=links.get(el);
        if(!link) warnings.add('Liên kết ngoài spine hoặc không hợp lệ giữ nguyên nhãn và nguồn; không mở tự động.');
      }
      const previous=kind, previousHeading=headingLevel;
      if(isBlock) {
        if(/^h[1-6]$/.test(tag)) {kind='subhead';headingLevel=Number(tag.slice(1));}
        else if(tag==='blockquote') kind='quote';
        else if(tag==='pre') kind='code';
        else if(semantic(el).some(x=>x==='poem'||x==='verse') || /(?:^|\s)(poem|poetry|verse)(?:$|\s)/i.test(el.getAttribute('class')||'')) kind='verse';
        else if(tag==='p' && previous!=='quote' && previous!=='verse') kind='p';
      }
      for(const child of Array.from(el.childNodes)) await walk(child,next,depth+1,link);
      if(isBlock) {flush();kind=previous;headingLevel=previousHeading;}
    }
    await walk(body);flush();
    if(!blocks.some(b=>b.src || b.text?.trim() || b.runs?.some(r=>r.text.trim()) || b.rows?.length))
      throw new Error('EPUB: spine không có nội dung đọc: '+path);
    chapters.push({epubPaintVersion:1 as const,chapterIndex:index+1,title,blocks,footnotes,...(epubRole ? {epubRole} : {})});
  }
  for(const chapter of chapters) for(const block of chapter.blocks) for(const run of block.runs??[]) {
    const target=pending.get(run);
    if(!target) continue;
    const chapterIndex=spineOrder.get(target.path);
    const anchor=target.fragment?anchors.get(target.path)?.get(target.fragment):undefined;
    if(chapterIndex && (!target.fragment || anchor)) run.link={chapterIndex,anchor};
    else warnings.add('Liên kết nội bộ chưa có đích chữ hợp lệ; giữ nguyên nhãn và nguồn.');
  }
  const projected=readingToc(publication.toc,publication.spine,anchors);
  if(projected.unresolved) warnings.add('Có '+projected.unresolved+' mục lục chưa có đích chữ hợp lệ; giữ nguyên mục nguồn và danh sách phần theo spine.');
  let cover:string|undefined;
  if(pkg.cover) {
    try {cover=await raster(pkg.cover.path);}
    catch {warnings.add('Bìa gốc giữ trong EPUB; chưa thể hiển thị ảnh bìa.');}
  }
  // Explicit body cover semantics are sufficient only for a pure raster
  // page; never absorb an illustration or discard a caption by inference.
  const first=chapters[0];
  if(!cover&&first?.epubRole==='cover'&&first.blocks.length===1&&first.blocks[0].type==='figure'&&
    !first.blocks[0].caption?.trim())cover=first.blocks[0].src;
  return {chapters, warnings:[...warnings], cover, readingToc:projected.toc, supplementalToc:supplementaryHeadings(chapters,projected.toc)};
}
