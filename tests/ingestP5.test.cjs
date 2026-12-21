const { test } = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./loadTs.cjs');

async function setup() {
  const load = loadTs();
  const db = load('src/db/storageAdapter.ts').storageAdapter;
  await db.init();
  const ingest = load('src/store/fileIngestActions.ts').processPickedFilesToIndexedDB;
  return { db, ingest };
}
const file = (name, text) => new File([text], name);
test('P5: TXT imports all lines, starts unread, and preserves source bytes', async () => {
  const {db, ingest} = await setup();
  const input = Array.from({length: 80}, (_, i) => 'Dòng ' + i).join('\r\n');
  const {createdBooks} = await ingest([file('mau.txt', input)], 0);
  const [b] = createdBooks;
  assert.deepEqual([b.chapters, b.curCh, b.pct, b.status], [1, 0, 0, 'unread']);
  const c = (await db.getReaderChapter(b.id)).chapter;
  assert.equal(c.preview, false);
  assert.equal(c.blocks.length, 80);
  assert.equal(c.blocks.at(-1).text, 'Dòng 79');
  assert.equal(await (await db.getOriginalSource(b.id)).blob.text(), input);
  assert.equal(await db.getReaderProgress(b.id), undefined);
});
test('P5: KVB flat JSONL does not truncate or silently skip invalid records', async () => {
  const {db, ingest} = await setup();
  const lines = Array.from({length: 55}, (_, i) => JSON.stringify({type:'p', id:'p'+i, text:'Đoạn '+i}));
  const {createdBooks} = await ingest([file('mau.kvb.jsonl', lines.join('\n'))], 0);
  const c = (await db.getReaderChapter(createdBooks[0].id)).chapter;
  assert.equal(c.blocks.length, 55);
  assert.equal(c.blocks.at(-1).text, 'Đoạn 54');
  const bad = await ingest([file('hong.kvb.jsonl', lines.join('\n')+'\n{broken')], 0);
  assert.equal(bad.createdBooks.length, 0);
  assert.equal(bad.summaries[0].status, 'error');
});
test('P5: chapter records preserve chapter order, titles, notes and real reading markers', async () => {
  const {db, ingest} = await setup();
  const entry = (n) => ({bookId:'foreign', key:'old-'+n, chapterIndex:n, title:'Chương '+n,
    blocks:[{type:'p', id:'p', runs:[{text:'Đọc thử nội dung',footnote:'n'}]}], footnotes:{n:'Chú thích '+n}});
  const input = [entry(2), entry(1)].map(JSON.stringify).join('\n');
  const result = await ingest([file('multi.kvb.jsonl', input)], 0);
  const [b] = result.createdBooks;
  assert.equal(b.chapters, 2);
  const items = await db.getChapterCatalog(b.id);
  assert.deepEqual(items.map(i=>[i.title,i.preview,i.downloaded]), [['Chương 1',false,true],['Chương 2',false,true]]);
  const ch = (await db.getReaderChapter(b.id,items[0].key)).chapter;
  assert.equal(ch.footnotes.n,'Chú thích 1');
  const location = {chapterKey:ch.key, blockId:'p',contentRevision:ch.revision, offset:0};
  await db.saveReaderProgress({bookId:b.id, curCh:1, status:'reading', pct:0, location, updatedAt:Date.now()+1},0,ch);
  assert.deepEqual((await db.getReaderProgress(b.id)).location,location);
  const dup = await ingest([file('renamed.kvb.jsonl', input)], 0);
  assert.equal(dup.createdBooks.length, 0);
  assert.equal(dup.summaries[0].status, 'duplicate');
  assert.deepEqual((await db.getReaderProgress(b.id)).location,location);
});
test('P5: unknown binary, invalid UTF-8, empty files and malformed KVB never create fake books', async () => {
  const {db, ingest} = await setup();
  const before = (await db.getAllBooks()).length;
  const result = await ingest([file('fake.epub','PK'),file('empty.txt',' '),
    new File([Uint8Array.of(0xff,0xff,0)],'binary.txt'),file('broken.kvb','{"type":"unknown","text":"x"}')],0);
  assert.equal(result.createdBooks.length,0);
  assert.deepEqual(result.summaries.map(i=>i.status),['error','error','error','error']);
  assert.equal((await db.getAllBooks()).length,before);
});
test('P5: legacy text helper must not truncate or fabricate fallback content', () => {
  const parse=loadTs()('src/db/parseTextBlocks.ts').parseTextIntoKvbBlocks;
  assert.equal(parse(Array.from({length:75},(_,i)=>'Dòng '+i).join('\n'),'legacy.txt').length,75);
  assert.throws(()=>parse('','empty.txt'));
  assert.throws(()=>parse('{"type":"p","text":"x"}\n{','broken.kvb.jsonl'));
});
test('P5: UTF-16 BOM and Vietnamese decomposed characters survive import', async () => {
  const {db,ingest}=await setup();
  const text='Tiếng Việt a\u0301\r\n  Thơ xuống dòng';
  const original=Buffer.concat([Buffer.from([255,254]),Buffer.from(text,'utf16le')]);
  const {createdBooks}=await ingest([new File([original],'viet.txt')],0);
  const c=(await db.getReaderChapter(createdBooks[0].id)).chapter;
  assert.deepEqual(c.blocks.map(b=>b.text),['Tiếng Việt a\u0301','  Thơ xuống dòng']);
  assert.deepEqual(Buffer.from(await (await db.getOriginalSource(createdBooks[0].id)).blob.arrayBuffer()),original);
});

