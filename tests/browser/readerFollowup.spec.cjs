const { test, expect } = require('@playwright/test');
const { ready, seed, resume } = require('./reader-fixture.cjs');

test('short landscape in a touch desktop context centres the dock and keeps settings reachable', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: false,
    reducedMotion: 'reduce', colorScheme: 'light',
  });
  try {
    const page = await context.newPage();
    await seed(page);
    await resume(page);
    const room = page.locator('[data-keyv-reader]');
    const footer = room.locator('.page-tools-position');
    const trigger = room.getByRole('button', { name: 'Tùy chỉnh đọc', exact: true });
    await trigger.tap();
    const panel = room.locator('.reading-panel');
    for (const height of [360, 480]) {
      await page.setViewportSize({ width: 980, height });
      await expect(panel.getByRole('button', { name: 'Đóng tùy chỉnh' })).toBeInViewport({ ratio: 1 });
      await panel.getByRole('slider', { name: 'Lề chữ', exact: true }).scrollIntoViewIfNeeded();
      await expect(panel.getByRole('slider', { name: 'Lề chữ', exact: true })).toBeInViewport({ ratio: 1 });
      await panel.getByRole('button', { name: 'Đóng tùy chỉnh' }).tap();
      const frame = await footer.boundingBox();
      await expect(footer.locator('.reader-page-navigation')).toBeVisible();
      expect(frame.x + frame.width).toBeLessThan((await room.locator('.page-tools-lower').boundingBox()).x);
      expect(frame.x + frame.width / 2).toBeCloseTo(490, 0);
      expect(frame.y + frame.height).toBeLessThanOrEqual(height);
      await expect(trigger).toBeFocused();
      await trigger.tap();
    }
    const colors = await room.evaluate(element => {
      const style = getComputedStyle(element);
      return [style.getPropertyValue('--reader-paper').trim(), style.backgroundColor];
    });
    expect(colors[0].toUpperCase()).toBe('#FCFCFC');
    expect(colors[1]).toMatch(/^color\(srgb ([\d.]+) \1 \1\)$/);
  } finally {
    await context.close();
  }
});

test('front matter typography stays in place through opening and a backward page turn', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 670 });
  await page.addInitScript(() => {
    localStorage.setItem('keyv.reader.mode', 'single');
    localStorage.setItem('keyv.animate', 'no');
  });
  await page.clock.install();
  await ready(page);
  await page.locator('.home-actions button').first().click();
  const room = page.locator('[data-keyv-reader]');
  const title = room.locator('.reader-right-page > .reader-title-page');
  const ink = sheet => sheet.evaluate(element => {
    const origin = element.getBoundingClientRect();
    return Array.from(element.querySelectorAll('h1, .reader-title-author'), part => {
      const rect = part.getBoundingClientRect();
      return [rect.x - origin.x, rect.y - origin.y, rect.width, rect.height];
    });
  });
  await expect(room).toHaveAttribute('data-phase', 'cover');
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000).toISOString()));
  await page.keyboard.press('ArrowRight');
  await page.clock.runFor(480);
  await expect(room).toHaveAttribute('data-phase', 'opening');
  const inFlight = await ink(title);
  await page.clock.runFor(300);
  await expect(room).toHaveAttribute('data-phase', 'title');
  expect(inFlight).toEqual(await ink(title));
  await expect(title.locator('h1')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await page.clock.runFor(600);
  await expect(title.locator('h1')).toBeVisible();
  // The native fold runs on the browser timeline, independently of the mock clock.
  await expect(room.locator('.reader-paper-turn')).toHaveCount(0);
  const settled = await ink(title);
  await page.keyboard.press('ArrowRight');
  // The reveal and the backward turn share the 420 ms animation.
  await page.clock.runFor(700);
  await expect(room).toHaveAttribute('data-phase', 'content');
  await expect(room.locator('.reader-paper-turn')).toHaveCount(0);
  await page.keyboard.press('ArrowLeft');
  await page.clock.runFor(150);
  const returnFace = room.locator('.reader-paper-turn [data-face="front"] > .reader-title-page');
  await expect(returnFace).toBeAttached();
  // The two inverse compositor rotations produce float noise (<0.0001 CSS px).
  // Compare actual layout units on both sheets, retaining exact settled geometry.
  const units = boxes => boxes.map(box => box.map(n => Math.round(n * 64)));
  expect(units(await ink(returnFace))).toEqual(units(settled));
  await page.clock.runFor(550);
  await expect(room).toHaveAttribute('data-phase', 'title');
  expect(await ink(title)).toEqual(settled);
});

