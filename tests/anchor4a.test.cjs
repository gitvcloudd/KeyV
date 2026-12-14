const { test } = require('node:test');
const assert = require('node:assert/strict');
const loader = require('./loadTs.cjs');
const { blockText, chapterLength, chapterRevision, indexChapter, matchesLocation, graphemeStart, foldWithSource }
  = loader()('src/reader/textAddress.ts');

const compound = 'A\u0306\u0301';
const family = '👩🏽‍💻';
const chapter = {
  key: 'edition:chapter', bookId: 'edition', revision: 'a', updatedAt: 1,
  title: 'Câu thử', chapterIndex: 1, preview: false,
  blocks: [
    { id: 'p', type: 'p', text: 'Bản không dùng', runs: [
      { text: 'A', italic: true }, { text: '\u0306\u0301', ruby: 'âm' },
      { text: family, bold: true, footnote: '7' }] },
    { type: 'verse', lines: ['Xanh', '', 'Núi'] },
    { type: 'hr' },
    { type: 'table', rows: [['trái', 'phải'], ['x', 'y']] },
    { type: 'figure', caption: 'Sông' },
    { type: 'code', lines: ['b', 'c'] }
  ]
};
const location = { chapterKey: chapter.key, blockId: 'p', contentRevision: 'a' };

test('4A: UTF-16 offsets follow rendered KVB bases, not markup, ruby readings or note labels', () => {
  const expected = [compound + family, 'Xanh\n\nNúi', '', 'trái\tphải\nx\ty', 'Sông', 'b\nc'];
  assert.deepEqual(chapter.blocks.map(blockText), expected);
  const index = indexChapter(chapter);
  assert.equal(index[1].id, chapter.key + ':block-1');
  assert.equal(index[1].start, compound.length + family.length);
  assert.equal(index[3].start, expected.slice(0, 3).join('').length);
  assert.equal(chapterLength(chapter), expected.join('').length);
  assert.equal(chapterRevision({ ...chapter, revision: undefined }), 'legacy:1');
  assert.equal(chapterRevision({ ...chapter, revision: undefined, updatedAt: undefined }), '');
});

test('4A: reject stale, non-integer, out-of-range or split graphemes; 2.3.9 restores the block start', () => {
  assert.equal(matchesLocation(chapter, location), true);
  assert.equal(matchesLocation(chapter, { ...location, offset: compound.length }), true);
  for (const offset of [-1, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, null, '0', 0.5]) {
    assert.equal(matchesLocation(chapter, { ...location, offset }), false, String(offset));
  }
  assert.equal(graphemeStart(compound + family, 2), 0);
  assert.equal(graphemeStart(compound + family, 8), 3);
  for (const bad of [{ chapterKey: 'other' }, { contentRevision: 'b' }, { blockId: 'gone' }]) {
    assert.equal(matchesLocation(chapter, { ...location, ...bad }), false);
  }
});

test('4A: accentless Vietnamese search mapping points back to full original graphemes', () => {
  const match = 'Đêm đứng đợi'.normalize('NFD');
  const text = family + compound + ' ' + match + ' cuối';
  const { folded, starts, ends } = foldWithSource(text);
  const query = 'dem dung doi';
  const i = folded.indexOf(query);
  assert.ok(i > 0);
  assert.equal(text.slice(starts[i], ends[i + query.length - 1]), match);
  assert.equal(text.slice(starts[0], ends[0]), family);
});

test('4A: bridge only resumes a matching edition, chapter, revision and safe text boundary', async () => {
  const progress = { bookId: chapter.bookId, status: 'reading', pct: 0, location: { ...location, offset: 3 } };
  const storageAdapter = { getReaderChapter: async () => ({ chapter, exact: true }) };
  const bridge = loader({ '../db/storageAdapter': { storageAdapter } })('src/reader/contentBridge.ts');
  const resume = p => bridge.loadChapterContent(chapter.bookId, { mode: 'resume' }, p);
  assert.deepEqual((await resume(progress)).restore, progress.location);
  for (const invalid of [{ ...progress, bookId: 'not-this-edition' },
    { ...progress, location: { ...location, offset: 1 } },
    { ...progress, location: { ...location, contentRevision: 'old' } }]) {
    const result = await resume(invalid);
    assert.equal(result.restore, undefined);
    assert.match(result.notice, /mốc/i);
  }
  storageAdapter.getReaderChapter = async () => ({ chapter, exact: false });
  const missing = await resume(progress);
  assert.equal(missing.chapter, undefined);
  assert.match(missing.contentError, /chương/i);
});

test('4A: save queues source positions, never pixels, and a rejected write cannot poison quick reopen', async () => {
  const saved = [];
  const storageAdapter = { saveReaderProgress: async (p, absolute) => {
    saved.push({ p, absolute });
    throw new Error('write denied');
  }};
  const { persistReaderPosition, pendingReaderWrites }
    = loader({ '../db/storageAdapter': { storageAdapter } })('src/reader/persistence.ts');
  const book = { id: chapter.bookId }, point = { blockId: 'p', offset: 3, top: 25 };
  await persistReaderPosition(book, { ...chapter, preview: true }, point, 3);
  await persistReaderPosition({ id: 'wrong' }, chapter, point, 3);
  assert.equal(saved.length, 0);
  const writer = persistReaderPosition(book, chapter, point, 3);
  await pendingReaderWrites();
  await assert.rejects(writer, /write denied/);
  await assert.rejects(persistReaderPosition(book, chapter, point, 3), /write denied/);
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[0].p.location, { ...location, offset: 3 });
  assert.equal(saved[0].absolute, 3);
  assert.equal(saved[0].p.pctKnown, false);
});
