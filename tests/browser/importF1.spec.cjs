const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {createHash}=require('node:crypto');

test.use({viewport:{width:430,height:691},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const file=(name,data)=>({name,mimeType:'application/octet-stream',buffer:Buffer.from(data)});
const id=f=>'local-'+createHash('sha256').update(f.buffer).digest('hex');
const novel=file('truyen.jsonl',Array.from({length:120},(_,n)=>JSON.stringify({
  key:'s:'+(n+1),bookId:'s',chapterIndex:n+1,title:'Chương '+(n+1),
  blocks:[{type:'p',text:'Cửa sổ mở ra vườn cây.'}],updatedAt:0
})).join('\n'));
const first=file('small.txt','Một ngày đầu tháng.');
const last=file('last.md','# Tháng tám\n\nMưa trên hồ.');
async function open(page){
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).tap();
  return page.locator('input[type=file][accept*=".epub"]').first();
}
for(const action of ['cancel','quota']){
  test('F1: '+action+' in a later slice rolls back the entire title',async({page})=>{
    const input=await open(page);
    await page.evaluate(action=>{
      const add=IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add=function(value,...args){
        if(this.name==='chapters' && value.chapterIndex===57 && value.bookId.startsWith('local-')){
          IDBObjectStore.prototype.add=add;
          if(action==='quota') throw new DOMException('fixture','QuotaExceededError');
          const request=add.call(this,value,...args);
          request.onsuccess=()=>document.querySelector('.drop-hub [role=status] button').click();
          return request;
        }
        return add.call(this,value,...args);
      };
    },action);
    await input.setInputFiles([first,novel,last]);
    const results=page.locator('.drop-hub .source-line');
    await expect(results).toHaveCount(3);
    await expect(results.nth(1)).toContainText(action==='cancel'?'Đã hủy':'Không đủ dung lượng');
    expect(await stored(page,'books',id(first))).toBeTruthy();
    expect(Boolean(await stored(page,'books',id(last)))).toBe(action==='quota');
    const key=id(novel);
    for(const [store,k] of [['books',key],['chapters',key+':1'],['assets_settings',['keyv:source:1',key]],['assets_settings',['keyv:toc:1',key,key+':1']]]){
      expect(await stored(page,store,k)).toBeNull();
    }
    await results.nth(1).getByRole('button',{name:'Thử lại'}).tap();
    await expect(results).toHaveCount(1);
    await expect(results).toContainText('Đã nhập nội dung');
    expect((await stored(page,'chapters',key+':120')).title).toBe('Chương 120');
  });
}
test('F1: DOCX archive errors identify Word, and a bad entry does not suppress the next file',async({page})=>{
  const input=await open(page);
  await input.setInputFiles([file('bad.docx','not a zip'),first,first]);
  const rows=page.locator('.drop-hub .source-line');
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText('DOCX:');
  await expect(rows.nth(1)).toContainText('Đã nhập nội dung');
  await expect(rows.last()).toContainText('Sách đã có trong tủ');
});

test('F1: non-EPUB phone controls keep both actions in the header',async({page})=>{
  const {seed,resume}=require('./reader-fixture.cjs');
  await page.setViewportSize({width:360,height:760});
  await seed(page);
  await resume(page);
  const room=page.locator('[data-keyv-reader]');
  expect(await room.getAttribute('data-edition')).toBeNull();
  if(await room.getAttribute('data-focused')==='true') await page.keyboard.press('F2');
  const toc=room.getByRole('button',{name:'Mục lục',exact:true});
  const marks=room.getByRole('button',{name:'Mở dấu trang',exact:true});
  await expect(marks).toBeVisible();
  const [a,b]=await Promise.all([toc.boundingBox(),marks.boundingBox()]);
  expect(Math.abs(a.y-b.y)).toBeLessThan(1);
  expect(b.x+b.width).toBeLessThanOrEqual(a.x);
  expect(Math.min(a.width,a.height,b.width,b.height)).toBeGreaterThanOrEqual(44);
  await marks.tap();
  await expect(room.locator('dialog[open]').first()).toBeVisible();
});

test('F1: reload recovers only missing file preferences, never unrelated keys',async({page})=>{
  const mode='keyv.reader.book.v1.kiem-lai.mode';
  const frame='keyv.reader.book.v1.tam-the-1.frame';
  const wheel='keyv.shelf.wheel';
  const keys=[mode,frame,wheel,'unrelated'];
  await durableReady(page);
  const local=page.url().startsWith('file:');
  await page.evaluate(([a,b,c,d])=>{
    localStorage.setItem(a,'scroll');
    localStorage.setItem(b,'flat');
    localStorage.setItem(c,'books');
    localStorage.setItem(d,'private');
  },keys);
  await page.addInitScript(([a,b,c,d])=>{
    localStorage.removeItem(a);
    localStorage.setItem(b,'physical');
    localStorage.removeItem(c);
    localStorage.removeItem(d);
  },keys);
  await page.reload();
  await expect(page.locator('.home-actions button').first()).toBeEnabled();
  expect(await page.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys))
    .toEqual([local?'scroll':null,'physical',local?'books':null,null]);
});
