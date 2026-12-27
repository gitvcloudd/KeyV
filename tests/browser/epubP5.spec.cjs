const {test,expect}=require('@playwright/test');
const {durableReady,stored,showTools}=require('./reader-fixture.cjs');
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
  await durableReady(page);await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  const data=[sample(),sample({version:'2.0'}),sample({fixed:true}),sample({encrypted:true}),sample({oversizedToc:true}),sample({svg:'complex'}),sample({svg:'external'}),sample({svg:'raster'})];
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles(data.map((buffer,i)=>({name:'mau'+i+'.epub',mimeType:'application/epub+zip',buffer})));
  await expect(page.getByText(/ấn bản bố cục cố định/)).toBeVisible();
  await expect(page.getByText(/tài nguyên mã hóa\/DRM/)).toBeVisible();
  await expect(page.getByText(/mục lục vượt 4096 mục/)).toBeVisible();
  await expect(page.getByText(/SVG phức tạp cần renderer/)).toBeVisible();
  await expect(page.getByText(/liên kết không phải tài nguyên nội bộ/)).toBeVisible();
  for(const b of [data[0],data[1],data[7]]){
    const id=idOf(b);
    await expect.poll(()=>stored(page,'books',id)).not.toBeNull();
    const book=await stored(page,'books',id);
    expect([book.title,book.author,book.chapters,book.pct]).toEqual(['Sách EPUB kiểm thử','Tác giả thử',2,0]);
    expect(book.customCoverUrl).toMatch(/^data:image\/png/);
    const first=await stored(page,'chapters',id+':1'),second=await stored(page,'chapters',id+':2');
    expect(first.title).toBe('Mở đầu');expect(second.title).toBe('Tiếp theo');
    expect(first.preview).toBe(false);expect(content(first)).toContain('Tiếng Việt á');
    if(b===data[1]) expect(content(first)).toContain('Khoảng\u00a0trắng cũ');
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
    const ordinary=second.blocks.find(b=>b.runs?.some(r=>r.text==='Đích liên kết riêng'));
    expect(runs.find(r=>r.text==='Đến đoạn liên kết').link).toEqual({chapterIndex:2,anchor:{blockId:ordinary.id,offset:'Vị trí '.length}});
    expect(runs.find(r=>r.text==='Đích hỏng').link).toBeUndefined();
    expect(runs.find(r=>r.text==='Ngoài sách').link).toBeUndefined();
    expect(Object.values(first.footnotes)).toContain('Nội dung chú thích nguyên gốc.');
    expect(first.blocks.some(b=>b.type==='figure'&&b.alt==='Minh họa')).toBe(true);
    expect(first.blocks.find(b=>b.type==='table').rows).toEqual([['Ô A','Ô B']]);
    expect(await stored(page,'progress',id)).toBeNull();
    const raw=await source(page,id);
    if(b===data[7]) expect(raw.warnings).toContain('SVG bọc một ảnh raster được trình bày bằng ảnh gốc; giữ nguyên SVG trong nguồn.');
    expect(raw.sha).toBe(id.slice(6));expect(Buffer.from(raw.bytes)).toEqual(b);
    expect(raw.publication.toc[0].children[0].target).toEqual({path:'OPS/ch2.xhtml',fragment:'second'});
    const inner=raw.readingToc[0].children[0].children;
    const block=second.blocks.find(b=>b.runs?.some(r=>r.text==='Đích giữa đoạn'));
    expect(inner[0].target).toEqual({chapterIndex:2,anchor:{blockId:block.id,offset:'Tiền tố '.length}});
    expect(inner[1].target).toBeUndefined();
  }
  expect(network).toEqual([]);
  for(const b of data.slice(2,7)) expect(await stored(page,'books',idOf(b))).toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
  await expect.poll(()=>stored(page,'chapters',idOf(data[0])+':2')).not.toBeNull();
});

