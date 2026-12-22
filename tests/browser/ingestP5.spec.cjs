const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const crypto=require('node:crypto');

test('P5: real import persists source, chapter and reports unsupported input',async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  // Navigate using the visible source link.
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Nguồn & Tệp',exact:true})).toBeVisible();
  const data=Buffer.from(Array.from({length:55},(_,i)=>JSON.stringify({type:'p',id:'p'+i,text:'Đoạn '+i+' nội dung'})).join('\n'));
  const id='local-'+crypto.createHash('sha256').update(data).digest('hex');
  const md=Buffer.from('# Mục đọc\n> Trích dẫn\n```txt\n  Giá trị gốc\n```\n<img src="https://keyv-test.invalid/md">');
  const mdId='local-'+crypto.createHash('sha256').update(md).digest('hex');
  await page.locator('input[type=file][accept*=".kvb"]').setInputFiles([
    {name:'Sách thử P5.kvb.jsonl',mimeType:'application/json',buffer:data},
    {name:'Mẫu.md',mimeType:'text/markdown',buffer:md},
    {name:'Chưa hỗ trợ.pdf',mimeType:'application/pdf',buffer:Buffer.from('PK')},
  ]);
  await expect(page.getByText('Định dạng này chưa đọc được trong bản hiện tại.',{exact:true})).toBeVisible();
  await expect.poll(()=>stored(page,'books',id)).not.toBeNull();
  const c=await stored(page,'chapters',id+':1');
  await expect.poll(()=>stored(page,'chapters',mdId+':1')).not.toBeNull();
  const mdChapter=await stored(page,'chapters',mdId+':1');
  expect(mdChapter.blocks.map(b=>[b.type,b.text])).toEqual([
    ['subhead','Mục đọc'],['quote','Trích dẫn'],['code','  Giá trị gốc'],['p','<img src="https://keyv-test.invalid/md">']]);
  expect((await stored(page,'books',mdId)).format).toBe('MD');
  expect(await stored(page,'progress',mdId)).toBeNull();
  expect(c.blocks.length).toBe(55);
  expect(c.preview).toBe(false);
  expect((await stored(page,'books',id)).pct).toBe(0);
  expect(await stored(page,'progress',id)).toBeNull();
  const source=await page.evaluate(async id=>{
    const db=await new Promise(resolve=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result)});
    const value=await new Promise(resolve=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result.value)});
    db.close();return {sha:value.sha256,text:await value.blob.text()};
  },id);
  expect(source.text).toBe(data.toString());
  expect(source.sha).toBe(id.slice(6));
  await page.screenshot({path:testInfo.outputPath('import.png')});
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
  await expect.poll(()=>stored(page,'chapters',id+':1')).not.toBeNull();
  expect((await stored(page,'chapters',id+':1')).blocks.at(-1).text).toContain('54');
  expect((await stored(page,'chapters',mdId+':1')).blocks[2].text).toBe('  Giá trị gốc');
});

test('P5: reopen imported KVB, Markdown and UTF-16 text in the reader after reload',async({page})=>{
  test.setTimeout(60000);
  await page.emulateMedia({reducedMotion:'reduce'});
  const books=[
    ['Sổ tay mùa hạ.kvb',Buffer.from(JSON.stringify({type:'p',id:'p1',text:'Gió thổi qua vòm lá.'})),'Gió thổi qua vòm lá.'],
    ['Dốc núi.md',Buffer.from('# Lên đường\n> Nắng rọi qua đèo.\nĐến nơi trước tối.'),'Nắng rọi qua đèo.'],
    ['Dòng sông.txt',Buffer.from('\uFEFFNước chảy về xuôi.\r\nChiều buông trên bến.','utf16le'),'Chiều buông trên bến.']
  ].map(([name,buffer,marker])=>({name,buffer,marker,id:'local-'+crypto.createHash('sha256').update(buffer).digest('hex')}));
  await page.addInitScript(ids=>{
    localStorage.setItem('keyv.animate','no');
    for(const id of ids)localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },books.map(b=>b.id));
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await page.locator('input[type=file][accept*=".kvb"]').setInputFiles(
    books.map(({name,buffer})=>({name,buffer,mimeType:'application/octet-stream'})));
  for(const {id} of books)await expect.poll(()=>stored(page,'chapters',id+':1')).not.toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  for(const {id,name,marker} of books){
    await page.reload();
    await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
    await page.getByLabel('Tìm trong tủ sách',{exact:true}).fill(name.split('.')[0]);
    await page.locator('[data-edition-id="'+id+'"]').click();
    await page.locator('[data-chapter-key="'+id+':1"]').click();
    const reader=page.locator('[data-keyv-reader]');
    await expect(reader).toHaveAttribute('data-phase','content');
    await expect(reader).toHaveAttribute('data-reader-preview','false');
    await expect(reader.locator('.reader-body-scroll')).toContainText(marker);
    await expect(reader.getByText(marker,{exact:true}).first()).toBeInViewport();
  }
});
