const { test, expect } = require('@playwright/test');
const { ready, evidence } = require('./reader-fixture.cjs');

test.use({ hasTouch: false });

const slot = (page, id) => page.locator(`.tray-spine-btn[data-book-id="${id}"]`);
const pose = (page, id) => slot(page, id).locator('.shelf-book-pose');
const rail = page => page.getByRole('group', { name: 'Khay đọc nhanh' });

test('desktop shelf uses the same six book faces during selection and return', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await ready(page);
  const ids = ['tam-the-1', 'kiem-lai', 'frieren-01'];
  const getDepth = id => pose(page, id).locator('.cub-spine').evaluate(el =>
    parseFloat(getComputedStyle(el).width) / el.getBoundingClientRect().height);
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
  await page.evaluate(() => {
    window.shelfFlights = [];
    new MutationObserver(records => {
      for (const record of records) for (const copy of record.addedNodes) {
        if (!(copy instanceof HTMLElement) || !copy.matches('.flight-copy')) continue;
        window.shelfFlights.push({
          text: copy.textContent,
          faces: copy.querySelectorAll('.cuboid-solid-inner > span').length,
          inert: copy.inert,
        });
      }
    }).observe(document.body, { childList: true });
  });
  const flew = () => page.evaluate(() => window.shelfFlights.filter(flight =>
    flight.text.includes('Kiếm Lai') && flight.faces === 6 && flight.inert).length);
  await target.click();
  await expect(target).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(flew).toBe(1);
  await expect(page.locator('.flight-copy')).toHaveCount(0);
  await expect(page.locator('.lectern-resting-cuboid[data-book-id="kiem-lai"]')).toBeVisible();
  await evidence(page, info, 'shelf-selected-kiem-lai');
  await target.click();
  await expect(target).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(flew).toBe(2);
  await expect(page.locator('.flight-copy')).toHaveCount(0);
  await expect(model).toBeVisible();
  await expect(page.locator('.lectern-resting-cuboid')).toHaveCount(0);
});

test.describe('touch shelf', () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  test('horizontal swipe browses the tray without opening a book', async ({ page }, info) => {
    await ready(page);
    const tray = rail(page);
    await tray.scrollIntoViewIfNeeded();
    const maxScroll = await tray.evaluate(el => el.scrollWidth - el.clientWidth);
    expect(maxScroll).toBeGreaterThan(24);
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
    await expect.poll(() => tray.evaluate(el => el.scrollLeft)).toBeGreaterThan(maxScroll / 2);
    await expect(tray.locator('[aria-pressed="true"]')).toHaveAttribute('data-book-id', before);
    const frieren = slot(page, 'frieren-01');
    await frieren.tap();
    await expect(frieren).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.lectern-resting-cuboid[data-book-id="frieren-01"]')).toBeVisible();
    await expect(page.locator('.flight-copy')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await evidence(page, info, 'shelf-touch-frieren');
  });
});

test.describe('compact shelf with motion', () => {
  test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
  test('spines sit close together and lift on touch before selection', async ({ page }, info) => {
    await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
    await ready(page);
    const tray = rail(page);
    await tray.scrollIntoViewIfNeeded();
    const gaps = await tray.locator('.shelf-book-pose').evaluateAll(books => {
      const edges = books.map(book => {
        const front = book.querySelector('.cub-front').getBoundingClientRect();
        const spine = book.querySelector('.cub-spine').getBoundingClientRect();
        return { left: Math.min(front.left, spine.left), right: Math.max(front.right, spine.right) };
      });
      return edges.slice(1).map((edge, i) => edge.left - edges[i].right);
    });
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
    await expect(target).not.toHaveAttribute('data-touch-pressed', '');
    await expect(target).toHaveAttribute('aria-pressed', 'false');

    await target.tap();
    await expect(target).toHaveAttribute('aria-pressed', 'true');
    await expect(target).not.toHaveAttribute('data-touch-pressed', '');
    await expect(page.locator('.flight-copy')).toHaveCount(0);
    await expect(page.locator('.lectern-resting-cuboid[data-book-id="kiem-lai"]')).toBeVisible();
    await evidence(page, info, 'shelf-compact-seated');
  });
});
