const { test, expect } = require('@playwright/test');
const { ready, transport, evidence } = require('./reader-fixture.cjs');

test.use({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 620 } });
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
});

test('mobile home: the selected cover stays proportional across browser-height changes', async ({ page }, testInfo) => {
  const book = page.getByRole('button', { name: 'Xứ Tuyết (Snow Country)', exact: true });
  if (await book.getAttribute('aria-pressed') !== 'true') await book.tap();
  await expect(page.locator('.home-trial h1')).toHaveText('Xứ Tuyết (Snow Country)');
  await page.evaluate(() => document.fonts.ready);
  const sizes = [[360, 620], [384, 662], [390, 690], [390, 691], [390, 844], [430, 691], [430, 932]];
  const measurements = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.tray-spine-btn')).toHaveCount(width === 430 ? 7 : 6);
    await expect(book).toHaveAttribute('aria-pressed', 'true');
    const metrics = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const cover = rect('.lectern-book-anchor');
      const ledge = rect('.crystal-glass-ledge');
      return {
        width: innerWidth, height: innerHeight, scrollY,
        overflow: document.documentElement.scrollWidth - innerWidth,
        cover: cover.width, tray: rect('.rail-spines-stage').height,
        clearance: rect('.mobile-bottom-dock').top - ledge.bottom,
        headerSpace: cover.top - rect('.top-nav-shell').bottom,
        captions: rect('.rail-caption').height,
        target: Math.min(...[...document.querySelectorAll('.home-actions button')].map(b => b.getBoundingClientRect().height)),
      };
    });
    measurements.push(metrics);
    expect(metrics.overflow).toBe(0);
    expect(metrics.scrollY).toBe(0);
    expect(metrics.cover).toBeGreaterThanOrEqual(106);
    expect(metrics.tray).toBeGreaterThanOrEqual(125);
    expect(metrics.clearance).toBeGreaterThanOrEqual(8);
    expect(metrics.headerSpace).toBeGreaterThan(0);
    expect(metrics.target).toBeGreaterThanOrEqual(44);
    expect(metrics.captions).toBeLessThan(28);
    if (width === 360 || (width === 430 && height === 691)) await evidence(page, testInfo, 'shelf-' + width);
  }
  const [shorter, taller] = measurements.filter(m => m.width === 390 && m.height <= 691);
  for (const key of ['cover', 'tray', 'clearance']) {
    expect(Math.abs(shorter[key] - taller[key])).toBeLessThan(1);
  }
  await testInfo.attach('shelf-measurements', { body: JSON.stringify(measurements), contentType: 'application/json' });

  // A smaller screen may scroll naturally rather than shrinking the cover again.
  await page.setViewportSize({ width: 320, height: 568 });
  const ledge = page.locator('.crystal-glass-ledge');
  await ledge.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  expect(await ledge.evaluate(el => el.getBoundingClientRect().bottom <=
    document.querySelector('.mobile-bottom-dock').getBoundingClientRect().top)).toBe(true);
  await expect(book).toHaveAttribute('aria-pressed', 'true');
});

test('appearance: motion defaults on, remembers explicit choices and respects the system', async ({ page }, testInfo) => {
  const theme = page.getByRole('button', { name: 'Không gian', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Tùy chỉnh Không gian Kính Toàn Cảnh' });
  const toggle = dialog.getByRole('switch', { name: 'Chuyển động nền' });
  const note = dialog.getByText(/Nền đang đứng yên/);
  const saved = () => page.evaluate(() => localStorage.getItem('keyv.animate'));
  await expect(page.locator('.home-trial .scenery, .home-trial [role="switch"]')).toHaveCount(0);
  await theme.tap();
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await expect(note).toBeVisible();
  expect(await saved()).toBeNull();
  await toggle.tap();
  await expect(toggle).not.toBeChecked();
  await expect(note).toBeHidden();
  expect(await saved()).toBe('no');
  await page.reload();
  await theme.tap();
  await expect(toggle).not.toBeChecked();
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  expect(await saved()).toBe('yes');
  await page.reload();
  await theme.tap();
  await expect(toggle).toBeChecked();
  await expect(note).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(note).toBeHidden();
  await evidence(page, testInfo, 'appearance-motion-on');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
