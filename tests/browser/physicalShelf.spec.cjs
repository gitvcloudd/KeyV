const { test, expect } = require('@playwright/test');
const { ready, evidence } = require('./reader-fixture.cjs');

test.use({ hasTouch: false });

const slot = (page, id) => page.locator(`.kv-hit[data-book-id="${id}"]`);
const pose = (page, id) => slot(page, id).locator('..').locator('.kv-pose');
const rail = page => page.getByRole('group', { name: 'Kệ sách tương tác' });

test('desktop shelf uses the same six book faces during selection and return', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await ready(page);
  const ids = ['tam-the-1', 'kiem-lai', 'frieren-01'];
  const getDepth = id => pose(page, id).locator('.cub-spine').evaluate(el =>
    parseFloat(getComputedStyle(el).width) / parseFloat(getComputedStyle(el).height));
  for (const id of ids) {
    await expect(pose(page, id).locator('.cuboid-solid-inner > span')).toHaveCount(6);
    await expect(pose(page, id).locator('.spine-art')).toHaveCount(1);
  }
  const depths = await Promise.all(ids.map(getDepth));
  expect(depths[0]).toBeGreaterThan(depths[1]);
  expect(depths[1]).toBeGreaterThan(depths[2]);

  const target = slot(page, 'kiem-lai');
  const model = pose(page, 'kiem-lai');
  const still = await model.evaluate(el => getComputedStyle(el).transform);
  await target.hover();
  await expect.poll(() => model.evaluate(el => getComputedStyle(el).transform)).not.toBe(still);
  const initialModel = await model.elementHandle();
  await target.click();
  await expect(target).toHaveAttribute('aria-pressed', 'true');
  await expect(rail(page)).not.toHaveAttribute('data-moving','');
  await expect(page.locator('.kv-info h1')).toHaveText('Kiếm Lai');
  await expect(page.locator('.kv-hit[aria-pressed=true]')).toHaveCount(1);
  expect(await model.evaluate((el,original)=>el===original,initialModel)).toBe(true);
  await evidence(page, info, 'shelf-selected-kiem-lai');
  await target.click();
  const dossier = page.getByRole('dialog',{name:'Hồ sơ ấn bản'});
  await expect(dossier.locator('h2')).toHaveText('Kiếm Lai');
  await page.keyboard.press('Escape');
  await expect(dossier).toHaveCount(0);
  await slot(page,'tam-the-1').click();
  await expect(target).toHaveAttribute('aria-pressed', 'false');
  await expect(slot(page,'tam-the-1')).toHaveAttribute('aria-pressed','true');
  await expect(model).toBeVisible();
  expect(await model.evaluate((el,original)=>el===original,initialModel)).toBe(true);
});

test.describe('touch shelf', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  test('horizontal swipe browses the tray without opening a book', async ({ page }, info) => {
    await ready(page);
    const tray = rail(page);
    await tray.scrollIntoViewIfNeeded();
    const before = await tray.locator('[aria-pressed="true"]').getAttribute('data-book-id');
    const box = await tray.boundingBox();
    const session = await page.context().newCDPSession(page);
    const y = Math.round(box.y + box.height * .47);
    const right = Math.round(box.x + box.width - 35);
    const touch = (type, x) => session.send('Input.dispatchTouchEvent', {
      type, touchPoints: x === undefined ? [] : [{ x, y }],
    });
    await touch('touchStart', right);
    for (let i = 1; i <= 9; i++) await touch('touchMove', right - i * 27);
    await touch('touchEnd');
    await expect(tray.locator('[aria-pressed="true"]')).not.toHaveAttribute('data-book-id',before);
    await expect(tray.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(page.locator('[data-keyv-reader],[role=dialog]')).toHaveCount(0);
    const title = await tray.locator('[aria-pressed="true"]').getAttribute('aria-label');
    await expect(page.locator('.kv-info h1')).toHaveText(title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await evidence(page, info, 'shelf-touch-swipe');
  });
});

test.describe('compact shelf with motion', () => {
  test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
  test('spines sit close together and lift on touch before selection', async ({ page }, info) => {
    await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
    await ready(page);
    const tray = rail(page);
    await tray.scrollIntoViewIfNeeded();
    const gaps = await tray.locator('.kv-volume:not([hidden]) .kv-pose').evaluateAll(books => {
      const edges = books.map(book => {
        const front = book.querySelector('.cub-front').getBoundingClientRect();
        const spine = book.querySelector('.cub-spine').getBoundingClientRect();
        return { left: Math.min(front.left, spine.left), right: Math.max(front.right, spine.right) };
      });
      edges.sort((a,b)=>a.left-b.left);
      return edges.slice(1).map((edge, i) => edge.left - edges[i].right);
    });
    expect(gaps.length).toBeGreaterThanOrEqual(4);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(7);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(-4);
    await evidence(page, info, 'shelf-compact-before-press');

    const target = slot(page, 'kiem-lai');
    const model = pose(page, 'kiem-lai');
    const box = await target.boundingBox();
    const still = await model.evaluate(el => getComputedStyle(el).transform);
    const session = await page.context().newCDPSession(page);
    const touch = type => session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchStart' ? [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] : [],
    });
    await touch('touchStart');
    await expect.poll(() => model.evaluate(el => getComputedStyle(el).transform)).not.toBe(still);
    await expect(target).toHaveAttribute('aria-pressed', 'false');
    await touch('touchCancel');
    await expect(tray).not.toHaveAttribute('data-dragging', '');
    await expect(target).toHaveAttribute('aria-pressed', 'false');

    await target.tap();
    await expect(target).toHaveAttribute('aria-pressed', 'true');
    await expect(tray).not.toHaveAttribute('data-dragging', '');
    await expect(page.locator('.flight-copy')).toHaveCount(0);
    await expect(page.locator('.kv-info h1')).toHaveText('Kiếm Lai');
    await evidence(page, info, 'shelf-compact-seated');
  });
});
