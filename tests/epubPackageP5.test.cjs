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

test('P5 EPUB: projected outline preserves nested targets and does not guess missing fragments',()=>{
  const {readingToc}=require('./loadTs.cjs')()('src/engine/epubToc.ts');
  const source=[{label:'Part',target:{path:'a.xhtml',fragment:''},children:[
    {label:'Inline',target:{path:'a.xhtml',fragment:'first'},children:[]},
    {label:'Missing',target:{path:'a.xhtml',fragment:'gone'},children:[]},
    {label:'Non-spine',target:{path:'notes.xhtml',fragment:''},children:[]}
  ]}];
  const projected=readingToc(source,['a.xhtml'],new Map([['a.xhtml',new Map([['first',{blockId:'b2',offset:4}]])]]));
  assert.equal(projected.unresolved,2);
  assert.deepEqual(projected.toc[0].target,{chapterIndex:1,anchor:undefined});
  assert.deepEqual(projected.toc[0].children[0].target,{chapterIndex:1,anchor:{blockId:'b2',offset:4}});
  assert.equal(projected.toc[0].children[1].target,undefined);
  assert.equal(source[0].children[1].target.fragment,'gone');
});

test('P5 EPUB: oversized outline is rejected instead of producing a partial navigation tree',()=>{
  const {readingToc}=require('./loadTs.cjs')()('src/engine/epubToc.ts');
  const item={label:'Chapter',target:{path:'a.xhtml',fragment:''},children:[]};
  assert.equal(readingToc(Array(4096).fill(item),['a.xhtml'],new Map()).toc.length,4096);
  assert.throws(()=>readingToc(Array(4097).fill(item),['a.xhtml'],new Map()),/4096/);
});

test('P5 EPUB XML: legacy XHTML nonbreaking spaces without a network DTD',()=>{
  const {normalizeLegacyXhtml}=require('./loadTs.cjs')()('src/engine/epubPackage.ts');
  assert.equal(normalizeLegacyXhtml('<p title="a&nbsp;b">a&nbsp;b &amp;nbsp; &unknown;</p><!--&nbsp;--><![CDATA[&nbsp;]]><?x &nbsp;?>'),
    '<p title="a&#160;b">a&#160;b &amp;nbsp; &unknown;</p><!--&nbsp;--><![CDATA[&nbsp;]]><?x &nbsp;?>');
});
