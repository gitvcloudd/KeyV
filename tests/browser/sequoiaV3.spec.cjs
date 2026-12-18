const {test,expect}=require('@playwright/test');
const {ready,seed,resume,showTools}=require('./reader-fixture.cjs');
test.use({reducedMotion:'reduce',hasTouch:true});

for(const [width,height] of [[360,640],[430,691]]) {
  test('Chạm Hiển thị trong tủ sách, không kích hoạt thanh điều hướng '+width,async({page})=>{
    await page.setViewportSize({width,height});
    await ready(page);
    await page.locator('#library-archive-section').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    const options=page.locator('.options-trigger-btn');
    await expect(options).toBeInViewport({ratio:1});
    const {x,y,width:w,height:h}=await options.boundingBox();
    for (const xx of [x+w/2,x+6,x+w-6]) {
      await page.touchscreen.tap(xx,y+h/2);
      await expect(page.locator('.options-bezel-popover')).toBeVisible();
      await expect(page.locator('#library-shell')).toHaveAttribute('data-page','shelf');
      await page.keyboard.press('Escape');
      await expect(page.locator('.options-bezel-popover')).toBeHidden();
    }
  });
}

for(const [width,height] of [[1440,900],[2560,1600],[800,600]]) {
  test('Bảng đọc neo dưới, giữ khổ giấy '+width,async({page})=>{
    await page.setViewportSize({width,height});
    await seed(page);
    await resume(page);
    const paper=page.locator('.reader-right-page');
    const original=await paper.boundingBox();
    for(const name of ['Tùy chỉnh đọc','Mục lục']){
      await showTools(page);
      await page.getByRole('button',{name,exact:true}).first().click();
      const dialog=page.locator('dialog[open]');
      await expect(dialog).toBeVisible();
      const box=await dialog.boundingBox();
      expect(Math.abs(box.x+box.width/2-width/2)).toBeLessThan(1);
      expect(box.y).toBeGreaterThan(height*.19);
      expect(box.y+box.height).toBeLessThan(height);
      if(name==='Tùy chỉnh đọc'){
        for(const tab of ['Giao diện','Trang']){
          await dialog.getByRole('button',{name:tab,exact:true}).click();
          const grid=dialog.locator('.reading-options');
          expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
          expect(await grid.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
        }
      }
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      expect(await paper.boundingBox()).toEqual(original);
    }
  });
}

test('Hồ sơ phân biệt bản trích đọc và ấn bản không có chương',async({page})=>{
  await page.setViewportSize({width:360,height:640});
  await ready(page);
  await page.locator('.home-actions button').nth(1).tap();
  const book=page.getByRole('dialog',{name:'Hồ sơ ấn bản'});
  await expect(book.locator('[data-reader-entry]')).toHaveText('Đọc thử');
  await expect(book.locator('.listing-note')).toContainText('Không lưu tiến độ');
  await expect(book.locator('[data-reader-entry]')).toBeInViewport({ratio:1});
  await page.keyboard.press('Escape');
  await page.locator('.dock-item-btn').nth(1).tap();
  await page.getByRole('button',{name:/^Xem hồ sơ Đại Việt/}).tap();
  await expect(book.locator('[data-reader-entry]')).toHaveText('Xem bìa');
  await expect(book.locator('.listing-note')).toContainText('Chưa có nội dung');
});
