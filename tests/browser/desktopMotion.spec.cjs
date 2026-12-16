const { test, expect } = require('@playwright/test');
const { ready, transport, evidence } = require('./reader-fixture.cjs');

test.use({ isMobile: false, hasTouch: false, viewport: { width: 1280, height: 800 } });
test.beforeEach(({ page }) => {
  page.on('pageerror', error => { throw error; });
});

function settings(page) {
  const trigger = page.getByRole('button', { name: 'Không gian', exact: true });
  const panel = page.getByRole('dialog', { name: 'Không gian' });
  const toggle = panel.getByRole('switch', { name: 'Chuyển động nền' });
  return { trigger, panel, toggle };
}

test('desktop: keep the shelf and its controls separate from the one motion switch', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  await page.evaluate(() => document.fonts.ready);
  const { trigger, panel, toggle } = settings(page);
  const shelf = page.locator('.home-trial');
  const samples = [];
  for (const [width, height] of [[1440, 900], [2560, 1600]]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('.mobile-bottom-dock')).toBeHidden();
    await expect(page.locator('.center-nav-capsule')).toBeVisible();
    await expect(shelf.locator('.scenery, [role=switch]')).toHaveCount(0);
    await expect(shelf.getByRole('button', { name: /chuyển động nền/i })).toHaveCount(0);
    await expect(shelf.getByRole('slider', { name: 'Giờ ánh sáng' })).toBeVisible();
    await expect(shelf.locator('.desktop-weather-land-bar .landscape-trigger-pill')).toBeVisible();
    await expect(shelf.locator('.wayfinding-scroll-capsule')).toBeVisible();
    await expect(trigger).toBeInViewport({ ratio: 1 });
    const measure = () => page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const cover = rect('.kv-hit[aria-pressed=true]');
      const text = rect('.kv-info');
      const shelf = rect('.kv-rail');
      return {
        width: innerWidth, height: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth,
        coverWidth: cover.width, textGap: text.top - cover.bottom,
        shelfGap: text.top - shelf.bottom,
        shelfBottom: rect('.kv-plinth').bottom,
      };
    });
    const geometry = await measure();
    expect(geometry.overflow).toBe(0);
    expect(geometry.textGap).toBeGreaterThan(0);
    expect(geometry.shelfGap).toBeGreaterThan(0);
    expect(geometry.shelfBottom).toBeLessThanOrEqual(height);
    samples.push(geometry);
    await trigger.click();
    await expect(page.getByRole('switch', { name: 'Chuyển động nền' })).toHaveCount(1);
    await expect(toggle).toBeInViewport({ ratio: 1 });
    await expect(panel.getByRole('slider', {name:'Giờ ánh sáng'})).toBeVisible();
    await expect(toggle).toBeChecked();
    await expect(shelf.locator('.kv-volume:not([hidden]) .cub-spine').first(), 'reduce stops the idle shimmer').toHaveCount(1);
    expect(await shelf.locator('.kv-volume:not([hidden]) .cub-spine').first().evaluate(el=>getComputedStyle(el,'::after').animationName)).toBe('none');
    expect(await measure()).toEqual(geometry);
    if (width === 1440) await evidence(page, testInfo, 'desktop-appearance');
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  }
  await testInfo.attach('desktop-geometry', { body: JSON.stringify(samples), contentType: 'application/json' });
});

test('desktop: stopping the background halts real WebGL draws, including after reload', async ({ page }) => {
  // Count submissions to the actual canvas. A changing label or a fallback gradient is not enough.
  await page.addInitScript(() => {
    window.backgroundDraws = 0;
    const original = WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays = function (...args) {
      const result = original.apply(this, args);
      if (this.canvas.classList?.contains('three-plaster-stage')) window.backgroundDraws++;
      return result;
    };
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  const { trigger, panel, toggle } = settings(page);
  const draws = () => page.evaluate(() => window.backgroundDraws);
  const running = async () => {
    const start = await draws();
    await expect.poll(draws).toBeGreaterThan(start + 4);
  };
  const stopped = async () => {
    await expect(page.locator('canvas.three-plaster-stage.is-ready')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    // Allow a last still frame, then verify no more submissions over multiple paint opportunities.
    const [before, after] = await page.evaluate(async () => {
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      await frame();
      const start = await frame();
      const first = window.backgroundDraws;
      for (let i = 0; i < 4; i++) await frame();
      while ((await frame()) - start < 250) { /* at least 250 ms even on fast displays */ }
      return [first, window.backgroundDraws];
    });
    expect(before).toBeGreaterThan(0);
    expect(after).toBe(before);
  };
  await running();
  await trigger.click();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await stopped();
  await page.reload();
  await stopped();
  await trigger.click();
  await expect(toggle).not.toBeChecked();
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await page.keyboard.press('Escape');
  await running();
});
