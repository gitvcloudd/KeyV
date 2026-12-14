const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs')();
const { readerRaster } = load('src/reader/readerRaster.ts');
const { isReaderChapter } = load('src/reader/validateContent.ts');
const { sameReaderSource, indexChapter } = load('src/reader/textAddress.ts');

test('4C: only bounded inline raster payloads enter the image decoder', () => {
  const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  assert.equal(readerRaster(px), px);
  assert.equal(readerRaster(px.slice(0, -16)), undefined, 'header alone is not a complete PNG');
  for (const bad of [undefined, 'https://example.invalid/a.png', 'file:///a.png',
    'data:image/svg+xml;base64,PHN2Zy8+', 'data:image/png;base64,PHN2Zy8+',
    'data:image/jpeg;base64,////##==', 'data:image/png;base64,iVBORw0KGgoA' + 'A'.repeat(11_184_812)]) {
    assert.equal(readerRaster(bad), undefined);
  }
});

test('4C: reading metadata stays outside the canonical text, but a stale mounted source cannot overwrite progress', () => {
  const chapter = { key: 'bk:1', bookId: 'bk', role: 'chapter', title: 'Tên', subtitle: 'Phụ',
    footnotes: { id: 'Giải nghĩa' }, revision: 'same', chapterIndex: 1, preview: false, blocks: [
      { type: 'p', runs: [{ text: 'A\u0306\u0301', ruby: 'Á', footnote: 'id' }] },
      { type: 'verse', lines: ['Mưa', '', 'Nắng'] },
      { type: 'figure', caption: 'Hình', src: 'unsupported' }
    ] };
  assert.ok(isReaderChapter(chapter));
  assert.ok(sameReaderSource(chapter, structuredClone(chapter)));
  assert.deepEqual(indexChapter(chapter).map(({ start, text }) => [start, text]),
    [[0, 'A\u0306\u0301'], [3, 'Mưa\n\nNắng'], [12, 'Hình']]);
  for (const edit of [
    ch => { ch.blocks[0].runs[0].ruby = 'Â'; }, ch => { ch.blocks[0].runs[0].footnote = 'k'; },
    ch => { ch.blocks[2].src = 'changed'; }, ch => { ch.subtitle = 'Khác'; },
    ch => { ch.footnotes.id = 'Khác'; }, ch => { ch.role = 'volume'; }
  ]) {
    const other = structuredClone(chapter);
    edit(other);
    assert.ok(!sameReaderSource(chapter, other));
  }
  for (const bad of [{ subtitle: [] }, { footnotes: { note: {} } }, { blocks: [{ type: 'p', runs: [{ text: 'a', ruby: {} }] }] }]) {
    assert.ok(!isReaderChapter({ ...chapter, ...bad }));
  }
});
