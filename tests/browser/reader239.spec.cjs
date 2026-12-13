const { test, expect } = require('@playwright/test');
const { seed, progress, visibleBlock, resume, evidence } = require('./reader-fixture.cjs');

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
});

for (const reduced of [false, true]) {
  test(reduced ? 'rotation-reduced: fold, rotate, exit and reload at saved block'
    : 'rotation-reopen: fold, rotate, reopen and reload at saved block', async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await seed(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await resume(page);
    await expect.poll(async () => (await progress(page)).pct).toBe(0);
    await page.locator('.reader-body-scroll').press('ArrowRight');
    await expect.poll(async () => (await progress(page)).location.blockId).not.toBe('p32');
    const saved = (await progress(page)).location.blockId;
    expect(saved).toBe('p34');
    await evidence(page, testInfo, '01-saved-p34');
    await page.getByRole('button', { name: 'Gập về bìa', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await page.setViewportSize({ width: 844, height: 390 });
    // Wait through hidden reflow and the 220 ms persistence debounce.
    await page.waitForTimeout(500);
    expect((await progress(page)).location.blockId).toBe(saved);
    await evidence(page, testInfo, '02-folded-landscape');
    if (!reduced) {
      await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
      await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
      await expect.poll(() => visibleBlock(page)).toBe(saved);
      await evidence(page, testInfo, '03-reopened-landscape');
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
    expect((await progress(page)).location.blockId).toBe(saved);
    await page.reload();
    await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
    await expect.poll(() => visibleBlock(page)).toBe(saved);
    await evidence(page, testInfo, '04-restored-p34');
    await testInfo.attach('reading-marker', { body: JSON.stringify({ saved, restored: await visibleBlock(page) }),
      contentType: 'application/json' });
  });
}

test('quick-exit: flush movement before debounce and exit during cover motion', async ({ page }, testInfo) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await resume(page);
  const fold = page.getByRole('button', { name: 'Gập về bìa', exact: true });
  await fold.click({ trial: true });
  await page.evaluate(() => {
    const timing = window.exitTiming = {};
    window.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') timing.start = performance.now();
      if (event.key === 'Escape') {
        timing.phase = document.querySelector('[data-keyv-reader]')?.dataset.phase;
        timing.escapeMs = performance.now() - timing.start;
      }
    }, true);
    window.addEventListener('keyv:flush-reader', () => {
      timing.flushMs = performance.now() - timing.start;
    }, { once: true });
  });
  await page.locator('.reader-body-scroll').press('ArrowRight');
  // Avoid spending the debounce window on a second actionability check.
  await fold.evaluate(button => button.click());
  await page.keyboard.press('Escape');
  const timing = await page.evaluate(() => window.exitTiming);
  await testInfo.attach('exit-timing', { body: JSON.stringify(timing), contentType: 'application/json' });
  expect(timing.phase).toBe('closing');
  expect(timing.flushMs).toBeGreaterThanOrEqual(0);
  expect(timing.flushMs).toBeLessThan(220);
  await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
  await expect.poll(async () => (await progress(page)).location.blockId).toBe('p34');
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await expect.poll(() => visibleBlock(page)).toBe('p34');
  await evidence(page, testInfo, 'quick-exit-restored');
});

test('dossier: chapter entry returns to the same dossier and focused chapter', async ({ page }, testInfo) => {
  await seed(page);
  await expect(page.locator('.home-actions')).toContainText('Đọc tiếp');
  await page.locator('.home-actions').getByRole('button', { name: 'Hồ sơ', exact: true }).click();
  const dossier = page.getByRole('dialog', { name: 'Hồ sơ ấn bản', exact: true });
  await expect(dossier.locator('h2')).toHaveText('Kiếm Lai');
  const chapter = page.locator('[data-chapter-key="kiem-lai:1"]');
  await chapter.click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await page.keyboard.press('Escape');
  await expect(dossier).toBeVisible();
  await expect(dossier.locator('h2')).toHaveText('Kiếm Lai');
  await expect(chapter).toBeFocused();
  await evidence(page, testInfo, 'restored-dossier');
});

for (const preview of [false, true]) {
  test(preview ? 'preview: reading synthetic sample preserves existing progress'
    : 'first-open: stop at cover and wait for the reader to open it', async ({ page }, testInfo) => {
    // Keep the cover animation, but leave continuous WebGL draws to desktopMotion.
    await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
    await seed(page, { progress: preview, preview });
    const previous = await progress(page);
    const button = page.locator('.tray-spine-btn[aria-label="Kiếm Lai"]');
    await expect(button).toBeVisible();
    if (await button.getAttribute('aria-pressed') !== 'true') await button.click();
    await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
    const actions = page.locator('.home-actions');
    await expect(actions.locator('button').first()).toBeEnabled();
    await actions.locator('button').first().click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await page.waitForTimeout(750);
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await evidence(page, testInfo, 'first-closed-cover');
    await page.getByRole('button', { name: 'Mở bìa sách →', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'title');
    await page.getByRole('button', { name: preview ? 'Đọc thử →' : 'Bắt đầu đọc →', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
    await page.locator('.reader-body-scroll').press('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
    if (preview) expect(await progress(page)).toEqual(previous);
    else await expect.poll(async () => (await progress(page))?.status).toBe('reading');
    await evidence(page, testInfo, 'returned-to-library');
  });
}
