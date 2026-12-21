const {test,expect}=require('@playwright/test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
const {durableReady,stored}=require('../browser/reader-fixture.cjs');
const corpus=process.env.KEYV_EPUB_CORPUS_DIR;
test.use({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:false});
for(const entry of [
 {file:'gutenberg-46.mobi',format:'MOBI',title:/Christmas Carol/i,markers:[/Marley was dead/i,/God bless Us, Every One/i]},
 {file:'gutenberg-46.azw3',format:'AZW3',title:/Christmas Carol/i,markers:[/Marley was dead/i,/God bless Us, Every One/i]},
 {file:'word-independent.docx',format:'DOCX',oracle:'word-independent.txt'},
])test('P5.3 public corpus: '+entry.file,async({page},info)=>{
 expect(corpus).toBeTruthy();
 const buffer=readFileSync(join(corpus,entry.file)),sha=createHash('sha256').update(buffer).digest('hex'),id='local-'+sha;
 console.log('[P5.3 public source]',entry.file,buffer.length,sha);
 if(entry.format==='AZW3'){
   const {readMobi}=require('../loadTs.cjs')()('src/engine/mobiContainer.ts');
   const source=readMobi(new Uint8Array(buffer));
   const refs=source.sections.flatMap(html=>[...html.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map(m=>m[1]));
   console.log('[KF8 public image references]',source.sections.length,refs.length,refs.slice(0,20).map(x=>x.slice(0,75)));
 }
 await page.addInitScript(id=>{
   localStorage.setItem('keyv.animate','no');
   localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
 },id);
 await durableReady(page);
 await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
 await page.context().setOffline(true);
 await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
 const timings=await require('./measure.cjs').measure(page,entry.file,buffer.length);
 await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:entry.file,mimeType:'application/octet-stream',buffer});
 await expect.poll(async()=>{
  const book=await stored(page,'books',id);
  if(!book)console.log('[P5.3 import state]',(await page.locator('body').innerText()).slice(-1200));
  return book;
 }).not.toBeNull();
 await timings.committed();
 const book=await stored(page,'books',id), chapter=await stored(page,'chapters',id+':1');
 expect(book.format).toBe(entry.format);expect(book.pct).toBe(0);if(entry.title)expect(book.title).toMatch(entry.title);
 expect(chapter.preview).toBe(false);
 const chapters=[chapter];for(let i=2;i<=book.chapters;i++)chapters.push(await stored(page,'chapters',id+':'+i));
 const text=chapters.flatMap(c=>c.blocks).map(b=>b.runs?.map(r=>r.text).join('')||b.text||'').join('\n');
 expect(text.trim().length).toBeGreaterThan(0);
 if(entry.oracle){
  const expected=readFileSync(join(corpus,entry.oracle),'utf8').trim().replace(/\s+/g,' ');
  expect(expected.length).toBeGreaterThan(10);
  expect(text.trim().replace(/\s+/g,' ')).toContain(expected);
 }
 for(const marker of entry.markers||[]){
  const normalized=text.replace(/\s+/g,' ');
  expect(marker.test(normalized),'Known source marker '+marker+' in '+text.length+' projected characters').toBe(true);
 }
 const hash=await page.evaluate(async id=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  try {
   const record=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
   return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await record.value.blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
  }finally{db.close();}
 },id);
 expect(hash).toBe(sha);expect(await stored(page,'progress',id)).toBeNull();
 await page.reload();
 await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
 await expect.poll(()=>stored(page,'chapters',id+':1')).not.toBeNull();
 const marker=entry.markers?.[0]||text.trim().split("\n")[0].split(/\s+/).slice(0,3).join(' ');
 const opening=chapters.find(c=>c.blocks.some(b=>{
   const value=(b.runs?.map(r=>r.text).join('')||b.text||'').replace(/\s+/g,' ');
   return typeof marker==='string'?value.includes(marker):marker.test(value);
 }));
 expect(opening).toBeTruthy();
 await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
 await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill(book.title);
 await page.locator('.smart-shelf-tile').filter({hasText:book.title}).click();
 timings.opening();
 await page.locator('[data-chapter-key="'+id+':'+opening.chapterIndex+'"]').click();
 const reader=page.locator('[data-keyv-reader]');
 await expect(reader).toHaveAttribute('data-phase','content');
 await expect(reader).toHaveAttribute('data-reader-preview','false');
 await expect(reader.locator('.reader-body-scroll')).toContainText(marker);
 await timings.verified();
  await page.screenshot({path:info.outputPath('reading-'+entry.file+'.png')});
 console.log('[P5.3 public result]',book.title,chapters.reduce((n,c)=>n+c.blocks.length,0),'blocks',text.length,'characters');
});
