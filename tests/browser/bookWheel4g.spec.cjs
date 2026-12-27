const {test,expect}=require('@playwright/test');
const {ready,seed,resume}=require('./reader-fixture.cjs');
test.use({viewport:{width:1706,height:936},reducedMotion:'reduce'});
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'))});

test('4G.3: one spread per wheel gesture from cover through text and back',async({page})=>{
  await ready(page);
  await page.locator('.home-actions button').first().click();
  const room=page.locator('[data-keyv-reader]');
  const phase=name=>expect(room).toHaveAttribute('data-phase',name);
  const first=n=>expect(page.locator('.reader-pages')).toHaveAttribute('data-page-first',String(n));
  await phase('cover');
  await page.mouse.move(1190,460);
  const turn=async delta=>{
    await page.waitForTimeout(260);
    await page.mouse.wheel(0,delta);
  };
  await turn(100);
  await phase('title');
  await turn(100);
  await phase('content');
  await first(1);
  const box=await page.locator('.reader-case').boundingBox();
  const paper = await page.locator(".reader-right-page").boundingBox();
  // The default spread has hardcover boards extending 3px per side and 2px vertically.
  await expect(room).toHaveClass(/binding-hardcover/);
  expect(paper.x - box.x).toBeCloseTo(3,1);
  expect(paper.y - box.y).toBeCloseTo(2,1);
  expect(box.width - paper.width).toBeCloseTo(6,1);
  expect(box.height - paper.height).toBeCloseTo(4,1);
  expect(paper.width).toBeGreaterThan(1350);
  await expect(page.locator('.reader-focus-toggle')).toHaveCount(0);
  const arrow=page.locator('.reader-page-navigation button').last();
  await expect(arrow).toHaveCSS('opacity','0');
  await arrow.hover();
  await expect(arrow).toHaveCSS('opacity','1');
  await page.mouse.move(1100,410);
  await page.waitForTimeout(220);
  await room.evaluate(el=>{
    for (const deltaY of [9,10,11,120,114,70,36,15,6])
      el.dispatchEvent(new WheelEvent('wheel',{deltaY,bubbles:true,cancelable:true}));
  });
  await first(3);
  await page.waitForTimeout(300);
  await first(3);
  await turn(-100);
  await first(1);
  await turn(-100);
  await phase('title');
  await turn(-100);
  await phase('cover');
});

test('4G.3: preserve zoom, selected text and dialog scrolling on desktop',async({page})=>{
  await seed(page);
  await resume(page);
  const pages=page.locator('.reader-pages');
  await expect(pages).toBeVisible();
  const position=await pages.getAttribute('data-page-first');
  await pages.evaluate(el=>{
    const send=ctrlKey=>el.dispatchEvent(new WheelEvent('wheel',{deltaY:110,ctrlKey,bubbles:true,cancelable:true}));
    if(!send(true)) throw Error('zoom blocked');
    const selection=window.getSelection();
    selection.selectAllChildren(el);
    if(!send(false)) throw Error('selection ignored');
    selection.removeAllRanges();
  });
  for(const name of ['Mở tìm kiếm','Mở dấu trang']){
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.locator('dialog[open]')).toBeVisible();
    await page.mouse.move(850,490);
    await page.mouse.wheel(0,200);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(pages).toHaveAttribute('data-page-first',position);
  }
});
