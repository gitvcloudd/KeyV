import {parsePackageXml,readEpubXml,resolveEpubTarget,type Archive} from './epubPackage';
import type {ImportTask,ReflowBook} from './bookModel';
import type {KvbSemanticBlock,KvbTextRun} from '../types/keyv';
import {readerRaster} from '../reader/readerRaster';

const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const P='http://schemas.openxmlformats.org/package/2006/relationships';
const A='http://schemas.openxmlformats.org/drawingml/2006/main';
const V='urn:schemas-microsoft-com:vml';
const word=(e:Element,n:string)=>e.namespaceURI===W && e.localName===n;
const attr=(e:Element,k:string)=>e.getAttributeNS(W,k);
const fail=(s:string)=>new Error('DOCX: '+s);
const MiB=1024*1024;

// Opt-in projection. Do not use a Word field as an instruction or follow
// network links. The source, not this reading view, remains authoritative.
export async function readWordFlow(archive:Archive,title:string,task:ImportTask):Promise<ReflowBook>{
  const warnings=new Set(['DOCX: bản đọc đơn giản. Giữ tệp gốc. Bố cục, đầu chân trang, danh sách và vị trí ảnh có thể khác.']);
  const chapters:ReflowBook['chapters']=[];
  const blocks:KvbSemanticBlock[]=[];
  let totalBlocks=0;
  const images=new Map<string,string>();
  let imageBytes=0,placedBytes=0,visited=0;
  const notes=new Map<string,string>();
  const labels=new Map<number,string>();
  let last=performance.now();
  async function checkpoint(){
    task.signal?.throwIfAborted();
    if(performance.now()-last>80){
      task.report?.('Đã đọc '+blocks.length+' khối Word');
      await new Promise(resolve=>setTimeout(resolve,0));
      last=performance.now();
      task.signal?.throwIfAborted();
    }
  }
  async function relations(part:string){
    const path='word/_rels/'+part+'.xml.rels';
    const rels=new Map<string,Element>();
    if(archive.has(path)){
      const doc=await readEpubXml(archive,path);
      for(const e of Array.from(doc.documentElement.children)){
        const id=e.getAttribute('Id');
        if(!id||e.namespaceURI!==P||rels.has(id))throw fail('quan hệ ảnh không hợp lệ.');
        rels.set(id,e);
      }
    }
    return rels;
  }
  async function image(e:Element,rels:Map<string,Element>){
    const id=e.getAttributeNS(R,e.namespaceURI===V?'id':'embed');
    const rel=id&&rels.get(id);
    if(!rel||rel.getAttribute('Type')!==R+'/image'||!['Internal',null].includes(rel.getAttribute('TargetMode'))||
       e.hasAttributeNS(R,'link')||e.hasAttribute('src'))throw fail('không hỗ trợ liên kết ảnh ngoài gói.');
    const target=resolveEpubTarget('word/document.xml',rel.getAttribute('Target')||'');
    if(target.fragment||!archive.has(target.path))throw fail('đích ảnh không hợp lệ.');
    let src=images.get(target.path);
    if(!src){
      const data=await archive.read(target.path,8*MiB);
      imageBytes+=data.length;
      if(imageBytes>32*MiB)throw fail('tổng ảnh vượt 32 MiB.');
      const head=String.fromCharCode(...data.subarray(0,12));
      const mime=head.startsWith('\x89PNG')?'png':head.startsWith('\xff\xd8\xff')?'jpeg':head.startsWith('GIF8')?'gif':undefined;
      if(!mime && /\.(emf|wmf)$/i.test(target.path))return;
      if(!mime)throw fail('ảnh chưa hỗ trợ.');
      let raw='';
      for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
      src=readerRaster('data:image/'+mime+';base64,'+btoa(raw));
      if(!src)throw fail('ảnh không hợp lệ.');
      images.set(target.path,src);
    }
    placedBytes+=src.length;
    if(placedBytes>48*MiB)throw fail('quá nhiều ảnh lặp.');
    return src;
  }
  function add(b:KvbSemanticBlock){
    if(++totalBlocks>75000 || blocks.length>=50000)throw fail('quá 50.000 khối.');
    blocks.push({...b,id:'docx-'+(blocks.length+1)});
  }
  let field:'instruction'|'result'|undefined;
  let code='';
  async function paragraph(p:Element,rels:Map<string,Element>,isNote=false){
    const style=p.getElementsByTagNameNS(W,'pStyle')[0];
    const styleId=style&&attr(style,'val')||'';
    const heading=/^heading\d+$/i.test(styleId);
    let runs:KvbTextRun[]=[];
    function flush(){
      const text=runs.map(r=>r.text).join('').trim();
      if(text){
        // Some conversions name arbitrary paragraph styles Heading150, etc.
        // Keep their typography without making every byline a navigation item.
        const printed=/^heading[1-9]$/i.test(styleId) ||
          (heading && text!==text.toLocaleLowerCase('vi') && text===text.toLocaleUpperCase('vi'));
        if(printed&&!isNote&&text.length<=120&&!labels.has(blocks.length-1))
          labels.set(blocks.length,text.replace(/\s+/g,' '));
        add({type:heading?'subhead':'p',runs});
      }
      runs=[];
    }
    async function walk(e:Element,flags:Omit<KvbTextRun,'text'>={},depth=0):Promise<void>{
      if(++visited>900000||depth>64)throw fail('cấu trúc Word vượt giới hạn.');
      if(visited%512===0)await checkpoint();
      const tag=e.localName;
      if(['object','altChunk','ins','del','moveFrom','moveTo','fldSimple','sdt','oMath','oMathPara','AlternateContent','commentReference'].includes(tag))
        throw fail('chưa hỗ trợ '+tag+' trong bản đọc đơn giản.');
      if(word(e,'pPr')||word(e,'rPr'))return;
      if(e.namespaceURI!==W)throw fail('không hỗ trợ phần tử '+tag+'.');
      if(!['p','r','hyperlink','bookmarkStart','bookmarkEnd','proofErr','lastRenderedPageBreak',
          'fldChar','instrText','t','br','tab','cr','softHyphen','noBreakHyphen','sym','drawing',
          'pict','footnoteReference','endnoteReference','footnoteRef','endnoteRef'].includes(tag))
        throw fail('phần tử chữ '+tag+' chưa hỗ trợ.');
      if(word(e,'fldChar')){
        const type=attr(e,'fldCharType');
        if(type==='begin'&&!field){field='instruction';code='';}
        else if(type==='separate'&&field==='instruction'&&/^\s*TOC(?:\s|$)/i.test(code)){
          field='result';warnings.add('Mục lục Word chỉ hiện kết quả đã lưu.');
        }else if(type==='end'&&field==='result')field=undefined;
        else throw fail('trường Word chưa hỗ trợ.');
        return;
      }
      if(word(e,'instrText')){
        if(field!=='instruction')throw fail('trường Word không hợp lệ.');
        code+=e.textContent;return;
      }
      if(word(e,'r')){
        flags={};
        const rp=Array.from(e.children).find(c=>word(c,'rPr'));
        for(const c of Array.from(rp?.children||[])){
          if(['0','off','false','none'].includes(attr(c,'val')||''))continue;
          if(word(c,'b'))flags.bold=true;
          if(word(c,'i'))flags.italic=true;
          if(word(c,'u'))flags.underline=true;
          if(word(c,'strike'))flags.strike=true;
        }
      }
      if(word(e,'t')){
        if(field==='instruction')throw fail('trường Word chứa chữ không rõ nghĩa.');
        if(e.textContent)runs.push({...flags,text:e.textContent});
        return;
      }
      if(word(e,'tab')||word(e,'br')||word(e,'cr')||word(e,'softHyphen')||word(e,'noBreakHyphen')){
        runs.push({...flags,text:tag==='tab'?'\t':tag==='softHyphen'?'\u00ad':tag==='noBreakHyphen'?'\u2011':'\n'});return;
      }
      if(word(e,'sym')){
        if(attr(e,'font')!=='Symbol'||attr(e,'char')?.toUpperCase()!=='F06C')throw fail('ký hiệu phông riêng chưa hỗ trợ.');
        runs.push({...flags,text:'●'});return;
      }
      if(word(e,'footnoteReference')||word(e,'endnoteReference')){
        const id=attr(e,'id'),key=tag.replace('Reference','')+id;
        if(!notes.has(key))throw fail('thiếu chú thích.');
        runs.push({...flags,text:'['+id+']',footnote:key});return;
      }
      if(word(e,'pict')||word(e,'drawing')){
        if(e.getElementsByTagNameNS(W,'drawing').length||e.getElementsByTagNameNS(W,'pict').length)
          throw fail('hình vẽ lồng nhau.');
        flush();
        const vml=word(e,'pict');
        const refs=Array.from(e.getElementsByTagNameNS(vml?V:A,vml?'imagedata':'blip'));
        const boxes=Array.from(e.getElementsByTagNameNS(W,'txbxContent'));
        if(e.getElementsByTagNameNS(A,'t').length||e.getElementsByTagNameNS(W,'object').length)
          throw fail('hình vẽ chứa đối tượng phức tạp.');
        if(!refs.length&&!boxes.length)warnings.add('Không dựng hình vẽ Word.');
        if(e.getElementsByTagNameNS(A,'srcRect').length)warnings.add('Ảnh dùng khung gốc trước cắt.');
        for(const ref of refs){
          const src=await image(ref,rels);
          if(src)add({type:'figure',src});
          else {warnings.add('Ảnh EMF/WMF chỉ có trong tệp gốc.');add({type:'p',text:'[Ảnh vector trong tệp Word gốc]'});}
        }
        for(const box of boxes){
          if(box.getElementsByTagNameNS(W,'txbxContent').length)throw fail('hộp chữ lồng nhau.');
          for(const child of Array.from(box.children)){
            if(!word(child,'p'))throw fail('hộp chữ phức tạp.');
            await walk(child,{},depth+1);flush();
          }
        }
        return;
      }
      for(const child of Array.from(e.children))await walk(child,flags,depth+1);
    }
    await walk(p);flush();
  }
  const noteBlocks:KvbSemanticBlock[]=[];
  for(const kind of ['footnote','endnote']){
    const part=kind+'s',path='word/'+part+'.xml';
    if(!archive.has(path))continue;
    const rels=await relations(part);
    const doc=await readEpubXml(archive,path);
    for(const note of Array.from(doc.getElementsByTagNameNS(W,kind))){
      if(attr(note,'type')&&attr(note,'type')!=='normal')continue;
      const id=attr(note,'id'),key=kind+id;
      if(!id||!/^\d+$/.test(id)||notes.has(key))throw fail('mã chú thích không hợp lệ.');
      for(const p of Array.from(note.children)){
        if(!word(p,'p'))throw fail('chú thích phức tạp.');
        await paragraph(p,rels,true);
      }
      const text=blocks.flatMap(b=>b.runs?.map(r=>r.text).join('')||b.text||[]).join('\n');
      const hasImage=blocks.some(b=>b.src);
      if(!text&&!hasImage)throw fail('chú thích trống.');
      notes.set(key,text+(hasImage?' (Xem ảnh ở cuối sách.)':''));
      if(hasImage){
        noteBlocks.push({type:'subhead',text:'Chú thích '+id});
        for(const b of blocks)noteBlocks.push(b);
      }
      blocks.length=0;
    }
  }
  task.report?.('Đọc văn bản Word');
  const rels=await relations('document');
  const bytes=await archive.read('word/document.xml',24*MiB);
  // Bound element count before allocating the full DOM for large exports.
  let tags=0;
  for(const b of bytes)if(b===60&&++tags>1250000)throw fail('quá nhiều phần tử Word.');
  const doc=parsePackageXml(bytes,'word/document.xml');
  const body=Array.from(doc.documentElement.children).find(e=>word(e,'body'));
  if(!word(doc.documentElement,'document')||!body)throw fail('thiếu thân văn bản.');
  for(const child of Array.from(body.children)){
    if(word(child,'sectPr'))continue;
    if(word(child,'p'))await paragraph(child,rels);
    else if(word(child,'tbl')){
      warnings.add('Bảng chuyển thành từng hàng, không mô phỏng ô gộp.');
      for(const tr of Array.from(child.children)){
        if(word(tr,'tblPr')||word(tr,'tblGrid'))continue;
        if(!word(tr,'tr'))throw fail('cấu trúc bảng chưa hỗ trợ.');
        const cells:string[]=[];
        const media:KvbSemanticBlock[]=[];
        for(const tc of Array.from(tr.children)){
          if(word(tc,'trPr')||word(tc,'tblPrEx'))continue;
          if(!word(tc,'tc'))throw fail('cấu trúc hàng chưa hỗ trợ.');
          const start=blocks.length;
          for(const p of Array.from(tc.children)){
            if(word(p,'tcPr'))continue;
            if(!word(p,'p')||p.getElementsByTagNameNS(W,'footnoteReference').length||p.getElementsByTagNameNS(W,'endnoteReference').length)
              throw fail('bảng lồng hoặc có chú thích.');
            await paragraph(p,rels,true);
          }
          const parts=blocks.splice(start);
          cells.push(parts.map(b=>b.runs?.map(r=>r.text).join('')||b.text||'').join('\n'));
          for(const b of parts)if(b.src)media.push(b);
        }
        if(cells.some(c=>c.trim())){
          const last=blocks[blocks.length-1];
          if(tr.previousElementSibling && word(tr.previousElementSibling,'tr') &&
            last?.type==='table' && last.rows && last.rows.length<12 &&
            last.rows[0]?.length===cells.length && !media.length)last.rows.push(cells);
          else add({type:'table',rows:[cells]});
        }
        for(const b of media)add(b);
      }
    }else throw fail('phần tử thân '+child.localName+' chưa hỗ trợ.');
    await checkpoint();
  }
  if(field||!blocks.some(b=>b.runs?.length||b.rows?.length||b.src))throw fail('tài liệu chưa hoàn chỉnh.');
  if(noteBlocks.length)labels.set(blocks.length,'Chú thích có ảnh');
  for(const block of noteBlocks)add(block);
  let author:string|undefined;
  if(archive.has('docProps/core.xml')){
    const core=await readEpubXml(archive,'docProps/core.xml');
    const dc='http://purl.org/dc/elements/1.1/';
    title=core.getElementsByTagNameNS(dc,'title')[0]?.textContent?.trim()||title;
    author=core.getElementsByTagNameNS(dc,'creator')[0]?.textContent?.trim()||undefined;
  }
  let noteSize=0;
  for(let start=0;start<blocks.length;){
    let end=start+1;
    while(end<blocks.length&&end-start<120&&!labels.has(end))end++;
    const part=blocks.slice(start,end);
    const footnotes:Record<string,string>=Object.create(null);
    for(const b of part)for(const r of b.runs||[])if(r.footnote&&!footnotes[r.footnote]){
      const value=notes.get(r.footnote)!;
      if((noteSize+=value.length)>8*MiB)throw fail('quá nhiều chú thích lặp.');
      footnotes[r.footnote]=value;
    }
    const chapterIndex=chapters.length+1;
    if(chapterIndex>4096)throw fail('quá nhiều phần Word.');
    chapters.push({chapterIndex,title:labels.get(start)||'Phần '+chapterIndex,role:'part',sourceSection:true,blocks:part,footnotes});
    start=end;
  }
  return {layout:'reflow',title,author,chapters,warnings:[...warnings]};
}
