import {kf8Index} from './kf8Index';
import type {EpubReadingToc} from './epubToc';
import type {KvbInternalLink} from '../types/keyv';

export type FragmentPosition={section:number;start:number;length:number};
export type KindleEntry={label:string;parent?:number;position?:number[];filepos?:number};
export function kindleIndex(record:(n:number)=>Uint8Array,index:number,decode:(b:Uint8Array)=>string){
  if(!index||index===0xffffffff)return [];
  const rows=kf8Index(record,index);
  const root=record(index);
  const v=new DataView(root.buffer,root.byteOffset,root.byteLength);
  const count=v.getUint32(52),start=index+v.getUint32(24)+1;
  if(count>128||rows.length>4096)throw Error('NCX vượt giới hạn.');
  let total=0;
  return rows.map(({tags}):KindleEntry=>{
    const offset=tags.get(3)?.[0];
    if(offset===undefined||offset>>>16>=count)throw Error('Thiếu nhãn NCX.');
    const data=record(start+(offset>>>16));
    let p=offset&65535,len=0;
    for(let i=0;i<4;i++){
      if(p>=data.length)throw Error('Nhãn bị cắt.');
      const byte=data[p++];len=len*128+(byte&127);
      if(byte&128)break;
      if(i===3)throw Error('Nhãn không hợp lệ.');
    }
    total+=len;
    if(len>4096||p+len>data.length||total>1048576)throw Error('Nhãn quá lớn.');
    return {label:decode(data.subarray(p,p+len)),parent:tags.get(21)?.[0],
      position:tags.get(6),filepos:tags.get(1)?.[0]};
  });
}

export function tocTree(rows:KindleEntry[],resolve:(entry:KindleEntry)=>KvbInternalLink|undefined){
  const result:EpubReadingToc[]=[],all:EpubReadingToc[]=[],depth:number[]=[];
  for(const row of rows){
    const parent=row.parent;
    const level=parent!==undefined&&parent<all.length?depth[parent]+1:0;
    const item={label:row.label,target:resolve(row),children:[]};
    if(parent!==undefined&&level>0&&level<=16)all[parent].children.push(item);
    else result.push(item);
    all.push(item);depth.push(level);
  }
  return result;
}

// Preserve byte coordinates by adding inert markers only after all target
// offsets have been collected. Never synthesize a jump for an unknown position.
export function markTargets(bytes:Uint8Array,offsets:Set<number>,decode:(b:Uint8Array)=>string){
  const chunks:string[]=[];
  let at=0;
  for(const pos of [...offsets].sort((a,b)=>a-b)){
    if(pos<at||bytes[pos]!==60)continue;
    let p=pos+1;
    while(p<pos+65&&p<bytes.length&&/[A-Za-z0-9:-]/.test(String.fromCharCode(bytes[p])))p++;
    if(p===pos+1||p>=bytes.length||![9,10,13,32,62].includes(bytes[p]))continue;
    chunks.push(decode(bytes.subarray(at,p)),' data-keyv-target="'+pos+'"');
    at=p;
  }
  chunks.push(decode(bytes.subarray(at)));
  return chunks.join('');
}
