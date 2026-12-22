const { test } = require('node:test');
const assert = require('node:assert/strict');
const {zip}=require('./fixtures/epubZip.cjs');
const { openEpubArchive } = require('./loadTs.cjs')()('src/engine/epubArchive.ts');


test('P5 EPUB ZIP: stored and deflated UTF-8 sections retain their exact content', async () => {
  const text = '<p>Tiếng Việt a\u0301 &amp; thơ</p>';
  const bytes = zip([{name:'mimetype',text:'application/epub+zip',method:0},{name:'OPS/chương.xhtml',text}]);
  const archive = openEpubArchive(bytes);
  assert.deepEqual(archive.names, ['mimetype','OPS/chương.xhtml']);
  assert.equal(Buffer.from(await archive.read('OPS/chương.xhtml')).toString(), text);
  assert.equal(Buffer.from(await archive.read('mimetype')).toString(), 'application/epub+zip');
  await assert.rejects(archive.read('missing'));
});
test('P5 EPUB ZIP: reject traversal, duplicate names, truncation and oversized entries', () => {
  for (const name of ['../book.xhtml','/book.xhtml','a/../book.xhtml','a\\book.xhtml'])
    assert.throws(() => openEpubArchive(zip([{name,text:'x'}])));
  assert.throws(() => openEpubArchive(zip([{name:'a',text:'x'},{name:'a',text:'y'}])));
  assert.throws(() => openEpubArchive(zip([{name:'a',text:'x'}]).subarray(0, 10)));
  assert.throws(() => openEpubArchive(zip([{name:'a',text:'x',declaredSize:33*1024*1024}])));
});
test('P5 EPUB ZIP: reject a lying deflated size and corrupt stored payload', async () => {
  const a = openEpubArchive(zip([{name:'a',text:'too long',declaredSize:1}]));
  await assert.rejects(a.read('a'));
  const bytes = zip([{name:'a',text:'test',method:0}]);
  bytes[31] ^= 1;
  await assert.rejects(openEpubArchive(bytes).read('a'));
});

test('P5 EPUB ZIP: producer bit 4 on ordinary stored and deflated records', async () => {
  const bytes = zip([
    {name:'mimetype',text:'application/epub+zip',method:0,flags:0x816},
    {name:'OPS/content.xhtml',text:'<p>Chữ Việt nguyên vẹn.</p>',flags:0x816},
  ]);
  const archive = openEpubArchive(bytes);
  assert.equal(Buffer.from(await archive.read('mimetype')).toString(), 'application/epub+zip');
  assert.equal(Buffer.from(await archive.read('OPS/content.xhtml')).toString(), '<p>Chữ Việt nguyên vẹn.</p>');
  for (const flags of [0x817,0x856,0x2816,0x1816])
    assert.throws(() => openEpubArchive(zip([{name:'a',text:'x',flags}])));
  const mismatch = Buffer.from(bytes);
  mismatch.writeUInt16LE(0x806,6);
  assert.throws(() => openEpubArchive(mismatch));
  const corrupt = Buffer.from(bytes);
  corrupt[30 + Buffer.byteLength('mimetype')] ^= 1;
  await assert.rejects(openEpubArchive(corrupt).read('mimetype'));
});
