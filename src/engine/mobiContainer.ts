import { reconstructKf8 } from './kf8Index';
import {kindleIndex,type KindleEntry,type FragmentPosition} from './kindleNavigation';
const bad=(detail:string)=>new Error('MOBI: '+detail);
const ascii=(b:Uint8Array)=>String.fromCharCode(...b);
const LIMIT=16*1024*1024;
export function palmDoc(data:Uint8Array, limit:number) {
  const out=new Uint8Array(limit);let n=0;
  const push=(x:number)=>{if(n>=limit)throw bad('vượt giới hạn giải nén.');out[n++]=x;};
  for(let i=0;i<data.length;){
    const b=data[i++];
    if(b===0||(b>=9&&b<=127))push(b);
    else if(b<=8){if(i+b>data.length)throw bad('PalmDOC bị cắt.');for(let j=0;j<b;j++)push(data[i++]);}
    else if(b>=192){push(32);push(b^128);}
    else {
      if(i>=data.length)throw bad('PalmDOC bị cắt.');
      const pair=(b<<8)|data[i++], distance=(pair>>3)&2047, count=(pair&7)+3;
      if(!distance||distance>n)throw bad('tham chiếu PalmDOC không hợp lệ.');
      for(let j=0;j<count;j++)push(out[n-distance]);
    }
  }
  return out.slice(0,n);
}
export function stripRecordExtras(data:Uint8Array, flags:number){
  let end=data.length;
  for(let bits=flags>>>1;bits;bits>>>=1){
    if(!(bits&1))continue;
    let size=0, consumed=0, terminal=false;
    for(let shift=0;shift<28&&end-consumed>0;shift+=7){
      const b=data[end-1-consumed++];size+=(b&127)*2**shift;
      if(b&128){terminal=true;break;}
    }
    if(!terminal||size<consumed||size>end)throw bad('dữ liệu cuối record không hợp lệ.');
    end-=size;
  }
  if(flags&1){if(!end)throw bad('thiếu phần chồng ký tự.');end-=(data[end-1]&3)+1;}
  if(end<0)throw bad('phần chồng ký tự không hợp lệ.');
  return data.subarray(0,end);
}
export function readMobi(bytes:Uint8Array){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(bytes.length<86||ascii(bytes.subarray(60,68))!=='BOOKMOBI')throw bad('không phải ebook Mobipocket BOOKMOBI.');
  if(view.getUint16(32)&1||view.getUint32(72)!==0)throw bad('PalmDB dạng resource hoặc danh sách record nối chưa hỗ trợ.');
  const count=view.getUint16(76);
  if(count<2||count>8192||78+8*count>bytes.length)throw bad('bảng record không hợp lệ.');
  const offsets=Array.from({length:count},(_,i)=>view.getUint32(78+8*i));
  if(offsets.some((o,i)=>o<78+8*count||o>=bytes.length||(i>0&&o<=offsets[i-1])))throw bad('offset record không hợp lệ.');
  const record=(i:number)=>{
    if(!Number.isInteger(i)||i<0||i>=count)throw bad('record ngoài gói.');
    return bytes.subarray(offsets[i],offsets[i+1]??bytes.length);
  };
  const head=record(0),h=new DataView(head.buffer,head.byteOffset,head.byteLength);
  if(head.length<132||ascii(head.subarray(16,20))!=='MOBI')throw bad('thiếu header MOBI.');
  const len=h.getUint32(20),version=h.getUint32(36),compression=h.getUint16(0);
  if(len<116||16+len>head.length)throw bad('độ dài header không hợp lệ.');
  if(h.getUint16(12)!==0)throw bad('ebook mã hóa/DRM không được hỗ trợ.');
  if(version===8&&len<244)throw bad('KF8/AZW3 thiếu header chỉ mục.');
  if(version<2||version>8)throw bad('phiên bản MOBI chưa hỗ trợ.');
  if(compression!==1&&compression!==2)throw bad('nén HUFF/CDIC hoặc định dạng nén khác chưa hỗ trợ.');
  const length=h.getUint32(4),texts=h.getUint16(8),recordSize=h.getUint16(10);
  if(!length||length>LIMIT||!texts||texts>=count||!recordSize||recordSize>65535)throw bad('độ dài văn bản không hợp lệ.');
  const enc=h.getUint32(28);
  if(enc!==65001&&enc!==1252)throw bad('bảng mã chưa hỗ trợ.');
  const decode=(b:Uint8Array)=>new TextDecoder(enc===65001?'utf-8':'windows-1252',{fatal:true}).decode(b);
  const flags=len>=228?h.getUint16(242):0;
  const output=new Uint8Array(length);let at=0;
  for(let i=1;i<=texts;i++){
    const raw=stripRecordExtras(record(i),flags);
    const chunk=compression===2?palmDoc(raw,recordSize):raw;
    const remaining=length-at;
    if(chunk.length>recordSize||chunk.length>remaining)throw bad('độ dài record không khớp header.');
    output.set(chunk,at);at+=chunk.length;
  }
  if(at!==length)throw bad('văn bản bị thiếu.');
  const titleOffset=h.getUint32(84), titleLength=h.getUint32(88);
  let title:string|undefined,author:string|undefined,combo=false;
  if(titleLength){
    if(titleOffset<16+len||titleOffset+titleLength>head.length)throw bad('metadata title không hợp lệ.');
    title=decode(head.subarray(titleOffset,titleOffset+titleLength)).trim()||undefined;
  }
  if(h.getUint32(128)&64){
    const start=16+len;
    if(start+12>head.length||ascii(head.subarray(start,start+4))!=='EXTH')throw bad('EXTH không hợp lệ.');
    const end=start+h.getUint32(start+4),n=h.getUint32(start+8);
    if(end>head.length||end<start+12||n>4096)throw bad('EXTH vượt giới hạn.');
    let p=start+12;const authors:string[]=[];
    for(let i=0;i<n;i++){
      if(p+8>end)throw bad('EXTH bị cắt.');
      const type=h.getUint32(p),size=h.getUint32(p+4);
      if(size<8||p+size>end)throw bad('EXTH record không hợp lệ.');
      if(type===100)authors.push(decode(head.subarray(p+8,p+size)));
      if(type===503)title=decode(head.subarray(p+8,p+size)).trim()||title;
      if(type===122&&decode(head.subarray(p+8,p+size)).trim()==='true')throw bad('KF8 bố cục cố định chưa hỗ trợ.');
      if(type===121&&size===12&&h.getUint32(p+8)!==0xffffffff)combo=true;
      p+=size;
    }
    author=authors.filter(Boolean).join(', ')||undefined;
  }
  if(combo)throw bad('gói hybrid MOBI/KF8 chưa hỗ trợ; không nhập riêng một rendition.');
  const firstImage=h.getUint32(108);
  function image(index:number){
    if(firstImage<=texts||firstImage>=count||!Number.isInteger(index)||index<1)throw bad('tham chiếu hình ảnh không hợp lệ.');
    return record(firstImage+index-1);
  }
  const flows:Uint8Array[]=[];
  let sections:string[]|undefined;
  const positions=new Map<number,FragmentPosition>();
  let sectionsRaw:Uint8Array[]=[output];
  let toc:KindleEntry[]=[];
  let tocError=false;
  if(len>=232)try{toc=kindleIndex(record,h.getUint32(244),decode);}catch{tocError=true;}
  if(version===8){
    const fdst=h.getUint32(192);
    let flow=output;
    if(fdst!==0xffffffff){
      const table=record(fdst),v=new DataView(table.buffer,table.byteOffset,table.byteLength);
      if(table.length<20||ascii(table.subarray(0,4))!=='FDST')throw bad('KF8 FDST không hợp lệ.');
      const n=v.getUint32(8);
      if(!n||n>512||12+8*n>table.length)throw bad('KF8 bảng flow không hợp lệ.');
      let end=0;
      for(let i=0;i<n;i++){
        const start=v.getUint32(12+8*i),stop=v.getUint32(16+8*i);
        if(start!==end||stop<start||stop>output.length)throw bad('KF8 offset flow không hợp lệ.');
        flows.push(output.subarray(start,stop));
        end=stop;
      }
      if(end!==output.length)throw bad('KF8 bảng flow không phủ nguồn.');
      flow=output.subarray(0,v.getUint32(16));
    }
    sectionsRaw=reconstructKf8(flow,record,h.getUint32(252),h.getUint32(248),positions);
    sections=sectionsRaw.map(decode);
  }
  return {flows,sectionsRaw,positions,toc,tocError,decode,html:sections?sections[0]:decode(output),sections,title,author,image};
}
