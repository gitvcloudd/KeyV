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
