const { test, expect } = require('@playwright/test');
const { ready } = require('./reader-fixture.cjs');

const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
const modal = page => page.getByRole('dialog');

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
});

test('4H: search, compose filters, discard draft and clear an empty result', async ({ page }) => {
  await button(page, 'Kho sách').click();
  const grid = page.locator('.inventory-item');
  await expect(grid).toHaveCount(6);
  const search = page.getByRole('textbox', { name: 'Tìm trong kho' });
  await search.fill('diem kien van');
  await expect(grid).toHaveCount(1);
  await expect(grid).toContainText('Kiến Văn Tiểu Lục');
  await button(page,'Xóa từ khóa').click();
  await expect(search).toBeFocused();
  const filter = button(page,'Lọc');
  await filter.click();
  await button(modal(page),'CBZ').click();
  await page.keyboard.press('Escape');
  await expect(filter).toBeFocused();
  await expect(grid).toHaveCount(6);
  await filter.click();
  for (const option of ['Lịch sử Việt Nam','KVB','Chưa lưu']) await button(modal(page),option).click();
  await button(modal(page),'Xem 1 ấn bản').click();
  await expect(grid).toHaveCount(1);
  await button(page,/^Lưu vào tủ Đại Việt/).click();
  await expect(grid).toHaveCount(0);
  await button(page,'Bỏ lọc Chưa lưu').click();
  await expect(button(page,/^Đã lưu Đại Việt/)).toHaveAttribute('aria-disabled','true');
  await search.fill('solaris');
  await button(page,'Xem tất cả sách').click();
  await expect(grid).toHaveCount(6);
  await button(page,'Sắp xếp').click();
  await button(modal(page),'Tên sách A–Z').click();
  const names = await page.locator('.inventory-item .edition-title').allTextContents();
  expect(names).toEqual([...names].sort((a,b) => a.localeCompare(b,'vi')));
});

test('4H: focus, Escape and local listing without downloaded chapters', async ({ page }) => {
  await button(page,'Kho sách').click();
  const book = button(page,/^Xem hồ sơ Đại Việt/);
  await book.click();
  await expect(button(modal(page),'Xem bìa')).toBeVisible();
  await expect(button(modal(page),'Lưu vào tủ')).toBeVisible();
  await expect(button(modal(page),'Đóng')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(modal(page).locator(':focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(book).toBeFocused();
  for (const name of ['Nhập nhanh','Hồ sơ','Tìm kiếm']) {
    const opener = button(page,name);
    await opener.click();
    await expect(modal(page).locator(':focus')).toHaveCount(1);
    if (name === 'Tìm kiếm') await expect(modal(page).getByRole('textbox')).toBeFocused();
    await expect(page.locator('#library-shell')).toHaveJSProperty('inert', true);
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await expect(page.locator('#library-shell')).toHaveJSProperty('inert', false);
  }
});

test('4H: keyboard picker, single drop and shelf shortcut', async ({ page }) => {
  await button(page,/^Nguồn/).click();
  const inputs = page.locator('.drop-hub input');
  await inputs.first().focus();
  await page.keyboard.press('Tab');
  await expect(inputs.nth(1)).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  const [picker] = await Promise.all([page.waitForEvent('filechooser'),page.keyboard.press('Enter')]);
  await picker.setFiles({name:'Thu-muc.txt',mimeType:'text/plain',buffer:Buffer.from('Một đoạn văn thử.')});
  await expect(page.getByText('Thu-muc.txt',{exact:true})).toBeVisible();
  await page.locator('.drop-hub').evaluate(hub => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File(['Đọc thử.'],'Tha-sach.txt',{type:'text/plain'}));
    hub.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer}));
  });
  await expect(page.getByText('Tha-sach.txt',{exact:true})).toBeVisible();
  await page.locator('summary').click();
  await expect(page.locator('.storage-details')).toContainText('32 hồ sơ sách');
  await button(page,/Truyện tranh/).click();
  await expect(page.getByRole('tab',{name:'Truyện tranh'})).toHaveAttribute('aria-selected','true');
  await expect(page.locator('.gallery-filter-header')).toBeInViewport();
});

for (const [width,height] of [[360,740],[390,844],[430,691]]) {
  test.describe('4H mobile ' + width, () => {
    test.use({ viewport:{width,height}, hasTouch:true, isMobile:true });
    test('two columns, visible controls and no horizontal overflow', async ({ page }) => {
      const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await button(page,'Kho sách').tap();
      const grid = page.locator('.inventory-grid');
      await expect(grid).toBeVisible();
      expect((await grid.boundingBox()).y).toBeLessThan(200);
      expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(2);
      await fits();
      await button(page,'Lọc').tap();
      await button(modal(page),'EPUB').tap();
      const apply = button(modal(page),'Xem 2 ấn bản');
      await expect(apply).toBeInViewport({ratio:1});
      await apply.tap();
      await expect(grid.locator('article')).toHaveCount(2);
      await button(page,/^Nguồn/).tap();
      await expect(page.locator('.drop-hub .pick-file').last()).toBeInViewport({ratio:1});
      await fits();
    });
  });
}
