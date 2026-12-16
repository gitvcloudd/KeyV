const { test, expect } = require('@playwright/test');
const { seed, progress } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

test('paged cover search can preview a result and return to the cover without saving', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.reader.mode', 'auto');
    localStorage.setItem('keyv.animate', 'no');
  });
  await seed(page, { progress: false });
  const before = await progress(page);
  await page.locator('.kv-hit[aria-label="Kiếm Lai"]').click();
  await expect(page.locator('.kv-info h1')).toHaveText('Kiếm Lai');
  await page.locator('.home-actions button').first().tap();

  const room = page.locator('[data-keyv-reader]');
  await expect(room).toHaveAttribute('data-phase', 'cover');
  await room.getByRole('button', { name: 'Mở công cụ', exact: true }).tap();
  await room.getByRole('button', { name: 'Mở tìm kiếm', exact: true }).tap();
  const dialog = room.locator('dialog.reader-navigator');
  await dialog.getByRole('searchbox').fill('Đọc đúng chương');
  await dialog.getByRole('button', { name: 'Tìm', exact: true }).press('Enter');
  await dialog.locator('[data-hit]').first().tap();
  await expect(room).toHaveAttribute('data-phase', 'content');
  await expect(room).toHaveAttribute('data-searching', 'true');
  await room.getByRole('button', { name: 'Về câu cũ', exact: true }).tap();
  await expect(room).toHaveAttribute('data-phase', 'cover');
  await expect(room).toHaveAttribute('data-searching', 'false');
  expect(await progress(page)).toEqual(before);
});
