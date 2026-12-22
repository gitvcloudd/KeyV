const test=require('node:test');
const assert=require('node:assert/strict');
const book={id:'local-abc',format:'EPUB',chapters:2,customCoverUrl:'data:image/png;base64,AA'};
const chapter=(i,blocks)=>({key:book.id+':'+i,bookId:book.id,chapterIndex:i,title:'MỞ ĐẦU',
  sourceSection:true,revision:'abc',preview:false,blocks});
const figure={type:'figure',src:book.customCoverUrl};
const body={type:'p',text:'Ngày đầu tiên của mùa xuân, con đường rợp bóng cây.'};
const bold=text=>({type:'p',runs:[{text,bold:true}]});
const load=(rows=[])=>require('./loadTs.cjs')({'../db/storageAdapter':{storageAdapter:{
  getReaderSlice:async()=>rows}}})('src/reader/epubPresentation.ts');
test('EPUB skips only a confirmed redundant cover followed by readable content',async()=>{
  const next=chapter(2,[body]);
  const start=(blocks,second=next)=>load([chapter(1,blocks),second]).firstReadable(book);
  assert.equal(await start([figure]),2);
  assert.equal(await start([figure,body]),1);
  assert.equal(await start([{...figure,caption:'Tác giả'}]),1);
  assert.equal(await start([{...figure,src:'other'}]),1);
  assert.equal(await start([figure],null),1);
  assert.equal(await start([figure],{...next,revision:'stale'}),1);
});
test('EPUB preserves source text, separates edition credits from short headings',()=>{
  const {epubLayout}=load();
  const c=chapter(2,[bold('MỞ ĐẦU'),body]);
  assert.deepEqual(epubLayout(c,'Tên sách'),{titlePage:false,isHeading:true,omitGenerated:true});
  const title={...c,title:'Truyện 2 - Mùa xuân',blocks:[bold('Truyện - Mùa xuân'),body]};
  assert.equal(epubLayout(title,'Truyện Tập 2 - Mùa xuân').titlePage,true);
  assert.equal(epubLayout({...title,blocks:[body]},'Truyện Tập 2 - Mùa xuân').omitGenerated,true);
  assert.equal(epubLayout(chapter(3,[body]),'Tên sách').isHeading,false);
});
test('EPUB outline promotes children, preserves distinct anchors and missing targets',()=>{
  const leaf={label:'Một   đoạn',children:[],target:{chapterIndex:2}};
  const tree=[{label:'Cover',target:{chapterIndex:1},children:[leaf,leaf,
    {...leaf,target:{chapterIndex:2,anchor:{blockId:'a',offset:3}}},{label:'?',children:[]}]}];
  const {items,count}=load().readerOutline(tree,2);
  assert.equal(count,3);
  assert.equal(items[0].label,'Một đoạn');
  assert.equal(items[1].target.anchor.offset,3);
  assert.equal(tree[0].children.length,4);
});
