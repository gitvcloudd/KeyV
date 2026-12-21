const {test}=require('node:test');
const assert=require('node:assert/strict');
const {palmDoc,stripRecordExtras,readMobi}=require('./loadTs.cjs')()('src/engine/mobiContainer.ts');
const {mobi}=require('./fixtures/p53Sample.cjs');
test('P5.3 MOBI: PalmDOC literal, space, overlap back-reference and bounds',()=>{
 assert.deepEqual(Buffer.from(palmDoc(Uint8Array.of(65,66,0x80,0x12,0xc3),20)).toString(),'ABABABA C');
 assert.throws(()=>palmDoc(Uint8Array.of(0x80,0x12),10),/tham chiếu/);
 assert.throws(()=>palmDoc(Uint8Array.of(8,1),10),/cắt/);
 assert.throws(()=>palmDoc(Uint8Array.of(65,66),1),/giới hạn/);
 assert.deepEqual([...stripRecordExtras(Uint8Array.of(65,66,0,0x81),3)],[65,66]);
 assert.throws(()=>stripRecordExtras(Uint8Array.of(0x83),2));
});
test('P5.3 MOBI: exact legacy text extraction and unsupported formats rejected',()=>{
 for(const compression of [1,2]){
  const data=readMobi(mobi({compression}));
  assert.equal(data.title,'MOBI thử nghiệm');assert.match(data.html,/Chữ đậm MOBI.*còn đủ/);
 }
 assert.throws(()=>readMobi(mobi({encrypted:true})),/DRM/);
 assert.throws(()=>readMobi(mobi({version:8})),/KF8/);
 assert.throws(()=>readMobi(mobi({compression:17480})),/HUFF/);
 assert.throws(()=>readMobi(mobi().subarray(0,-5)),/thiếu/);
});
