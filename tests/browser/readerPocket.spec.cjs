const { test, expect } = require('@playwright/test');
const { seed, resume, progress, showTools } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 384, height: 662 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

test('phone tools keep paper and marker, expose search directly and return focus to Aa', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await resume(page);
  const saved = await progress(page);
  const root = page.locator('[data-keyv-reader]');
  const paper = root.locator('.reader-right-page');
  await showTools(page);
  const dock = root.locator('.reader-page-tools');
  const book = await paper.boundingBox();
  const buttons = ['Mục lục', 'Tùy chỉnh đọc', 'Mở tìm kiếm']
    .map(name => dock.getByRole('button', { name, exact: true }));
  const boxes = await Promise.all(buttons.map(b => b.boundingBox()));
  for (const box of boxes) expect(box.height).toBeGreaterThanOrEqual(44);
  for (const box of boxes) expect(box.width).toBeGreaterThanOrEqual(44);
  for (const button of buttons) {
    await expect(button).toBeInViewport({ratio:1});
    await button.tap({trial:true});
  }
  await buttons[1].tap();
  const settings = page.locator('dialog.reading-panel');
  await expect(settings).toHaveCSS('backdrop-filter', 'none');
  await expect(settings).toHaveCSS('border-radius', '26px');
  await expect(settings.getByRole('slider', { name: 'Khổ sách', exact: true })).toHaveCount(0);
  await settings.getByRole('button', { name: 'Trang', exact: true }).tap();
  await expect(settings.getByRole('group', { name: 'Căn chữ', exact: true })).toBeVisible();
  await settings.getByRole('button', { name: 'Đóng tùy chỉnh' }).tap();
  await expect(buttons[1]).toBeFocused();
  expect(await paper.boundingBox()).toEqual(book);
  await buttons[2].tap();
  await expect(page.locator('dialog.reader-navigator')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(buttons[2]).toBeFocused();
  await page.keyboard.press('F2');
  await expect(dock).toBeHidden();
  expect(await paper.boundingBox()).toEqual(book);
  await showTools(page);
  expect(await progress(page)).toEqual(saved);
});
