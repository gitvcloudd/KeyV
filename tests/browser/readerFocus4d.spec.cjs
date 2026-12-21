const { test, expect } = require('@playwright/test');
const { setReadingMode, seed, progress, resume, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

const area = page => page.locator('.reader-body-scroll');
const room = page => page.locator('[data-keyv-reader]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const back = page => page.evaluate(() => history.back());
const writes = page => page.evaluate(() => window.progressPuts);
const first = async page => Number(await area(page).getAttribute('data-page-first'));
const stable = page => area(page).evaluate(async el => {
  await document.fonts.ready;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const r = el.getBoundingClientRect();
  const point = document.createRange();
  point.selectNodeContents(el.querySelector('[data-reader-block=p32]'));
  const glyph = point.getClientRects()[0];
  return { box: [r.x, r.y, r.width, r.height], mark: [glyph.x, glyph.y], scroll: el.scrollTop,
    page: el.dataset.pageFirst, columns: el.dataset.columns };
});

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await resume(page);
  await page.evaluate(() => {
    window.progressPuts = 0;
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'progress') window.progressPuts++;
      return put.apply(this, args);
    };
  });
});

test('4D: center, F2, keyboard, sheets, simulated visual keyboard and Back leave the same glyph and no writes', async ({ page }, info) => {
  const saved = await progress(page);
  for (const choice of ['scroll', 'single']) {
    await setReadingMode(page, choice);
    if (choice === 'single') await expect(area(page)).toHaveAttribute('data-page-first', /\d+/);
    const before = await stable(page);
    if (choice === 'scroll') {
      await page.touchscreen.tap(357, 301);
      expect(await stable(page)).toEqual(before);
    }
    await require('./reader-fixture.cjs').showTools(page);
    await page.touchscreen.tap(194, 317);
    await expect(room(page)).toHaveAttribute('data-focused', 'true');
    await expect(page.locator('.reader-toolbar')).toBeHidden();
    await expect(page.locator('.reader-footer')).toBeHidden();
    expect(await stable(page)).toEqual(before);
    await page.keyboard.press('F2');
    await expect(button(page, 'Mở công cụ')).toBeVisible();
    await page.keyboard.press('F2');
    await page.keyboard.press('Tab');
    await expect(button(page, 'Thoát phòng đọc')).toBeFocused();
    await button(page, 'Mở công cụ').tap();
    await button(page, 'Tùy chỉnh đọc').tap();
    await expect(page.locator('dialog.reading-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button(page, 'Tùy chỉnh đọc')).toBeFocused();
    await button(page, 'Mục lục').tap();
    const dialog = page.locator('dialog.reader-navigator');
    const filter = dialog.getByLabel('Lọc tiêu đề');
    await filter.fill('không có');
    // Simulate Chromium resizing just the visual viewport, not the layout.
    await page.evaluate(() => {
      Object.defineProperty(visualViewport, 'height', { configurable: true, value: 330 });
      visualViewport.dispatchEvent(new Event('resize'));
    });
    const sheet = await dialog.boundingBox();
    expect(sheet.y).toBeGreaterThanOrEqual(0);
    expect(sheet.y + sheet.height).toBeCloseTo(330 - 8, 0);
    const field = await filter.boundingBox();
    expect(field.y + field.height).toBeLessThanOrEqual(330);
    await filter.press('ArrowLeft');
    await page.evaluate(() => {
      delete visualViewport.height;
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await back(page);
    await expect(button(page, 'Mục lục')).toBeFocused();
    expect(await stable(page)).toEqual(before);
    if (choice === 'single') await evidence(page, info, 'paper-and-controls');
  }
  await area(page).press('Enter');
  await expect(room(page)).toHaveAttribute('data-focused', 'true');
  await back(page);
  await expect(room(page)).toHaveAttribute('data-focused', 'false');
  expect(await writes(page)).toBe(0);
  // Session reload should not add an empty Back on each reopen.
  const length = await page.evaluate(() => history.length);
  await page.reload();
  await button(page, 'Đọc tiếp · Kiếm Lai').click();
  await expect(room(page)).toHaveAttribute('data-phase', 'content');
  await expect(room(page)).toHaveAttribute('data-focused', 'false');
  await expect(button(page,'Mở công cụ')).toBeVisible();
  await page.keyboard.press('F2');
  await expect(room(page)).toHaveAttribute('data-focused', 'true');
  await back(page);
  await expect(room(page)).toHaveAttribute('data-focused', 'false');
  expect(await page.evaluate(() => history.length)).toBe(length);
  await back(page);
  await expect(room(page)).toHaveCount(0);
  expect(await page.evaluate(() => history.state?.keyvReader)).toBeUndefined();
  expect(await progress(page)).toEqual(saved);
});

// Browser-dispatched touch events exercise pointer cancellation, default pans,
// and compatibility clicks. Dispatching only a synthetic mouse drag won't.
async function gesture(cdp, points, end = 'touchEnd') {
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    await cdp.send('Input.dispatchTouchEvent', {
      type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: end, touchPoints: [] });
}

test('4D: a touch turns only one page; reject vertical, short, reversed, cancelled, selected and interrupted gestures', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await setReadingMode(page, 'single');
  await expect(area(page)).toHaveAttribute('data-page-first', /\d+/);
  const start = await first(page);
  const forward = [[260, 271], [224, 273], [165, 273], [102, 276]];
  const saved = await progress(page);
  await gesture(cdp, [[215, 390], [222, 315], [218, 235]]);
  await gesture(cdp, [[206, 343], [192, 345], [184, 347]]);
  await gesture(cdp, [...forward, [249, 274]]);
  await gesture(cdp, forward, 'touchCancel');
  await area(page).evaluate(el => {
    const text = el.querySelector('[data-reader-block=p32] p').firstChild;
    document.getSelection().setBaseAndExtent(text, 0, text, 4);
  });
  await page.keyboard.press('ArrowRight');
  await page.touchscreen.tap(350, 350);
  await page.evaluate(() => document.getSelection().removeAllRanges());
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 273, y: 350 }] });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 163, y: 350 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  expect(await first(page)).toBe(start);
  expect(await writes(page)).toBe(0);
  expect(await progress(page)).toEqual(saved);
  await page.touchscreen.tap(351, 304);
  await expect.poll(() => first(page)).toBe(start + 1);
  await page.touchscreen.tap(36, 303);
  await expect.poll(() => first(page)).toBe(start);
  await gesture(cdp, forward);
  await expect.poll(() => first(page)).toBe(start + 1);
  await gesture(cdp, [...forward].reverse());
  await expect.poll(() => first(page)).toBe(start);
  // Start on blank margins outside the prose. Chromium used to cancel
  // both drags here, even though the same tap locations already worked.
  await gesture(cdp, [[366, 362], [304, 362], [228, 362], [127, 362]]);
  await expect.poll(() => first(page)).toBe(start + 1);
  await gesture(cdp, [[24, 362], [91, 362], [183, 362], [273, 362]]);
  await expect.poll(() => first(page)).toBe(start);
  await expect.poll(() => writes(page)).toBe(6);
  await expect(room(page)).toHaveAttribute('data-focused', 'false');
});

