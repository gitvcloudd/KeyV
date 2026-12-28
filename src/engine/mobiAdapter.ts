import {markTargets,tocTree} from './kindleNavigation';
import type { KvbInternalLink } from '../types/keyv';
import type { FormatAdapter } from './bookModel';
import { projectHtml } from './htmlAdapter';
import { readMobi } from './mobiContainer';
import { blockText } from '../reader/textAddress';
import { readerRaster } from '../reader/readerRaster';

export const mobiAdapter:FormatAdapter={
  parse(bytes,title){
    const mobi=readMobi(bytes);
    let images=0;
    const flowImages=new Map<number,string>();
    const resolveImage=(el:Element)=>{
      const flow=/^kindle:flow:([0-9A-V]+)\?mime=image\/svg\+xml$/i.exec(el.getAttribute('src')||'');
      let ref=el.getAttribute('src')||el.getAttribute('href')||el.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';
      if(flow){
        const n=parseInt(flow[1],32), raw=mobi.flows[n];
        if(!n||!raw||raw.length>262144)throw new Error('KF8: thiếu lớp ảnh hoặc vượt giới hạn.');
        if(!flowImages.has(n))flowImages.set(n,flowImage(mobi.decode(raw)));
        ref=flowImages.get(n)!;
      }
      const embed=/^kindle:embed:([0-9A-V]+)(?:\?[^#]*)?$/i.exec(ref);
      const index=el.getAttribute('recindex')||(embed?String(parseInt(embed[1],32)):undefined);
      if(!index){
        const src=el.getAttribute('src')||'';
        if(src && !src.startsWith('data:'))throw new Error('MOBI: loại tham chiếu ảnh chưa hỗ trợ ('+(src.startsWith('kindle:')?'Kindle':'ngoài gói')+').');
        return;
      }
      if(!/^\d+$/.test(index))throw new Error('MOBI: chỉ số ảnh không hợp lệ.');
      let data=mobi.image(Number(index));
      images+=data.length;
      if(data.length>8*1024*1024||images>32*1024*1024)throw new Error('MOBI: ảnh vượt giới hạn.');
      const head=String.fromCharCode(...data.subarray(0,12));
      const mime=head.startsWith('\x89PNG')?'png':head.startsWith('\xff\xd8\xff')?'jpeg':head.startsWith('GIF8')?'gif':undefined;
      if(!mime)throw new Error('MOBI: định dạng ảnh chưa hỗ trợ.');
      // PalmDB record padding can follow PNG IEND. Remove only zero alignment bytes.
      if(mime==='png')data=unpadPng(data);
      let raw='';for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
      const image=readerRaster('data:image/'+mime+';base64,'+btoa(raw));
      if(!image)throw new Error('MOBI: dữ liệu ảnh '+mime+' không hợp lệ ở record '+index+'.');
      return image;
    };
    const offsets=mobi.sectionsRaw.map(()=>new Set<number>());
    const anchors=mobi.sectionsRaw.map(()=>new Map<string,{blockId:string;offset:number}>());
    const targets=new Map<string,KvbInternalLink>();
    function locate(fid:number,off:number){
      if(!mobi.sections)return {section:0,pos:off};
      const f=mobi.positions.get(fid);
      if(f&&off>=0&&off<f.length)return {section:f.section,pos:f.start+off};
    }
    function target(fid:number,off:number){
      const address=locate(fid,off);
      if(!address||!Number.isSafeInteger(off))return;
      const {section,pos}=address;
      const key=section+'/'+pos;
      if(!targets.has(key)&&targets.size<8192){
        offsets[section].add(pos);
        targets.set(key,{chapterIndex:section+1});
      }
      return targets.get(key);
    }
    const entryTarget=(r:typeof mobi.toc[number])=>mobi.sections?
      (r.position?target(r.position[0],r.position[1]):undefined):target(0,r.filepos??-1);
    for(const row of mobi.toc)entryTarget(row);
    for(const html of mobi.sections||[mobi.html]){
      for(const match of html.matchAll(/kindle:pos:fid:([0-9a-v]+):off:([0-9a-v]+)/gi))target(parseInt(match[1],32),parseInt(match[2],32));
      if(!mobi.sections)for(const match of html.matchAll(/\bfilepos\s*=\s*["']?(\d+)/gi))target(0,Number(match[1]));
    }
    const models=mobi.sectionsRaw.map((bytes,i)=>projectHtml(markTargets(bytes,offsets[i],mobi.decode),mobi.title||title,resolveImage,{
      anchors:anchors[i],link(el){
        const m=/^kindle:pos:fid:([0-9a-v]+):off:([0-9a-v]+)$/i.exec(el.getAttribute('href')||'');
        if(m&&mobi.sections)return target(parseInt(m[1],32),parseInt(m[2],32));
        const pos=el.getAttribute('filepos');
        if(!mobi.sections&&pos&&/^\d+$/.test(pos))return target(0,Number(pos));
      }
    }));
    for(const [key,t] of targets){
      const i=t.chapterIndex-1,anchor=anchors[i].get(key.split('/')[1]);
      const b=anchor&&models[i].chapters[0].blocks[Number(anchor.blockId.slice(5))-1];
      if(anchor&&b?.runs&&anchor.offset<b.runs.reduce((n,r)=>n+r.text.length,0))t.anchor=anchor;
    }
    for(const m of models)for(const b of m.chapters[0].blocks)for(const r of b.runs||[])if(r.link&&!r.link.anchor)delete r.link;
    const model=models[0];
    model.chapters=models.flatMap(m=>m.chapters).map((c,i)=>({...c,chapterIndex:i+1}));
    if(mobi.toc.length)model.readingToc=tocTree(mobi.toc,r=>{
      const t=entryTarget(r);return t?.anchor?t:undefined;
    });
    model.title=mobi.title||model.title;
    model.author=mobi.author||model.author;
    if(!mobi.sections)model.chapters[0].title=model.title;
    else for(const section of model.chapters){
      // KF8 sections include front matter. Keep the original heading and all
      // addressable blocks. Never use a later subheading as the section name.
      section.sourceSection=true;
      const first=section.blocks[0];
      const heading=first?.type==='subhead' ? blockText(first).trim() : '';
      const unknown=/^chưa xác định$/iu.test(section.title.trim());
      if(unknown || section.title.trim()===model.title.trim()){
        if(heading && heading.length<=140) section.title=heading;
        else if(unknown) section.title=model.title;
      }
    }
    model.warnings=[...new Set(models.flatMap(m=>m.warnings||[])),
      'Kindle: chỉ liên kết tới mốc văn bản xác định được. Bố cục và CSS gốc không được tái tạo.'];
    if(mobi.tocError)model.warnings.push('Không đọc được chỉ mục NCX. Có thể chọn từng phần sách.');
    if(mobi.toc.some(r=>!entryTarget(r)?.anchor))model.warnings.push('Một số mục chưa xác định được vị trí chính xác.');
    return model;
  }
};

export function unpadPng(data:Uint8Array){
  const end=[0,0,0,0,73,69,78,68,174,66,96,130];
  for(let n=0;n<=3;n++){
    const p=data.length-n-end.length;
    if(p>=8&&end.every((b,i)=>data[p+i]===b))return data.subarray(0,data.length-n);
    if(data[data.length-1-n]!==0)break;
  }
  return data;
}

// Extract only an internal raster reference. No SVG node is attached to the page.
export function flowImage(source:string){
  const fragment=document.createElement('template');
  fragment.innerHTML=source;
  const root=fragment.content.firstElementChild;
  const items=root?.querySelectorAll('image');
  if(fragment.content.childElementCount!==1||root?.localName!=='svg'||items?.length!==1||
    root.querySelector(':not(image,title,desc,g)'))throw new Error('KF8: lớp SVG phức tạp chưa hỗ trợ.');
  const image=items[0];
  const ref=image.getAttribute('href')||image.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';
  if(!/^kindle:embed:[0-9a-v]+(?:\?[^#]*)?$/i.test(ref))throw new Error('KF8: SVG không trỏ tới ảnh nhúng.');
  return ref;
}