test('P5: Markdown projects simple headings, quotes and fenced code while preserving unsupported syntax and source', async () => {
  const {db,ingest}=await setup();
  const text='# Tiêu đề\r\n> Lời trích\r\n```js\r\n  let x = "<script>";\r\n```\r\n- Mục **đậm**\r\n[link](https://example.invalid)\r\n<img src="https://example.invalid/image">\r\nTiếng Việt a\u0301';
  const r=await ingest([file('mau.md',text)],0);
  assert.equal(r.summaries[0].status,'imported');
  assert.match(r.summaries[0].message,/bộ nhớ tạm/);
  assert.match(r.summaries[0].message,/MD:/);
  const b=r.createdBooks[0];
  assert.equal(b.format,'MD');
  const ch=(await db.getReaderChapter(b.id)).chapter;
  assert.deepEqual(ch.blocks.map(({type,text})=>[type,text]),[
    ['subhead','Tiêu đề'],['quote','Lời trích'],['code','  let x = "<script>";'],
    ['p','- Mục **đậm**'],['p','[link](https://example.invalid)'],['p','<img src="https://example.invalid/image">'],['p','Tiếng Việt a\u0301']
  ]);
  assert.equal(await (await db.getOriginalSource(b.id)).blob.text(),text);
  assert.equal(await db.getReaderProgress(b.id),undefined);
});
test('P5: Markdown unclosed fences and nested/escaped markers stay literal',()=>{
  const {markdownAdapter}=loadTs()('src/engine/markdownAdapter.ts');
  const text='\\# escaped\n> > nested\n    # indentation\n~~~\n  not closed';
  const result=markdownAdapter.parse(new TextEncoder().encode(text),'Test');
  assert.deepEqual(result.chapters[0].blocks.map(b=>[b.type,b.text]),text.split('\n').map(line=>['p',line]));
  assert.match(result.warnings.join(' '),/chưa đóng/);
});
test('P5: EPUB spine order does not invent chapter numbers or duplicate opening text',()=>{
  const {chapterHeading,redundantOpening}=loadTs()('src/reader/chapterHeading.ts');
  const item={chapterIndex:7,sourceSection:true,title:'Chapter I. Loomings.',blocks:[{type:'subhead',runs:[{text:'Chapter I.\nLoomings.'}]}]};
  assert.equal(chapterHeading(item).label,'Phần 7');
  assert.equal(redundantOpening(item),true);
  assert.equal(redundantOpening({...item,title:'Mở đầu'}),false);
  assert.equal(redundantOpening({...item,title:'Ghi chú xuất bản '.repeat(14)}),true);
  assert.equal(chapterHeading({...item,title:'Chương 1: Lên đường'}).label,'Chương 1');
  assert.equal(redundantOpening({...item,sourceSection:false}),false);
});
