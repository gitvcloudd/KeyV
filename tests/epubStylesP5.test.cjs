const {test}=require('node:test');
const assert=require('node:assert/strict');
const load=require('./loadTs.cjs')();
const {safeDeclaration,selectorSpecificity,semanticStyle,applyCascade}=load('src/engine/epubStyles.ts');
const {blockText,sameReaderSource}=load('src/reader/textAddress.ts');
const {isReaderChapter}=load('src/reader/validateContent.ts');
test('EPUB safe CSS only projects finite semantic values, never URLs or arbitrary styles',()=>{
  for(const [p,v] of [['background','url(https://example.invalid)'],['font-family','bad'],['font-weight','var(--x)'],['vertical-align','999px'],['font-style','url(x)'],['text-decoration-line','blink'],['color','red']]) assert.deepEqual(safeDeclaration(p,v),[]);
  assert.deepEqual(safeDeclaration('font-weight','650'),[{key:'bold',value:true,important:false}]);
  assert.equal(selectorSpecificity('p.note#point'),111);
  for(const sel of ['p .note','p:hover','[style]','@media','p#a#a#a#a#a#a#a#a#a','*']) assert.equal(selectorSpecificity(sel),undefined);
});
test('EPUB safe CSS resolves specificity, source order and importance without changing text',()=>{
  const decl=(p,v,i=false)=>safeDeclaration(p,v,i);
  const result=applyCascade(semanticStyle('sup',semanticStyle('em',{})),[
    {specificity:10,declarations:decl('font-weight','bold',true)},
    {specificity:1000,declarations:decl('font-weight','normal')},
    {specificity:10,declarations:decl('font-style','normal')},
    {specificity:10,declarations:decl('text-decoration-line','underline line-through')},
  ]);
  assert.deepEqual(result,{bold:true,italic:false,underline:true,strike:true,vertical:'super'});
  assert.equal(blockText({type:'p',runs:[{...result,text:'á2'}]}),'á2');
  assert.equal(applyCascade(result,[{specificity:1,declarations:decl('vertical-align','baseline')}]).vertical,undefined);
});
test('Reader accepts optional safe style fields, rejects invalid values and detects changes at the same revision',()=>{
  const c={key:'x:1',bookId:'x',chapterIndex:1,title:'Test',revision:'r',preview:false,updatedAt:1,blocks:[{id:'a',type:'p',runs:[{text:'2',vertical:'sub',underline:true}]}]};
  assert.equal(isReaderChapter(c),true);
  const moved=structuredClone(c);moved.blocks[0].runs[0].vertical='super';assert.equal(sameReaderSource(c,moved),false);
  const corrupt=structuredClone(c);corrupt.blocks[0].runs[0].vertical='url(x)';assert.equal(isReaderChapter(corrupt),false);
});

test('Reader validates structured internal links and treats target changes as source changes',()=>{
  const c={key:'x:1',bookId:'x',chapterIndex:1,title:'Test',revision:'r',preview:false,updatedAt:1,blocks:[{id:'a',type:'p',runs:[{text:'label',link:{chapterIndex:2,anchor:{blockId:'b',offset:3}}}]}]};
  assert.equal(isReaderChapter(c),true);
  assert.equal(blockText(c.blocks[0]),'label');
  const moved=structuredClone(c);moved.blocks[0].runs[0].link.anchor.offset=4;
  assert.equal(sameReaderSource(c,moved),false);
  for(const target of ['https://example.invalid',{chapterIndex:0},{chapterIndex:2,anchor:{blockId:'b',offset:-1}}]){
    const corrupt=structuredClone(c);corrupt.blocks[0].runs[0].link=target;assert.equal(isReaderChapter(corrupt),false);
  }
});
