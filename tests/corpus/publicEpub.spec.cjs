const {test,expect}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const {durableReady,stored}=require('../browser/reader-fixture.cjs');

test.use({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:false});
const cases=[
  {file:'gutenberg-11.epub', title:/Alice/i, author:/Carroll/i,
    opening:/Alice was beginning/i, ending:/happy summer days/i},
  {file:'gutenberg-46.epub', title:/A Christmas Carol/i, author:/Dickens/i,
    opening:/Marley was dead/i, ending:/God bless Us, Every One/i},
  {file:'idpf-moby-dick.epub', title:/Moby.Dick/i, author:/Melville/i,
    opening:/Call me Ishmael/i, ending:/I only am escaped alone to tell thee/i},
];
const textOf=c=>c.blocks.map(b=>b.runs?.map(r=>r.text).join('')||b.text||'').join('\n');
for(const sample of cases) test('Public EPUB: '+sample.file,async({page},info)=>{
  // No generated fallback: a missing download fails this test explicitly.
  const dir=process.env.KEYV_EPUB_CORPUS_DIR;
  expect(dir,'Set KEYV_EPUB_CORPUS_DIR to independently downloaded source files').toBeTruthy();
  const buffer=readFileSync(join(dir,sample.file));
  expect(buffer.length).toBeGreaterThan(10000);
  const sha=createHash('sha256').update(buffer).digest('hex'), id='local-'+sha;
  console.log('[corpus source]',sample.file,buffer.length,sha);
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  const external=[];
  page.on('request',r=>{if(/^https?:/.test(r.url())) external.push(r.url());});
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  // The actual book is imported from a user-facing upload, never injected into IndexedDB.
  await page.context().setOffline(true);
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  const timings=await require('./measure.cjs').measure(page,sample.file,buffer.length);
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:sample.file,mimeType:'application/epub+zip',buffer});
  await expect.poll(async()=>{
    const book=await stored(page,'books',id);
    if(!book) console.log('[corpus import state]',(await page.locator('body').innerText()).slice(-1200));
    return book;
  },{message:'Public EPUB must import into durable storage'}).not.toBeNull();
  await timings.committed();
  const book=await stored(page,'books',id);
  expect(book.title).toMatch(sample.title);expect(book.author).toMatch(sample.author);
  expect(book.chapters).toBeGreaterThan(2);expect(book.pct).toBe(0);
  expect(await stored(page,'progress',id)).toBeNull();
  const source=await stored(page,'assets_settings',['keyv:source:1',id]);
  expect(source.value.sha256).toBe(sha);
  expect(source.value.publication.spine.length).toBe(book.chapters);
  expect(source.value.publication.toc.length).toBeGreaterThan(0);
  const actualHash=await page.evaluate(async id=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    try {
      const record=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
      const bytes=await record.value.blob.arrayBuffer();
      return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
    } finally {db.close();}
  },id);
  expect(actualHash).toBe(sha);
  const chapters=[];
  for(let i=1;i<=book.chapters;i++){
    const c=await stored(page,'chapters',id+':'+i);
    expect(c, 'Spine '+i).not.toBeNull();expect(c.preview).toBe(false);
    chapters.push(c);
  }
  const opening=chapters.find(c=>sample.opening.test(textOf(c)));
  const ending=chapters.find(c=>sample.ending.test(textOf(c)));
  expect(opening,'Known opening phrase preserved').toBeTruthy();
  expect(ending,'Known closing phrase preserved').toBeTruthy();
  expect(ending.chapterIndex).toBeGreaterThan(opening.chapterIndex);
  console.log('[corpus result]',book.title,book.chapters,'spine items; opening',opening.chapterIndex,'ending',ending.chapterIndex);
  await page.reload();
  await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill(book.title);
  await page.locator('.smart-shelf-tile').filter({hasText:book.title}).click();
  timings.opening();
  await page.locator('[data-chapter-key="'+id+':'+opening.chapterIndex+'"]').click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  await expect(reader).toHaveAttribute('data-reader-preview','false');
  await expect(reader.locator('.reader-body-scroll')).toContainText(sample.opening);
  await timings.verified();
  await page.screenshot({path:info.outputPath('reading-'+sample.file+'.png')});
  expect(external).toEqual([]);
});
