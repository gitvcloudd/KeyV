const { test, expect } = require('@playwright/test');
const { seed, resume, progress } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, reducedMotion: 'reduce' });
// Isolate reader interaction from the home scene's optional WebGL animation.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
});
const button = (loc, name) => loc.getByRole('button', { name, exact: true });
const group = (loc, name) => loc.getByRole('group', { name, exact: true });
const root = page => page.locator('[data-keyv-reader]');
const panel = page => page.locator('dialog.reading-panel');
const article = page => page.locator('.reader-prose');
const open = async page => {
  await button(page, 'Tùy chỉnh đọc').click();
  await expect(panel(page)).toBeVisible();
};
const resolve = page => page.evaluate(async () => {
  await document.fonts.ready;
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
});

test('4C: switch colour, spacing, weight, running text and folio without changing the reading mark', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode','scroll'));
  await seed(page);
  await resume(page);
  const mark = await progress(page);
  await expect(root(page)).toHaveAttribute('data-paper', 'crisp');
  await expect(page.locator('.reader-right-page')).toHaveCSS('background-color', 'rgb(252, 252, 252)');
  await expect(page.locator('.reader-mode')).toHaveCount(0);
  await open(page);
  await expect(panel(page).locator('[data-paper-id]')).toHaveCount(6);
  await button(panel(page), 'Thêm màu giấy').click();
  await expect(panel(page).locator('[data-paper-id]')).toHaveCount(9);
  const desk = () => root(page).evaluate(el => getComputedStyle(el).backgroundImage);
  const before = await desk();
  await button(panel(page), 'Tối').click();
  await expect(panel(page).locator('[data-paper-id]')).toHaveCount(6);
  await button(panel(page), 'Đêm than').click();
  await expect(page.locator('.reader-right-page')).toHaveCSS('background-color', 'rgb(19, 23, 32)');
  expect(await desk()).not.toEqual(before);
  await expect(root(page)).toHaveCSS('color-scheme', 'dark');
  await expect(panel(page)).toHaveCSS('color-scheme', 'dark');
  const spacing = panel(page).locator('.reading-adjust');
  for (const name of ['Cỡ chữ','Giãn dòng','Cách đoạn','Lề chữ'])
    await expect(spacing.getByRole('slider', { name, exact: true })).toBeVisible();
  await spacing.getByLabel('Cách đoạn').press('ArrowRight');
  await button(panel(page), '600').click();
  await button(panel(page), 'Trang').click();
  await button(panel(page), 'Căn đều').click();
  await button(panel(page), 'Giao diện').click();
  await panel(page).getByLabel('Cỡ chữ', { exact: true }).press('ArrowLeft');
  for (let i = 0; i < 4; i++) await panel(page).getByLabel('Giãn dòng').press('ArrowLeft');
  await expect(article(page)).toHaveCSS('font-size', '18px');
  await expect(article(page)).toHaveCSS('line-height', '25.2px');
  await expect(article(page)).toHaveCSS('font-weight', '600');
  await expect(article(page)).toHaveCSS('text-align', 'justify');
  await button(panel(page), 'Trang').click();
  await expect(group(panel(page), 'Số trang trên giấy')).toHaveCount(0);
  await button(panel(page), 'Phân trang').click();
  await expect(button(panel(page), '2 trang')).toHaveCount(0);
  await expect(button(panel(page), '1 trang')).toHaveCount(0);
  await button(panel(page), 'Trang phẳng').click();
  await button(group(panel(page), 'Tiêu đề chạy'), 'Đầu trang').click();
  await button(group(panel(page), 'Số trang trên giấy'), 'Chân trang').click();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Tùy chỉnh đọc')).toBeFocused();
  await expect(page.locator('.reader-case')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.reader-furniture[data-position=head]')).toContainText('Mốc kiểm tra');
  await expect(page.locator('.reader-furniture[data-position=foot] b')).toHaveText(/^\d+$/);
  const [head, text, foot] = await Promise.all(['[data-position=head]', '.reader-body-scroll',
    '[data-position=foot]'].map(s => page.locator('.reader-content-page ' + s).boundingBox()));
  expect(head.y + head.height).toBeLessThanOrEqual(text.y + .1);
  expect(text.y + text.height).toBeLessThanOrEqual(foot.y + .1);
  await open(page);
  await button(panel(page), 'Trang').click();
  await button(group(panel(page), 'Tiêu đề chạy'), 'Ẩn').click();
  await button(panel(page), 'Cuộn dọc').click();
  await expect(page.locator('.reader-furniture')).toHaveCount(0);
  await expect(article(page).locator('h1')).toContainText('Mốc kiểm tra');
  await button(panel(page), 'Phân trang').click();
  await button(panel(page), 'Đóng tùy chỉnh').click();
  await expect(root(page)).toHaveAttribute('data-paging', 'true');
  await expect(page.locator('.reader-furniture[data-position=foot] b')).toHaveCount(1);
  await resolve(page);
  expect(await progress(page)).toEqual(mark);
});

