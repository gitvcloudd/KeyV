const {test,expect}=require('@playwright/test');
const {ready,seed,resume}=require('./reader-fixture.cjs');

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});

test('Header blends without shifting and search replaces the palette',async({page})=>{
  await ready(page);
  const header=page.locator('.top-nav-shell');
  for(const theme of ['day','night']){
    await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
    const positions=()=>header.locator('button:visible').evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().left));
    const initial=await positions();
    for(const y of [36,140,0]){
      await page.evaluate(y=>scrollTo(0,y),y);
      await expect.poll(()=>header.evaluate(h=>Number(h.style.getPropertyValue('--bar-fill')))).toBe(Math.min(1,Math.round(y/108*40)/40));
      expect(await positions()).toEqual(initial);
    }
  }
  await page.locator('.theme-nav-chip-btn').click();
  await page.keyboard.press('/');
  await expect(page.locator('.top-theme-popover')).toHaveCount(0);
  await expect(page.locator('input:focus')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[aria-modal=true]')).toHaveCount(0);
});

for(const width of [1440,390]){
  for (const edge of ['head','foot']) test('Moving ink is registered to each leaf '+width+' '+edge,async({page})=>{
    await page.addInitScript(edge=>{
      for (const key of ['running','folio']) localStorage.setItem('keyv.reader.style.v1.'+key,edge);
    },edge);
    await page.setViewportSize({width,height:width===390?740:900});
    await seed(page);await resume(page);
    await page.evaluate(()=>{
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(...args){
        const a=animate.apply(this,args);
        if(this.closest('.reader-paper-turn'))(window.effects??=[]).push(a);
        return a;
      };
      new MutationObserver(()=>{
        if(!window.effects?.length||window.paused)return;
        window.paused=true;
        for(const a of window.effects){a.pause();a.currentTime=0}
      }).observe(document.body,{subtree:true,childList:true});
    });
    await page.keyboard.press('ArrowRight');
    await page.waitForFunction(()=>window.paused);
    const read=()=>page.evaluate(()=>{
      const pos=el=>[el.textContent,el.getBoundingClientRect().right,el.getBoundingClientRect().top];
      const row=document.querySelector('.reader-content-page > .reader-furniture');
      const front=document.querySelector('[data-face=front] .printed-row b');
      return {live:pos([...row.querySelectorAll('b')].at(-1)),front:pos(front),
        base:pos(document.querySelector('[data-face=base] .printed-row b')),
        back:document.querySelector('[data-face=back] .printed-row b')?.textContent,
        ghostHeader:document.querySelector('[data-face=back] .reader-verso-ghost .printed-row[data-position=head]')?.textContent,
        frontHeader:document.querySelector('[data-face=front] .printed-row[data-position=head]')?.textContent,
        z:getComputedStyle(row).zIndex};
    });
    const r=await read();
    expect(r.z).toBe('auto');
    expect(r.front[0]).toBe(r.live[0]);
    for(const i of [1,2])expect(Math.abs(r.front[i]-r.live[i])).toBeLessThan(1);
    expect(+r.base[0]).toBe(+r.live[0]+(width===390?1:2));
    if(width!==390)expect(+r.back).toBe(+r.live[0]+1);
    else expect(r.ghostHeader).toBe(r.frontHeader);
    await page.evaluate(()=>window.effects.forEach(a=>a.currentTime=a.effect.getTiming().duration*.55));
    if(process.env.KEYV_FRAME)await page.screenshot({path:process.env.KEYV_FRAME+width+edge+'.png'});
    await page.evaluate(()=>window.effects.forEach(a=>a.finish()));
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    const end=await page.locator('.reader-content-page > .reader-furniture b').last().evaluate(el=>[el.textContent,el.getBoundingClientRect().right,el.getBoundingClientRect().top]);
    expect(end[0]).toBe(r.base[0]);
    for(const i of [1,2])expect(Math.abs(end[i]-r.base[i])).toBeLessThan(1);
  });

  test('Sheets enter and dismiss on Escape '+width,async({page})=>{
    await page.setViewportSize({width,height:width===390?740:900});
    await ready(page);
    await page.locator('.home-actions button').first().click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase','cover');
    if(width===390)await page.locator('.page-tools-expand').click();
    for(const name of ['Tùy chỉnh đọc','Mục lục','Mở tìm kiếm']){
      const launcher=page.locator('.reader-portal button[aria-label="'+name+'"]:visible').first();
      await launcher.click();
      const sheet=page.locator('dialog[open]');
      await expect(sheet).toHaveCSS('animation-name','sheet-in');
      await sheet.evaluate(d=>new MutationObserver((rs,observer)=>{if(rs.some(r=>[...r.addedNodes].some(n=>n.matches?.('.reader-departure[inert]')))){window.hadExit=true;observer.disconnect()}}).observe(d.closest('.reader-portal'),{childList:true}));
      await page.keyboard.press('Escape');
      await expect(sheet).toHaveCount(0);
      expect(await page.evaluate(()=>{const result=window.hadExit;window.hadExit=false;return result})).toBe(true);
      await expect(launcher).toBeFocused();
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.reader-portal .reader-nav-open:visible').first().click();
    await expect(page.locator('dialog[open]')).toHaveCSS('animation-name','none');
  });
}

test('Cancel a lifted corner without committing another spread',async({page})=>{
  await seed(page);await resume(page);
  const paper=page.locator('.reader-content-page');
  const before=await paper.locator(':scope > .reader-furniture b').allTextContents();
  const box=await paper.boundingBox();
  const x=box.x+box.width-10, y=box.y+box.height*.75;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x-150,y,{steps:3});
  await expect(page.locator('.reader-paper-turn')).toHaveCount(1);
  await page.mouse.move(x-12,y);
  await page.mouse.up();
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  expect(await paper.locator(':scope > .reader-furniture b').allTextContents()).toEqual(before);
});
