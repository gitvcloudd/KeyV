const {test,expect}=require('@playwright/test');
const {zip}=require('../fixtures/epubZip.cjs');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {createHash}=require('node:crypto');

test.use({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:false});
test('P5 EPUB: long novel 2471 sections retains distant links, notes and source',async({page})=>{
  test.setTimeout(90_000);
  const count=2471;
  const chapters=Array.from({length:count},(_,i)=>i+1);
  const manifest=chapters.map(i=>'<item id="c'+i+'" href="c'+i+'.xhtml" media-type="application/xhtml+xml"/>').join('');
  const spine=chapters.map(i=>'<itemref idref="c'+i+'"/>').join('');
  const toc=chapters.map(i=>'<li><a href="c'+i+'.xhtml#mark">Phần '+i+'</a></li>').join('');
  const source=zip([
    {name:'mimetype',text:'application/epub+zip',method:0},
    {name:'META-INF/container.xml',text:'<container><rootfiles><rootfile full-path="OPS/book.opf"/></rootfiles></container>'},
    {name:'OPS/book.opf',text:'<package version="3.0"><metadata><title>Truyện dài kiểm thử</title><creator>Kiểm thử KeyV</creator></metadata><manifest>'+manifest+'<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/></manifest><spine>'+spine+'</spine></package>'},
    {name:'OPS/nav.xhtml',text:'<html xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol>'+toc+'</ol></nav></body></html>'},
    ...chapters.map(i=>({name:'OPS/c'+i+'.xhtml',text:'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><h1 id="mark">Phần '+i+'</h1><p>Nội dung nguyên vẹn phần '+i+'.</p><p><a href="c'+Math.max(1,i-1)+'.xhtml#mark">Trước</a> <a href="c'+Math.min(count,i+1)+'.xhtml#mark">Sau</a></p>'+
      (i===1?'<p><a href="c'+count+'.xhtml#end">Đến cuối</a> <a epub:type="noteref" href="c'+count+'.xhtml#note">[1]</a></p>':'')+
      (i===count?'<p id="end">Đích cuối nguyên vẹn.</p><p><a href="c1.xhtml#mark">Về đầu</a></p><aside id="note" epub:type="footnote"><p>Chú thích xa nguyên vẹn.</p></aside>':'')+'</body></html>'}))
  ]);
  const sha=createHash('sha256').update(source).digest('hex'),id='local-'+sha;
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  await durableReady(page);
  await expect.poll(async()=>!!(await stored(page,'assets_settings','user_prefs'))).toBe(true);
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'long-synthetic.epub',mimeType:'application/epub+zip',buffer:source});
  await expect.poll(async()=>!!(await stored(page,'books',id)), {timeout:60_000}).toBe(true);
  const book=await stored(page,'books',id);
  expect(book.chapters).toBe(count);expect(book.pct).toBe(0);
  const data=await stored(page,'assets_settings',['keyv:source:1',id]);
  expect(data.value.sha256).toBe(sha);
  expect(data.value.publication.spine).toHaveLength(count);
  expect(data.value.readingToc).toHaveLength(count);
  expect(data.value.readingToc.every((t,i)=>t.target?.chapterIndex===i+1 && !!t.target.anchor)).toBe(true);
  const first=await stored(page,'chapters',id+':1'),last=await stored(page,'chapters',id+':'+count);
  const runs=ch=>ch.blocks.flatMap(b=>b.runs||[]);
  const target=last.blocks.find(b=>b.runs?.some(r=>r.text==='Đích cuối nguyên vẹn.'));
  expect(runs(first).find(r=>r.text==='Đến cuối').link).toEqual({chapterIndex:count,anchor:{blockId:target.id,offset:0}});
  expect(Object.values(first.footnotes)).toContain('Chú thích xa nguyên vẹn.');
  expect(runs(last).find(r=>r.text==='Về đầu').link.chapterIndex).toBe(1);
  const inventory=await page.evaluate(async id=>{
    const db=await new Promise((res,rej)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    try{return await new Promise((res,rej)=>{const r=db.transaction('chapters').objectStore('chapters').index('by_bookId').count(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});}
    finally{db.close();}
  },id);
  expect(inventory).toBe(count);
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill(book.title);
  await page.locator('.smart-shelf-tile').filter({hasText:book.title}).click();
  await page.locator('[data-chapter-key="'+id+':1"]').click();
  const room=page.locator('[data-keyv-reader]');
  await expect(room).toHaveAttribute('data-phase','content');
  await room.getByRole('button',{name:'Chú thích 1',exact:true}).click();
  await expect(room.locator('dialog.reader-note')).toContainText('Chú thích xa nguyên vẹn.');
  await room.getByRole('button',{name:'Đóng chú thích'}).click();
  await room.getByRole('link',{name:'Đến cuối',exact:true}).click();
  await expect(room.locator('.reader-body-scroll')).toContainText('Đích cuối nguyên vẹn.');
});
