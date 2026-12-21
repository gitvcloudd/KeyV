// KF8 skeleton/fragment tables: bounded interpretation of INDX/TAGX/IDXT.
// Format references: MobileRead MOBI; foliate-js mobi.js (MIT, John Factotum).
// No upstream renderer, styles, DOM, URLs or code are executed.
type Row={name:string;tags:Map<number,number[]>};
const bad=(msg:string)=>new Error('KF8: '+msg);
const magic=(data:Uint8Array,p:number,tag:string)=>tag.split('').every((c,i)=>data[p+i]===c.charCodeAt(0));
function view(data:Uint8Array){return new DataView(data.buffer,data.byteOffset,data.byteLength);}
export function kf8Index(record:(i:number)=>Uint8Array,index:number):Row[]{
  const root=record(index),v=view(root);
  if(root.length<56||!magic(root,0,'INDX'))throw bad('thiếu INDX.');
  const start=v.getUint32(4),count=v.getUint32(24);
  if(!count||count>512||start<56||start+12>root.length||!magic(root,start,'TAGX'))throw bad('INDX/TAGX không hợp lệ.');
  const end=start+v.getUint32(start+4),controls=v.getUint32(start+8);
  if(end>root.length||end<start+12||(end-start-12)%4||!controls||controls>16||(end-start-12)/4>128)throw bad('TAGX vượt giới hạn.');
  const schema:Array<[number,number,number,number]>=[];
  for(let p=start+12;p<end;p+=4)schema.push([root[p],root[p+1],root[p+2],root[p+3]]);
  const rows:Row[]=[];
  for(let i=0;i<count;i++){
    const data=record(index+i+1),d=view(data);
    if(data.length<56||!magic(data,0,'INDX'))throw bad('record INDX không hợp lệ.');
    const idxt=d.getUint32(20),entries=d.getUint32(24),header=d.getUint32(4);
    if(entries>8192||rows.length+entries>8192||idxt<56||idxt+4+2*entries>data.length||!magic(data,idxt,'IDXT'))throw bad('IDXT vượt giới hạn.');
    const offsets=Array.from({length:entries},(_,j)=>d.getUint16(idxt+4+2*j));
    for(let j=0;j<entries;j++){
      const offset=offsets[j],limit=offsets[j+1]??idxt;
      if(offset<Math.max(56,header)||limit>idxt||offset>=limit)throw bad('offset entry không hợp lệ.');
      const nameLen=data[offset],control=offset+1+nameLen;
      if(control+controls>limit)throw bad('entry thiếu control byte.');
      const name=new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(offset+1,control));
      let p=control+controls,controlIndex=0;
      const pending:Array<{tag:number;count:number;bytes:boolean}>=[];
      function number(bound=limit){
        let value=0;
        for(let k=0;k<4;k++){
          if(p>=bound)throw bad('varint bị cắt.');
          const b=data[p++];value=value*128+(b&127);
          if(b&128)return value;
        }
        throw bad('varint quá dài.');
      }
      for(const [tag,values,mask,endFlag] of schema){
        if(endFlag&1){controlIndex++;continue;}
        if(!mask||!values||controlIndex>=controls)throw bad('TAGX control không hợp lệ.');
        const value=data[control+controlIndex]&mask;
        if(value===0)continue;
        const multi=(mask&(mask-1))!==0;
        if(value===mask&&multi){pending.push({tag,count:number(),bytes:true});continue;}
        let shift=0;while(((mask>>shift)&1)===0)shift++;
        pending.push({tag,count:(value>>shift)*values,bytes:false});
      }
      const tags=new Map<number,number[]>();
      for(const t of pending){
        if(t.count>16384||tags.has(t.tag))throw bad('TAGX số giá trị không hợp lệ.');
        const values:number[]=[];
        if(t.bytes){const boundary=p+t.count;if(boundary>limit)throw bad('TAGX payload bị cắt.');while(p<boundary)values.push(number(boundary));}
        else for(let k=0;k<t.count;k++)values.push(number());
        tags.set(t.tag,values);
      }
      rows.push({name,tags});
    }
  }
  if(!rows.length)throw bad('chỉ mục trống.');
  return rows;
}
export function reconstructKf8(raw:Uint8Array,record:(i:number)=>Uint8Array,skelIndex:number,fragIndex:number,
  positions=new Map<number,import('./kindleNavigation').FragmentPosition>()){
  const skels=kf8Index(record,skelIndex),frags=kf8Index(record,fragIndex);
  if(skels.length>512)throw bad('quá 512 phần.');
  let next=0,previousEnd=0,total=0,work=0;
  const sections:Uint8Array[]=[];
  const pair=(r:Row,tag:number)=>{const a=r.tags.get(tag);if(!a||a.length!==2)throw bad('thiếu cặp offset/length.');return a;};
  for(const skel of skels){
    // Some producers repeat both fields. Only collapse identical tuples.
    for(const [key,width] of [[1,1],[6,2]]){
      const a=skel.tags.get(key);
      if(a?.length===width*2){
        if(a.slice(width).some((x,i)=>x!==a[i]))throw bad('skeleton có giá trị lặp mâu thuẫn.');
        skel.tags.set(key,a.slice(0,width));
      }
    }
    const nums=skel.tags.get(1),[offset,length]=pair(skel,6);
    if(!nums||nums.length!==1||!length||offset!==previousEnd||offset+length>raw.length)throw bad('skeleton không hợp lệ.');
    const n=nums[0];if(next+n>frags.length)throw bad('thiếu fragment.');
    const group=frags.slice(next,next+n);next+=n;
    let fragmentLength=0;
    for(const f of group){const [,len]=pair(f,6);fragmentLength+=len;}
    const end=offset+length+fragmentLength;
    if(end>raw.length||end<offset)throw bad('phần vượt luồng văn bản.');
    let assembled=raw.slice(offset,offset+length),partEnd=0;
    for(const f of group){
      const [fragOffset,fragLength]=pair(f,6);
      if(!/^\d+$/.test(f.name)||fragOffset!==partEnd||fragOffset+fragLength>fragmentLength)throw bad('fragment sai thứ tự hoặc phạm vi.');
      const insert=Number(f.name)-offset;
      if(!Number.isSafeInteger(insert)||insert<0||insert>assembled.length)throw bad('vị trí chèn fragment không hợp lệ.');
      const fid=f.tags.get(4)?.[0]??next-n+group.indexOf(f);
      if(positions.has(fid))throw bad('mã fragment bị lặp.');
      positions.set(fid,{section:sections.length,start:insert,length:fragLength});
      work+=assembled.length+fragLength;
      if(work>64*1024*1024)throw bad('chi phí ghép fragment vượt giới hạn.');
      const out=new Uint8Array(assembled.length+fragLength);
      out.set(assembled.subarray(0,insert));out.set(raw.subarray(offset+length+fragOffset,offset+length+fragOffset+fragLength),insert);out.set(assembled.subarray(insert),insert+fragLength);
      assembled=out;partEnd+=fragLength;
    }
    total+=assembled.length;
    if(total>16*1024*1024)throw bad('tổng văn bản vượt giới hạn.');
    sections.push(assembled);previousEnd=end;
  }
  if(next!==frags.length)throw bad('fragment không được dùng.');
  if(previousEnd!==raw.length)throw bad('luồng skeleton/fragment còn dữ liệu chưa dựng.');
  return sections;
}
