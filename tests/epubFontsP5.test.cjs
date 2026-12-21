const {test}=require('node:test');
const assert=require('node:assert/strict');
const load=require('./loadTs.cjs')();
const {epubFontChoices,validFontHeader,readEpubFont}=load('src/engine/epubFonts.ts');
const {zip}=require('./fixtures/epubZip.cjs');
const {createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
const font=fs.readFileSync(path.resolve(__dirname,'../node_modules/@fontsource/literata/files/literata-latin-400-normal.woff2'));
const resource=(path,mediaType='font/woff2')=>({path,mediaType,properties:[]});
test('P5 EPUB font: only recognized manifest MIME and matching extension, at most 12 choices',()=>{
  assert.deepEqual(epubFontChoices([resource('f.woff2'),resource('fake.woff2','text/css'),resource('f.constructor'),resource('f.ttf')]),[{path:'f.woff2',label:'f.woff2'}]);
  assert.equal(epubFontChoices(Array.from({length:15},(_,i)=>resource(i+'.woff2'))).length,12);
});
test('P5 EPUB font: real WOFF2 header passes; fake, mismatched and oversized expansion reject',()=>{
  assert.equal(validFontHeader(font,'woff2'),true);
  assert.equal(validFontHeader(font,'ttf'),false);
  assert.equal(validFontHeader(Buffer.from('not a font'),'woff2'),false);
  const corrupt=Buffer.from(font);corrupt.writeUInt32BE(10*1024*1024,16);
  assert.equal(validFontHeader(corrupt,'woff2'),false);
});
test('P5 EPUB font: extract a verified local font only; reject wrong revision or unknown path',async()=>{
  const bytes=zip([{name:'f.woff2',text:font},{name:'unlisted.woff2',text:font}]);
  const source={format:'EPUB',sha256:createHash('sha256').update(bytes).digest('hex'),blob:new Blob([bytes]),publication:{resources:[resource('f.woff2')]}};
  assert.deepEqual(Buffer.from(await readEpubFont(source,'f.woff2')),font);
  await assert.rejects(readEpubFont({...source,sha256:'wrong'},'f.woff2'),/đã thay đổi/);
  await assert.rejects(readEpubFont(source,'unlisted.woff2'),/không thuộc/);
});
