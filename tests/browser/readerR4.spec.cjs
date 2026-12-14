const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
async function preview(page){
 await ready(page);await page.locator('.home-actions button').first().click();
 await page.locator('[data-phase=cover]').waitFor();await page.locator('.cover-hit').click();
 await page.locator('[data-phase=title]').waitFor();await page.keyboard.press('ArrowRight');
 await page.locator('[data-phase=content] .reader-pages[data-page-total]').waitFor();
}
test('R4 three bundled serif families work without local font probes, glass stays neutral across papers',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('keyv.reader.mode','auto'));
 await preview(page);await page.getByRole('button',{name:'Tùy chỉnh đọc',exact:true}).click();
 const panel=page.locator('.reading-panel');
 expect(await panel.locator('[data-font-id]').evaluateAll(xs=>xs.map(x=>x.dataset.fontId))).toEqual(['literata','notoserif','lora','georgia','times','palatino']);
 await expect(panel.getByRole('button',{name:'Phông khác',exact:true})).toHaveCount(0);
 const material=()=>panel.evaluate(p=>({base:getComputedStyle(p).getPropertyValue('--ui-surface'),filter:getComputedStyle(p).backdropFilter,border:getComputedStyle(p).borderTopColor}));
 const before=await material();expect(before.filter).toContain('24px');expect(before.base).toContain('bd');
 await panel.getByRole('button',{name:'Giấy cũ',exact:true}).click();expect(await material()).toEqual(before);
 for(const family of ['Literata','Noto Serif','Lora']){
  await panel.getByRole('button',{name:family,exact:true}).click();
  await expect.poll(()=>page.locator('.reader-prose').first().evaluate(p=>getComputedStyle(p).fontFamily)).toMatch(new RegExp('^"?'+family));
  const loaded=await page.evaluate(async family=>{for(const face of ['400','600','700','italic 400']){const result=await document.fonts.load(face+' 19px "'+family+'"','Tiếng Việt: đường, nghĩa, quyển sách');if(!result.length)return false;}return true},family);
  expect(loaded).toBe(true);
 }
});
for(const [width,height,pages] of [[1707,944,30],[390,670,52]]){
 test('R4 usable print area and capacity '+width+'x'+height,async({browser})=>{
  const c=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760,reducedMotion:'reduce'});
  try{const p=await c.newPage();await p.addInitScript(()=>localStorage.setItem('keyv.reader.mode','auto'));await preview(p);
   const metrics=await p.locator('.reader-body-scroll').evaluate(el=>{const box=el.closest('.reader-right-page').getBoundingClientRect(),style=getComputedStyle(el.querySelector('article'));return {width:box.width,height:box.height,pages:Number(el.dataset.pageTotal),size:style.fontSize,leading:style.lineHeight,margin:parseFloat(style.marginLeft)}});
   expect(metrics.size).toBe('19px');expect(metrics.leading).toBe('30.4px');expect(metrics.pages).toBeLessThan(pages);
   if(width>760){expect(metrics.width).toBeGreaterThan(1350);expect(metrics.height).toBeGreaterThan(850)}
   else{expect(metrics.height).toBeGreaterThan(650);expect(metrics.margin).toBeGreaterThanOrEqual(20)}
  }finally{await c.close()}
 });
}

