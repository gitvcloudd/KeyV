import type { KvbSemanticBlock, KvbTextRun } from '../types/keyv';
import { blockText, graphemeStart } from '../reader/textAddress';
import { readingToc, type EpubAnchor } from './epubToc';
import { readerRaster } from '../reader/readerRaster';
import { children, descendants, inspectEpub, readEpubXml, resolveEpubTarget, semantic } from './epubPackage';

type Package = Awaited<ReturnType<typeof inspectEpub>>;
const normal = (s: string) => s.replace(/[\t\r\n ]+/g,' ');
const noteKind = (el: Element) => semantic(el).some(x=>['footnote','endnote','rearnote'].includes(x)) ||
  ['doc-footnote','doc-endnote'].includes(el.getAttribute('role')||'');
const blockNames = new Set(['p','h1','h2','h3','h4','h5','h6','blockquote','pre','li','dt','dd','div','section','article','aside','nav','header','footer','main','body','ol','ul','dl','figure','table','hr']);

export async function projectEpub(pkg: Package) {
  const {archive,publication}=pkg;
  const warnings=new Set<string>();
  const docs=new Map<string,Document>();
  const ids=new Map<string,Map<string,Element>>();
  const images=new Map<string,string>();
  let imageBudget=0;
  const manifest=new Map(publication.resources.map(r=>[r.path,r]));
  async function docFor(path:string) {
    if (docs.has(path)) return docs.get(path)!;
    if (manifest.get(path)?.mediaType!=='application/xhtml+xml') throw new Error('EPUB: mục XHTML không có trong manifest.');
    if(docs.size>=512) throw new Error('EPUB: quá 512 tài liệu XHTML.');
    const doc=await readEpubXml(archive,path);
    const map=new Map<string,Element>();
    for(const el of Array.from(doc.getElementsByTagName('*'))) {
      const id=el.getAttribute('id') || el.getAttributeNS('http://www.w3.org/XML/1998/namespace','id');
      if(id) {
        if(map.has(id)) throw new Error('EPUB: ID trùng trong '+path);
        map.set(id,el);
      }
    }
    docs.set(path,doc);ids.set(path,map);
    return doc;
  }
  async function raster(path:string) {
    if(images.has(path)) return images.get(path)!;
    const mime=manifest.get(path)?.mediaType;
    if(!mime || !/^image\/(png|jpeg|gif|webp|avif)$/.test(mime)) throw new Error('EPUB: hình ảnh chưa được hỗ trợ: '+path);
    const bytes=await archive.read(path);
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
  if(publication.resources.some(r=>r.mediaType==='text/css'||/font|opentype|truetype/.test(r.mediaType)))
    warnings.add('CSS và phông gốc được giữ trong EPUB, chưa áp dụng vào trang đọc.');
  const chapters=[];
  for(const [index,path] of publication.spine.entries()) {
    const doc=await docFor(path);
    const body=descendants(doc,'body')[0];
    if(!body) throw new Error('EPUB: thiếu body XHTML.');
    const title=tocEntries.find(t=>t.path===path && !t.fragment)?.label ||
      tocEntries.find(t=>t.path===path)?.label ||
      descendants(body,'h1')[0]?.textContent?.trim() || descendants(doc,'title')[0]?.textContent?.trim() ||
      'Phần '+(index+1);
    const blocks:KvbSemanticBlock[]=[];
    const footnotes:Record<string,string>=Object.create(null);
    let seq=0;
    const requested=new Set(tocEntries.filter(t=>t.path===path && t.fragment).map(t=>t.fragment));
    const chapterAnchors=new Map<string,EpubAnchor>();
    anchors.set(path,chapterAnchors);
    let marks: {id:string; run:number}[]=[];
    const mark=(el:Element,run:number)=>{
      const id=el.getAttribute('id') || el.getAttributeNS('http://www.w3.org/XML/1998/namespace','id');
      if(id && requested.has(id)) marks.push({id,run});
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
      blocks.push({id,...block});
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
      else if(buffer.length) marks=marks.map(m=>({...m,run:0}));
      buffer=[];
    };
    async function walk(node:Node,style:Omit<KvbTextRun,'text'>={},depth=0):Promise<void> {
      if(depth>120) throw new Error('EPUB: XHTML lồng quá sâu.');
      if(node.nodeType===3 || node.nodeType===4) {
        const text=node.nodeValue||'';
        if(text) buffer.push({...style,text:kind==='code'?text:normal(text)});
        return;
      }
      if(node.nodeType!==1) return;
      const el=node as Element,tag=el.localName.toLowerCase();
      if(['script','style','link'].includes(tag)) {
        warnings.add('Kiểu trang/mã nhúng không được thực thi; vẫn giữ trong nguồn.');
        return;
      }
      if(['audio','video','object','iframe','svg','math','canvas','input','form'].includes(tag))
        throw new Error('EPUB: nội dung '+tag+' cần renderer chuyên biệt.');
      if(el.hasAttribute('style')||el.hasAttribute('class')) warnings.add('Một số kiểu trình bày nguồn chưa được áp dụng.');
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
      if(tag==='br') {if(kind==='p') kind='verse';buffer.push({...style,text:'\n'});return;}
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
      if(tag==='ruby') {
        const rt=children(el,'rt').map(e=>e.textContent||'').join(' ');
        const base=Array.from(el.childNodes).filter(n=>n.nodeType!==1||!['rt','rp'].includes((n as Element).localName)).map(n=>n.textContent||'').join('');
        if(base) buffer.push({...style,text:base,ruby:rt||undefined});
        return;
      }
      const next={...style};
      if(['b','strong'].includes(tag)) next.bold=true;
      if(['em','i'].includes(tag)) next.italic=true;
      if(tag==='code') next.code=true;
      if(tag==='a' && el.hasAttribute('href')) {
        const href=el.getAttribute('href')!;
        try {
          const to=resolveEpubTarget(path,href);
          if(to.fragment && manifest.get(to.path)?.mediaType==='application/xhtml+xml') {
            await docFor(to.path);
            const target=ids.get(to.path)?.get(to.fragment);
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
        } catch { /* keep visible anchor label; do not navigate */ }
        warnings.add('Liên kết thường giữ nguyên nhãn và nguồn, chưa hỗ trợ điều hướng đích.');
      }
      if(['sup','sub'].includes(tag) && !next.footnote) warnings.add('Chỉ số trên/dưới giữ chữ, chưa giữ vị trí kiểu chữ.');
      const previous=kind;
      if(isBlock) {
        if(/^h[1-6]$/.test(tag)) kind='subhead';
        else if(tag==='blockquote') kind='quote';
        else if(tag==='pre') kind='code';
        else if(tag==='p' && previous!=='quote') kind='p';
      }
      for(const child of Array.from(el.childNodes)) await walk(child,next,depth+1);
      if(isBlock) {flush();kind=previous;}
    }
    await walk(body);flush();
    if(!blocks.some(b=>b.src || b.text?.trim() || b.runs?.some(r=>r.text.trim()) || b.rows?.length))
      throw new Error('EPUB: spine không có nội dung đọc: '+path);
    chapters.push({chapterIndex:index+1,title,blocks,footnotes});
  }
  const projected=readingToc(publication.toc,publication.spine,anchors);
  if(projected.unresolved) warnings.add('Có '+projected.unresolved+' mục lục chưa có đích chữ hợp lệ; giữ nguyên mục nguồn và danh sách phần theo spine.');
  let cover:string|undefined;
  if(pkg.cover) {
    try {cover=await raster(pkg.cover.path);}
    catch {warnings.add('Bìa gốc giữ trong EPUB; chưa thể hiển thị ảnh bìa.');}
  }
  return {chapters, warnings:[...warnings], cover, readingToc:projected.toc};
}
