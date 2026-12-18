const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
test.use({viewport:{width:1706,height:936},reducedMotion:'no-preference'});
async function enter(page) {
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await page.waitForSelector('[data-phase=cover]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-phase=title]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-phase=content]');
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
}
test('Aa shows the actual page while dragging, then restores controls',async({page})=>{
  await enter(page);
  await page.locator('.reading-open').click();
  const dialog=page.locator('dialog.reading-panel');
  const slider=dialog.getByRole('slider',{name:'Cỡ chữ',exact:true});
  const rect=await slider.boundingBox();
  const y=rect.y+rect.height/2;
  await page.mouse.move(rect.x+rect.width*.29,y);
  await page.mouse.down();
  await page.mouse.move(rect.x+rect.width*.58,y,{steps:8});
  await expect(dialog).toHaveAttribute('data-adjusting','true');
  await expect(slider).toBeVisible();
  await expect(dialog.locator('header')).toBeHidden();
  expect(Number(await slider.inputValue())).toBeGreaterThan(21);
  await page.mouse.up();
  await expect(dialog.locator('header')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});
test('automatic turn uses a common clock, interruption removes every effect',async({page})=>{
  await enter(page);
  const result=await page.evaluate(async()=>{
    const r=document.querySelector('[data-keyv-reader]');
    const snapshot=new Promise(resolve=>{
      const observer=new MutationObserver(()=>{
        const layer=r.querySelector('.reader-paper-turn');
        if(!layer)return;
        const active=layer.getAnimations({subtree:true}).filter(a=>a.effect.target.className.startsWith('reader-turn'));
        if (!active.length)return;
        observer.disconnect();
        resolve([active.length, new Set(active.map(a=>a.startTime)).size]);
      });
      observer.observe(r,{childList:true,subtree:true});
    });
    r.dispatchEvent(new WheelEvent('wheel',{deltaY:120,bubbles:true,cancelable:true}));
    return snapshot;
  });
  expect(result[0]).toBeGreaterThanOrEqual(6);
  expect(result[1]).toBe(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-first','1');
});

test('blank endpaper and long title scrolls without skipping into the chapter, then the stack moves',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await page.waitForSelector('[data-phase=cover]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-phase=title]');
  await expect(page.locator('.reader-endpaper .reader-colophon')).toBeEmpty();
  const intro=page.locator('.reader-right-page > .reader-title-page');
  await intro.evaluate(el=>{el.querySelector('h1').textContent='Lời giới thiệu nhiều dòng. '.repeat(600)});
  await intro.hover();
  await page.mouse.wheel(0,80000);
  await expect.poll(()=>intro.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  await page.waitForSelector('[data-phase=title]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-phase=content]');
  const thickness=()=>page.locator('.edge-read').evaluate(el=>el.getBoundingClientRect().width);
  expect(await thickness()).toBe(0);
  await page.keyboard.press('ArrowRight');
  await expect.poll(thickness).toBeGreaterThan(0);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(thickness).toBe(0);
});

