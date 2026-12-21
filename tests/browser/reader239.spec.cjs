const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { showTools, seed, progress, resume, evidence, stored, BOOK } = require('./reader-fixture.cjs');

const flow = page => page.locator('.reader-pages');
const ranges = async page => JSON.parse(await flow(page).getAttribute('data-page-ranges'));

async function positionAt(page, offset) {
  const chapter = await stored(page, 'chapters', BOOK + ':1');
  for (const block of chapter.blocks) {
    if (offset < block.text.length) {
      return { chapterKey: chapter.key, contentRevision: chapter.revision, blockId: block.id, offset };
    }
    offset -= block.text.length;
  }
  throw new Error('Page start is outside the chapter');
}

async function containsPosition(page, offset) {
  await expect.poll(async () => {
    const visible = await ranges(page);
    return visible.some(range => range.from <= offset && offset < range.to);
  }).toBe(true);
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
});

for (const reduced of [false, true]) {
  test(reduced ? 'rotation-reduced: fold, rotate, exit and reload at saved block'
    : 'rotation-reopen: fold, rotate, reopen and reload at saved block', async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await seed(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await resume(page);
    await expect.poll(async () => (await progress(page)).pct).toBe(0);
    const from = (await ranges(page))[0].from;
    await page.locator('.reader-body-scroll').press('PageDown');
    await expect.poll(async () => (await ranges(page))[0].from).toBeGreaterThan(from);
    const offset = (await ranges(page))[0].from;
    const saved = await positionAt(page, offset);
    await expect.poll(async () => (await progress(page)).location).toEqual(saved);
    await evidence(page, testInfo, '01-saved-position');
    await page.keyboard.press('Alt+PageUp');
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await page.setViewportSize({ width: 844, height: 390 });
    // Wait through hidden reflow and the 220 ms persistence debounce.
    await page.waitForTimeout(500);
    expect((await progress(page)).location).toEqual(saved);
    await evidence(page, testInfo, '02-folded-landscape');
    if (!reduced) {
      await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
      await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
      await containsPosition(page, offset);
      await evidence(page, testInfo, '03-reopened-landscape');
      await showTools(page);
    }
    await exitReader(page);
    await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
    expect((await progress(page)).location).toEqual(saved);
    await page.reload();
    await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
    await containsPosition(page, offset);
    await evidence(page, testInfo, '04-restored-position');
    await testInfo.attach('reading-marker', { body: JSON.stringify({ saved, restored: (await progress(page)).location }),
      contentType: 'application/json' });
  });
}

test('quick-exit: flush a committed movement before debounce and exit from static cover', async ({ page }, testInfo) => {
  // Folding cancels an in-flight turn. Use an instant committed turn so this
  // case exercises the debounced write and not the animation cancellation.
  await page.addInitScript(() => localStorage.setItem('keyv.reader.book.v1.kiem-lai.motion', 'none'));
  await seed(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await resume(page);
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('aria-keyshortcuts', /Alt\+PageUp/);
  await page.evaluate(() => {
    const timing = window.exitTiming = {};
    window.addEventListener('keydown', event => {
      if (event.key === 'PageDown') timing.start = performance.now();
      if (event.altKey && event.key === 'PageUp') {
        timing.pageRanges = document.querySelector('.reader-pages')?.dataset.pageRanges;
      }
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
  const offset = JSON.parse(timing.pageRanges)[0].from;
  const saved = await positionAt(page, offset);
  expect(saved.blockId).not.toBe('p32');
  await expect.poll(async () => (await progress(page)).location).toEqual(saved);
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await containsPosition(page, offset);
  await evidence(page, testInfo, 'quick-exit-restored');
});

test('dossier: chapter entry returns to the same dossier and focused chapter', async ({ page }, testInfo) => {
  await seed(page);
  await expect(page.locator('.home-actions')).toContainText('Đọc tiếp');
  await page.locator('.home-actions').getByRole('button', { name: 'Hồ sơ ấn bản · Kiếm Lai', exact: true }).click();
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
    const button = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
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

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});
