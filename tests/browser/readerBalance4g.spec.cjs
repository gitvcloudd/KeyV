const { test, expect } = require('@playwright/test');
const { seed, resume, progress, setReadingMode, showTools } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

test('4G: desk tools stay off the paper and phone overlays preserve the page and saved location', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await resume(page);
  const mark = await progress(page);
  const root = page.locator('[data-keyv-reader]');
  const sheet = root.locator('.reader-right-page');
  await setReadingMode(page, 'auto');
  await expect(root).toHaveAttribute('data-align', 'justify');
  await expect(root.locator('.reader-furniture[data-position=head] b').first()).toBeVisible();
  const spread = await sheet.boundingBox();
  const folios = root.locator('.reader-furniture[data-position=head] b');
  await expect(folios).toHaveCount(2);
  expect((await folios.first().boundingBox()).x).toBeLessThan(spread.x + spread.width * .15);
  expect((await folios.last().boundingBox()).x).toBeGreaterThan(spread.x + spread.width * .85);
  for (const [width,height] of [[1440,900],[2560,1600],[1024,700],[790,560],[384,662],[390,844],[844,390]]) {
    await page.setViewportSize({width,height});
    await showTools(page);
    const phone = width <= 760 || height <= 520;
    await expect(root.locator('.reader-mode')).toHaveCount(phone ? 0 : 1);
    await expect.poll(() => root.evaluate((r,phone) => {
      const paper = r.querySelector('.reader-right-page').getBoundingClientRect();
      const tools = r.querySelectorAll('.reader-toolbar button,.reader-toolbar select,.reader-footer button');
      return Array.from(tools).filter(el => {
        const b = el.getBoundingClientRect();
        return b.width < 44 || b.height < 44 || b.left < 0 || b.top < 0 ||
          b.right > innerWidth || b.bottom > innerHeight ||
          !el.contains(document.elementFromPoint(b.x + b.width/2,b.y + b.height/2)) ||
          (!phone && b.left < paper.right && b.right > paper.left);
      }).map(el => el.getAttribute('aria-label'));
    }, phone)).toEqual([]);
    const rect = await sheet.boundingBox();
    await page.keyboard.press('F2');
    await expect(root).toHaveAttribute('data-focused', 'true');
    expect(await sheet.boundingBox()).toEqual(rect);
  }
  expect(await progress(page)).toEqual(mark);
});
