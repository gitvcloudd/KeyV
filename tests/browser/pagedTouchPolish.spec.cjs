const { test, expect } = require('@playwright/test');
const { ready } = require('./reader-fixture.cjs');

test.use({viewport: {width: 390, height: 704}, hasTouch: true, isMobile: true});

async function openPreview(page) {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.mode', 'auto');
    localStorage.setItem('keyv.reader.style.v1.folio', 'head');
  });
  await ready(page);
  await page.locator('.home-actions button').first().tap();
  const reader = page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  return reader;
}

test('the expand button keeps a readable fill and Aa tabs hold their frame', async ({page}) => {
  const reader = await openPreview(page);
  const toggle = reader.locator('.page-tools-expand');
  await toggle.tap();
  await toggle.tap();
  const resting = await toggle.evaluate(el => getComputedStyle(el).backgroundColor);
  await toggle.hover();
  expect(await toggle.evaluate(el => getComputedStyle(el).backgroundColor)).toBe(resting);
  expect(resting).not.toBe('rgba(0, 0, 0, 0)');
  await toggle.tap();
  await reader.getByRole('button', {name: 'Tùy chỉnh đọc'}).tap();
  const panel = reader.locator('dialog[open]');
  await panel.evaluate(p => Promise.all(p.getAnimations().map(a => a.finished)));
  const bounds = await panel.boundingBox();
  const header = await panel.locator('header').boundingBox();
  for (const label of ['Trang', 'Giao diện', 'Trang']) {
    await panel.getByRole('button', {name: label, exact: true}).tap();
    expect(await panel.boundingBox()).toEqual(bounds);
    expect(await panel.locator('header').boundingBox()).toEqual(header);
  }
});

test('short center movements stay on the sheet and the first folio lands at the live position', async ({page}) => {
  const reader = await openPreview(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: x === undefined ? [] : [{x, y}]
  });
  const swipe = async (target, x1, x2) => {
    const r = await target.boundingBox();
    const y = r.y + .46 * r.height;
    await touch('touchStart', r.x + x1 * r.width, y);
    for (let i = 1; i <= 5; i++) {
      await touch('touchMove', r.x + (x1 + (x2 - x1) * i / 5) * r.width, y);
    }
    await touch('touchEnd');
  };
  const cover = reader.locator('.cover-hit');
  await swipe(cover, .52, .46);
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  await swipe(cover, .92, .46);
  await expect(reader).toHaveAttribute('data-phase', 'title');
  await require('./reader-fixture.cjs').passEndpaper(page);
  const title = reader.locator('.reader-title-page');
  await swipe(title, .52, .46);
  await expect(reader).toHaveAttribute('data-phase', 'title');

  await page.keyboard.press('ArrowRight');
  const layer = reader.locator('.reader-paper-turn');
  const base = layer.locator('[data-face=base] .reader-furniture b').first();
  await expect(base).toHaveText('1');
  const paint = await base.evaluate(el => {
    const animations = el.closest('.reader-paper-turn').getAnimations({subtree: true});
    const rect = el.getBoundingClientRect();
    return {x: rect.x, y: rect.y, duration: animations[0]?.effect.getTiming().duration};
  });
  expect(paint.duration).toBe(420);
  await expect(layer).toHaveCount(0);
  const live = reader.locator('.reader-content-page > .reader-furniture b').first();
  await expect(live).toHaveText('1');
  const box = await live.boundingBox();
  expect(Math.abs(box.x - paint.x)).toBeLessThan(1);
  expect(Math.abs(box.y - paint.y)).toBeLessThan(1);
  const body = reader.locator('.reader-content-page .reader-pages').first();
  await swipe(body, .52, .46);
  await expect(body).toHaveAttribute('data-page-first', '1');
  await expect(layer).toHaveCount(0);
});
