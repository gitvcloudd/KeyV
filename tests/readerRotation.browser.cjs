// Run after npm run build with playwright-core available and a local Chrome/Edge installation.
const {chromium}=require(process.env.KEYV_PLAYWRIGHT || 'playwright-core');
const url=require('url').pathToFileURL(require('path').resolve(__dirname,'../dist/KeyV-preview.html')).href;
(async()=>{
const browser=await chromium.launch({channel:process.argv[2]||'msedge',args:['--enable-unsafe-swiftshader']});
try{
const page=await browser.newPage({hasTouch:true,offline:true,reducedMotion:process.argv.includes('--reduce')?'reduce':'no-preference',viewport:{width:1440,height:810}});
page.on('pageerror',console.error);page.on('console',m=>{if(m.type()==='error')console.log(m.text())});
page.setDefaultTimeout(4500);
await page.goto(url);
const check=require('assert');
const wait=ms=>page.waitForTimeout(ms);
await page.waitForSelector('.home-actions button:enabled');
await page.evaluate(async()=>{
const db=await new Promise(r=>{const q=indexedDB.open('keyv_library_v2');q.onsuccess=()=>r(q.result)});
const tx=db.transaction(['chapters','progress'],'readwrite');
for(const [id,status,rev] of [['kiem-lai','reading','r'],['tam-the-1','reading','stale'],['det-may','completed','r']]){
const key=id+':1';
tx.objectStore('chapters').put({key,bookId:id,chapterIndex:1,title:'Mốc kiểm tra',preview:false,revision:'r',blocks:Array.from({length:70},(_,i)=>({id:'p'+i,type:'p',text:i===32?'Đọc đúng chương '+id:'Đoạn kiểm tra '+i+' Nội dung kiểm tra dài để buộc xuống dòng.'.repeat(8)}))});
tx.objectStore('progress').put({bookId:id,pct:0,status,curCh:1,updatedAt:id==='kiem-lai'?1:2,location:{chapterKey:key,blockId:'p32',contentRevision:rev}});
}
await new Promise(r=>tx.oncomplete=r);db.close();
});
await page.reload();

await page.setViewportSize({width:390,height:844});
await page.locator('.home-resume button').first().click();
const body=page.locator('.reader-body-scroll');
await body.waitFor();
const pos=()=>page.evaluate(async()=>{const r=indexedDB.open('keyv_library_v2');const db=await new Promise(ok=>r.onsuccess=()=>ok(r.result));const q=db.transaction('progress').objectStore('progress').get('kiem-lai');return new Promise(ok=>q.onsuccess=()=>ok(q.result.location.blockId))});
await body.press('ArrowRight');await wait(500);
const saved=await pos();console.log('saved',saved);check.notEqual(saved,'p32');
await page.getByText('Gập về bìa',{exact:true}).click();await page.waitForSelector('[data-phase=cover]');
await page.setViewportSize({width:844,height:390});await wait(500);
if(process.argv.includes('--reopen')){
await page.locator('.cover-hit').click();await page.waitForSelector('[data-phase=content]');await wait(300);
const visible=await body.evaluate(el=>[...el.querySelectorAll('[data-reader-block]')].find(n=>n.getBoundingClientRect().bottom>el.getBoundingClientRect().top+24).dataset.readerBlock);
console.log('reopen',visible);check.equal(visible,saved);
}
await page.keyboard.press('Escape');await wait(600);
const after=await pos();console.log('exit',after);check.equal(after,saved);
await page.reload();await page.locator('.home-resume button').first().click();await body.waitFor();await wait(250);
const block=await body.evaluate(el=>[...el.querySelectorAll('[data-reader-block]')].find(n=>n.getBoundingClientRect().bottom>el.getBoundingClientRect().top+24).dataset.readerBlock);
console.log('restored',block);check.equal(block,saved)
}finally{await browser.close()}
})();