const {test,expect}=require('@playwright/test');
const {seed,resume,progress,BOOK}=require('./reader-fixture.cjs');

test.use({viewport:{width:1440,height:900},reducedMotion:'reduce'});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await seed(page);
});

test('normal print margins expand only in fullscreen and return to the same source marker',async({page})=>{
  await resume(page);
  const paper=page.locator('.reader-right-page'),body=page.locator('.reader-body-scroll');
  const saved=await progress(page);
  const metrics=()=>body.evaluate(el=>{
    const paper=el.closest('.reader-right-page').getBoundingClientRect(),box=el.getBoundingClientRect();
    const prose=getComputedStyle(el.querySelector('article'));
    return {height:paper.height,width:paper.width,top:box.top-paper.top,bottom:paper.bottom-box.bottom,
      margin:parseFloat(prose.marginLeft),font:prose.fontSize,outline:getComputedStyle(el).outlineStyle};
  });
  const normal=await metrics();
  expect(normal.height).toBeGreaterThan(800);
  expect(normal.top).toBeGreaterThan(50);
  expect(normal.bottom).toBeGreaterThanOrEqual(30);
  expect(normal.margin).toBeGreaterThan(65);
  expect(normal.outline).toBe('none');
  await page.getByRole('button',{name:'Toàn màn hình',exact:true}).click();
  await expect.poll(async()=> (await metrics()).height).toBeGreaterThan(normal.height);
  const full=await metrics();
  expect(full.margin).toBeLessThan(normal.margin);
  expect(full.top).toBeLessThan(normal.top);
  expect(full.font).toBe(normal.font);
  await page.getByRole('button',{name:'Thoát toàn màn hình',exact:true}).click();
  await expect.poll(metrics).toEqual(normal);
  expect(await progress(page)).toEqual(saved);
});

for(const bindingMode of ['hardcover','paperback']){
 test(bindingMode+' cover carries only the left printed leaf and removes every copy on both passes',async({page})=>{
  await page.evaluate(async({BOOK,bindingMode})=>{
    const db=await new Promise((resolve,reject)=>{let r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    await new Promise((resolve,reject)=>{const tx=db.transaction('books','readwrite');const r=tx.objectStore('books').get(BOOK);r.onsuccess=()=>tx.objectStore('books').put({...r.result,bindingMode});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();
  },{BOOK,bindingMode});
  await page.reload();
  await resume(page);
  const mark=await progress(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.clock.install();
  await page.clock.pauseAt(await page.evaluate(()=>new Date(Date.now()+1000).toISOString()));
  const room=page.locator('[data-keyv-reader]'),copies=room.locator('.reader-cover-inside');
  await page.getByRole('button',{name:'Về bìa sách',exact:true}).evaluate(b=>b.click());
  await page.clock.runFor(120);
  await expect(room).toHaveAttribute('data-phase','closing');
  await expect(copies).toHaveCount(bindingMode==='hardcover'?1:32);
  const text=await copies.first().textContent();
  expect(text.length).toBeGreaterThan(30);
  expect(text.length).toBeLessThan(4000);
  await expect(copies.locator('[id]')).toHaveCount(0);
  await expect(room.locator('.reader-right-page')).toHaveCSS('clip-path','inset(0px 0px 0px 50%)');
  await page.clock.runFor(900);
  await expect(room).toHaveAttribute('data-phase','cover');
  await expect(copies).toHaveCount(0);
  await page.getByRole('button',{name:'Chạm bìa để mở',exact:true}).evaluate(b=>b.click());
  await page.clock.runFor(420);
  await expect(room).toHaveAttribute('data-phase','opening');
  await expect(copies).toHaveCount(bindingMode==='hardcover'?1:32);
  expect(await copies.first().textContent()).toBe(text);
  const bounds=await copies.first().evaluate(el=>({left:parseFloat(el.style.left),top:parseFloat(el.style.top)}));
  if(bindingMode==='hardcover'){expect(bounds.left).toBeGreaterThanOrEqual(0);expect(bounds.top).toBeGreaterThanOrEqual(0)}
  await page.clock.runFor(900);
  await expect(room).toHaveAttribute('data-phase','content');
  await expect(copies).toHaveCount(0);
  expect((await progress(page)).location).toEqual(mark.location);
 });
}

