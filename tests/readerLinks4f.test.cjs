const { test } = require('node:test');
const assert = require('node:assert/strict');
const loader = require('./loadTs.cjs');

test('4F: local chapter addresses preserve IDs and reject damaged or ambiguous paths', () => {
  const { readChapterHash, chapterHash, chapterLink } = loader()('src/reader/chapterLink.ts');
  const bookId = 'Sách + %2F #1'.normalize('NFD'), chapterKey = 'quyển/2:? 👩🏽‍💻';
  const hash = chapterHash(bookId, chapterKey);
  assert.match(hash, /^#\/read\/[^/#?]+\/[^/#?]+$/);
  assert.deepEqual(readChapterHash(hash), { bookId, chapterKey });
  assert.equal(chapterLink('#shelf'), undefined);
  for (const path of ['#/read', '#/read//2', '#/read/a/b/c', '#/read/a/%0A', '#/read/b/%E0%A4',
    '#/read/book/' + 'a'.repeat(8192)]) assert.equal(readChapterHash(path), undefined);
  assert.equal(chapterHash('book', '\uD800'), undefined);
});

test('4F: an explicit link reads only the requested chapter and restores only that matching local marker', async () => {
  const book = { id: 'b' }, calls = [];
  const chapter = { bookId: 'b', key: 'b/2', chapterIndex: 2, title: 'Hai', revision: 'r', preview: false,
    blocks: [{ type: 'p', id: 'a', text: '👩🏽‍💻 Điểm đến'.normalize('NFD') }] };
  const location = { chapterKey: chapter.key, blockId: 'a', contentRevision: 'r', offset: '👩🏽‍💻 '.length };
  const progress = { bookId: book.id, pct: 0, status: 'reading', location };
  const storageAdapter = {
    getReaderProgress: async () => progress,
    getReaderChapter: async (id, key) => {
      calls.push([id, key]);
      return key === chapter.key ? { chapter, exact: true } : { exact: false };
    }
  };
  const { loadReaderContent } = loader({ '../db/storageAdapter': { storageAdapter } })('src/reader/contentBridge.ts');
  const open = (chapterKey, linked) => loadReaderContent(book, { mode: 'chapter', chapterKey, linked });
  assert.deepEqual((await open(chapter.key, true)).restore, location);
  assert.equal((await open(chapter.key, false)).restore, undefined);
  assert.equal((await open('gone', true)).chapter, undefined);
  progress.location = { ...location, chapterKey: 'other' };
  assert.equal((await open(chapter.key, true)).restore, undefined);
  progress.location = { ...location, offset: 1 };
  assert.equal((await open(chapter.key, true)).restore, undefined);
  assert.deepEqual(calls, ['b/2', 'b/2', 'gone', 'b/2', 'b/2'].map(k => ['b', k]));
});

test('4F: a queued write blocks close-to-update advice until commit; abort is not a saved transaction', async () => {
  let finish;
  const storageAdapter = { saveReaderProgress: () => new Promise(resolve => { finish = resolve; }) };
  const load = loader({ '../db/storageAdapter': { storageAdapter } });
  const { persistReaderPosition, pendingReaderWrites } = load('src/reader/persistence.ts');
  const { readerUpdateSafe } = load('src/pwa/readerUpdateGate.ts');
  const write = () => persistReaderPosition({ id: 'b' },
    { bookId: 'b', key: 'c', chapterIndex: 1, preview: false, revision: 'r' }, { blockId: 'p', offset: 1 }, 1);
  assert.equal(readerUpdateSafe(), true);
  const saving = write();
  assert.equal(readerUpdateSafe(), false);
  await Promise.resolve();
  assert.equal(readerUpdateSafe(), false);
  finish(undefined);
  await assert.rejects(saving, /not committed/);
  await pendingReaderWrites();
  assert.equal(readerUpdateSafe(), false);
});