test('P5 EPUB: open imported book offline, open note and visit nested source anchor',async({page})=>{
  const data=sample(), id=idOf(data);
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  await durableReady(page);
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
  const link=reader.getByRole('link',{name:'Đến đoạn liên kết',exact:true});
  await expect(reader.getByRole('link',{name:'Ngoài sách'})).toHaveCount(0);
  await expect(reader.getByRole('link',{name:'Đích hỏng'})).toHaveCount(0);
  const prose=reader.locator('.reader-body-scroll');
  await link.scrollIntoViewIfNeeded();
  await prose.hover();
  await page.mouse.wheel(0,-80);
  await expect.poll(async()=> (await stored(page,'progress',id))?.curCh).toBe(1);
  await expect(link).toBeInViewport();
  await link.click();
  await expect(reader).toHaveAttribute('data-searching','true');
  await expect(reader.getByText('Đích liên kết riêng',{exact:true})).toBeInViewport();
  await expect.poll(async()=> (await stored(page,'progress',id))?.curCh).toBe(1);
  await reader.getByRole('button',{name:'Về câu cũ'}).click();
  await expect(reader).toHaveAttribute('data-searching','false');
  await expect(link).toBeInViewport();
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

test('P5 EPUB: opt into a local embedded font offline and safely fall back',async({page})=>{
  const data=sample({fonts:true}), id=idOf(data), requests=[];
  page.on('request',r=>{if(r.url().includes('keyv-test.invalid'))requests.push(r.url())});
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  await durableReady(page);
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'font.epub',mimeType:'application/epub+zip',buffer:data});
  await expect.poll(()=>stored(page,'chapters',id+':2')).not.toBeNull();
  if(process.env.KEYV_TEST_TRANSPORT!=='http') await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill('Sách EPUB kiểm thử');
  await page.locator('.smart-shelf-tile').filter({hasText:'Sách EPUB kiểm thử'}).click();
  await page.locator('[data-chapter-key="'+id+':1"]').click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  await expect(reader).not.toHaveAttribute('data-epub-font','loaded');
  await showTools(page);
  await reader.getByRole('button',{name:'Tùy chỉnh đọc',exact:true}).click();
  const select=reader.getByRole('combobox',{name:'Phông nhúng trong sách'});
  await expect(select).toHaveValue('');
  await select.selectOption('OPS/font.woff2');
  await expect(reader).toHaveAttribute('data-epub-font','loaded');
  expect(await reader.evaluate(el=>getComputedStyle(el).getPropertyValue('--reading-face'))).toContain('KeyVEPUB-');
  expect(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('KeyVEPUB-')&&f.status==='loaded'))).toBe(true);
  expect(await page.evaluate(id=>localStorage.getItem('keyv.reader.book.v1.'+id+'.epubFont'),id)).toBe('OPS/font.woff2');
  await select.selectOption('OPS/broken.woff2');
  await expect(reader).toHaveAttribute('data-epub-font','error');
  await expect(reader.getByText('Không nạp được phông nhúng. Đang dùng phông KeyV.')).toBeVisible();
  expect(await reader.evaluate(el=>getComputedStyle(el).getPropertyValue('--reading-face'))).not.toContain('KeyVEPUB-');
  await select.selectOption('');
  await expect(select).toHaveValue('');
  expect(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('KeyVEPUB-')))).toBe(false);
  expect(requests).toEqual([]);
});

test('P5 EPUB: skip duplicate cover and keep opening initial inline on phones',async({page})=>{
  const data=sample({frontMatter:true}), id=idOf(data);
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
  },id);
  await durableReady(page);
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
  const entry=i=>page.locator('[data-chapter-key="'+id+':'+i+'"]');
  await expect(entry(2)).toBeVisible();
  await expect(entry(1)).toHaveCount(0);
  await entry(2).click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  const heading=reader.locator('h2.epub-heading');
  const prose=reader.locator('p.epub-initial');
  for(const width of [1440,430,360]){
    await page.setViewportSize({width,height:width>760?900:691});
    await expect(heading).toHaveCSS('text-align','center');
    await expect(heading).toHaveText('TIẾP THEO');
    await expect(prose).toBeVisible();
    expect(await prose.evaluate(p=>{
      const first=getComputedStyle(p,'::first-letter');
      return first.cssFloat==='none' && parseFloat(first.fontSize)>parseFloat(getComputedStyle(p).fontSize)
        && p.getBoundingClientRect().top>=document.querySelector('h2.epub-heading').getBoundingClientRect().bottom;
    })).toBe(true);
  }
  await showTools(page);
  await reader.getByRole('button',{name:'Mục lục',exact:true}).click();
  const list=reader.getByRole('list',{name:'Mục lục gốc EPUB'});
  await expect(list).toBeVisible();
  await expect(list.locator('[aria-current]')).toHaveText('Tiếp theo');
  await expect(list).not.toContainText('Mở đầu');
  await expect(list).not.toContainText('Đến phần');
});

