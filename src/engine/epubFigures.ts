import {crc32} from './epubArchive';
import {parsePackageXml} from './epubPackage';
import {readerRaster} from '../reader/readerRaster';

// Only discard a stray JPEG end byte after a complete checksummed PNG.
// This affects the reading copy only, never the archived bytes.
export function pngReadingCopy(bytes:Uint8Array){
  if(bytes.length<46||bytes[bytes.length-1]!==0xd9)return bytes;
  const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  if(v.getUint32(0)!==0x89504e47||v.getUint32(4)!==0x0d0a1a0a||
     v.getUint32(8)!==13||v.getUint32(12)!==0x49484452)return bytes;
  let data=false;
  for(let pos=8;pos+12<=bytes.length;){
    const end=pos+8+v.getUint32(pos),type=v.getUint32(pos+4);
    if(end+4>bytes.length||crc32(bytes.subarray(pos+4,end))!==v.getUint32(end))return bytes;
    if(type===0x49444154)data=true;
    if(type===0x49454e44){
      if(data&&end===pos+8&&end+5===bytes.length)return bytes.subarray(0,end+4);
      return bytes;
    }
    pos=end+4;
  }
  return bytes;
}

const svg='http://www.w3.org/2000/svg',xlink='http://www.w3.org/1999/xlink';
const fail=()=>new Error('EPUB: chỉ hỗ trợ hình SVG tĩnh đơn giản.');
const paint=new Set(('display fill fill-opacity fill-rule font-family font-size font-stretch font-style font-variant font-weight letter-spacing line-height stroke stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-align text-anchor word-spacing opacity').split(' '));
const tags=new Set('g rect path text tspan title desc defs image use circle ellipse line polyline polygon'.split(' '));
const geometry=new Set('x y width height d transform id rx ry cx cy r x1 y1 x2 y2 points viewBox'.split(' '));

// Build a separate static scene. Never install book markup, stylesheets,
// external references or event attributes in the host document.
export async function staticFigure(bytes:Uint8Array){
  if(bytes.length>2*1024*1024)throw fail();
  const input=parsePackageXml(bytes,'figure.svg').documentElement;
  if(input.namespaceURI!==svg||input.localName!=='svg')throw fail();
  const w=Number(input.getAttribute('width')),h=Number(input.getAttribute('height'));
  if(!Number.isInteger(w)||!Number.isInteger(h)||Math.min(w,h)<1||Math.max(w,h)>4096||w*h>4000000)throw fail();
  const doc=document.implementation.createDocument(svg,'svg');
  const paths=new Set<string>(),references:string[]=[];
  const ids=new Set<string>();
  let count=0,images=0;
  function copy(el:Element,parent:Element,depth:number){
    if(++count>4096||depth>48)throw fail();
    const tag=el.localName;
    if(el.namespaceURI===svg&&tag==='metadata')return;
    if(tag==='namedview'&&el.namespaceURI==='http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd')return;
    if(el.namespaceURI!==svg||depth&&!tags.has(tag)){
      // Unused class rules in old exporters are never imported.
      if(tag==='style'&&el.namespaceURI===svg&&!input.querySelector('[class]'))return;
      throw fail();
    }
    const dst=depth?doc.createElementNS(svg,tag):parent;
    if(depth)parent.appendChild(dst);
    function color(name:string,value:string){
      if(name==='-inkscape-font-specification')return;
      if(!paint.has(name)||!/^[-\w#.,% '"\s]+$/.test(value))throw fail();
      dst.setAttribute(name,value);
    }
    for(const a of Array.from(el.attributes)){
      const name=a.localName,value=a.value;
      if(a.namespaceURI==='http://www.w3.org/2000/xmlns/'||a.namespaceURI==='http://www.inkscape.org/namespaces/inkscape'||
        a.namespaceURI==='http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd'||name==='version')continue;
      if(name==='href'&&(!a.namespaceURI||a.namespaceURI===xlink)){
        if(dst.hasAttributeNS(xlink,'href'))throw fail();
        let href=value;
        if(tag==='use'&&/^#[\w.-]+$/.test(href))references.push(href.slice(1));
        else if(tag==='image'&&++images<=4){
          href=value.replace(/\s/g,'');
          if(!/^data:image\/(jpeg|png);base64,/i.test(href)||!readerRaster(href))throw fail();
        }else throw fail();
        dst.setAttributeNS(xlink,'xlink:href',href);
      }else if(name==='space'&&a.namespaceURI==='http://www.w3.org/XML/1998/namespace'){
        dst.setAttributeNS(a.namespaceURI,'xml:space',value);
      }else if(a.namespaceURI)throw fail();
      else if(name==='style'){
        for(const row of value.split(';')){
          if(!row.trim())continue;
          const [k,v,extra]=row.split(':');
          if(!v||extra!==undefined)throw fail();
          color(k.trim(),v.trim());
        }
      }else if(geometry.has(name)){
        if(name==='id'){
          if(ids.has(value)||!/^[-\w.]+$/.test(value))throw fail();
          ids.add(value);
          if(tag==='path')paths.add(value);
        }
        dst.setAttribute(name,value);
      }else color(name,value);
    }
    if((tag==='use'||tag==='image')&&!dst.hasAttributeNS(xlink,'href'))throw fail();
    if(tag==='path'&&el.children.length)throw fail();
    for(const n of Array.from(el.childNodes)){
      if(n.nodeType===1)copy(n as Element,dst,depth+1);
      if(n.nodeType===3||n.nodeType===4)dst.appendChild(doc.createTextNode(n.textContent||''));
    }
  }
  copy(input,doc.documentElement,0);
  if(references.length>128||references.some(id=>!paths.has(id)))throw fail();
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)],{type:'image/svg+xml'}));
  try{
    const image=new Image();
    image.src=url;
    await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    if(!ctx)throw fail();
    ctx.drawImage(image,0,0);
    const png=readerRaster(canvas.toDataURL('image/png'));
    if(!png)throw fail();
    return png;
  }catch{throw fail();}
  finally{URL.revokeObjectURL(url);}
}
