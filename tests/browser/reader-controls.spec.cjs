const { test, expect } = require('@playwright/test');
const { seed, stored, ready, progress, BOOK, transport } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

const shell = page => page.locator('.reader-book-shell');
const view = page => page.locator('.reader-body-scroll');
const select = page => page.getByRole('combobox', { name: 'Chế độ đọc' });
const handle = (page, side) => page.locator('.reader-resize-grip[data-side="' + side + '"]');
const button = (page, dir) => page.getByRole('button', { name: dir === 1 ? 'Trang sau' : 'Trang trước' });
const choice = page => page.evaluate(() => localStorage.getItem('keyv.reader.paperRatio'));

async function openPreview(page) {
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  await page.locator('.home-actions button').first().click();
  await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(select(page)).toBeVisible();
}

async function geometry(page) {
  return shell(page).evaluate(async el => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const cols = [...el.querySelector('.reader-page-flow').getClientRects()];
    const paper = el.getBoundingClientRect();
    const fold = el.querySelector('.reader-spine-fold').getBoundingClientRect();
    const prose = getComputedStyle(el.querySelector('.reader-prose'));
    return {
      width: paper.width, height: paper.height, center: paper.x + paper.width / 2,
      fold: fold.x + fold.width / 2, font: prose.fontSize,
      gutter: [fold.left, fold.right], columns: cols.slice(0, 2).map(c => [c.left, c.right, c.width]),
    };
  });
}

async function drag(page, side, delta) {
  const grip = handle(page, side);
  const box = await grip.boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + delta, y, { steps: 3 });
  await expect(button(page, 1)).toBeDisabled();
}

test('4B controls: symmetric paper, hysteresis, reset, keyboard and cancellation', async ({ page }, info) => {
  await openPreview(page);
  await expect(select(page)).toHaveValue('auto');
  await select(page).selectOption('scroll');
  await expect(page.locator('.reader-resize-grip')).toHaveCount(2);
  const initialScroll = await shell(page).boundingBox();
  await drag(page, -1, 46);
  await page.mouse.up();
  const scroll = await shell(page).boundingBox();
  expect(scroll.width).toBeCloseTo(initialScroll.width - 92, 0);
  expect(scroll.x * 2 + scroll.width).toBeCloseTo(1440, 1);
  await expect(page.locator('.reader-endpaper')).toBeHidden();
  await select(page).selectOption('auto');
  const proofs = [];
  for (const width of [1440, 2560]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 1480 });
    const base = await geometry(page);
    for (const side of [-1, 1]) {
      await drag(page, side, -64 * side);
      await page.mouse.up();
      const after = await geometry(page);
      expect(after.width).toBeCloseTo(base.width - 128, 0);
      expect(after.height).toBeCloseTo(base.height, 1);
      expect(after.center).toBeCloseTo(width / 2, 1);
      expect(after.fold).toBeCloseTo(after.center, 1);
      expect(after.font).toBe(base.font);
      expect(after.columns[0][2]).toBeCloseTo(after.columns[1][2], 1);
      expect(after.columns[0][1]).toBeLessThan(after.gutter[0]);
      expect(after.columns[1][0]).toBeGreaterThan(after.gutter[1]);
      proofs.push({ width, side, base, after });
      await handle(page, side).dblclick();
      expect((await geometry(page)).width).toBeCloseTo(base.width, 1);
      expect(await choice(page)).toBeNull();
    }
  }
  await info.attach('paper-metrics', { body: JSON.stringify(proofs), contentType: 'application/json' });
  await page.setViewportSize({ width: 1440, height: 900 });
  const before = await geometry(page);
  await drag(page, 1, -120);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  expect((await geometry(page)).width).toBeCloseTo(before.width, 1);
  await drag(page, -1, 70);
  await handle(page, -1).evaluate(el => {
    // Chromium's mouse pointerId is 1.
    if (el.hasPointerCapture(1)) el.releasePointerCapture(1);
  });
  await page.mouse.move(400, 130);
  await expect(button(page, 1)).toBeEnabled();
  await page.mouse.up();
  expect((await geometry(page)).width).toBeCloseTo(before.width, 1);
  await drag(page, -1, 65);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.mouse.up();
  await expect(page.locator('.reader-resize-grip')).toHaveCount(0);
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  expect(await choice(page)).toBeNull();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(shell(page)).toHaveAttribute('data-columns', '2');

  // In the band 771–835 px two columns can stay, but a single column
  // doesn't re-expand until both sides have room for another 24px of type.
  await drag(page, 1, Math.round((800 - before.width) / 2));
  await page.mouse.up();
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  await handle(page, 1).press('ArrowLeft');
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await handle(page, -1).press('ArrowLeft');
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await handle(page, -1).press('ArrowLeft');
  await handle(page, -1).press('ArrowLeft');
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  const saved = await choice(page);
  const manual = await geometry(page);
  await page.setViewportSize({ width: 384, height: 662 });
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  expect(await choice(page)).toBe(saved);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPreview(page);
  await expect(select(page)).toHaveValue('auto');
  expect((await geometry(page)).width).toBeCloseTo(manual.width, 1);
  await select(page).selectOption('scroll');
  expect((await shell(page).boundingBox()).width).toBeCloseTo(scroll.width, 1);
  await select(page).selectOption('auto');
  expect((await geometry(page)).width).toBeCloseTo(manual.width, 1);
});

test('4B controls: an exact chapter crossing does not silently hop over a removed neighbor', async ({ page }) => {
  await seed(page);
  const source = await stored(page, 'chapters', BOOK + ':1');
  const progressBefore = await progress(page);
  await page.evaluate(async ({ source, progressBefore, book }) => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    // The one-leaf fixture has no separate introduction.
    const tx = db.transaction(['chapters', 'progress','books'], 'readwrite');
    const books=tx.objectStore('books'),q=books.get(book);
    q.onsuccess=()=>books.put({...q.result,summary:''});
    for (const i of [1, 2, 3]) tx.objectStore('chapters').put({
      ...source, key: book + ':' + i, title: 'Đích ' + i, chapterIndex: i,
      blocks: [{ id: 'p32', type: 'p', text: 'Chỉ có một trang ' + i }],
    });
    tx.objectStore('chapters').put({ ...source, role: 'part', title: 'Phần', key: 'heading', blocks: [] });
    tx.objectStore('progress').put(progressBefore);
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = reject; });
    db.close();
  }, { source, progressBefore, book: BOOK });
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await select(page).selectOption('auto');
  await expect(view(page)).toHaveAttribute('data-page-total', '1');
  await button(page, 1).click();
  await expect(view(page).locator('h1')).toHaveText('Đích 2');
  await expect.poll(async () => (await progress(page)).location.chapterKey).toBe(BOOK + ':2');
  await button(page, -1).click();
  await expect(view(page).locator('h1')).toHaveText('Đích 1');
  await expect.poll(async () => (await progress(page)).location.chapterKey).toBe(BOOK + ':1');
  const saved = await progress(page);
  await page.evaluate(async key => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction('chapters', 'readwrite');
    tx.objectStore('chapters').delete(key);
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = reject; });
    db.close();
  }, BOOK + ':2');
  await button(page, 1).click();
  await expect(page.locator('.reader-status')).toContainText('Chương 2 chưa có trên thiết bị');
  await expect(view(page).locator('h1')).toHaveText('Đích 1');
  await expect(page.locator('.reader-prose')).toHaveCount(1);
  expect(await progress(page)).toEqual(saved);
});

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});
