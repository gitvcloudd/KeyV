const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, seed, progress } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

test('4G: touch, reverse, cancel and keyboard traverse both book leaves without writing the preview', async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page, { progress: true, preview: true });
  const before = await progress(page);
  expect(before.pct).toBe(0);
  await page.evaluate(() => {
    window.progressPuts = 0;
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'progress') window.progressPuts++;
      return put.apply(this, args);
    };
  });
  const room = page.locator('[data-keyv-reader]');
  const phase = v => expect(room).toHaveAttribute('data-phase', v);
  const button = name => room.getByRole('button', { name, exact: true });
  const spine = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
  if (await spine.getAttribute('aria-pressed') !== 'true') await spine.tap();
  await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
  await page.locator('.home-actions button').first().tap();
  await phase('cover');
  const cover = button('Chạm bìa để mở');
  await expect(cover).toBeFocused();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, x, y = 350) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: x === undefined ? [] : [{ x, y }],
  });
  const swipe = async (from, to, end = 'touchEnd') => {
    await touch('touchStart', from);
    await touch('touchMove', (from + to) / 2);
    await touch('touchMove', to);
    if (end === 'reverse') await touch('touchMove', from);
    await touch(end === 'touchCancel' ? end : 'touchEnd');
  };
  await swipe(290, 90, 'touchCancel');
  await phase('cover');
  await swipe(290, 90, 'reverse');
  await phase('cover');
  await swipe(290, 90);
  await phase('title');
  await require('./reader-fixture.cjs').passEndpaper(page,()=>swipe(290,90));
  await swipe(290, 90);
  await phase('content');
  await expect(room.locator('.reader-status')).toContainText(/[Kk]hông (lưu|ghi).*tiến độ/);
  await expect(room.getByRole('button', {
    name: /Gập về bìa|Trang tên sách|Mở bìa sách|Mở tức thì|Tăng cỡ chữ|Bìa mềm/,
  })).toHaveCount(0);
  await showTools(page);
  await setReadingMode(page, 'scroll');
  await touch('touchStart', 190, 280);
  await touch('touchMove', 190, 415);
  await touch('touchEnd');
  await phase('title');
  await room.locator('.flow-next').click();
  await phase('content');
  await showTools(page);
  await button('Trang trước').tap();
  await phase('title');
  await expect(room.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await button('Về trang tên sách').tap();
  await expect(room.locator('.reader-title-page')).toHaveAttribute('data-intro','false');
  await button('Về bìa sách').tap();
  await phase('cover');
  await room.locator('.flow-cover').press('Enter');
  await phase('title');
  await page.keyboard.press('ArrowRight');
  await expect(room.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await page.keyboard.press('ArrowRight');
  await phase('content');
  await showTools(page);
  await setReadingMode(page, 'single');
  const body = room.locator('.reader-content-page > .reader-body-scroll:not(.reader-turn-measure)');
  await expect(body).toHaveAttribute('data-page-first', '1');
  await body.press('ArrowLeft');
  await phase('title');
  await page.keyboard.press('ArrowLeft');
  await expect(room.locator('.reader-title-page')).toHaveAttribute('data-blank','true');
  await page.keyboard.press('ArrowLeft');
  await phase('cover');
  await exitReader(page);
  await expect(room).toHaveCount(0);
  expect(await page.evaluate(() => window.progressPuts)).toBe(0);
  expect(await progress(page)).toEqual(before);
});

test('4G: one touchscreen tap turns only one leaf across the first-page boundary', async ({ page }) => {
  await seed(page, { progress: false });
  await page.evaluate(() => {
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'auto');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.motion', 'none');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.frame', 'flat');
  });
  const spine = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
  if (await spine.getAttribute('aria-pressed') !== 'true') await spine.tap();
  await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
  await page.locator('.home-actions button').first().tap();
  const room = page.locator('[data-keyv-reader]');
  const phase = v => expect(room).toHaveAttribute('data-phase', v);
  const body = room.locator('.reader-content-page > .reader-body-scroll:not(.reader-turn-measure)');
  const title = room.locator('.reader-title-page');
  const tap = async (target, fraction) => {
    await expect(target).toBeVisible();
    const q = await target.boundingBox();
    await page.touchscreen.tap(q.x + q.width * fraction, q.y + q.height * .48);
  };
  await phase('cover');
  await tap(room.locator('.cover-hit'), .9);
  await phase('title');
  await require('./reader-fixture.cjs').passEndpaper(page,()=>tap(title,.9));
  await tap(title, .9);
  await phase('content');
  await expect(body).toHaveAttribute('data-page-first', '1');
  await tap(body, .09);
  await phase('title');
  await tap(title, .9);
  await phase('content');
  await tap(body, .91);
  await expect(body).toHaveAttribute('data-page-first', '2');
  await tap(body, .09);
  await expect(body).toHaveAttribute('data-page-first', '1');
  await tap(body, .09);
  await phase('title');
  await tap(title, .09);
  await expect(title).toHaveAttribute('data-blank','true');
  await tap(title, .09);
  await phase('cover');
  await page.keyboard.press('Enter');
  await phase('title');
  await require('./reader-fixture.cjs').passEndpaper(page);
  await page.keyboard.press('ArrowRight');
  await phase('content');
});
