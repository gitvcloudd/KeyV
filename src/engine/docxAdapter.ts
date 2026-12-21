import type { FormatAdapter } from './bookModel';
import type { KvbSemanticBlock, KvbTextRun } from '../types/keyv';
import { openEpubArchive } from './epubArchive';
import { readEpubXml } from './epubPackage';

const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const P='http://schemas.openxmlformats.org/package/2006/relationships';
const DC='http://purl.org/dc/elements/1.1/';
const word=(el:Element,tag:string)=>el.namespaceURI===W&&el.localName===tag;
const direct=(el:Element,tag:string)=>Array.from(el.children).find(x=>word(x,tag));
const attr=(el:Element|undefined,name:string)=>el?.getAttributeNS(W,name);
const on=(el:Element|undefined)=>!!el&&!['0','false','off'].includes(attr(el,'val')||'');
const fail=(what:string)=>new Error('DOCX: '+what);

/** Narrow reflow profile. Reject content with unsupported semantics instead
 * of dropping text, tracked edits, drawing anchors, fields or note bodies. */
export const docxAdapter:FormatAdapter={
  async parse(bytes,title){
    const archive=openEpubArchive(bytes);
    if(!archive.has('[Content_Types].xml')||!archive.has('_rels/.rels'))throw fail('không phải gói Word hợp lệ.');
    const types=await readEpubXml(archive,'[Content_Types].xml');
    if(!Array.from(types.documentElement.children).some(e=>e.getAttribute('PartName')==='/word/document.xml'&&e.getAttribute('ContentType')==='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'))throw fail('không phải tài liệu Word DOCX thông thường.');
    const rels=await readEpubXml(archive,'_rels/.rels');
    const office=Array.from(rels.documentElement.children).filter(e=>e.namespaceURI===P&&e.getAttribute('Type')?.endsWith('/officeDocument'));
    if(office.length!==1||!['word/document.xml','/word/document.xml'].includes(office[0].getAttribute('Target')||'')||office[0].getAttribute('TargetMode')==='External')throw fail('đường dẫn tài liệu chính chưa hỗ trợ.');
    const doc=await readEpubXml(archive,'word/document.xml');
    const body=direct(doc.documentElement,'body');
    if(!word(doc.documentElement,'document')||!body)throw fail('thiếu nội dung Word.');
    const warnings=['DOCX: chiếu nội dung thân văn bản, định dạng trực tiếp và bảng đơn giản; bố cục trang, style kế thừa, đầu/chân trang và danh sách không tái tạo. Tệp nguồn giữ nguyên.'];
    if(archive.names.some(n=>/^word\/(?:footnotes|endnotes|comments)\.xml$/.test(n)))warnings.push('DOCX: gói có tài liệu ghi chú; các tham chiếu ghi chú trong thân chưa hỗ trợ.');
    const blocks:KvbSemanticBlock[]=[];
    const refuse=new Set(['drawing','pict','object','altChunk','footnoteReference','endnoteReference','commentReference','ins','del','moveFrom','moveTo','fldSimple','fldChar','instrText','sdt','oMath','oMathPara','sym']);
    for(const el of Array.from(body.getElementsByTagName('*')))if(refuse.has(el.localName))throw fail('nội dung '+el.localName+' chưa hỗ trợ.');
    function paragraph(p:Element):KvbSemanticBlock{
      const runs:KvbTextRun[]=[];
      const props=direct(p,'pPr');
      const style=props&&attr(direct(props,'pStyle'),'val');
      function inline(el:Element) {
        if(word(el,'pPr')||word(el,'bookmarkStart')||word(el,'bookmarkEnd')||word(el,'proofErr')||word(el,'commentRangeStart')||word(el,'commentRangeEnd'))return;
        if(word(el,'hyperlink')){for(const child of Array.from(el.children))inline(child);return;}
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
      for(const child of Array.from(p.children))inline(child);
      return {type:style&&/^Heading[1-9]$/i.test(style)?'subhead':'p',runs};
    }
    function table(t:Element):KvbSemanticBlock{
      if(t.getElementsByTagNameNS(W,'tbl').length||t.getElementsByTagNameNS(W,'gridSpan').length||t.getElementsByTagNameNS(W,'vMerge').length)throw fail('bảng lồng hoặc gộp ô chưa hỗ trợ.');
      const rows=Array.from(t.children).filter(e=>word(e,'tr')).map(row=>Array.from(row.children).filter(e=>word(e,'tc')).map(cell=>{
        const ps=Array.from(cell.children).filter(e=>!word(e,'tcPr'));
        if(ps.some(e=>!word(e,'p')))throw fail('nội dung ô chưa hỗ trợ.');
        return ps.map(p=>paragraph(p).runs!.map(r=>r.text).join('')).join('\n');
      }));
      if(!rows.length)throw fail('bảng trống.');
      return {type:'table',rows};
    }
    for(const child of Array.from(body.children)){
      if(word(child,'sectPr'))continue;
      const block=word(child,'p')?paragraph(child):word(child,'tbl')?table(child):undefined;
      if(!block)throw fail('phần tử thân '+child.localName+' chưa hỗ trợ.');
      blocks.push({...block,id:'docx-'+(blocks.length+1)});
      if(blocks.length>50000)throw fail('quá 50.000 khối.');
    }
    if(!blocks.some(b=>b.runs?.some(r=>r.text.trim())||b.rows?.some(row=>row.some(c=>c.trim()))))throw fail('không có nội dung đọc được.');
    let author:string|undefined;
    if(archive.has('docProps/core.xml')){
      const core=await readEpubXml(archive,'docProps/core.xml');
      title=core.getElementsByTagNameNS(DC,'title')[0]?.textContent?.trim()||title;
      author=core.getElementsByTagNameNS(DC,'creator')[0]?.textContent?.trim()||undefined;
    }
    return {layout:'reflow',title,author,chapters:[{chapterIndex:1,title,blocks}],warnings};
  }
};
