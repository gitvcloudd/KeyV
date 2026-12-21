const {test,expect}=require('@playwright/test');
const {ready,stored,showTools}=require('./reader-fixture.cjs');
const {sample}=require('../fixtures/epubSample.cjs');
const {createHash}=require('node:crypto');
test.use({viewport:{width:1440,height:900}, reducedMotion:'reduce',hasTouch:false});
const idOf=b=>'local-'+createHash('sha256').update(b).digest('hex');
const content=c=>c.blocks.flatMap(b=>b.runs?.map(r=>r.text)||[b.text||'']).join('');
async function source(page,id) {
  return page.evaluate(async id=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    try {
      const record=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
      const value=record.value;
      return {publication:value.publication,readingToc:value.readingToc,warnings:value.warnings,sha:value.sha256,
        bytes:Array.from(new Uint8Array(await value.blob.arrayBuffer()))};
    } finally {db.close()}
  },id);
}
test('P5 EPUB: import EPUB2 and EPUB3 preserves spine, source, notes, text and illustrations',async({page})=>{
  const network=[];page.on('request',r=>{if(r.url().includes('keyv-test.invalid'))network.push(r.url())});
  await ready(page);await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  const data=[sample(),sample({version:'2.0'}),sample({fixed:true}),sample({encrypted:true}),sample({oversizedToc:true})];
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles(data.map((buffer,i)=>({name:'mau'+i+'.epub',mimeType:'application/epub+zip',buffer})));
  await expect(page.getByText(/ấn bản bố cục cố định/)).toBeVisible();
  await expect(page.getByText(/tài nguyên mã hóa\/DRM/)).toBeVisible();
  await expect(page.getByText(/mục lục vượt 4096 mục/)).toBeVisible();
  for(const b of data.slice(0,2)){
    const id=idOf(b);
    await expect.poll(()=>stored(page,'books',id)).not.toBeNull();
    const book=await stored(page,'books',id);
    expect([book.title,book.author,book.chapters,book.pct]).toEqual(['Sách EPUB kiểm thử','Tác giả thử',2,0]);
    expect(book.customCoverUrl).toMatch(/^data:image\/png/);
    const first=await stored(page,'chapters',id+':1'),second=await stored(page,'chapters',id+':2');
    expect(first.title).toBe('Mở đầu');expect(second.title).toBe('Tiếp theo');
    expect(first.preview).toBe(false);expect(content(first)).toContain('Tiếng Việt á');
    expect(content(second)).toContain('Đoạn cuối còn đủ.');
    expect(first.blocks.flatMap(b=>b.runs||[]).some(r=>r.bold&&r.text==='đậm')).toBe(true);
    expect(first.blocks.flatMap(b=>b.runs||[]).some(r=>r.italic&&r.text==='nghiêng')).toBe(true);
    const runs=first.blocks.flatMap(b=>b.runs||[]);
    expect(runs.find(r=>r.text==='Đậm CSS')).toMatchObject({bold:true,italic:true});
    expect(runs.find(r=>r.text==='Thường CSS')).toMatchObject({bold:false,italic:false});
    expect(runs.find(r=>r.text==='Gạch chân')).toMatchObject({underline:true});
    expect(runs.find(r=>r.text==='Gạch ngang')).toMatchObject({strike:true});
    expect(runs.find(r=>r.text==='2')).toMatchObject({vertical:'sub'});
    expect(runs.find(r=>r.text==='3')).toMatchObject({vertical:'super'});
    expect(second.blocks.flatMap(b=>b.runs||[]).find(r=>r.text==='Không lan CSS').bold).toBeUndefined();
    expect(Object.values(first.footnotes)).toContain('Nội dung chú thích nguyên gốc.');
    expect(first.blocks.some(b=>b.type==='figure'&&b.alt==='Minh họa')).toBe(true);
    expect(first.blocks.find(b=>b.type==='table').rows).toEqual([['Ô A','Ô B']]);
    expect(await stored(page,'progress',id)).toBeNull();
    const raw=await source(page,id);
    expect(raw.sha).toBe(id.slice(6));expect(Buffer.from(raw.bytes)).toEqual(b);
    expect(raw.publication.toc[0].children[0].target).toEqual({path:'OPS/ch2.xhtml',fragment:'second'});
    const inner=raw.readingToc[0].children[0].children;
    const block=second.blocks.find(b=>b.runs?.some(r=>r.text==='Đích giữa đoạn'));
    expect(inner[0].target).toEqual({chapterIndex:2,anchor:{blockId:block.id,offset:'Tiền tố '.length}});
    expect(inner[1].target).toBeUndefined();
  }
  expect(network).toEqual([]);
  for(const b of data.slice(2)) expect(await stored(page,'books',idOf(b))).toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect.poll(()=>stored(page,'chapters',idOf(data[0])+':2')).not.toBeNull();
});

