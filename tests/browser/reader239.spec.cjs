const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { showTools, seed, progress, visibleBlock, resume, evidence } = require('./reader-fixture.cjs');

// A cropped line may still own a 24px layout box after rotation. Check
// the first complete line within the actual reading clip instead.
async function firstReadableBlock(page) {
  return page.locator('.reader-body-scroll').evaluate(root => {
    const box = root.getBoundingClientRect();
    const [inset = 0] = root.style.clipPath.match(/[.\d]+/g)?.map(Number) || [];
    const range = document.createRange();
    for (const block of root.querySelectorAll('[data-reader-block]')) {
      if (block.getBoundingClientRect().bottom <= box.top) continue;
      for (const p of block.querySelectorAll('p')) {
        range.selectNodeContents(p);
        if ([...range.getClientRects()].some(r => r.width && r.top >= box.top + inset && r.bottom <= box.bottom))
          return block.dataset.readerBlock;
      }
    }
  });
}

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
    await page.locator('.reader-body-scroll').press('PageDown');
    await expect.poll(async () => (await progress(page)).location.blockId).not.toBe('p32');
    const saved = (await progress(page)).location.blockId;
    expect(saved).toBe('p35');
    await evidence(page, testInfo, '01-saved-p35');
    await page.keyboard.press('Alt+PageUp');
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await page.setViewportSize({ width: 844, height: 390 });
    // Wait through hidden reflow and the 220 ms persistence debounce.
    await page.waitForTimeout(500);
    expect((await progress(page)).location.blockId).toBe(saved);
    await evidence(page, testInfo, '02-folded-landscape');
    if (!reduced) {
      await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
      await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
      await expect.poll(() => firstReadableBlock(page)).toBe(saved);
      await evidence(page, testInfo, '03-reopened-landscape');
      await showTools(page);
    }
    await exitReader(page);
    await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
    expect((await progress(page)).location.blockId).toBe(saved);
    await page.reload();
    await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
    await expect.poll(() => visibleBlock(page)).toBe(saved);
    await evidence(page, testInfo, '04-restored-p35');
    await testInfo.attach('reading-marker', { body: JSON.stringify({ saved, restored: await visibleBlock(page) }),
      contentType: 'application/json' });
  });
}

test('quick-exit: flush movement before debounce and exit from static cover', async ({ page }, testInfo) => {
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await resume(page);
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('aria-keyshortcuts', /Alt\+PageUp/);
  await page.evaluate(() => {
    const timing = window.exitTiming = {};
    window.addEventListener('keydown', event => {
      if (event.key === 'PageDown') timing.start = performance.now();
    }, true);
    window.addEventListener('click', event => {
      if (event.target.closest('[aria-label="Thoát phòng đọc"]')) {
        timing.phase = document.querySelector('[data-keyv-reader]')?.dataset.phase;
        timing.exitMs = performance.now() - timing.start;
      }
    }, true);
    window.addEventListener('keyv:flush-reader', () => {
      timing.flushMs = performance.now() - timing.start;
    }, { once: true });
  });
  await page.locator('.reader-body-scroll').press('PageDown');
  await page.keyboard.press('Alt+PageUp');
  await page.getByRole('button', { name: 'Thoát phòng đọc', exact: true }).evaluate(button => button.click());
  const timing = await page.evaluate(() => window.exitTiming);
  await testInfo.attach('exit-timing', { body: JSON.stringify(timing), contentType: 'application/json' });
  expect(timing.phase).toBe('cover');
  expect(timing.flushMs).toBeGreaterThanOrEqual(0);
  expect(timing.flushMs).toBeLessThan(220);
  await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
  await expect.poll(async () => (await progress(page)).location.blockId).toBe('p35');
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await expect.poll(() => visibleBlock(page)).toBe('p35');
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
  await exitReader(page);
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
    await page.getByRole('button', { name: 'Chạm bìa để mở', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'title');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    await page.locator('.reader-body-scroll').press('ArrowRight');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    await exitReader(page);
    await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
    if (preview) expect(await progress(page)).toEqual(previous);
    else await expect.poll(async () => (await progress(page))?.status).toBe('reading');
    await evidence(page, testInfo, 'returned-to-library');
  });
}
