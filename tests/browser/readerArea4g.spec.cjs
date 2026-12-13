const { test, expect } = require('@playwright/test');
const { seed, progress, BOOK } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

test('4G: a flat page gets the full phone area and tools never cover or reflow it', async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await page.evaluate(() => {
    localStorage.setItem('keyv.reader.mode', 'single');
    localStorage.setItem('keyv.reader.style.v1.frame', 'flat');
    localStorage.setItem('keyv.reader.style.v1.align', 'justify');
  });
  const mark = await progress(page);
  expect(mark.bookId).toBe(BOOK);
  expect(mark.pct).toBe(0);
  await page.locator('.home-actions').getByRole('button', { name: 'Đọc tiếp' }).click();
  const room = page.locator('[data-keyv-reader]');
  const body = page.locator('.reader-body-scroll');
  await expect(room).toHaveAttribute('data-phase', 'content');
  await expect(body).toHaveAttribute('data-page-first', /\d+/);
  const metrics = () => body.evaluate(async el => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const rect = el.getBoundingClientRect();
    const article = el.querySelector('article');
    const glyph = document.createRange();
    glyph.selectNodeContents(el.querySelector('[data-reader-block=p32]'));
    const box = glyph.getClientRects()[0];
    return {
      width: article.getBoundingClientRect().width, height: rect.height,
      font: getComputedStyle(article).fontSize, line: getComputedStyle(article).lineHeight,
      mark: [box.x, box.y], ranges: el.dataset.pageRanges, page: el.dataset.pageFirst,
      above: rect.y - document.querySelector('.reader-toolbar').getBoundingClientRect().bottom,
      below: document.querySelector('.reader-footer').getBoundingClientRect().top - rect.bottom,
    };
  });
  const evidence = [];
  for (const height of [844, 704]) {
    await page.setViewportSize({ width: 390, height });
    const before = await metrics();
    expect(before.width).toBeCloseTo(342, 0);
    expect(before.height).toBeCloseTo(height - 90, 0);
    expect([before.font, before.line]).toEqual(['19px', '33.25px']);
    expect(before.mark[0]).toBeGreaterThan(0);
    expect(before.mark[0]).toBeLessThan(390);
    expect(before.above).toBeGreaterThanOrEqual(0);
    expect(before.below).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('F2');
    await expect(room).toHaveAttribute('data-focused', 'true');
    expect(await metrics()).toEqual(before);
    await page.keyboard.press('F2');
    expect(await metrics()).toEqual(before);
    evidence.push(before);
  }
  expect(await progress(page)).toEqual(mark);
  await info.attach('flat-page-geometry', { body: JSON.stringify(evidence), contentType: 'application/json' });
});
