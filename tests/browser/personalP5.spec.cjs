const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const btn=(page,name)=>page.getByRole('button',{name,exact:true});
test('P5 personal shelf: detach, reconnect by hash and restore on clean device',async({page,browser},info)=>{
 test.setTimeout(75000);
 // Both fresh contexts exercise the storage workflow with the same still background.
 // The animation suite separately verifies WebGL, motion and gestures.
 const prepare=async tab=>{
   await tab.emulateMedia({reducedMotion:'reduce'});
   await tab.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
   await durableReady(tab);
 };
 await prepare(page);
 const buffer=Buffer.from('Dòng đầu tiên\nDòng cuối cùng của sách');
 const id='local-'+createHash('sha256').update(buffer).digest('hex');
 const input={name:'Đường về Huế.txt',mimeType:'text/plain',buffer};
 const pick=async()=>{
   await btn(page,'Nguồn & Tệp').click();
   await page.locator('input[accept*=".kvb"]').setInputFiles(input);
   await expect.poll(()=>stored(page,'chapters',id+':1')).not.toBeNull();
   await btn(page,'Trang chủ').click();
 };
 await pick();
 const search=page.getByLabel('Tìm trong tủ sách',{exact:true});
 await search.fill('duong ve hue');
 await page.getByLabel('Nội dung trên máy',{exact:true}).selectOption('yes');
 const card=page.locator('.edition-card').filter({hasText:'Đường về Huế'});
 await expect(card).toHaveCount(1);
 await card.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('shelf.png')});
 const desktop=page.viewportSize();
 await page.setViewportSize({width:430,height:691});
 await card.scrollIntoViewIfNeeded();
 await expect(card).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(430);
 await page.screenshot({path:info.outputPath('shelf-mobile.png')});
 await page.setViewportSize(desktop);
 await card.click();
 const dialog=page.getByRole('dialog',{name:'Hồ sơ ấn bản'});
 await dialog.locator('summary').filter({hasText:'Quản lý ấn bản'}).click();
 page.once('dialog',d=>d.accept());
 await btn(dialog,'Gỡ nội dung').click();
 await expect.poll(()=>stored(page,'chapters',id+':1')).toBeNull();
 expect((await stored(page,'books',id)).detached).toBe(true);
 await pick();
 await expect(search).toHaveValue('duong ve hue');
 await expect(card).toHaveCount(1);
 await page.locator('.profile-chip-btn').click();
 const download=page.waitForEvent('download');
 await btn(page,'Kèm tệp gốc').click();
 const backup=readFileSync(await (await download).path());
 const copy=JSON.parse(backup);
 expect(copy.originals.find(s=>s.id===id).data).toBe(buffer.toString('base64'));
 const other=await browser.newPage({viewport:{width:1440,height:900}});
 try{
   await prepare(other);
   await other.locator('.profile-chip-btn').click();
   const restore=other.locator('.backup-actions input');
   const payload={name:'sach.kvbackup.json',mimeType:'application/json',buffer:backup};
   const corrupted=structuredClone(copy);
   corrupted.originals[0].data=Buffer.from('Sai nội dung').toString('base64');
   await restore.setInputFiles({...payload,buffer:Buffer.from(JSON.stringify(corrupted))});
   await expect(other.getByText('Không thể đọc tệp sao lưu đã chọn',{exact:true}).first()).toBeVisible();
   expect(await stored(other,'books',id)).toBeNull();
   other.once('dialog',d=>d.dismiss());
   await restore.setInputFiles(payload);
   await expect(other.getByText('Đã hủy khôi phục',{exact:true}).first()).toBeVisible();
   expect(await stored(other,'books',id)).toBeNull();
   other.once('dialog',d=>d.accept());
   await restore.setInputFiles(payload);
   await expect.poll(()=>stored(other,'books',id)).not.toBeNull();
   await other.reload();
   await expect(other.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
   expect((await stored(other,'chapters',id+':1')).blocks.at(-1).text).toContain('Dòng cuối cùng');
   expect(await stored(other,'progress',id)).toBeNull();
   // A second profile-only merge adds a valid zero-percent mark, without replacing local content.
   const chapter=await stored(other,'chapters',id+':1');
   const location={chapterKey:chapter.key,contentRevision:chapter.revision,
     blockId:chapter.blocks[0].id||chapter.key+':block-0',offset:0};
   const progress={bookId:id,curCh:1,status:'reading',pct:0,updatedAt:101,location};
   const bookmark={bookId:id,id:'p5-bookmark',chapterIndex:1,location,createdAt:101,label:'Dòng đầu',excerpt:'Dòng đầu tiên'};
   const merge=async p=>{
     await other.locator('.profile-chip-btn').click();
     other.once('dialog',d=>d.accept());
     await restore.setInputFiles({...payload,buffer:Buffer.from(JSON.stringify({...copy,originals:[],progress:[p],bookmarks:[bookmark]}))});
     await expect(other.getByText(/Đã gộp bản sao và cập nhật/).first()).toBeVisible();
     await btn(other.getByRole('dialog',{name:'Hồ sơ và Lưu trữ'}),'Đóng').click();
     await expect(other.getByText(/Đã gộp bản sao và cập nhật/).first()).toBeHidden();
   };
   await merge(progress);
   expect(await stored(other,'books',id)).toMatchObject({status:'reading',pct:0});
   expect(await stored(other,'progress',id)).toEqual(progress);
   expect(await stored(other,'bookmarks',bookmark.id)).toEqual(bookmark);
   await merge({...progress,pct:60,updatedAt:201,location:{...location,offset:2}});
   expect(await stored(other,'progress',id)).toEqual(progress);
   await other.reload();
   await expect(other.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
   expect(await stored(other,'progress',id)).toEqual(progress);
   expect(await stored(other,'bookmarks',bookmark.id)).toEqual(bookmark);
   await other.getByLabel('Tìm trong tủ sách',{exact:true}).fill('duong ve hue');
   await other.locator('[data-edition-id="'+id+'"]').click();
   const detail=other.getByRole('dialog',{name:'Hồ sơ ấn bản'});
   await detail.locator('summary').filter({hasText:'Quản lý ấn bản'}).click();
   other.once('dialog',d=>d.accept());
   await btn(detail,'Xóa hồ sơ').click();
   await expect.poll(()=>stored(other,'books',id)).toBeNull();
   for(const [table,key] of [['progress',id],['bookmarks',bookmark.id],['chapters',chapter.key],['assets_settings',['keyv:source:1',id]]])
     expect(await stored(other,table,key)).toBeNull();
   expect(await stored(page,'books',id)).not.toBeNull();
 }finally{await other.close();}
});
