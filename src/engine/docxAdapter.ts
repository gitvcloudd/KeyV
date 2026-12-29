import { readWordFlow } from './wordFlow';
import type { FormatAdapter } from './bookModel';
import type { KvbSemanticBlock, KvbTextRun } from '../types/keyv';
import { openEpubArchive } from './epubArchive';
import { readEpubXml, resolveEpubTarget } from './epubPackage';
import { readerRaster } from '../reader/readerRaster';

const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const P='http://schemas.openxmlformats.org/package/2006/relationships';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const A='http://schemas.openxmlformats.org/drawingml/2006/main';
const WP='http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const DC='http://purl.org/dc/elements/1.1/';
const word=(el:Element,tag:string)=>el.namespaceURI===W&&el.localName===tag;
const direct=(el:Element,tag:string)=>Array.from(el.children).find(x=>word(x,tag));
const attr=(el:Element|undefined,name:string)=>el?.getAttributeNS(W,name);
const on=(el:Element|undefined)=>!!el&&!['0','false','off'].includes(attr(el,'val')||'');
const fail=(what:string)=>new Error('DOCX: '+what);

/** Narrow reflow profile. Reject content with unsupported semantics instead
 * of dropping text, tracked edits, drawing anchors, fields or note bodies. */
export const docxAdapter:FormatAdapter={
  async parse(bytes,title,task){
    const archive=openEpubArchive(bytes);
    if(!archive.has('[Content_Types].xml')||!archive.has('_rels/.rels'))throw fail('không phải gói Word hợp lệ.');
    const types=await readEpubXml(archive,'[Content_Types].xml');
    if(!Array.from(types.documentElement.children).some(e=>e.getAttribute('PartName')==='/word/document.xml'&&e.getAttribute('ContentType')==='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'))throw fail('không phải tài liệu Word DOCX thông thường.');
    const rels=await readEpubXml(archive,'_rels/.rels');
    const office=Array.from(rels.documentElement.children).filter(e=>e.namespaceURI===P&&e.getAttribute('Type')?.endsWith('/officeDocument'));
    if(office.length!==1||!['word/document.xml','/word/document.xml'].includes(office[0].getAttribute('Target')||'')||office[0].getAttribute('TargetMode')==='External')throw fail('đường dẫn tài liệu chính chưa hỗ trợ.');
    if(task?.wordReflow) return readWordFlow(archive,title,task);
    const doc=await readEpubXml(archive,'word/document.xml');
    const body=direct(doc.documentElement,'body');
    if(!word(doc.documentElement,'document')||!body)throw fail('thiếu nội dung Word.');
    const warnings=['DOCX: chiếu nội dung thân văn bản, định dạng trực tiếp và bảng đơn giản; bố cục trang, style kế thừa, đầu/chân trang và danh sách không tái tạo. Tệp nguồn giữ nguyên.'];
    const footnotes:Record<string,string>=Object.create(null);
    for(const type of ['footnote','endnote']){
      if(!body.getElementsByTagNameNS(W,type+'Reference').length)continue;
      const path='word/'+type+'s.xml';
      if(!archive.has(path))throw fail('thiếu phần chú thích.');
      const docNotes=await readEpubXml(archive,path);
      for(const note of Array.from(docNotes.getElementsByTagNameNS(W,type))){
        const id=attr(note,'id');
        if(attr(note,'type')&&attr(note,'type')!=='normal')continue;
        if(!id||!/^\d+$/.test(id)||footnotes[type+id])throw fail('mã chú thích không hợp lệ.');
        const content=Array.from(note.children).map(p=>{
          if(!word(p,'p'))throw fail('chú thích phức tạp chưa hỗ trợ.');
          return Array.from(p.getElementsByTagName('*')).map(el=>{
            if(word(el,'t'))return el.textContent||'';
            if(word(el,'br')||word(el,'cr'))return '\n';
            if(word(el,'tab'))return '\t';
            if(['drawing','object','pict','fldChar','del','ins','sym','oMath','instrText'].includes(el.localName))throw fail('chú thích phức tạp chưa hỗ trợ.');
            return '';
          }).join('');
        }).join('\n');
        if(!content.trim())throw fail('chú thích thiếu văn bản.');
        footnotes[type+id]=content;
      }
      warnings.push('DOCX: chú thích được hiển thị dưới dạng văn bản.');
    }
    const blocks:KvbSemanticBlock[]=[];
    const refuse=new Set(['pict','object','altChunk','commentReference','ins','del','moveFrom','moveTo','fldSimple','fldChar','instrText','sdt','oMath','oMathPara','sym']);
    for(const el of Array.from(body.getElementsByTagName('*')))if(refuse.has(el.localName))throw fail('nội dung '+el.localName+' chưa hỗ trợ.');
    const relationships=new Map<string,Element>();
    if(archive.has('word/_rels/document.xml.rels')){
      const rel=await readEpubXml(archive,'word/_rels/document.xml.rels');
      for(const e of Array.from(rel.documentElement.children)){
        const id=e.getAttribute('Id');
        if(e.namespaceURI!==P||!id||relationships.has(id))throw fail('quan hệ tài nguyên không hợp lệ.');
        relationships.set(id,e);
      }
    }
    const images=new Map<string,string>();let imageBytes=0;
    async function drawing(el:Element):Promise<KvbSemanticBlock>{
      const inline=el.getElementsByTagNameNS(WP,'inline');
      const blips=el.getElementsByTagNameNS(A,'blip');
      if(inline.length!==1||blips.length!==1||el.getElementsByTagNameNS(WP,'anchor').length||el.getElementsByTagNameNS(A,'srcRect').length)
        throw fail('drawing chưa hỗ trợ: chỉ nhận một ảnh raster nội tuyến không cắt xén.');
      const blip=blips[0],id=blip.getAttributeNS(R,'embed');
      if(!id||blip.hasAttributeNS(R,'link'))throw fail('drawing không phải ảnh nhúng.');
      const rel=relationships.get(id),href=rel?.getAttribute('Target');
      if(!href||rel?.getAttribute('Type')!==R+'/image'||rel.getAttribute('TargetMode')==='External')throw fail('drawing có quan hệ ảnh ngoài gói hoặc không hợp lệ.');
      const target=resolveEpubTarget('word/document.xml',href);
      if(target.fragment)throw fail('drawing có fragment chưa hỗ trợ.');
      let src=images.get(target.path);
      if(!src){
        const data=await archive.read(target.path,8*1024*1024);imageBytes+=data.length;
        if(imageBytes>32*1024*1024)throw fail('tổng ảnh vượt 32 MiB.');
        const head=String.fromCharCode(...data.subarray(0,12));
        const mime=head.startsWith('\x89PNG')?'png':head.startsWith('\xff\xd8\xff')?'jpeg':head.startsWith('GIF8')?'gif':undefined;
        if(!mime)throw fail('drawing không phải ảnh raster hỗ trợ.');
        let raw='';for(let i=0;i<data.length;i+=16384)raw+=String.fromCharCode(...data.subarray(i,i+16384));
        src=readerRaster('data:image/'+mime+';base64,'+btoa(raw));
        if(!src)throw fail('drawing ảnh không hợp lệ.');
        images.set(target.path,src);
      }
      const desc=inline[0].getElementsByTagNameNS(WP,'docPr')[0];
      warnings.push('DOCX: ảnh nội tuyến dùng raster gốc, không mô phỏng kích thước/bố cục trang Word.');
      return {type:'figure',src,alt:desc?.getAttribute('descr')||desc?.getAttribute('title')||undefined};
    }
    async function paragraph(p:Element):Promise<KvbSemanticBlock[]>{
      let runs:KvbTextRun[]=[];const parts:KvbSemanticBlock[]=[];
      const props=direct(p,'pPr');
      const style=props&&attr(direct(props,'pStyle'),'val');
      const kind=style&&/^Heading[1-9]$/i.test(style)?'subhead':'p';
      function flush(){if(runs.length){parts.push({type:kind,runs});runs=[];}}
      async function inline(el:Element) {
        if(word(el,'pPr')||word(el,'bookmarkStart')||word(el,'bookmarkEnd')||word(el,'proofErr')||word(el,'commentRangeStart')||word(el,'commentRangeEnd'))return;
        if(word(el,'hyperlink')){for(const child of Array.from(el.children))await inline(child);return;}
        if(!word(el,'r'))throw fail('phần tử đoạn '+el.localName+' chưa hỗ trợ.');
        const rp=direct(el,'rPr');
        const flags:Omit<KvbTextRun,'text'>={};
        if(rp){
          if(on(direct(rp,'b')))flags.bold=true;
          if(on(direct(rp,'i')))flags.italic=true;
          if(on(direct(rp,'strike')))flags.strike=true;
          const u=direct(rp,'u');if(u&&attr(u,'val')!=='none')flags.underline=true;
          const vert=attr(direct(rp,'vertAlign'),'val');if(vert==='superscript'||vert==='subscript')flags.vertical=vert==='superscript'?'super':'sub';
        }
        for(const child of Array.from(el.children)){
          if(word(child,'rPr')||word(child,'lastRenderedPageBreak'))continue;
          if(word(child,'drawing')){flush();parts.push(await drawing(child));continue;}
          if(word(child,'footnoteReference')||word(child,'endnoteReference')){
            const id=attr(child,'id'),key=child.localName.replace('Reference','')+id;
            if(!id||!footnotes[key]||on(child)&&attr(child,'customMarkFollows'))throw fail('tham chiếu chú thích không hợp lệ.');
            runs.push({...flags,text:'['+id+']',footnote:key});continue;
          }
          let text:string;
          if(word(child,'t'))text=child.textContent||'';
          else if(word(child,'tab'))text='\t';
          else if(word(child,'br')||word(child,'cr'))text='\n';
          else if(word(child,'noBreakHyphen'))text='\u2011';
          else if(word(child,'softHyphen'))text='\u00ad';
          else throw fail('phần tử chữ '+child.localName+' chưa hỗ trợ.');
          if(text)runs.push({...flags,text});
        }
      }
      for(const child of Array.from(p.children))await inline(child);
      flush();
      return parts.length?parts:[{type:kind,runs:[]}];
    }
    async function table(t:Element):Promise<KvbSemanticBlock>{
      if(t.getElementsByTagNameNS(W,'tbl').length||t.getElementsByTagNameNS(W,'gridSpan').length||t.getElementsByTagNameNS(W,'vMerge').length||t.getElementsByTagNameNS(W,'drawing').length)throw fail('bảng lồng, gộp ô hoặc ảnh trong bảng chưa hỗ trợ.');
      if(['footnoteReference','endnoteReference'].some(tag=>t.getElementsByTagNameNS(W,tag).length))throw fail('chú thích trong bảng chưa hỗ trợ.');
      const rows:string[][]=[];
      for(const row of Array.from(t.children).filter(e=>word(e,'tr'))){
        const cells:string[]=[];
        for(const cell of Array.from(row.children).filter(e=>word(e,'tc'))){
          const ps=Array.from(cell.children).filter(e=>!word(e,'tcPr'));
          if(ps.some(e=>!word(e,'p')))throw fail('nội dung ô chưa hỗ trợ.');
          const texts:string[]=[];
          for(const p of ps)texts.push((await paragraph(p)).flatMap(b=>b.runs||[]).map(r=>r.text).join(''));
          cells.push(texts.join('\n'));
        }
        rows.push(cells);
      }
      if(!rows.length)throw fail('bảng trống.');
      return {type:'table',rows};
    }
    for(const child of Array.from(body.children)){
      if(word(child,'sectPr'))continue;
      const parts=word(child,'p')?await paragraph(child):word(child,'tbl')?[await table(child)]:undefined;
      if(!parts)throw fail('phần tử thân '+child.localName+' chưa hỗ trợ.');
      for(const block of parts)blocks.push({...block,id:'docx-'+(blocks.length+1)});
      if(blocks.length>50000)throw fail('quá 50.000 khối.');
    }
    if(!blocks.some(b=>b.runs?.some(r=>r.text.trim())||b.rows?.some(row=>row.some(c=>c.trim()))||b.src))throw fail('không có nội dung đọc được.');
    let author:string|undefined;
    if(archive.has('docProps/core.xml')){
      const core=await readEpubXml(archive,'docProps/core.xml');
      title=core.getElementsByTagNameNS(DC,'title')[0]?.textContent?.trim()||title;
      author=core.getElementsByTagNameNS(DC,'creator')[0]?.textContent?.trim()||undefined;
    }
    return {layout:'reflow',title,author,chapters:[{chapterIndex:1,title,blocks,footnotes}],warnings:[...new Set(warnings)]};
  }
};