test('P5 EPUB: typography presets and structural recovery preserve book content',async({page},info)=>{
  const data=sample({structured:true}), id=idOf(data);
  await page.addInitScript(id=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
    localStorage.setItem('keyv.reader.style.v1.font','lora');
  },id);
  await durableReady(page);
  await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'structured.epub',mimeType:'application/epub+zip',buffer:data});
  await expect.poll(()=>stored(page,'chapters',id+':2')).not.toBeNull();
  const title=await stored(page,'chapters',id+':1'), chapter=await stored(page,'chapters',id+':2');
  expect(title.epubRole).toBe('titlepage');
  expect(chapter.epubRole).toBe('chapter');
  const scene=chapter.blocks.find(b=>b.runs?.some(r=>r.text==='* * *'));
  expect(scene.epubGapBefore).toBe(true);
  const prose=chapter.blocks.find(b=>b.runs?.some(r=>r.text==='Dòng tiếp theo.'));
  expect(prose.type).toBe('p');
  expect(content(chapter)).toContain('Chữ vẫn đầy đủ.\nDòng tiếp theo.');
  if(process.env.KEYV_TEST_TRANSPORT!=='http')await page.context().setOffline(true);
  await page.reload();
  await expect(page.locator('.home-actions button:enabled').first()).toBeVisible();
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill('Sách EPUB kiểm thử');
  await page.locator('.smart-shelf-tile').filter({hasText:'Sách EPUB kiểm thử'}).click();
  await page.locator('[data-chapter-key="'+id+':2"]').click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  await page.setViewportSize({width:430,height:691});
  await expect(reader.locator('.epub-scene')).toHaveText('* * *');
  await expect(reader.locator('p.epub-initial')).toContainText('Ngày đầu tiên');
  await showTools(page);
  // The scroll-mode return control shares the exit row, clear of the
  // first lines of prose. Keep the full touch surface for both.
  const exitBox=await reader.locator('.page-tools-exit').boundingBox();
  const backBox=await reader.locator('.page-tools-front-back').boundingBox();
  expect(backBox.y).toBeCloseTo(exitBox.y,0);
  expect(backBox.x).toBeGreaterThanOrEqual(exitBox.x+exitBox.width);
  expect(backBox.width).toBeGreaterThanOrEqual(44);
  await reader.getByRole('button',{name:'Tùy chỉnh đọc',exact:true}).click();
  await expect(reader).toHaveAttribute('data-edition','keyv');
  const band=reader.locator('[data-source-band] h2');
  await expect(band).toHaveCSS('background-color','rgb(52, 101, 171)');
  await expect(band).toHaveCSS('color','rgb(255, 255, 255)');
  const drop=reader.locator('[data-source-initial] p > span:first-child');
  await expect(drop).toHaveCSS('float','none');
  await reader.getByRole('button',{name:'Nguyên bản EPUB',exact:true}).click();
  await expect(reader).toHaveAttribute('data-edition','original');
  await expect(drop).toHaveCSS('float','left');
  await expect(drop).toHaveText('N');
  expect(await page.evaluate(id=>localStorage.getItem('keyv.reader.book.v1.'+id+'.edition'),id)).toBe('original');
  await reader.getByRole('button',{name:'KeyV',exact:true}).click();
  await expect(drop).toHaveCSS('float','none');
  const select=reader.getByRole('combobox',{name:'Phong cách theo sách'});
  await select.selectOption('classic');
  await expect(reader).toHaveAttribute('data-typography','classic');
  await expect(reader).toHaveAttribute('data-initial-style','accent');
  await expect(reader.locator('.epub-initial')).toBeVisible();
  expect(await reader.locator('.epub-initial').evaluate(p=>getComputedStyle(p,'::first-letter').color))
    .not.toBe(await reader.locator('.epub-initial').evaluate(p=>getComputedStyle(p).color));
  await expect.poll(()=>page.evaluate(id=>JSON.parse(localStorage.getItem('keyv.reader.book.v1.'+id+'.typography')).id,id)).toBe('classic');
  expect(await page.evaluate(()=>localStorage.getItem('keyv.reader.style.v1.font'))).toBe('lora');
  await select.selectOption('nonfiction');
  await expect(reader).toHaveAttribute('data-drop-cap','false');
  await expect(reader.locator('h2.epub-heading')).toHaveCSS('text-align','start');
  await select.selectOption('default');
  await expect(reader).toHaveAttribute('data-typography','default');
  await reader.getByRole('button',{name:'Đóng tùy chỉnh'}).click();
  await require('./reader-fixture.cjs').evidence(page,info,'epub-structure-430');
  await showTools(page);
  await reader.getByRole('button',{name:'Mục lục',exact:true}).click();
  const list=reader.getByRole('list',{name:'Mục lục gốc EPUB'});
  await expect(list.getByRole('button',{name:'Khép lại',exact:true})).toBeVisible();
  await list.getByRole('button',{name:'Khép lại',exact:true}).click();
  await expect(reader.getByText('Khép lại',{exact:true}).last()).toBeInViewport();
  expect(await stored(page,'chapters',id+':2')).toEqual(chapter);
});


