const { test, expect } = require('@playwright/test');
const { seed, resume, progress } = require('./reader-fixture.cjs');
const button = (loc, name) => loc.getByRole('button', { name, exact: true });

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', colorScheme: 'dark' });
test('4G.1: Aa shows full named samples, preserves both tones and stays operable on short screens', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await page.evaluate(() => localStorage.setItem('keyv.reader.style.v1.paper', 'vintage'));
  await resume(page);
  const saved = await progress(page);
  const root = page.locator('[data-keyv-reader]');
  const panel = page.locator('dialog.reading-panel');
  const title = panel.getByRole('heading', { name: 'Chủ đề & Cài đặt' });
  const list = panel.locator('.reading-options');
  const selected = panel.locator('[data-paper-id][aria-pressed=true]');
  await button(page, 'Tùy chỉnh đọc').click();
  await expect(title).toBeVisible();
  await expect(button(panel, 'Sáng')).toHaveAttribute('aria-pressed', 'true');
  await expect(selected).toContainText('AaGiấy cũ');
  await expect(panel.locator('[data-font-id]')).toHaveCount(17);
  // The desktop sheet uses 55% of the viewport at this size.
  expect((await panel.boundingBox()).width).toBeCloseTo(page.viewportSize().width * .55, 0);
  const sample = await selected.boundingBox();
  expect(sample.width).toBeGreaterThanOrEqual(115);
  expect(sample.height).toBeGreaterThanOrEqual(72);
  expect((await button(panel, 'Gốc · Literata').boundingBox()).x).toBeGreaterThan(sample.x + sample.width);
  expect(await list.evaluate(e => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
  await button(panel, 'Tối').click();
  await button(panel, 'Đêm OLED').click();
  await button(panel, 'Tự động').click();
  await expect(root).toHaveAttribute('data-paper', 'night-oled');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).toHaveAttribute('data-paper', 'vintage');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveAttribute('data-paper', 'night-oled');
  await button(panel, 'Sáng').click();
  await expect(root).toHaveAttribute('data-paper', 'vintage');
  await button(panel, 'Trang').click();
  await expect(button(panel, 'Phân trang')).toHaveAttribute('aria-pressed','true');
  await button(panel, 'Cuộn dọc').click();
  const widthControl = panel.getByRole('slider', { name: 'Khổ sách' });
  const grip = page.locator('.reader-resize-grip[data-side="1"]');
  const initial = Number(await widthControl.inputValue());
  await widthControl.press('ArrowLeft');
  await expect(grip).toHaveAttribute('aria-valuenow', String(initial - 1));
  for (const name of ['Số cột', 'Số trang trên giấy', 'Hiệu ứng chuyển trang']) {
    await expect(panel.getByRole('group', { name })).toHaveCount(0);
  }
  await button(panel, 'Phân trang').click();
  await expect(panel.getByRole('group', { name: 'Số cột' })).toBeVisible();
  await button(panel, 'Cuộn dọc').click();
  await expect(widthControl).toHaveValue(String(initial - 1));
  await button(panel, 'Khổ tự động').click();
  await expect(grip).toHaveAttribute('aria-valuenow', String(initial));
  await button(panel, 'Giao diện').click();
  for (const [width, height] of [[390,844], [320,568], [568,320]]) {
    await page.setViewportSize({ width, height });
    await list.evaluate(e => { e.scrollTop = 0; });
    await expect(title).toBeInViewport({ ratio: 1 });
    expect(await list.evaluate(e => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
    const rect = await selected.boundingBox();
    if (width === 390) {
      expect(rect.width).toBeGreaterThanOrEqual(100);
      expect(rect.height).toBeGreaterThanOrEqual(64);
      await expect(button(panel, 'Gốc · Literata')).toBeInViewport({ ratio: 1 });
    }
    await list.evaluate(e => { e.scrollTop = e.scrollHeight; });
    await expect(panel.getByRole('slider', { name: 'Lề chữ', exact: true })).toBeInViewport({ ratio: 1 });
    await expect(title).toBeInViewport({ ratio: 1 });
  }
  await button(panel, 'Trang').click();
  await expect(widthControl).toHaveCount(0);
  await list.evaluate(e => { e.scrollTop = e.scrollHeight; });
  await panel.locator('.reading-page-preview').evaluate(el => el.scrollIntoView({ block: 'center' }));
  await expect(panel.locator('.reading-page-preview')).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');

  await expect(button(page, 'Tùy chỉnh đọc')).toBeFocused();
  expect(await progress(page)).toEqual(saved);
});
