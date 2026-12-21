const {test}=require('node:test');
const assert=require('node:assert/strict');
const load=require('./loadTs.cjs')();
const {validateBackup}=load('src/store/portableBackup.ts');
const {INITIAL_BOOKS}=load('src/data/catalog.ts');
const {selectCrystalShelfBooks}=load('src/utils/seriesGrouping.ts');
const fixture=()=>({schema:'keyv-backup-v2',books:structuredClone(INITIAL_BOOKS),progress:[],bookmarks:[]});
test('P5.5 validates profiles, rejects dangling progress and duplicate identities',()=>{
 const p=fixture();validateBackup(p);
 assert.throws(()=>validateBackup({...p,books:[p.books[0],p.books[0]]}));
 assert.throws(()=>validateBackup({...p,progress:[{bookId:'missing'}]}));
 assert.throws(()=>validateBackup({...p,schema:'unknown'}));
 p.books[0].customCoverUrl='https://example.invalid/file';
 validateBackup(p);assert.equal(p.books[0].customCoverUrl,undefined);
});
test('P5.4 caps shelf at ten and keeps the active edition',()=>{
 const active=INITIAL_BOOKS.at(-1).id;
 const books=selectCrystalShelfBooks(INITIAL_BOOKS,'returning',19,active);
 assert.equal(books.length,10);assert.ok(books.some(b=>b.id===active));
});
test('P5.5 preserves valid zero progress and rejects corrupt addresses or histories',()=>{
  const p=fixture();
  const location={chapterKey:'id:1',blockId:'b1',contentRevision:'r',offset:0};
  const progress={bookId:p.books[0].id,updatedAt:1,pct:0,status:'reading',curCh:1,location};
  p.progress.push(progress);
  validateBackup(p);
  for(const bad of [{curCh:-1},{location:{...location,offset:-1}},{location:{...location,offset:1.4}},
    {completionHistory:{}},{completionHistory:[{curCh:1,pct:150}]}])
    assert.throws(()=>validateBackup({...p,progress:[{...progress,...bad}]}));
  p.books[0].title=' ';
  assert.throws(()=>validateBackup(p));
});
test('P5.4: unread pinned editions keep their place and a new pin is reachable immediately',()=>{
  const {orderHomeBooks}=load('src/utils/seriesGrouping.ts');
  const books=structuredClone(INITIAL_BOOKS);
  books.find(b=>b.id==='kiem-lai').status='unread';
  const newest={...books[0],id:'new-pin',updatedAt:Date.now(),status:'unread'};
  const ordered=orderHomeBooks([...books,newest]);
  assert.deepEqual(ordered.slice(0,3).map(b=>b.id),['new-pin','tam-the-1','kiem-lai']);
  assert.equal(books[0].id,'tam-the-1');
});
