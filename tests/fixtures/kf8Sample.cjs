const vi=x=>{const a=[(x&127)|128];while(x>=128){x>>>=7;a.unshift(x&127);}return Buffer.from(a);};
function index(tags,rows){
 const head=Buffer.alloc(56+12+tags.length*4);head.write('INDX');head.writeUInt32BE(56,4);head.writeUInt32BE(1,24);head.write('TAGX',56);head.writeUInt32BE(12+tags.length*4,60);head.writeUInt32BE(1,64);
 tags.forEach((tag,i)=>Buffer.from(tag).copy(head,68+i*4));
 const list=rows.map(([name,control,values])=>Buffer.concat([Buffer.from([name.length]),Buffer.from(name),Buffer.from([control]),...values.map(vi)]));
 const idxt=56+list.reduce((n,b)=>n+b.length,0),rec=Buffer.alloc(idxt+4+2*list.length);
 rec.write('INDX');rec.writeUInt32BE(56,4);rec.writeUInt32BE(idxt,20);rec.writeUInt32BE(list.length,24);rec.write('IDXT',idxt);
 let p=56;list.forEach((b,i)=>{rec.writeUInt16BE(p,idxt+4+2*i);b.copy(rec,p);p+=b.length;});
 return [head,rec];
}
function fixture(){
 const skel=Buffer.from('<html><body></body></html>'),frag=Buffer.from('<p>Chữ nguyên vẹn</p>');
 const fragOffset=Buffer.from('<html><body>').length;
 const records=[...index([[1,1,1,0],[6,2,2,0]],[['0',3,[1,0,skel.length]]]),...index([[6,2,1,0]],[[String(fragOffset),1,[0,frag.length]]])];
 return {records,source:Buffer.concat([skel,frag]),expected:'<html><body><p>Chữ nguyên vẹn</p></body></html>'};
}
function kf8(){
 const {records,source}=fixture();
 const title=Buffer.from('KF8 thử nghiệm'),head=Buffer.alloc(280+title.length);
 head.writeUInt16BE(1,0);head.writeUInt32BE(source.length,4);head.writeUInt16BE(1,8);head.writeUInt16BE(4096,10);
 head.write('MOBI',16);head.writeUInt32BE(264,20);head.writeUInt32BE(65001,28);head.writeUInt32BE(8,36);head.writeUInt32BE(280,84);head.writeUInt32BE(title.length,88);
 head.writeUInt32BE(0xffffffff,108);head.writeUInt32BE(0xffffffff,192);
 head.writeUInt32BE(4,248);head.writeUInt32BE(2,252);title.copy(head,280);
 const items=[head,source,...records],db=Buffer.alloc(78+8*items.length+2);
 db.write('BOOKMOBI',60);db.writeUInt16BE(items.length,76);let pos=db.length;
 items.forEach((b,i)=>{db.writeUInt32BE(pos,78+8*i);pos+=b.length;});
 return Buffer.concat([db,...items]);
}
module.exports={fixture,kf8,index};
