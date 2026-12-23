const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, ready, transport } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

test('4B portrait paper leaves symmetric space and keeps settled text and controls', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  await page.locator('.home-actions').getByRole('button', { name: /Đọc thử/ }).click();
  const reader = page.locator('[data-keyv-reader]');
  await reader.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await require('./reader-fixture.cjs').passEndpaper(page);
  await page.keyboard.press('ArrowRight');
  const metrics = () => page.evaluate(() => {
    const shell = document.querySelector('.reader-book-shell');
    const box = shell.getBoundingClientRect();
    const paper = document.querySelector('.reader-right-page').getBoundingClientRect();
    const stage = document.querySelector('.reader-stage');
    const viewport = document.querySelector('.reader-body-scroll');
    const buttons = [...document.querySelectorAll('.reader-toolbar button,.reader-footer button')];
    return {
      outer: [paper.left, innerWidth - paper.right],
      stageInset: parseFloat(getComputedStyle(stage).paddingLeft),
      font: getComputedStyle(document.querySelector('.reader-prose')).fontSize,
      text: [viewport.clientWidth, viewport.clientHeight],
      width: box.width,
      readers: document.querySelectorAll('.reader-prose').length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      hitTargets: buttons.every(el => {
        const r = el.getBoundingClientRect();
        return r.width >= 44 && r.height >= 44 && r.x >= 0 && r.right <= innerWidth &&
          el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }),
    };
  });
  await showTools(page);
  const untouched = await metrics();
  await setReadingMode(page, 'single');
  const root = reader.locator('.reader-pages');
  await expect(root).toHaveAttribute('data-page-first', '1');
  const proof = [];
  for (const [width, height] of [[320, 568], [390, 844], [430, 691]]) {
    await page.setViewportSize({ width, height });
    await expect(root).toHaveAttribute('data-page-first', '1');
    const m = await metrics();
    expect(m.outer[0]).toBeCloseTo(Math.max(6, .018 * width), 1);
    expect(m.outer[1]).toBeCloseTo(Math.max(6, .018 * width), 1);
    expect(Math.abs(m.outer[0] - m.outer[1])).toBeLessThanOrEqual(1);
    expect(m.stageInset).toBeCloseTo(m.outer[0], 1);
    expect(m.font).toBe(untouched.font);
    expect(m.overflow).toBe(0);
    expect(m.readers).toBe(1);
    expect(m.hitTargets).toBe(true);
    proof.push({ width, height, ...m });
  }
  const beforeFold = await metrics();
  await reader.getByRole('button', { name: 'Tùy chỉnh đọc' }).click();
  await reader.getByRole('button', { name: 'Trang', exact: true }).click();
  await reader.getByRole('button', { name: 'Xem bìa', exact: true }).click();
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  await reader.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await expect(reader).toHaveAttribute('data-phase', 'content');
  await expect(root).toHaveAttribute('data-page-first', '1');
  expect((await metrics()).outer).toEqual(beforeFold.outer);
  await page.setViewportSize({ width: 390, height: 844 });
  await showTools(page);
  await setReadingMode(page, 'scroll');
  await expect(reader).toHaveAttribute('data-frame','flat');
  expect((await metrics()).outer).toEqual([0,0]);
  expect((await metrics()).overflow).toBe(0);
  await info.attach('portrait-paper-insets', {body: JSON.stringify(proof),contentType:'application/json'});
});