test('4G: denied fullscreen never moves the text or the navigation on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await setReadingMode(page, 'single');
  await expect(area(page)).toHaveAttribute('data-page-first', /\d+/);
  await room(page).evaluate(el => {
    el.requestFullscreen = async () => { throw new Error('Denied'); };
  });
  const before = await stable(page);
  const next = button(page, 'Trang sau');
  const box = await next.boundingBox();
  await button(page, 'Toàn màn hình').click();
  const warning = page.locator('.page-tools-position > [role=status]');
  await expect(warning).toHaveText('Trình duyệt chưa cho phép toàn màn hình.');
  expect(await stable(page)).toEqual(before);
  expect(await next.boundingBox()).toEqual(box);
  await expect(warning).toBeInViewport({ ratio: 1 });
  await expect(warning).toBeHidden();
  expect(await stable(page)).toEqual(before);
  expect(await writes(page)).toBe(0);
});

test('4D: desktop rails, two-page spread, fullscreen request, Escape and refusal', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setReadingMode(page, 'double');
  await expect(area(page)).toHaveAttribute('data-columns', '2');
  const snapshots = {};
  const capture = async name => {
    const snapshot = await stable(page);
    const extra = await area(page).evaluate(el => {
      const box = el.closest('.reader-right-page').getBoundingClientRect();
      const glyph = document.createRange();
      const mark = el.querySelector('[data-reader-block=p32] p').firstChild;
      glyph.setStart(mark, 0);
      glyph.setEnd(mark, 1);
      const r = glyph.getBoundingClientRect(), viewport = el.getBoundingClientRect();
      return { viewport: [innerWidth, innerHeight], fullscreen: !!document.fullscreenElement,
        paper: [box.x, box.y, box.width, box.height], ranges: JSON.parse(el.dataset.pageRanges),
        glyph: [r.left, r.top, r.right, r.bottom], inView: r.left >= viewport.left && r.right <= viewport.right &&
          r.top >= viewport.top && r.bottom <= viewport.bottom };
    });
    snapshots[name] = { ...snapshot, ...extra };
    expect(extra.inView).toBe(true);
  };
  await capture('entry');
  const paper = await page.locator('.reader-right-page').boundingBox();
  const nav = await button(page, 'Mục lục').boundingBox();
  const style = await button(page, 'Tùy chỉnh đọc').boundingBox();
  // The chapter list sits on the upper right, above the typography controls.
  expect(nav.x).toBeGreaterThanOrEqual(paper.x + paper.width);
  expect(nav.y + nav.height).toBeLessThan(style.y);
  expect(style.x).toBeGreaterThanOrEqual(paper.x + paper.width);
  const before = await stable(page);
  await button(page, 'Tùy chỉnh đọc').click();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Tùy chỉnh đọc')).toBeFocused();
  await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await expect(room(page)).toHaveAttribute('data-focused', 'true');
  await expect(page.locator('.reader-resize-grip').first()).toBeHidden();
  await evidence(page, info, 'quiet-spread');
  await page.keyboard.press('F2');
  expect(await stable(page)).toEqual(before);
  expect(await page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await button(page, 'Toàn màn hình').click();
    await expect(button(page, 'Thoát toàn màn hình')).toBeVisible();
    await capture('entered');
    await button(page, 'Tùy chỉnh đọc').click();
    await page.keyboard.press('Escape');
    await expect(button(page, 'Tùy chỉnh đọc')).toBeFocused();
    await expect(button(page, 'Thoát toàn màn hình')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button(page, 'Toàn màn hình')).toBeVisible();
    await capture('exited');
    await room(page).evaluate(el => {
      el.requestFullscreen = async () => { throw new Error('Blocked by host'); };
    });
    await button(page, 'Toàn màn hình').click();
    await expect(room(page).locator('.reader-full-warning')).toContainText('bị chặn');
    await capture('refused');
    expect(snapshots.refused.paper).toEqual(snapshots.exited.paper);
    expect(snapshots.refused.ranges).toEqual(snapshots.exited.ranges);
    expect(snapshots.refused.glyph).toEqual(snapshots.exited.glyph);
  } else {
    await expect(button(page, 'Trình duyệt không hỗ trợ toàn màn hình')).toBeDisabled();
  }
  expect(await writes(page)).toBe(0);
  await page.locator('.reader-resize-grip[data-side="1"]').focus();
  await stable(page);
  const prior = await first(page);
  const target = await page.locator('.reader-right-page').evaluate(el => {
    const box = el.getBoundingClientRect();
    const x = box.right - 20, y = box.top + box.height / 2;
    return { x, y, width: box.width, inside: el.contains(document.elementFromPoint(x, y)) };
  });
  expect(target.inside).toBe(true);
  await page.mouse.click(target.x, target.y);
  await expect.poll(() => first(page)).toBe(prior + 2);
  await info.attach('live-paper', { body: JSON.stringify({ snapshots, paper, target, prior, after: await first(page) }),
    contentType: 'application/json' });
});
