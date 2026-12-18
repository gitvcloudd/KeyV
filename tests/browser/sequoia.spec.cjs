const { test, expect } = require('@playwright/test');
const { ready, seed, resume, showTools } = require('./reader-fixture.cjs');

test.use({ reducedMotion: 'reduce', hasTouch: true });

for (const [width, height] of [[360, 635], [430, 691], [390, 844]]) {
  test('Điều hướng ở ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await ready(page);
    await page.evaluate(() => document.fonts.ready);
    const dock = page.locator('.mobile-bottom-dock');
    const box = await dock.boundingBox();
    const hero = await page.locator('.home-trial').boundingBox();
    expect(Math.abs(hero.y + hero.height - box.y)).toBeLessThan(2);
    const view = page.locator('#collection-viewport');
    await view.evaluate(el => el.scrollTop = el.clientHeight);
    await expect.poll(() => view.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    for (const i of [1, 2, 0, 2, 1, 0]) {
      const button = dock.locator('.dock-item-btn').nth(i);
      await button.tap();
      await expect(button).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('#library-shell')).toHaveAttribute('data-page', ['shelf', 'discover', 'sources'][i]);
      expect(await dock.boundingBox()).toEqual(box);
      await expect.poll(() => view.evaluate(el => el.scrollTop)).toBe(0);
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    }
  });
}
for (const [width, height] of [[430, 691], [1440, 900]]) {
  test('Cỡ chữ trên trang đọc ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seed(page);
    await resume(page);
    await showTools(page);
    await page.getByRole('button', { name: 'Tùy chỉnh đọc', exact: true }).first().click();
    const panel = page.locator('.reading-panel');
    const size = panel.locator('input[type=range]').first();
    await expect(size).toBeInViewport();
    const before = Number(await size.inputValue());
    await panel.locator('[aria-label="Tăng cỡ chữ"]').tap();
    await expect(size).toHaveValue(String(before + 2));
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });
}
