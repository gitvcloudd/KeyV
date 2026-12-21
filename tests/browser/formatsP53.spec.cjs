const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {docx,mobi}=require('../fixtures/p53Sample.cjs');
const {kf8}=require('../fixtures/kf8Sample.cjs');
const {createHash}=require('node:crypto');
const idOf=b=>'local-'+createHash('sha256').update(b).digest('hex');
test.use({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:false});
test('P5.3: mixed format import commits original bytes and rejects unsupported records',async({page})=>{
 test.setTimeout(100000);
 const network=[];page.on('request',r=>{if(r.url().includes('keyv-test.invalid'))network.push(r.url());});
 const html=Buffer.from('<html><head><title>HTML thử nghiệm</title><meta name="author" content="Tác giả HTML"><link rel="stylesheet" href="https://keyv-test.invalid/css"></head><body><h1>Mở HTML</h1><p><strong>Chữ đậm HTML</strong> còn đủ.</p><script src="https://keyv-test.invalid/js">throw Error("not executed")</script></body></html>');
 const notes=docx({notes:true}),azw=mobi({version:7});
 const kf=kf8(),d=docx(),m=mobi({compression:2,links:true}), plain=mobi(), bad=mobi({version:8}), drm=mobi({encrypted:true}), complex=docx({unsupported:true}), imageDoc=docx({image:true}), externalDoc=docx({image:true,external:true}), external=Buffer.from('<p>Ảnh</p><img src="https://keyv-test.invalid/image">');
 const good=[['docx',notes,'DOCX ghi chú'],['azw',azw,'MOBI thử nghiệm'],['html',html,'HTML thử nghiệm'],['docx',d,'DOCX thử nghiệm'],['mobi',m,'MOBI thử nghiệm'],['prc',plain,'MOBI thử nghiệm'],['docx',imageDoc,'DOCX có ảnh'],['azw3',kf,'KF8 thử nghiệm']];
 const badFiles=[['azw3',bad],['azw',drm],['docx',complex],['html',external],['docx',externalDoc]];
 await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
 await durableReady(page);await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
 await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
 const input=page.locator('input[type=file][accept*=".epub"]');
 await input.setInputFiles([...good,...badFiles,['htm',html]].map(([ext,buffer],i)=>({name:'sample-'+i+'.'+ext,mimeType:'application/octet-stream',buffer})));
 await expect(page.getByText('Sách đã có trong tủ; giữ nguyên dữ liệu đọc.',{exact:true})).toBeVisible();
 await expect(page.getByText(/KF8\/AZW3 thiếu header/)).toBeVisible();
 await expect(page.getByText(/ebook mã hóa\/DRM/)).toBeVisible();
 await expect(page.getByText(/drawing chưa hỗ trợ/)).toBeVisible();
 await expect(page.getByText(/ảnh nguồn không phải raster nhúng/)).toBeVisible();
 await expect(page.getByText(/drawing có quan hệ ảnh ngoài gói/)).toBeVisible();
 for(const [ext,b,title] of good){
   const id=idOf(b),book=await stored(page,'books',id),c=await stored(page,'chapters',id+':1');
   expect(book).toMatchObject({title,format:ext.toUpperCase(),pct:0,chapters:1});
   expect(c.preview).toBe(false);
   if(ext==='azw3') expect(c.blocks[0].runs[0].text).toBe('Chữ nguyên vẹn');
   else {if(ext==='mobi'||ext==='prc')expect(c.blocks.flatMap(b=>b.runs||[]).map(r=>r.text).join('')).toContain('Cuối sách không mất.');expect(c.blocks[0].type).toBe('subhead');expect(c.blocks.flatMap(b=>b.runs||[]).some(r=>r.bold&&r.text.startsWith('Chữ đậm'))).toBe(true);}
   expect(await stored(page,'progress',id)).toBeNull();
   const sha=await page.evaluate(async id=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    try {
      const record=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
      return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await record.value.blob.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
    } finally {db.close();}
   },id);
   expect(sha).toBe(id.slice(6));
 }
 const noted=await stored(page,'chapters',idOf(notes)+':1');
 expect(noted.footnotes.footnote3).toBe('Nội dung chú thích.');
 expect(noted.blocks[1].runs.at(-1).footnote).toBe('footnote3');
 const pic=(await stored(page,'chapters',idOf(imageDoc)+':1')).blocks;
 expect(pic[2].runs[0].text).toBe('Trước ảnh');
 expect(pic[3]).toMatchObject({type:'figure',alt:'Ảnh Word',src:expect.stringMatching(/^data:image\/png;base64,/)});
 expect(pic[4].runs[0].text).toBe('Sau ảnh');
 expect((await stored(page,'chapters',idOf(d)+':1')).blocks[2].rows).toEqual([['Ô A','Ô B']]);
 expect((await stored(page,'books',idOf(d))).author).toBe('Tác giả DOCX');
 for(const [,b] of badFiles)expect(await stored(page,'books',idOf(b))).toBeNull();
 expect(network).toEqual([]);
 if(process.env.KEYV_TEST_TRANSPORT!=='http')await page.context().setOffline(true);
 await page.reload();
 await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
 for(const [format,bytes,title] of good.filter(([format])=>format!=='docx')){
   const id=idOf(bytes);
   await page.getByLabel('Tìm trong tủ sách',{exact:true}).fill(title);
   await page.locator('[data-edition-id="'+id+'"]').click();
   await page.locator('[data-chapter-key="'+id+':1"]').click();
   const view=page.locator('[data-keyv-reader]');
   await expect(view).toHaveAttribute('data-phase','content');
   await expect(view).toHaveAttribute('data-reader-preview','false');
   await expect(view).toContainText(format==='azw3'?'Chữ nguyên vẹn':'Chữ đậm');
   if(format==='mobi'){
     const jump=view.getByRole('link',{name:'Đọc đoạn cuối',exact:true});
     await expect(jump).toBeVisible();
     await jump.click();
     await expect(view).toHaveAttribute('data-searching','true');
     await expect(view.getByText('Cuối sách không mất.',{exact:true}).first()).toBeInViewport();
   }
   await page.reload();
   await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
 }
 await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
 await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill('DOCX thử nghiệm');
 await page.locator('.smart-shelf-tile').filter({hasText:'DOCX thử nghiệm'}).click();
 await page.locator('[data-chapter-key="'+idOf(d)+':1"]').click();
 const reader=page.locator('[data-keyv-reader]');
 await expect(reader).toHaveAttribute('data-phase','content');
 await expect(reader).toHaveAttribute('data-reader-preview','false');
 await expect(reader.getByText('Chữ đậm',{exact:true})).toBeVisible();
});
