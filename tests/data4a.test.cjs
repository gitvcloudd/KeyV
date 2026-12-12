const { test } = require('node:test');
const assert = require('node:assert/strict');
const loader = require('./loadTs.cjs');

const book = { id: 'work', chapters: 2, status: 'unread', pct: 0, curCh: 0, updatedAt: 100 };
const chapter = (key, chapterIndex, text = 'Đọc') => ({
  bookId: 'work', key, chapterIndex, title: key, revision: 'v', preview: false,
  blocks: [{ id: 'p', type: 'p', text }], updatedAt: 100
});
const marker = (key, curCh, offset = 0) => ({
  bookId: 'work', curCh, status: 'reading', pct: 0, pctKnown: false, updatedAt: 200,
  location: { chapterKey: key, blockId: 'p', contentRevision: 'v', offset }
});
async function ram() {
  const a = loader({ '../data/catalog': { INITIAL_BOOKS: [], SEED_CHAPTERS: [] } })('src/db/storageAdapter.ts').storageAdapter;
  await a.init();
  await a.putBook(book);
  return a;
}

test('4A: catalog saves only an unread profile and never replaces an existing 5%', async () => {
  const a = await ram();
  const item = { id: 'new', chapters: 98, title: 'Tên', summary: 'Mô tả' };
  const added = await a.addCatalogBook(item);
  assert.deepEqual([added.status, added.curCh, added.pct, added.hours], ['unread', 0, 0, '']);
  assert.equal(await a.getReaderProgress(item.id), undefined);
  assert.deepEqual(await a.getChapterCatalog(item.id), []);
  const progress = { ...marker('chapter', 1), bookId: item.id, pct: 5, pctKnown: true };
  await a.putProgress(progress);
  await a.patchBook(item.id, { status: 'reading', pct: 5 });
  assert.equal(await a.addCatalogBook(item), undefined);
  assert.deepEqual(await a.getReaderProgress(item.id), progress);
  assert.equal((await a.getAllBooks()).find(b => b.id === item.id).pct, 5);
});

test('4A: index uses numeric order and a stable key; missing explicit targets never fall back', async () => {
  const a = await ram();
  for (const ch of [chapter('ten', 10), chapter('Z', 2), chapter('A', 2), chapter('work:1', 1, ''),
    { ...chapter('alien', 1), bookId: 'foreign' }]) await a.putChapter(ch);
  const items = await a.getChapterCatalog(book.id);
  assert.deepEqual(items.map(m => m.key), ['work:1', 'A', 'Z', 'ten']);
  assert.ok(items.every(m => !('blocks' in m) && m.role === 'chapter'));
  assert.equal(items[0].downloaded, false);
  assert.equal((await a.getReaderChapter(book.id)).chapter.key, 'A');
  for (const key of ['', 'alien', 'missing']) assert.deepEqual(await a.getReaderChapter(book.id, key), { exact: false });
  assert.equal((await a.getReaderChapter(book.id, 'ten')).chapter.chapterIndex, 10);
});

test('4A: complete source lengths include base runs and verse newlines, not groups or ruby labels', async () => {
  const a = await ram();
  await a.putChapter({ ...chapter('part', 1), role: 'part', blocks: [] });
  await a.putChapter({ ...chapter('one', 1), parentKey: 'part', blocks: [
    { type: 'p', runs: [{ text: 'a', ruby: 'not counted' }, { text: 'bc', footnote: '1' }] },
    { type: 'verse', lines: ['x', 'y'] }
  ] });
  await a.putChapter(chapter('two', 2, 'abcd'));
  assert.equal((await a.getChapterCatalog(book.id)).find(c => c.key === 'one').textLength, 6);
  const saved = await a.saveReaderProgress(marker('two', 2, 2), 2);
  assert.deepEqual([saved.pct, saved.pctKnown, saved.status], [80, true, 'reading']);
  for (const bad of [chapter('one', 4), { ...chapter('one', 1), preview: true }, chapter('one', 2), chapter('one', 1, '')]) {
    await a.putChapter(bad);
    const partial = await a.saveReaderProgress(marker('two', 2, 3), 3);
    assert.deepEqual([partial.pctKnown, partial.status, partial.curCh], [false, 'reading', 2]);
  }
});

test('4A: invalid, changed, stale or preview writes preserve both current and completed records', async () => {
  const a = await ram(), first = chapter('one', 1, 'Mở đầu');
  const complete = { ...marker('one', 1), status: 'completed', pct: 100, pctKnown: true, updatedAt: 120 };
  await a.putProgress(complete);
  await a.patchBook(book.id, { status: 'completed', pct: 100 });
  const next = marker('one', 1, 1);
  for (const source of [undefined, { ...first, revision: 'changed' }, { ...first, preview: true }, { ...first, blocks: [] }]) {
    if (source) await a.putChapter(source);
    await assert.rejects(a.saveReaderProgress(next, 1));
    assert.deepEqual(await a.getReaderProgress(book.id), complete);
  }
  await a.putChapter(first);
  await assert.rejects(a.saveReaderProgress({ ...next, updatedAt: 110 }, 1));
  await assert.rejects(a.saveReaderProgress(next, -1));
  assert.equal((await a.getAllBooks())[0].status, 'completed');
  await a.saveReaderProgress(next, 1);
  await a.saveReaderProgress(marker('one', 1, 2), 2);
  const p = await a.getReaderProgress(book.id);
  assert.deepEqual([p.status, p.location.offset, p.pctKnown], ['reading', 2, false]);
  assert.equal(p.completionHistory.length, 1);
  assert.deepEqual(p.completionHistory[0].location, complete.location);
  assert.equal(p.completionHistory[0].recordedAt, 120);
  const backup = await a.exportBackupPayload({});
  const b = await ram();
  await b.mergeBackupPayload(backup);
  assert.deepEqual(await b.getReaderProgress(book.id), p);
  assert.equal((await b.getAllBooks())[0].pctKnown, false);
  assert.deepEqual(await b.getChapterCatalog(book.id), []);
});
