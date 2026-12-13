const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs')();
const { chapterMeta } = load('src/db/chapterCatalog.ts');
const { searchBatch } = load('src/reader/searchModel.ts');
const { createBookmark, treeRows, fingerprint, validItem } = load('src/reader/navigationModel.ts');
const { readerBookmarks } = load('src/db/readerBookmarks.ts');

const text = 'Đêm đứng đợi'.normalize('NFD');
const chapter = {
  key: 'c1', bookId: 'test', chapterIndex: 1, title: 'Quyển xanh', revision: 'r', preview: false,
  blocks: [{ id: 'p', type: 'p', runs: [{ text: '👩🏽‍💻 ' + text.slice(0, 2), ruby: 'ngoài' },
    { text: text.slice(2), footnote: 'outside' }] }]
};
const meta = chapterMeta(chapter);

test('4D: nested headings, orphan nodes and accentless filters never change linear order', () => {
  const items = [{ ...meta, key: 'v', role: 'volume', downloaded: false },
    { ...meta, key: 'p', parentKey: 'v', role: 'part', downloaded: false },
    { ...meta, key: 'leaf', title: 'Đảo', parentKey: 'p' },
    { ...meta, key: 'other', parentKey: 'absent' }];
  const folded = new Set(['v']);
  assert.deepEqual(treeRows(items, new Set()).map(r => [r.depth, r.group]), [[0, true], [1, true], [2, false], [0, false]]);
  assert.deepEqual(treeRows(items, folded).map(r => r.item.key), ['v', 'other']);
  assert.deepEqual(treeRows(items, folded, 'dao').map(r => r.item.key), ['leaf']);
  assert.deepEqual(items.map(m => m.key), ['v', 'p', 'leaf', 'other']);
});

test('4D: search original grapheme boundaries, exclude ruby, skip missing/preview and resume by source', async () => {
  const rows = [{ chapter, meta }, { meta: { ...meta, preview: true }, chapter }, { meta }];
  const result = await searchBatch({ rows, query: 'dem dung doi', limit: 40 });
  assert.equal(result.skipped, 2);
  assert.equal(result.hits.length, 1);
  assert.equal(result.hits[0].match, text);
  assert.equal(result.hits[0].location.offset, '👩🏽‍💻 '.length);
  assert.equal((await searchBatch({ rows, query: 'ngoài', limit: 10 })).hits.length, 0);
  assert.equal((await searchBatch({ rows, query: '👩', limit: 1 })).hits[0].match, '👩🏽‍💻');
  const repeated = { ...chapter, blocks: [{ type: 'p', text: 'Đ '.repeat(41) }] };
  const options = { rows: [{ chapter: repeated, meta: chapterMeta(repeated) }], query: 'd', limit: 40 };
  const first = await searchBatch(options);
  assert.equal(first.hits.length, 40);
  const last = await searchBatch({ ...options, cursor: first.next });
  assert.deepEqual(last.hits.map(hit => hit.location.offset), [80]);
  assert.equal(last.next, undefined);
});

test('4D: equal-length replacement invalidates references without changing revision or overwriting old marks', async () => {
  const replacement = { ...chapter, blocks: [{ ...chapter.blocks[0], runs: chapter.blocks[0].runs
    .map(r => ({ ...r, text: r.text.replace('Đ', 'X') })) }] };
  assert.equal(validItem(meta, replacement), true);
  assert.notEqual(await fingerprint(chapter), await fingerprint(replacement));
  const old = { bookId: chapter.bookId, id: 'legacy', label: 'Từ bản cũ' };
  const marks = new Map([[old.id, old]]);
  const chapters = new Map([[chapter.key, replacement]]);
  const db = readerBookmarks(null, marks, chapters);
  const bookmark = await createBookmark(chapter, { blockId: 'p', offset: 0 });
  assert.equal(await db.change(bookmark, chapter), false);
  chapters.set(chapter.key, chapter);
  assert.equal(await db.change(bookmark, chapter), true);
  assert.deepEqual((await db.list(chapter.bookId)).map(row => row.id), [old.id, bookmark.id]);
  assert.equal(await db.change({ ...old, label: 'Changed' }), false);
  assert.equal(await db.change(bookmark), true);
  assert.deepEqual(await db.list(chapter.bookId), [old]);
});

test('4G.6: do not resume a result page across an equal-length chapter replacement', async () => {
  const many = { ...chapter, blocks: [{ type: 'p', text: 'Mùa '.repeat(41) }] };
  const query = 'mua';
  const first = await searchBatch({ rows: [{ chapter: many, meta: chapterMeta(many) }], query, limit: 40 });
  assert.equal(first.hits.length, 40);
  const changed = { ...many, blocks: [{ type: 'p', text: 'Hè! ' + 'Mùa '.repeat(40) }] };
  const next = await searchBatch({ rows: [{ chapter: changed, meta: chapterMeta(changed) }],
    query, limit: 40, cursor: first.next });
  assert.equal(next.skipped, 1);
  assert.equal(next.hits.length, 0);
});
