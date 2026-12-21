import type { FormatAdapter, ReflowBook } from './bookModel';
import type { KvbSemanticBlock, KvbTextRun } from '../types/keyv';
import { readerRaster } from '../reader/readerRaster';
import { decodeText } from './textAdapters';

const blockTags = new Set(['address','article','aside','blockquote','div','dl','dt','dd','figcaption','figure','footer','header','h1','h2','h3','h4','h5','h6','li','main','nav','ol','p','pre','section','ul']);
const metadata = new Set(['head','title','meta','link','base','style','script','noscript','template','guide','reference']);
const unsupported = new Set(['math','video','audio','iframe','frame','object','embed','canvas','form','input','select','textarea','button']);
type Style = Omit<KvbTextRun,'text'>;
type ImageResolver = (element: Element) => string | undefined;

/** Detached template contents are inert: no scripts, network, imported CSS
 * or DOM from the source are mounted in the reader. Extract typed data only. */
export function projectHtml(html:string, fallback:string, resolveImage?:ImageResolver,
    nav?:{anchors:Map<string,{blockId:string;offset:number}>;link:(el:Element)=>KvbTextRun['link']}):ReflowBook {
  if(html.length>16*1024*1024) throw new Error('HTML: nội dung vượt giới hạn 16 MiB.');
  const template=document.createElement('template');
  // XML-style Mobipocket page breaks are not HTML void tags. Normalize only
  // the empty marker; preserve all other source markup for inert parsing.
  template.innerHTML=html.replace(/<mbp:pagebreak\s*\/\s*>/gi,'<mbp:pagebreak></mbp:pagebreak>');
  const root=template.content;
  const title=root.querySelector('title')?.textContent?.trim()||fallback;
  const author=root.querySelector('meta[name="author" i]')?.getAttribute('content')?.trim()||undefined;
  const warnings=new Set<string>(['HTML: giữ nguồn nguyên byte; chỉ chiếu cấu trúc chữ và ảnh raster nội bộ. CSS, định dạng trang và liên kết không được thực thi.']);
  const blocks:KvbSemanticBlock[]=[];
  let buffer:KvbTextRun[]=[]; let kind:KvbSemanticBlock['type']='p'; let visits=0;
  const add=(block:KvbSemanticBlock)=>{if(blocks.length>=50000) throw new Error('HTML: quá 50.000 khối.');blocks.push({...block,id:'html-'+(blocks.length+1)});};
  function flush(){
    if(buffer.some(r=>r.text.trim())) add({type:kind,runs:buffer});
    buffer=[];
  }
  function walk(node:Node, style:Style={}, depth=0) {
    if(++visits>250000||depth>100) throw new Error('HTML: cây nội dung quá lớn hoặc lồng quá sâu.');
    if(node.nodeType===3) {
      const text=node.nodeValue||'';
      if(text) buffer.push({...style,text:kind==='code'?text:text.replace(/[\t\r\n ]+/g,' ')});
      return;
    }
    if(node.nodeType!==1)return;
    const el=node as Element, tag=el.localName.toLowerCase();
    if(metadata.has(tag)) return;
    if(tag==='svg'){
      const ns='http://www.w3.org/2000/svg', kids=Array.from(el.children);
      const images=kids.filter(c=>c.localName==='image'&&c.namespaceURI===ns);
      const attrs=(node:Element,allowed:string[])=>Array.from(node.attributes).every(a=>a.namespaceURI==='http://www.w3.org/2000/xmlns/'||allowed.includes(a.name)||a.name==='xlink:href');
      if(el.namespaceURI!==ns||images.length!==1||kids.some(c=>c.namespaceURI!==ns||!['image','title','desc'].includes(c.localName)||c.children.length)||
        !attrs(el,['xmlns','xmlns:xlink','id','class','version','width','height','viewBox','preserveAspectRatio','role','aria-label'])||
        !attrs(images[0],['id','class','width','height','x','y','href','preserveAspectRatio','aria-label']))throw new Error('HTML: SVG phức tạp chưa hỗ trợ.');
      const image=images[0],href=image.getAttribute('href')||image.getAttributeNS('http://www.w3.org/1999/xlink','href');
      const src=readerRaster(resolveImage?.(image)||href||undefined);
      if(!src)throw new Error('HTML: ảnh SVG không phải raster nhúng hợp lệ.');
      flush();add({type:'figure',src,alt:kids.find(c=>c.localName==='title')?.textContent||undefined});return;
    }
    if(unsupported.has(tag)) throw new Error('HTML: nội dung '+tag+' chưa hỗ trợ.');
    if(tag==='img'){
      flush();
      const src=readerRaster(resolveImage?.(el)||el.getAttribute('src')||undefined);
      const alt=el.getAttribute('alt')||undefined;
      if(!src) throw new Error('HTML: ảnh nguồn không phải raster nhúng hợp lệ; chưa hỗ trợ tệp ảnh rời hoặc URL.');
      add({type:'figure',src,alt}); return;
    }
    if(tag==='hr') {flush();add({type:'hr'});return;}
    // HTML treats an XML-style self-closing, non-void mbp:pagebreak as
    // an opening tag. Its following body may be nested inside it.
    if(tag==='mbp:pagebreak'){flush();for(const child of Array.from(el.childNodes))walk(child,style,depth+1);flush();return;}
    if(tag==='br'){buffer.push({...style,text:'\n'});return;}
    if(tag==='table'){
      flush();
      if(el.querySelector('table,img,object,svg,math,[rowspan],[colspan]')) throw new Error('HTML: bảng phức tạp chưa hỗ trợ.');
      const caption=el.querySelector('caption')?.textContent;
      if(caption?.trim())add({type:'p',text:caption});
      const rows=Array.from(el.querySelectorAll('tr'),r=>Array.from(r.children).filter(c=>['td','th'].includes(c.localName)).map(c=>c.textContent||''));
      if(rows.length)add({type:'table',rows});
      return;
    }
    const block=blockTags.has(tag), previous=kind;
    if(block){flush();kind=/^h[1-6]$/.test(tag)?'subhead':tag==='blockquote'?'quote':tag==='pre'?'code':previous==='quote'?'quote':'p';}
    const next={...style};
    if(nav){
      const key=el.getAttribute('data-keyv-target');
      if(key!==null)nav.anchors.set(key,{blockId:'html-'+(blocks.length+1),offset:buffer.reduce((n,r)=>n+r.text.length,0)});
      if(tag==='a')next.link=nav.link(el);
    }
    if(['b','strong'].includes(tag))next.bold=true;
    if(['i','em'].includes(tag))next.italic=true;
    if(tag==='u')next.underline=true;
    if(['s','strike','del'].includes(tag))next.strike=true;
    if(tag==='code')next.code=true;
    if(tag==='sup'||tag==='sub')next.vertical=tag==='sup'?'super':'sub';
    if(tag==='li')warnings.add('HTML: giữ thứ tự các mục; ký hiệu danh sách không được tái tạo.');
    for(const child of Array.from(el.childNodes))walk(child,next,depth+1);
    if(block){flush();kind=previous;}
  }
  for(const child of Array.from(root.childNodes))walk(child);
  flush();
  if(!blocks.length)throw new Error('HTML: không có nội dung đọc được.');
  return {layout:'reflow',title,author,chapters:[{chapterIndex:1,title,blocks}],warnings:[...warnings]};
}

export const htmlAdapter:FormatAdapter={parse(bytes,title){return projectHtml(decodeText(bytes),title);}};
