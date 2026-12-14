const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
async function preview(page){
 await ready(page);await page.locator('.home-actions button').first().click();
 await page.locator('[data-phase=cover]').waitFor();await page.locator('.cover-hit').click();
 await page.locator('[data-phase=title]').waitFor();await page.keyboard.press('ArrowRight');
 await page.locator('[data-phase=content] .reader-pages[data-page-total]').waitFor();
}
test('R4 original HTML font list and paper-tinted glass',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.addInitScript(()=>localStorage.setItem('keyv.reader.mode','auto'));
 await preview(page);await page.getByRole('button',{name:'Tùy chỉnh đọc',exact:true}).click();
 const panel=page.locator('.reading-panel');
 expect(await panel.locator('[data-font-id]').evaluateAll(xs=>xs.map(x=>x.dataset.fontId))).toEqual([
  'literata','newsreader','sourceserif','lora','ebgaramond','crimson','alegreya','bitter','notoserif',
  'vollkorn','palatino','bevietnam','signika','plexmono','jetmono','georgia','times',
 ]);
 await expect(panel.getByRole('button',{name:'Phông khác',exact:true})).toHaveCount(0);
 const material=()=>panel.evaluate(p=>({base:getComputedStyle(p).getPropertyValue('--ui-surface'),filter:getComputedStyle(p).backdropFilter,border:getComputedStyle(p).borderTopColor}));
 const before=await material();expect(before.filter).toMatch(/blur\(/);
 await panel.getByRole('button',{name:'Giấy cũ',exact:true}).click();
 const tinted=await material();
 expect(tinted.base).not.toEqual(before.base);
 expect(tinted.filter).toEqual(before.filter);
 expect(tinted.border).toEqual(before.border);
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]});
 await expect(panel).toHaveCSS('backdrop-filter', 'none');
 await cdp.send('Emulation.setEmulatedMedia',{features:[]});
 for(const [label,family] of [['Gốc · Literata','Literata'],['Newsreader','Newsreader'],
  ['Source Serif','Source Serif 4'],['Noto Serif','Noto Serif'],['Lora','Lora']]){
  await panel.getByRole('button',{name:label,exact:true}).click();
  await expect.poll(()=>page.locator('.reader-prose').first().evaluate(p=>getComputedStyle(p).fontFamily)).toMatch(new RegExp('^"?'+family));
  const loaded=await page.evaluate(async family=>{for(const face of ['400','600','700','italic 400']){const result=await document.fonts.load(face+' 19px "'+family+'"','Tiếng Việt: đường, nghĩa, quyển sách');if(!result.length)return false;}return true},family);
  expect(loaded).toBe(true);
 }
 const unloaded=await panel.locator('[data-font-id]:has(i)').evaluateAll(async buttons=>{
  const failures=[];
  for(const button of buttons){
   const family=button.style.fontFamily.split(',')[0];
   const faces=await document.fonts.load('400 19px '+family,'Tiếng Việt: đường, nghĩa, quyển sách');
   if(!faces.length||faces.some(face=>face.status!=='loaded')) failures.push(family);
  }
  return failures;
 });
 expect(unloaded).toEqual([]);
});
for(const [width,height,pages] of [[1707,944,30],[390,670,57]]){
 test('R4 usable print area and capacity '+width+'x'+height,async({browser})=>{
  const c=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760,reducedMotion:'reduce'});
  try{const p=await c.newPage();await p.addInitScript(()=>localStorage.setItem('keyv.reader.mode','auto'));await preview(p);
   const metrics=await p.locator('.reader-body-scroll').evaluate(el=>{const box=el.closest('.reader-right-page').getBoundingClientRect(),style=getComputedStyle(el.querySelector('article'));return {width:box.width,height:box.height,pages:Number(el.dataset.pageTotal),size:style.fontSize,leading:style.lineHeight,margin:parseFloat(style.marginLeft)}});
   expect(metrics.size).toBe('19px');expect(metrics.leading).toBe('30.4px');expect(metrics.pages).toBeLessThan(pages);
   const paper=await p.locator('.reader-right-page').boundingBox();
   const edge=await p.locator('.edge-unread').boundingBox();
   expect(edge.x).toBeCloseTo(paper.x+paper.width, 0);
   if(width>760){
    expect(metrics.width).toBeGreaterThan(1350);expect(metrics.height).toBeGreaterThan(850);
    expect(edge.width/metrics.width).toBeCloseTo(.021, 2);
   } else {
    expect(metrics.width/metrics.height).toBeGreaterThan(.60);
    expect(metrics.height).toBeGreaterThan(610);expect(metrics.margin).toBeGreaterThanOrEqual(20);
    expect(edge.x+edge.width).toBeLessThanOrEqual(width);
   }
  }finally{await c.close()}
 });
}

