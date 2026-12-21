const {test}=require('node:test');
const assert=require('node:assert/strict');
const {kf8Index,reconstructKf8}=require('./loadTs.cjs')()('src/engine/kf8Index.ts');
const {fixture}=require('./fixtures/kf8Sample.cjs');
test('P5.3 KF8 reconstructs exact skeleton+fragment bytes, rejects gaps and corrupt indices',()=>{
 const {records,source,expected}=fixture(),read=i=>records[i];
 assert.equal(Buffer.from(reconstructKf8(source,read,0,2)[0]).toString(),expected);
 assert.throws(()=>reconstructKf8(Buffer.concat([source,Buffer.from('extra')]),read,0,2),/chưa dựng/);
 const corrupt=Buffer.from(records[1]);corrupt.writeUInt16BE(0,corrupt.readUInt32BE(20)+4);
 assert.throws(()=>kf8Index(i=>i===1?corrupt:read(i),0),/offset/);
 assert.throws(()=>reconstructKf8(source.subarray(0,-1),read,0,2),/vượt luồng/);
});

test('P5.3 KF8 full PalmDB container routes to reconstruct',()=>{
 const {readMobi}=require('./loadTs.cjs')()('src/engine/mobiContainer.ts');
 const data=readMobi(require('./fixtures/kf8Sample.cjs').kf8());
 assert.equal(data.title,'KF8 thử nghiệm');assert.match(data.sections[0],/Chữ nguyên vẹn/);
});
test('KF8 repeated skeleton tuples must agree (Calibre writer8)',()=>{
 const {index}=require('./fixtures/kf8Sample.cjs');
 const {records,source,expected}=fixture();
 const n=Buffer.byteLength('<html><body></body></html>');
 function read(second){
   const idx=index([[1,1,3,0],[6,2,12,0],[0,0,0,1]],[['SKEL0000000000',10,[1,1,0,n,0,second]]]);
   return i=>idx[i]??records[i];
 }
 assert.equal(Buffer.from(reconstructKf8(source,read(n),0,2)[0]).toString(),expected);
 assert.throws(()=>reconstructKf8(source,read(n+1),0,2),/mâu thuẫn/);
});

test('PalmDB aligns PNG after IEND without truncating nonzero trailer',()=>{
 const {unpadPng}=require('./loadTs.cjs')()('src/engine/mobiAdapter.ts');
 const bytes=Buffer.from('89504e470d0a1a0a0000000049454e44ae426082','hex');
 for(let n=0;n<=3;n++)assert.deepEqual(unpadPng(Buffer.concat([bytes,Buffer.alloc(n)])),bytes);
 const bad=Buffer.concat([bytes,Buffer.from([1])]);assert.deepEqual(unpadPng(bad),bad);
});
