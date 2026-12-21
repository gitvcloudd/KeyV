const { test, expect } = require('@playwright/test');
const { showTools, ready, transport } = require('./reader-fixture.cjs');

test.use({ isMobile: true, hasTouch: true, viewport: { width: 384, height: 662 } });

test('portrait: give the chapter room without hiding the notice or shrinking touch targets', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  await page.locator('.home-actions button').first().tap();
  const reader = page.locator('[data-keyv-reader]');
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  const firstCover=reader.locator('.cover-hit');
  const coverRect=await firstCover.boundingBox();
  await page.touchscreen.tap(coverRect.x+coverRect.width*.91,coverRect.y+coverRect.height*.5);
  await expect(reader).toHaveAttribute('data-phase', 'title');
  await require('./reader-fixture.cjs').passEndpaper(page);
  const title = await reader.locator('.reader-title-page').boundingBox();
  await page.touchscreen.tap(title.x+title.width*.91,title.y+title.height*.5);
  await expect(reader).toHaveAttribute('data-phase', 'content');
  await page.keyboard.press('F2');
  await expect(reader).toHaveAttribute('data-focused', 'true');
  expect(await reader.locator('.reader-right-page').boundingBox()).toEqual(title);
  await page.touchscreen.tap(192, 331);
  await showTools(page);
  const notice = reader.getByRole('status');
  await expect(notice).toContainText('Không lưu tiến độ');
  const body = reader.locator('.reader-body-scroll');
  await expect(body.locator('[data-reader-block]').first()).toBeVisible();

  for (const [width, height, paperInset] of [[320, 568, 6], [430, 691, 7.74], [384, 662, 6.912]]) {
    await page.setViewportSize({ width, height });
    await expect(notice).toBeInViewport({ ratio: 1 });
    const metrics = await reader.evaluate(async root => {
      await document.fonts.ready;
      const area = root.querySelector('.reader-body-scroll');
      const prose = area.querySelector('.reader-prose');
      const style = getComputedStyle(prose);
      const paper = root.querySelector('.reader-right-page').getBoundingClientRect();
      const controls = [...root.querySelectorAll('.reader-page-tools button:not([disabled])')]
        .filter(button => button.checkVisibility({visibilityProperty:true}));
      // The next CSS columns live outside the clipped viewport by design.
      // Check the actual line boxes on this leaf and the outer scroller.
      const bounds = area.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(prose);
      const lines = [...range.getClientRects()].filter(r => r.width && r.right > bounds.left && r.left < bounds.right);
      const overflow = Math.max(document.documentElement.scrollWidth - innerWidth,
        ...lines.map(r => Math.max(bounds.left - r.left, r.right - bounds.right)));
      return {
        textWidth: prose.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        font: style.fontSize, height: area.clientHeight, overflow, clip:getComputedStyle(area).overflowX, lines:lines.length,
        paperWidth: paper.width,
        paperHeight: paper.height,
        touch: controls.length >= 4 && controls.every(button => {
          const { x, y, width, height } = button.getBoundingClientRect();
          return width >= 44 && height >= 44 && x >= 0 && x + width <= innerWidth
            && y >= 0 && y + height <= innerHeight
            && button.contains(document.elementFromPoint(x + width / 2, y + height / 2));
        }),
      };
    });
    expect(metrics.font).toBe('19px');
    // 4G restores the same physical frame for scroll and pagination.
    expect(metrics.paperWidth).toBeCloseTo(width - 2 * Math.max(6, .018 * width), 1);
    expect(metrics.textWidth).toBeGreaterThanOrEqual(width - 60);
    expect(metrics.paperHeight).toBeCloseTo(height - 2 * paperInset, 0);
    // One 24px running head and 12px at each edge of the physical leaf.
    await expect(reader.locator('.reader-content-page > .reader-furniture')).toHaveCount(1);
    expect(metrics.height).toBeCloseTo(metrics.paperHeight - 48, 0);
    expect(metrics.clip).toBe('clip');
    expect(metrics.lines).toBeGreaterThan(0);
    expect(metrics.overflow).toBeLessThanOrEqual(1);
    expect(metrics.touch).toBe(true);
  }

  // A chapter fold retains the same page view. A deliberate return to the
  // title page restores its original aspect and margins instead.
  const rect = await body.boundingBox();
  await reader.getByRole('button', { name: 'Tùy chỉnh đọc' }).tap();
  await reader.getByRole('button', { name: 'Trang', exact: true }).tap();
  await reader.getByRole('button', { name: 'Xem bìa', exact: true }).tap();
  await expect(reader).toHaveAttribute('data-phase', 'cover');
  await expect(reader.locator('.reader-static-cover')).toHaveCount(0);
  await expect(reader.locator('.reader-cover-layer')).toHaveCount(1);
  const cover = await reader.locator('.cover-hit').boundingBox();
  expect(cover).toEqual(await reader.locator('.reader-book-shell').boundingBox());
  await page.touchscreen.tap(cover.x+cover.width*.91,cover.y+cover.height*.5);
  await expect(reader).toHaveAttribute('data-phase', 'content');
  expect(await body.boundingBox()).toEqual(rect);
  await showTools(page);
  await reader.getByRole('button', { name: 'Trang trước' }).tap();
  await expect(reader).toHaveAttribute('data-phase', 'title');
  expect(await reader.locator('.reader-title-page').boundingBox()).toEqual(title);
});

