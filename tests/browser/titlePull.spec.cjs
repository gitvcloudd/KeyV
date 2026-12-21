const {test, expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
for(const phone of [false,true]) test('physical title follows '+(phone?'finger':'mouse')+' before release, cancel and repeat',async({page})=>{
  await page.setViewportSize(phone?{width:390,height:704}:{width:1440,height:900});
  await page.addInitScript(()=>{localStorage.setItem('keyv.animate','no');localStorage.setItem('keyv.reader.mode','auto')});
  page.on('pageerror',error=>{throw error});
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await page.waitForSelector('[data-phase=cover]');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('[data-phase=title]');
  if(phone) await require('./reader-fixture.cjs').passEndpaper(page);
  const shell=page.locator('.reader-book-shell'), box=await shell.boundingBox();
  const c=await page.context().newCDPSession(page);
  const x=box.x+box.width-18,y=box.y+box.height*.76;
  const touch=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
  const move=v=>phone?touch('touchMove',x-box.width*v):page.mouse.move(x-box.width*v,y);
  const up=()=>phone?touch('touchEnd'):page.mouse.up();
  const turn=shell.locator(':scope > .reader-paper-turn');
  for(const commit of [false,true]){
    if(phone) await touch('touchStart',x);
    else {await page.mouse.move(x,y);await page.mouse.down()}
    await move(.16);
    await move(.41);
    await expect(turn).toBeVisible();
    await expect(shell).toHaveAttribute('data-page-view','title');
    // One leaf has an unprinted reverse. The incoming text is on the desk.
    const back=turn.locator(phone ? '[data-face=base] .reader-turn-ink' : '[data-face=back] .reader-turn-ink');
    if(phone) await expect(turn.locator('[data-face=back] .reader-turn-ink')).toHaveCount(0);
    await expect(back).toContainText('Giới thiệu tác phẩm');
    await expect(back).toContainText('Từ trạm radar Hồng Ngạn');
    await expect.poll(async()=>Number(await turn.getAttribute('data-progress'))).toBeCloseTo(.41,1);
    await page.screenshot({path:test.info().outputPath(commit?'release.png':'cancel.png')});
    if(!commit){
      if(phone) await touch('touchCancel');
      else {await page.keyboard.press('Escape');await up()}
      await expect(turn).toHaveCount(0);
      await expect(shell).toHaveAttribute('data-page-view','title');
    } else {
      await up();
      await expect(shell).toHaveAttribute('data-page-view','content');
      await expect(shell.locator('.reader-paper-turn')).toHaveCount(0);
      await expect(shell.locator('.reader-pages')).toHaveAttribute('data-page-first','1');
      expect(await shell.boundingBox()).toEqual(box);
      await page.keyboard.press('ArrowLeft');
      await expect(shell).toHaveAttribute('data-page-view','title');
    }
  }
});
