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
test('EPUB: use the first actual prose after consecutive headings, preserve scene text and credits',()=>{
  const {epubLayout,epubBlockPresentation}=load();
  const subhead={type:'subhead',text:'Đoạn thứ nhất'};
  const scene={type:'p',text:'* * *'};
  const c=chapter(4,[bold('MỞ ĐẦU'),subhead,scene,body,scene,body]);
  const layout=epubLayout(c,'Tên sách');
  assert.equal(epubBlockPresentation(c,layout,0),'heading');
  assert.equal(epubBlockPresentation(c,layout,2),'scene');
  assert.equal(epubBlockPresentation(c,layout,3),'body');
  assert.equal(epubBlockPresentation(c,layout,5),undefined);
  const credits={...chapter(4,[body]),epubRole:'copyright-page'};
  assert.equal(epubBlockPresentation(credits,epubLayout(credits,'Tên sách'),0),'prose');
});
test('EPUB: incomplete outline supplements only verified omitted chapters',()=>{
  const original=[{label:'Mở đầu',children:[],target:{chapterIndex:2,anchor:{blockId:'b1',offset:0}}}];
  const row=(chapterIndex,revision='abc')=>({chapterIndex,revision,title:'Phần '+chapterIndex,downloaded:true,preview:false});
  const {items,count,supplemented}=load().readerOutline(original,2,[row(1),row(2),row(3),row(4,'old')],'abc');
  assert.equal(count,3);assert.equal(supplemented,1);
  assert.deepEqual(items[0],original[0]);assert.deepEqual(items[1].children.map(c=>c.target.chapterIndex),[3]);
});
test('EPUB: roles and heading fallback require evidence',()=>{
  const {sectionRole,chooseSectionTitle}=require('./loadTs.cjs')()('src/engine/epubStructure.ts');
  assert.equal(sectionRole(['frontmatter','titlepage']),'titlepage');
  assert.equal(sectionRole(['titlepage','chapter']),undefined);
  assert.equal(chooseSectionTitle('Phần 2','Lời tựa','Sách',2),'Lời tựa');
  assert.equal(chooseSectionTitle('Tiết 2','Lời tựa','Sách',2),'Tiết 2');
});
test('EPUB: supplemental nested headings target actual block IDs and leave the original outline alone',()=>{
  const {supplementaryHeadings}=require('./loadTs.cjs')()('src/engine/epubStructure.ts');
  const heading=(id,text,epubHeadingLevel)=>({type:'subhead',id,text,epubHeadingLevel});
  const chapters=[{chapterIndex:2,title:'Chương 2',blocks:[heading('a','Chương 2',1),body,
    heading('b','Mục A',2),heading('c','Mục A.1',3),heading('d','Mục B',2)]}];
  const toc=[{label:'Mục B',target:{chapterIndex:2,anchor:{blockId:'d',offset:0}},children:[]}];
  const result=supplementaryHeadings(chapters,toc);
  assert.equal(result[0].children.length,1);
  assert.equal(result[0].children[0].target.anchor.blockId,'b');
  assert.equal(result[0].children[0].children[0].target.anchor.blockId,'c');
  assert.equal(toc.length,1);
});

test('EPUB: early metadata with alternating labels and values uses a single alignment, not prose indents',()=>{
  const {epubLayout,epubBlockPresentation,regularEpubSpacing}=load();
  const c=chapter(2,[bold('THÔNG TIN EBOOK'),figure,{type:'p',text:'Tên sách'},bold('Mùa xuân'),
    {type:'p',text:'Tác giả'},bold('Người viết'),{type:'p',text:'Dịch giả'},bold('Người dịch')]);
  const layout=epubLayout(c,'Mùa xuân');
  assert.equal(layout.metadataPage,true);
  assert.equal(layout.omitGenerated,true);
  assert.deepEqual(c.blocks.map((_,i)=>epubBlockPresentation(c,layout,i)),['title',undefined,'credit','credit','credit','credit','credit','credit']);
  assert.equal(epubLayout({...c,chapterIndex:9},'Mùa xuân').metadataPage,undefined);
  assert.equal(epubLayout({...c,epubRole:'chapter'},'Mùa xuân').metadataPage,undefined);
  const p={type:'p',text:body.text,epubGapBefore:true};
  assert.equal(regularEpubSpacing(chapter(8,[body,p,p,p,p,p])),true);
  assert.equal(regularEpubSpacing(chapter(8,[body,body,body,body,p])),false);
});