test('P5 EPUB: open imported book offline, open note and visit nested source anchor',async({page})=>{
  const data=sample(), id=idOf(data);
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  await ready(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Nguồn & Tệp',exact:true})).toBeVisible();
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'doc-thu.epub',mimeType:'application/epub+zip',buffer:data});
  await expect.poll(()=>stored(page,'chapters',id+':2')).not.toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('.home-actions button:enabled').first()).toBeVisible();
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill('Sách EPUB kiểm thử');
  await page.locator('.smart-shelf-tile').filter({hasText:'Sách EPUB kiểm thử'}).click();
  await page.locator('[data-chapter-key="'+id+':1"]').click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  await expect(reader).toHaveAttribute('data-reader-preview','false');
  await expect(reader).toHaveAttribute('data-mode','scroll');
  await expect(reader.getByText('Đậm CSS',{exact:true})).toHaveCSS('font-weight','700');
  await expect(reader.getByText('Đậm CSS',{exact:true})).toHaveCSS('font-style','italic');
  await expect(reader.getByText('Thường CSS',{exact:true})).toHaveCSS('font-weight','400');
  await expect(reader.getByText('Gạch chân',{exact:true})).toHaveCSS('text-decoration-line','underline');
  await expect(reader.locator('sub').filter({hasText:/^2$/})).toBeVisible();
  await expect(reader.locator('sup').filter({hasText:/^3$/})).toBeVisible();
  const note=reader.getByRole('button',{name:'Chú thích 1',exact:true});
  await note.click();
  await expect(reader.locator('dialog.reader-note')).toContainText('Nội dung chú thích nguyên gốc.');
  await reader.getByRole('button',{name:'Đóng chú thích'}).click();
  await expect(note).toBeFocused();
  await showTools(page);
  await reader.getByRole('button',{name:'Mục lục',exact:true}).click();
  const list=reader.getByRole('list',{name:'Mục lục gốc EPUB'});
  await expect(list).toBeVisible();
  await expect(list.getByRole('button',{name:/Mục mất đích/})).toBeDisabled();
  await list.getByRole('button',{name:'Thu gọn Tiếp theo'}).click();
  await expect(list.getByRole('button',{name:/Điểm giữa đoạn/})).toHaveCount(0);
  await list.getByRole('button',{name:'Mở rộng Tiếp theo'}).click();
  await list.getByRole('button',{name:/Điểm giữa đoạn/}).click();
  const c=await stored(page,'chapters',id+':2');
  const block=c.blocks.find(b=>b.runs?.some(r=>r.text==='Đích giữa đoạn'));
  await expect(reader.locator('dialog.reader-navigator')).toHaveCount(0);
  const glyph=reader.locator('[data-reader-block="'+block.id+'"]').getByText('Đích giữa đoạn',{exact:true});
  await expect(glyph).toBeInViewport();
  await showTools(page);
  await reader.getByRole('button',{name:'Mục lục',exact:true}).click();
  await reader.getByRole('button',{name:'Các phần',exact:true}).click();
  await expect(reader.getByRole('list',{name:'Danh sách chương'})).toBeVisible();
});
