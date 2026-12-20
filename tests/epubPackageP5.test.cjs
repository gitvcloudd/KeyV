const {test}=require('node:test');
const assert=require('node:assert/strict');
const {resolveEpubTarget,inspectEpub}=require('./loadTs.cjs')()('src/engine/epubPackage.ts');
const {zip}=require('./fixtures/epubZip.cjs');
test('P5 EPUB: internal relative paths and Unicode anchors resolve without network',()=>{
  assert.deepEqual(resolveEpubTarget('OPS/text/a.xhtml','../ảnh%20bìa.png#x%20y'),{path:'OPS/ảnh bìa.png',fragment:'x y'});
  assert.deepEqual(resolveEpubTarget('OPS/a.xhtml','#note'),{path:'OPS/a.xhtml',fragment:'note'});
  for(const href of ['https://x.test/a','//x.test/a','../../x','%2froot','..%5csecret','x?query'])
    assert.throws(()=>resolveEpubTarget('OPS/a.xhtml',href));
});
test('P5 EPUB: non-EPUB ZIP and encrypted packages reject before XML is parsed',async()=>{
  await assert.rejects(inspectEpub(zip([{name:'mimetype',text:'text/plain'}])),/mimetype/);
  await assert.rejects(inspectEpub(zip([{name:'mimetype',text:'application/epub+zip'},{name:'META-INF/encryption.xml',text:'<x/>'}])),/mã hóa/);
});
