const {test, expect} = require('@playwright/test');
const {ready} = require('./reader-fixture.cjs');
test.use({viewport:{width:1440,height:900}, reducedMotion:'reduce'});

async function overShelf(page) {
  const box = await page.locator('.kv-rail').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
}
const selected = p => p.locator('.kv-hit[aria-pressed=true]').getAttribute('data-book-id');
const scroll = p => p.evaluate(()=>scrollY);

test('Lăn dọc qua kệ theo cả hai chiều, lăn ngang và Shift để chọn sách',async ({page})=>{
  await ready(page);
  await overShelf(page);
  const first = await selected(page);
  await page.mouse.wheel(0,110);
  await expect.poll(()=>scroll(page)).toBeGreaterThan(0);
  expect(await selected(page)).toBe(first);
  await page.mouse.wheel(0,-110);
  await expect.poll(()=>scroll(page)).toBe(0);
  expect(await selected(page)).toBe(first);
  await page.mouse.wheel(110,0);
  await expect.poll(()=>selected(page)).not.toBe(first);
  await page.keyboard.down('Shift');
  await page.mouse.wheel(0,-110);
  await page.keyboard.up('Shift');
  await expect.poll(()=>selected(page)).toBe(first);
  expect(await scroll(page)).toBe(0);
});

test('Tùy chọn lăn để đổi sách được lưu và có thể tắt',async ({page})=>{
  await ready(page);
  const toggle=async (enabled)=>{
    await page.locator('.theme-nav-chip-btn').click();
    const choice=page.locator('.shelf-wheel-choice');
    await expect(choice).toHaveAttribute('aria-checked',String(!enabled));
    await choice.click();
    await expect(choice).toHaveAttribute('aria-checked',String(enabled));
    await expect.poll(()=>page.evaluate(()=>localStorage.getItem('keyv.shelf.wheel')))
      .toBe(enabled ? 'books' : 'page');
    await page.keyboard.press('Escape');
    await overShelf(page);
  };
  await toggle(true);
  await page.reload();
  // The initial shelf is already visible while the library is being loaded.
  // Wait for the selected book's read action and verify the restored preference.
  await expect(page.locator('.home-actions button').first()).toBeEnabled();
  expect(await page.evaluate(()=>localStorage.getItem('keyv.shelf.wheel'))).toBe('books');
  await page.locator('.kv-rail').hover();
  await overShelf(page);
  const first=await selected(page);
  await page.mouse.wheel(0,110);
  await expect.poll(()=>selected(page)).not.toBe(first);
  expect(await scroll(page)).toBe(0);
  await toggle(false);
  await page.mouse.wheel(0,110);
  await expect.poll(()=>scroll(page)).toBeGreaterThan(0);
});

test('Điều hướng và tìm kiếm',async ({page})=>{
  await ready(page);
  for(const width of [2048,1440,1121,980,761,430,360]){
    await page.setViewportSize({width,height:900});
    const rects=await page.locator('.top-nav-shell > *').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect()).filter(r=>r.width && r.y<70).map(r=>[r.x,r.right]));
    for(let i=0;i<rects.length;i++){
      expect(rects[i][0]).toBeGreaterThanOrEqual(i?rects[i-1][1]:0);
      expect(rects[i][1]).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({width:1440,height:900});
  await page.locator('.header-search').click();
  await expect(page.locator('input:focus')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('/');
  await expect(page.locator('input:focus')).toBeVisible();
});

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});
