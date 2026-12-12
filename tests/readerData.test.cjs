const { test } = require('node:test');
const assert = require('node:assert/strict');
const loader = require('./loadTs.cjs');
const baseBook = { id: 'test', chapters: 1000, curCh: 1, pct: 0, status: 'unread', updatedAt: 100 };
const chapter = { key: 'test:1', bookId: 'test', chapterIndex: 1, title: 'Chương', blocks: [{ id: 'p1', type: 'p', text: 'Nội dung' }], preview: false, revision: 'v1', updatedAt: 100 };
const position = { bookId: 'test', curCh: 1, pct: 0, status: 'reading', updatedAt: 300,
  location: { chapterKey: 'test:1', blockId: 'p1', contentRevision: 'v1' } };

test('zero-percent progress resumes, while an unread book starts at its cover', async () => {
  const storage = { getReaderProgress: async () => position, getReaderChapter: async () => ({ chapter, exact: true }) };
  const bridge = loader({ '../db/storageAdapter': { storageAdapter: storage } })('src/reader/contentBridge.ts');
  assert.equal(bridge.resolveReaderIntent(baseBook, { mode: 'auto' }).mode, 'start');
  const result = await bridge.loadReaderContent(baseBook, { mode: 'auto' });
  assert.equal(result.intent.mode, 'resume'); assert.equal(result.restore.blockId, 'p1');
});

test('malformed KVB stops at a local content error and does not reach rendering', async () => {
  for (const block of [{ type: 'table', rows: 'abc' }, { type: 'verse', lines: {} }, { type: 'p', runs: [{ text: {} }] }]) {
    const storage = { getReaderProgress: async () => position,
      getReaderChapter: async () => ({ chapter: { ...chapter, blocks: [block] }, exact: true }) };
    const bridge = loader({ '../db/storageAdapter': { storageAdapter: storage } })('src/reader/contentBridge.ts');
    const result = await bridge.loadReaderContent(baseBook, { mode: 'resume' });
    assert.ok(result.contentError); assert.equal(result.chapter, undefined); assert.equal(result.preview, true);
  }
});

test('importing an older backup preserves newer progress and reconciles shelf values', async () => {
  const adapter = loader({ '../data/catalog': { INITIAL_BOOKS: [], SEED_CHAPTERS: [] } })('src/db/storageAdapter.ts').storageAdapter;
  await adapter.init(); // Node has no IndexedDB: exercise the same merge with RAM fallback.
  await adapter.putBook({ ...baseBook, curCh: 3, pct: 50, status: 'reading' });
  await adapter.putProgress({ ...position, curCh: 3, pct: 50 });
  const stale = { ...position, curCh: 1, pct: 10, updatedAt: 200 };
  const result = await adapter.mergeBackupPayload({ books: [{ ...baseBook, pct: 10 }], progress: [stale] });
  assert.equal(result.books[0].pct, 50); assert.equal(result.books[0].curCh, 3);
  assert.equal((await adapter.getReaderProgress('test')).updatedAt, 300);
});

test('metadata patches and progress updates preserve each other in RAM fallback', async () => {
  const { patchStoredBook, saveStoredProgress } = loader()('src/db/bookMutations.ts');
  const books = new Map([['test', { ...baseBook, bindingMode: 'hardcover', status: 'completed' }]]), progress = new Map();
  await patchStoredBook(null, books, 'test', { bindingMode: 'paperback' });
  await saveStoredProgress(null, books, progress, { ...position, pct: 25 });
  assert.equal(books.get('test').bindingMode, 'paperback');
  assert.equal(books.get('test').pct, 25); assert.equal(progress.get('test').status, 'completed');
});

test('slow fonts retain a successfully loaded custom cover', async () => {
  const old = { window: global.window, document: global.document, Image: global.Image };
  global.window = { setTimeout: callback => setTimeout(callback, 0), clearTimeout };
  global.document = { fonts: { ready: new Promise(() => {}) } };
  global.Image = class { set src(value) { queueMicrotask(() => this.onload()); } };
  try {
    const { prepareReaderAssets } = loader()('src/reader/prepareAssets.ts');
    const result = await prepareReaderAssets({ ...baseBook, customCoverUrl: 'data:image/svg+xml,test' });
    assert.equal(result.coverFailed, false); assert.match(result.notice, /Phông chữ/);
  } finally { Object.assign(global, old); }
});

test('dossier lists only readable chapters for this book, real Tam The replaces preview', async()=>{
  const bridge=loader()('src/reader/contentBridge.ts');
  assert.deepEqual(bridge.chaptersForDossier('other',[chapter]),[]);
  assert.deepEqual(bridge.chaptersForDossier('test',[{...chapter,blocks:[]}]),[]);
  const [sample]=bridge.chaptersForDossier('tam-the-1',[]);
  assert.equal(sample.preview,true);
  const real={...chapter,bookId:'tam-the-1',key:'tam-the-1:1'};
  assert.deepEqual(bridge.chaptersForDossier('tam-the-1',[sample,real]),[real]);
});
test('a stale chapter selection never opens a different chapter',async()=>{
  const storage={getReaderChapter:async()=>({chapter,exact:false})};
  const b=loader({'../db/storageAdapter':{storageAdapter:storage}})('src/reader/contentBridge.ts');
  const data=await b.loadChapterContent('test',{mode:'chapter',chapterKey:'test:removed'});
  assert.ok(data.contentError);assert.equal(data.chapter,undefined);
});
test('only an unfinished, non-preview matching position resumes',async()=>{
  const storage={getReaderChapter:async()=>({chapter,exact:true})};
  const b=loader({'../db/storageAdapter':{storageAdapter:storage}})('src/reader/contentBridge.ts');
  for(const status of ['completed','unread']){
    const p={...position,status};
    assert.equal(b.resolveReaderIntent(baseBook,{mode:'auto'},p).mode,'start');
    assert.equal((await b.loadChapterContent('test',{mode:'resume'},p)).restore,undefined);
  }
  assert.equal(b.resolveReaderIntent({...baseBook,pct:28},{mode:'auto'}).mode,'start');
  storage.getReaderChapter=async()=>({chapter:{...chapter,preview:true},exact:true});
  assert.equal((await b.loadChapterContent('test',{mode:'resume'},position)).restore,undefined);
});