test('P5 EPUB: publication credits and imported hard/soft boards keep the same reading geometry',async({page},info)=>{
  const data=sample({metadata:true}),id=idOf(data);
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await durableReady(page);
  await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
  await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'publication.epub',mimeType:'application/epub+zip',buffer:data});
  await expect.poll(()=>stored(page,'chapters',id+':1')).not.toBeNull();
  const chapter=await stored(page,'chapters',id+':1');
  await page.reload();
  await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
  await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill('Sách EPUB kiểm thử');
  await page.locator('.smart-shelf-tile').filter({hasText:'Sách EPUB kiểm thử'}).click();
  await page.locator('[data-chapter-key="'+id+':1"]').click();
  const reader=page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase','content');
  await page.setViewportSize({width:430,height:691});
  const credits=reader.locator('.reader-pages:not(.reader-turn-measure) .epub-credit');
  await expect(credits).toHaveCount(6);
  for(const p of await credits.all()){
    await expect(p).toHaveCSS('text-align','center');
    await expect(p).toHaveCSS('text-indent','0px');
  }
  await expect(reader.locator('.epub-title')).toHaveText('THÔNG TIN EBOOK');
  await expect(reader.locator('.epub-scene')).toHaveText('—★—');
  await showTools(page);
  const choose=async name=>{
    await reader.getByRole('button',{name:'Tùy chỉnh đọc',exact:true}).click();
    await reader.getByRole('button',{name:'Trang',exact:true}).click();
    await reader.getByRole('button',{name,exact:true}).click();
    await expect.poll(async()=> (await stored(page,'books',id)).bindingMode).toBe(name==='Bìa cứng'?'hardcover':'paperback');
    await reader.getByRole('button',{name:'Đóng tùy chỉnh'}).click();
  };
  const geometry=()=>reader.locator('.reader-pages:not(.reader-turn-measure)').boundingBox();
  const print=()=>reader.locator('.reader-case').evaluate(el=>{
    const s=getComputedStyle(el); return {border:s.borderTopWidth,color:s.borderTopColor,background:s.backgroundColor};
  });
  await choose('Bìa cứng');
  await expect(reader).toHaveClass(/binding-hardcover/);
  async function checkBoard(horizontal,vertical) {
    const board=await reader.locator('.reader-case').boundingBox();
    const paper=await reader.locator('.reader-right-page').boundingBox();
    expect(paper.x-board.x).toBeCloseTo(horizontal,1);
    expect(paper.y-board.y).toBeCloseTo(vertical,1);
    expect(board.width-paper.width).toBeCloseTo(2*horizontal,1);
    expect(board.height-paper.height).toBeCloseTo(2*vertical,1);
  }
  const hard=await print(),original=await geometry();
  await checkBoard(3,2);
  await require('./reader-fixture.cjs').evidence(page,info,'import-hardcover-430');
  await choose('Bìa mềm');
  await expect(reader).toHaveClass(/binding-paperback/);
  const soft=await print();
  await checkBoard(1,0);
  expect(parseFloat(hard.border)).toBeGreaterThan(parseFloat(soft.border));
  expect(hard.color).not.toBe(soft.color);
  expect(await geometry()).toEqual(original);
  await require('./reader-fixture.cjs').evidence(page,info,'import-paperback-430');
  expect(await stored(page,'chapters',id+':1')).toEqual(chapter);
});
