const { test, expect } = require('@playwright/test');
const { seed, progress, BOOK } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

test('4G: a flat page gets the full phone area and toggling overlays never reflows it', async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await page.evaluate(() => {
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'single');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.frame', 'flat');
    localStorage.setItem('keyv.reader.style.v1.align', 'justify');
    localStorage.setItem('keyv.reader.style.v1.running', 'off');
    localStorage.setItem('keyv.reader.style.v1.folio', 'off');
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
      paper: el.closest('.reader-right-page').getBoundingClientRect().toJSON(),
    };
  });
  const evidence = [];
  await expect(room).toHaveAttribute("data-focused", "false");
  await page.keyboard.press("F2");
  for (const height of [844, 704]) {
    await page.setViewportSize({ width: 390, height });
    const before = await metrics();
    expect(before.width).toBeCloseTo(390 - 2 * 390 * .052, 1);
    expect(before.height).toBeCloseTo(height - 24, 0);
    expect([before.font, before.line]).toEqual(['19px', '30.4px']);
    expect(before.mark[0]).toBeGreaterThan(0);
    expect(before.mark[0]).toBeLessThan(390);
    expect(before.paper).toMatchObject({ x: 0, y: 0, width: 390, height });
    await expect(room).toHaveAttribute('data-focused', 'true');
    await expect(room.locator('.reader-page-tools')).toBeHidden();
    await page.touchscreen.tap(195, height / 2);
    await expect(room.locator('.reader-page-tools')).toBeVisible();
    expect(await metrics()).toEqual(before);
    await page.keyboard.press('F2');
    await expect(room.locator('.reader-page-tools')).toBeHidden();
    expect(await metrics()).toEqual(before);
    evidence.push(before);
  }
  expect(await progress(page)).toEqual(mark);
  await info.attach('flat-page-geometry', { body: JSON.stringify(evidence), contentType: 'application/json' });
});

