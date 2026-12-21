const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
for(const [width,height] of [[360,740],[980,1668],[1366,768]]) {
  test('slide reveals the actual first page under a held pull at '+width,async({browser},info)=>{
    const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<1200});
    try {
      await page.addInitScript(()=>{
        localStorage.setItem('keyv.animate','no');
        localStorage.setItem('keyv.reader.book.v1.tam-the-1.motion','slide');
      });
      await ready(page);
      await page.locator('.home-actions button').first().click();
      await page.waitForSelector('[data-phase=cover]');
      await page.keyboard.press('ArrowRight');
      await page.waitForSelector('[data-phase=title]');
  if(width<1200) await require('./reader-fixture.cjs').passEndpaper(page);
      const sheet=await page.locator('.reader-title-page:visible').first().boundingBox();
      const shell=page.locator('.reader-book-shell');
      const box=await shell.boundingBox();
      const x=sheet.x+sheet.width*.91,y=sheet.y+sheet.height*.55;
      const cdp=await page.context().newCDPSession(page);
      const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
      await touch('touchStart',x);
      await touch('touchMove',x-box.width*.36);
      await touch('touchMove',x-box.width*.6);
      const layer=shell.locator('.reader-paper-turn[data-motion=slide]');
      await expect(layer).toBeVisible();
      await page.screenshot({path:info.outputPath('held.jpg')});
      const clip=await layer.boundingBox();
      expect(clip.x).toBeCloseTo(box.x,0);
      const ink=await layer.locator('[data-face=base] .reader-turn-ink').first().boundingBox();
      expect(ink.x).toBeLessThan(box.x+box.width*.6);
      expect(ink.x).toBeGreaterThan(box.x);
      await touch('touchEnd');
      await page.waitForSelector('[data-phase=content]');
      await expect(layer).toHaveCount(0);
      await page.keyboard.press('ArrowLeft');
      await page.waitForSelector('[data-phase=title]');
    } finally {await page.close()}
  });
}

test('shelf bindings and volume labels leave the printed area clear', async({page})=>{
  await page.setViewportSize({width:360,height:740});
  await ready(page);
  await page.evaluate(()=>document.fonts.ready);
  const shelf=page.locator('.edition-grid').first();
  await expect(shelf.locator('.series-glass-badge').first()).toBeAttached();
  await expect(shelf.locator('.series-stack-wrap .series-glass-badge')).toHaveCount(0);
  const collisions=await shelf.locator('.book-face-front').evaluateAll(covers=>covers.flatMap(cover=>{
    const edge=cover.querySelector('.book-french-groove').getBoundingClientRect().right;
    return [...cover.querySelectorAll('text')].filter(t=>t.getBoundingClientRect().left<edge).map(t=>t.textContent);
  }));
  expect(collisions).toEqual([]);
  const frieren=shelf.locator('.book-face-front').filter({hasText:'Frieren'});
  await expect(frieren).toContainText('TẬP 01');
  await expect(frieren).not.toContainText('(Tập 01)');
});
