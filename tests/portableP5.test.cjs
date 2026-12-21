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
