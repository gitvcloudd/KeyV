const { test, expect } = require('@playwright/test');
const { ready, seed, resume, showTools } = require('./reader-fixture.cjs');

test.use({ reducedMotion: 'reduce', hasTouch: true });

for (const [width, height] of [[360, 635], [430, 691], [390, 844]]) {
  test('Điều hướng ở ' + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await ready(page);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path:info.outputPath('shelf-'+width+'.jpg'),quality:88});
    const dock = page.locator('.mobile-bottom-dock');
    const box = await dock.boundingBox();
    const hero = await page.locator('.home-trial').boundingBox();
    expect(Math.abs(hero.y + hero.height - box.y)).toBeLessThan(2);
    const view = page.locator('#collection-viewport');
    await view.evaluate(el => el.scrollTop = el.clientHeight);
    await expect.poll(() => view.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    const saved=await view.evaluate(el=>el.scrollTop);
    for (const i of [1, 2, 0, 2, 1, 0]) {
      const button = dock.locator('.dock-item-btn').nth(i);
      await button.tap();
      await expect(button).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('#library-shell')).toHaveAttribute('data-page', ['shelf', 'discover', 'sources'][i]);
      expect(await dock.boundingBox()).toEqual(box);
      await expect.poll(() => view.evaluate(el => el.scrollTop)).toBe(i===0?saved:0);
      expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    }
    // Returning restores the previous shelf. Re-selecting the current tab resets it.
    await dock.locator('.dock-item-btn').first().tap();
    await expect.poll(() => view.evaluate(el => el.scrollTop)).toBe(0);
  });
}
for (const [width, height] of [[430, 691], [1440, 900]]) {
  test('Cỡ chữ trên trang đọc ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seed(page);
    await resume(page);
    await showTools(page);
    await page.getByRole('button', { name: 'Tùy chỉnh đọc', exact: true }).first().click();
    const panel = page.locator('.reading-panel');
    const size = panel.locator('input[type=range]').first();
    await expect(size).toBeInViewport();
    const before = Number(await size.inputValue());
    await panel.locator('[aria-label="Tăng cỡ chữ"]').tap();
    await expect(size).toHaveValue(String(before + 2));
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });
}

test('Thanh trên căn giữa biểu tượng và nhãn, kể cả khi có chấm báo', async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await ready(page);
  await page.evaluate(() => document.fonts.ready);
  const tabs = page.locator('.nav-pill-tab');
  await expect(tabs).toHaveText(['Trang chủ','Kho sách','Nguồn & Tệp']);
  for (const tab of await tabs.all()) {
    const error = await tab.evaluate(el => {
      const {left,right} = el.getBoundingClientRect();
      return Math.abs(el.querySelector('svg').getBoundingClientRect().left +
        el.querySelector('span').getBoundingClientRect().right - left - right) / 2;
    });
    expect(error).toBeLessThan(1);
  }
});

test.describe('Lật giấy', () => {
  test.use({reducedMotion:'no-preference'});
  for (const [width,height,columns] of [[430,691,1],[1440,900,2]]) {
    test('Hai chiều trên ' + columns + ' trang', async ({page}) => {
      await page.setViewportSize({width,height});
      await seed(page);
      await resume(page);
      await page.evaluate(() => {
        window.turnSamples = [];
        new MutationObserver(() => {
          const layer = document.querySelector('.reader-paper-turn[data-motion=flip]');
          if (!layer || layer.dataset.sampled) return;
          layer.dataset.sampled = 'true';
          const faces = [...layer.querySelectorAll('.reader-turn-face')];
          window.turnSamples.push({
            direction: layer.dataset.direction,
            colors: faces.map(face => getComputedStyle(face).backgroundColor),
            printed: !!layer.querySelector('[data-face=back][data-range]'),
            ghost: !!layer.querySelector('[data-face=back] .reader-verso-ghost'),
            front: layer.querySelector('[data-face=front]').dataset.page,
            base: layer.querySelector('[data-face=base]').dataset.page,
          });
        }).observe(document.body, {childList:true,subtree:true});
      });
      for (const [index,key] of ['ArrowRight','ArrowLeft'].entries()) {
        await page.keyboard.press(key);
        await expect.poll(() => page.evaluate(() => window.turnSamples.length)).toBe(index+1);
        await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
      }
      const samples = await page.evaluate(() => window.turnSamples);
      expect(samples.map(s => s.direction)).toEqual(['1','-1']);
      for (const sample of samples) {
        expect(sample.printed).toBe(columns===2);
        expect(sample.ghost).toBe(columns===1);
        expect(sample.colors).toHaveLength(sample.direction === '-1' && columns === 2 ? 4 : 3);
        for (const color of sample.colors) expect(color).toMatch(/^rgb\(/);
      }
      // Same printed sheet on the return trip, with time reversed.
      expect(samples[0].front).toBe(samples[1].front);
      expect(samples[0].base).toBe(samples[1].base);
      expect(Number(samples[0].base)-Number(samples[0].front)).toBe(columns);
    });
  }
});

test('Shelf keyboard focus follows the physical cover',async({page})=>{
  await ready(page);
  await page.keyboard.press('Tab');
  const hit=page.locator('.kv-hit[tabindex="0"]').first();
  await hit.focus();
  await expect(hit).toBeFocused();
  await expect(hit).toHaveCSS('outline-style','none');
  await expect(page.locator('.kv-hit:focus-visible + .kv-pose .cub-front-clip').first()).toHaveCSS('outline-style','solid');
});
