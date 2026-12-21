const { test, expect } = require('@playwright/test');
const { ready } = require('./reader-fixture.cjs');

test.use({viewport: {width: 390, height: 704}, hasTouch: true, isMobile: true});

async function open(page) {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.mode', 'auto');
  });
  await ready(page);
  await page.locator('.home-actions button').first().tap();
  const reader = page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  return reader;
}

test('auto paper remembers a swatch per system tone and keeps manual overrides', async ({page}) => {
  await page.emulateMedia({colorScheme: 'light'});
  await page.clock.setFixedTime(new Date('2026-12-16T12:00:00+07:00'));
  const reader = await open(page);
  await reader.getByRole('button', {name: 'Mở công cụ', exact: true}).tap();
  await reader.getByRole('button', {name: 'Tùy chỉnh đọc'}).tap();
  const panel = reader.locator('dialog[open]');
  await panel.getByRole('button', {name: 'Yên tĩnh', exact: true}).tap();
  await expect(panel.getByRole('button', {name: 'Tự động', exact: true})).toHaveAttribute('aria-pressed', 'true');
  await expect(reader).toHaveAttribute('data-paper', 'quiet');
  await page.emulateMedia({colorScheme: 'dark'});
  // The shelf uses local time. Only the automatic reader paper follows the OS.
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'day');
  await expect(reader).toHaveAttribute('data-dark-paper', 'true');
  await panel.getByRole('button', {name: 'Đêm ấm', exact: true}).tap();
  await expect(reader).toHaveAttribute('data-paper', 'night-warm');
  await page.emulateMedia({colorScheme: 'light'});
  await expect(reader).toHaveAttribute('data-paper', 'quiet');
  await page.emulateMedia({colorScheme: 'dark'});
  await expect(reader).toHaveAttribute('data-paper', 'night-warm');
  await panel.getByRole('button', {name: 'Sáng', exact: true}).tap();
  await expect(reader).toHaveAttribute('data-paper', 'quiet');
  await page.reload();
  await page.locator('.home-actions button').first().tap();
  await expect(reader).toHaveAttribute('data-paper', 'quiet');
});

test('edge is wider and upper and lower pulls lift differently', async ({page}, info) => {
  const reader = await open(page);
  await page.keyboard.press('ArrowRight');
  await expect(reader).toHaveAttribute('data-phase', 'title');
  await require('./reader-fixture.cjs').passEndpaper(page);
  await page.keyboard.press('ArrowRight');
  await expect(reader).toHaveAttribute('data-phase', 'content');
  const layer = reader.locator('.reader-paper-turn');
  await expect(layer).toHaveCount(0);
  const paper = reader.locator('.reader-content-page');
  const r = await paper.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: x === undefined ? [] : [{x, y}]});
  const angles = [];
  for (const [name, start, end, height] of [
    ['upper-forward', .83, .49, .24], ['lower-forward', .83, .49, .75], ['upper-back', .17, .51, .24],
  ]) {
    const y = r.y + height * r.height;
    await touch('touchStart', r.x + start * r.width, y);
    for(let i = 1; i <= 5; i++) await touch('touchMove', r.x + (start + (end - start) * i / 5) * r.width, y);
    const direction = end < start ? '1' : '-1';
    await expect(layer).toHaveAttribute('data-direction', direction);
    await expect.poll(async () => Number(await layer.getAttribute('data-progress'))).toBeGreaterThan(.29);
    const angle = await layer.locator('.reader-turn-mask').evaluate(el => {
      const m = new DOMMatrix(getComputedStyle(el).transform);
      return Math.atan2(m.b, m.a);
    });
    angles.push(angle);
    await page.screenshot({path: info.outputPath(name + '.jpg')});
    await touch('touchCancel');
    await expect(layer).toHaveCount(0);
  }
  // The crease stays below the centre on both passes. The grip controls its slope.
  expect(angles[0]).toBeGreaterThan(.055);
  expect(angles[1]).toBeGreaterThan(angles[0]);
  expect(angles[1]).toBeGreaterThan(.055);
  expect(angles[2]).toBeGreaterThan(.055);
});
