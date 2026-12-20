const { test } = require('node:test');
const assert = require('node:assert/strict');
const { deflateRawSync, crc32 } = require('node:zlib');
const { openEpubArchive } = require('./loadTs.cjs')()('src/engine/epubArchive.ts');

function zip(items) {
  let offset = 0;
  const local = [], central = [];
  for (const item of items) {
    const name = Buffer.from(item.name), data = Buffer.from(item.text);
    const method = item.method ?? 8, packed = method === 0 ? data : deflateRawSync(data);
    const crc = crc32(data), size = item.declaredSize ?? data.length;
    const h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50); h.writeUInt16LE(20, 4); h.writeUInt16LE(method, 8);
    h.writeUInt32LE(crc, 14); h.writeUInt32LE(packed.length, 18); h.writeUInt32LE(size, 22); h.writeUInt16LE(name.length, 26);
    c.writeUInt32LE(0x02014b50); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(method, 10);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(packed.length, 20); c.writeUInt32LE(size, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE(offset, 42);
    local.push(h, name, packed); central.push(c, name); offset += h.length + name.length + packed.length;
  }
  const directory = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(items.length, 8); end.writeUInt16LE(items.length, 10);
  end.writeUInt32LE(directory.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, directory, end]);
}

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