test('4C: user-selected fonts only, missing font fallback, delayed selection cannot win', async ({ page }) => {
  await page.addInitScript(() => {
    const load = FontFace.prototype.load;
    window.fontCalls = [];
    FontFace.prototype.load = function () {
      if (!this.family.includes('KeyV-')) return load.call(this);
      window.fontCalls.push(this.family);
      if (this.family.includes('georgia')) return Promise.reject(Error('not installed'));
      return new Promise(r => { window.finishFont = () => r(this); });
    };
  });
  await seed(page);
  await resume(page);
  await open(page);
  await expect(panel(page).locator('[data-font-id]')).toHaveCount(17);
  expect(await page.evaluate(() => window.fontCalls)).toHaveLength(0);
  await button(panel(page), 'Georgia').click();
  await expect(panel(page).getByRole('status')).toContainText('Đang dùng Literata');
  await page.keyboard.press('Escape');
  await expect(page.locator('.reader-status')).not.toContainText('Đang dùng Literata');
  await expect(page.locator('.reading-open')).toHaveAttribute('aria-description', /Đang dùng Literata/);
  await open(page);
  await button(panel(page), 'Palatino').click();
  await expect(panel(page).getByRole('status')).toContainText('Đang nạp');
  await button(panel(page), 'Noto Serif').click();
  await page.evaluate(() => window.finishFont());
  await resolve(page);
  expect(await article(page).evaluate(el => getComputedStyle(el).fontFamily)).toMatch(/^"?Noto Serif/);
  expect(await page.evaluate(() => window.fontCalls)).toHaveLength(2);
  await expect(panel(page).getByRole('status')).toHaveCount(0);
});

test('4C: chosen insets affect actual columns, keep saved width and survive narrow fallback', async ({ page }) => {
  await page.setViewportSize({ width: 1040, height: 760 });
  await seed(page);
  await resume(page);
  await page.locator('.reader-mode').selectOption('double');
  const shell = page.locator('.reader-book-shell');
  await expect(shell).toHaveAttribute('data-columns', '2');
  await page.locator('.reader-resize-grip[data-side="1"]').press('ArrowLeft');
  const width = () => page.evaluate(() => localStorage.getItem('keyv.reader.paperRatio.v2.double'));
  const saved = await width();
  expect(saved).toBeTruthy();
  await open(page);
  await panel(page).getByLabel('Lề chữ').press('End');
  await expect(shell).toHaveAttribute('data-columns', '1');
  await page.setViewportSize({ width: 390, height: 704 });
  await resolve(page);
  const actual = await article(page).evaluate(el => parseFloat(getComputedStyle(el).marginLeft));
  expect(actual).toBeLessThan(84);
  expect(await page.evaluate(() => localStorage.getItem('keyv.reader.style.v1.inset'))).toBe('84');
  await page.setViewportSize({ width: 1040, height: 760 });
  await button(panel(page), 'Lề tự động').click();
  await expect(shell).toHaveAttribute('data-columns', '2');
  expect(await width()).toEqual(saved);
});
