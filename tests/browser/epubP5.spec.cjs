const {test,expect}=require('@playwright/test');
const {ready,stored}=require('./reader-fixture.cjs');
const {sample}=require('../fixtures/epubSample.cjs');
const {createHash}=require('node:crypto');
const idOf=b=>'local-'+createHash('sha256').update(b).digest('hex');
const content=c=>c.blocks.flatMap(b=>b.runs?.map(r=>r.text)||[b.text||'']).join('');
async function source(page,id) {
  return page.evaluate(async id=>{
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
    try {
      const record=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
      const value=record.value;
      return {publication:value.publication,warnings:value.warnings,sha:value.sha256,
        bytes:Array.from(new Uint8Array(await value.blob.arrayBuffer()))};
    } finally {db.close()}
  },id);
}
test('P5 EPUB: import EPUB2 and EPUB3 preserves spine, source, notes, text and illustrations',async({page})=>{
  await ready(page);await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  const data=[sample(),sample({version:'2.0'}),sample({fixed:true}),sample({encrypted:true})];
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles(data.map((buffer,i)=>({name:'mau'+i+'.epub',mimeType:'application/epub+zip',buffer})));
  await expect(page.getByText(/ấn bản bố cục cố định/)).toBeVisible();
  await expect(page.getByText(/tài nguyên mã hóa\/DRM/)).toBeVisible();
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
    expect(Object.values(first.footnotes)).toContain('Nội dung chú thích nguyên gốc.');
    expect(first.blocks.some(b=>b.type==='figure'&&b.alt==='Minh họa')).toBe(true);
    expect(first.blocks.find(b=>b.type==='table').rows).toEqual([['Ô A','Ô B']]);
    expect(await stored(page,'progress',id)).toBeNull();
    const raw=await source(page,id);
    expect(raw.sha).toBe(id.slice(6));expect(Buffer.from(raw.bytes)).toEqual(b);
    expect(raw.publication.toc[0].children[0].target).toEqual({path:'OPS/ch2.xhtml',fragment:'second'});
  }
  for(const b of data.slice(2)) expect(await stored(page,'books',idOf(b))).toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect.poll(()=>stored(page,'chapters',idOf(data[0])+':2')).not.toBeNull();
});
