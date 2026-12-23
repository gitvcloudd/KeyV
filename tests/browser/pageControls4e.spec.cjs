const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, seed, progress, resume, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
const body = page => page.locator('.reader-content-page > .reader-body-scroll:not(.reader-turn-measure)');
const turn = page => page.locator('.reader-paper-turn');
const room = page => page.locator('[data-keyv-reader]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const first = async page => Number(await body(page).getAttribute('data-page-first'));
const writes = page => page.evaluate(() => window.progressPuts);
const single = async page => {
  await setReadingMode(page, 'single');
  // A drag must start on paper, not on the expanded right-hand tools.
  if (await room(page).getAttribute('data-focused') !== 'true') await page.keyboard.press('F2');
  await expect(room(page).locator('.reader-page-tools')).toBeHidden();
  await expect(body(page)).toHaveAttribute('data-page-first', /\d+/);
  return first(page);
};

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  // Only the fixture boot needs this. A real reload must run without
  // a pre-document storage writer, especially on an isolated file: origin.
  const setup = await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
  await setup.dispose();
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

test('4E: page effects belong to pagination only; preserve choices, frame and paged default', async ({ page }, info) => {
  const saved = await progress(page);
  const prefs = () => page.evaluate(() => localStorage.getItem('keyv.reader.book.v1.kiem-lai.motion'));
  const group = page.getByRole('group', { name: 'Hiệu ứng chuyển trang' });
  const settings = async () => {
    await button(page, 'Tùy chỉnh đọc').tap();
    await button(page, 'Trang').tap();
  };
  await expect(room(page)).toHaveAttribute('data-mode', 'auto');
  await settings();
  await button(page, 'Cuộn dọc').tap();
  await expect(group).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
  await expect(room(page)).toHaveAttribute('data-page-motion', 'none');
  await expect(button(page, 'Khung sách')).toBeDisabled();
  await expect(button(page, 'Trang phẳng')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Phân trang').tap();
  await expect(room(page)).toHaveAttribute('data-frame', 'physical');
  await expect(button(page, 'Khung sách')).toBeEnabled();
  await expect(button(group, 'Lật giấy')).toHaveAttribute('aria-pressed', 'true');
  expect(await prefs()).toBeNull();
  await button(group, 'Trượt').tap();
  await button(page, 'Trang phẳng').tap();
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
  await expect(page.locator('.reading-motion-note')).toBeHidden();
  await button(page, 'Cuộn dọc').tap();
  await expect(group).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
  await expect(room(page)).toHaveAttribute('data-page-motion', 'none');
  await expect(button(page, 'Khung sách')).toBeDisabled();
  await expect(button(page, 'Trang phẳng')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Phân trang').tap();
  await expect(room(page)).toHaveAttribute('data-frame', 'physical');
  await expect(button(page, 'Khung sách')).toBeEnabled();
  await expect(button(group, 'Trượt')).toHaveAttribute('aria-pressed', 'true');
  await expect(room(page)).toHaveAttribute('data-page-motion', 'slide');
  await button(page, 'Trang phẳng').tap();
  await button(group, 'Lật giấy').tap();
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
  await expect(room(page)).toHaveAttribute('data-page-motion', 'flip');
  await button(group, 'Trượt').tap();
  await evidence(page, info, 'page-options');
  await page.keyboard.press('Escape');
  await expect(room(page)).toHaveAttribute('data-mode', 'auto');
  expect(await prefs()).toBe('slide');
  expect(await writes(page)).toBe(0);
  await page.reload();
  await button(page, 'Đọc tiếp · Kiếm Lai').click();
  await showTools(page);
  await expect(room(page)).toHaveAttribute('data-mode', 'auto');
  expect(await prefs()).toBe('slide');
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
  await expect(body(page)).toHaveAttribute('data-page-first', /\d+/);
  expect(await progress(page)).toEqual(saved);
  const start = await first(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await settings();
  await expect(page.locator('.reading-motion-note')).toBeVisible();
  await expect(button(group, 'Trượt')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await body(page).press('ArrowRight');
  expect(await first(page)).toBe(start + 1);
  await expect(turn(page)).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await settings();
  await button(group, 'Không chuyển động').tap();
  await page.keyboard.press('Escape');
  await button(page, 'Trang trước').tap();
  expect(await first(page)).toBe(start);
  expect(await prefs()).toBe('none');
  await expect(turn(page)).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-frame', 'flat');
});

test('4E: one slow corner drag, reversal, cancellation, pinch and back during a drag', async ({ page }, info) => {
  const start = await single(page);
  const saved = await progress(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(([x, y], id) => ({ x, y, id })),
  });
  // A CDP acknowledgment can precede the corresponding DOM pointermove.
  // Wait for that input, not for a particular rendering or storage result.
  const moveTo = async (x, y) => {
    await page.evaluate(x => {
      window.moveSeen = new Promise(resolve => {
        const seen = e => {
          if (e.pointerType !== 'touch' || Math.round(e.clientX) !== x) return;
          window.removeEventListener('pointermove', seen);
          resolve();
        };
        window.addEventListener('pointermove', seen);
      });
    }, x);
    await touch('touchMove', [x, y]);
    await page.evaluate(() => window.moveSeen);
  };
  const drag = async () => {
    await touch('touchStart', [360, 550]);
    await touch('touchMove', [280, 548]);
    await moveTo(210, 545);
    await expect(turn(page)).toHaveAttribute('data-motion', 'flip');
    expect(Number(await turn(page).getAttribute('data-progress'))).toBeCloseTo(.42, 1);
  };
  for (const abort of ['reverse', 'touchCancel', 'pinch', 'Escape', 'Back']) {
    await drag();
    if (abort === 'reverse') await touch('touchMove', [338, 546]);
    if (abort === 'pinch') await touch('touchStart', [210, 545], [280, 430]);
    if (abort === 'Escape') await page.keyboard.press('Escape');
    if (abort === 'Back') await page.evaluate(() => history.back());
    if (abort === 'touchCancel') await touch('touchCancel');
    await expect(turn(page)).toHaveCount(0);
    if (abort !== 'touchCancel') await touch('touchEnd');
    await expect(room(page)).toHaveAttribute('data-phase', 'content');
    expect(await first(page)).toBe(start);
  }
  await drag();
  await page.waitForTimeout(1250); // The previous recognizer discarded every drag after 1.2 s.
  await moveTo(110, 533);
  expect(Number(await turn(page).getAttribute('data-progress'))).toBeCloseTo(.70, 1);
  await evidence(page, info, 'slow-corner');
  expect(await progress(page)).toEqual(saved);
  expect(await writes(page)).toBe(0);
  await touch('touchEnd');
  await expect.poll(() => first(page)).toBe(start + 1);
  await expect.poll(() => writes(page)).toBe(1);
  await expect(turn(page)).toHaveCount(0);
  await page.touchscreen.tap(34, 264);
  await expect.poll(() => first(page)).toBe(start);
  await expect.poll(() => writes(page)).toBe(2);
  await expect(turn(page)).toHaveCount(0);
});

test('4E: keyboard, Back, settings, fold and quick exit cancel only the unfinished leaf', async ({ page }) => {
  const start = await single(page);
  const saved = await progress(page);
  // The compositor owns the fold clock. Hold the real effects half-way
  // through each turn so input tests cannot race a 420 ms transition.
  await showTools(page);
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const layer = document.querySelector('.reader-paper-turn');
      if (!layer) return;
      for (const animation of layer.getAnimations({subtree:true})) {
        animation.pause();
        animation.currentTime = 194;
      }
    });
    observer.observe(document.querySelector('.reader-book-shell'), {subtree:true, childList:true});
  });
  const click = name => button(page, name).evaluate(el => el.click());
  const begin = async () => {
    await body(page).press('PageDown');
    await expect.poll(() => turn(page).evaluate(layer => layer.getAnimations({subtree:true})
      .some(a => a.playState === 'paused' && a.currentTime === 194))).toBe(true);
    await expect(turn(page)).toHaveAttribute('data-motion', 'flip');
    expect(await first(page)).toBe(start);
  };
  await begin();
  await page.keyboard.press('Escape');
  await expect(turn(page)).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-phase', 'content');
  await begin();
  await page.evaluate(() => history.back());
  await expect(turn(page)).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-phase', 'content');
  await begin();
  await click('Tùy chỉnh đọc');
  await expect(turn(page)).toHaveCount(0);
  await expect(page.locator('.reading-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await begin();
  await page.keyboard.press('Alt+PageUp');
  await expect(turn(page)).toHaveCount(0);
  await expect(room(page)).toHaveAttribute('data-phase', 'closing');
  await expect(room(page)).toHaveAttribute('data-phase', 'cover');
  await click('Chạm bìa để mở');
  await expect(room(page)).toHaveAttribute('data-phase', 'content');
  expect(await first(page)).toBe(start);
  await showTools(page);
  await begin();
  await click('Thoát phòng đọc');
  await expect(room(page)).toHaveCount(0);
  expect(await writes(page)).toBe(0);
  expect(await progress(page)).toEqual(saved);
});

test('4E: drag from blank desktop margins without stealing text selection; release across the outer edge', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setReadingMode(page, 'double');
  await expect(body(page)).toHaveAttribute('data-columns', '2');
  const start = await first(page);
  const paper = await page.locator('.reader-content-page').boundingBox();
  const y = paper.y + paper.height - 8;
  const x = paper.x + paper.width;
  await page.mouse.move(x - 5, y);
  await page.mouse.down();
  await page.mouse.move(x - paper.width * .6, y - 8, { steps: 5 });
  await expect(turn(page)).toHaveCount(1);
  expect(await page.evaluate(() => getSelection().isCollapsed)).toBe(true);
  await page.mouse.move(paper.x - 4, y - 10);
  await page.mouse.up();
  await expect.poll(() => first(page)).toBe(start + 2);
  await expect.poll(() => writes(page)).toBe(1);

  // Starting on a printed line must still perform native selection.
  const glyph = await body(page).evaluate(el => {
    const box = el.getBoundingClientRect();
    const text = document.createRange();
    for (const p of el.querySelectorAll('[data-reader-block] p')) {
      text.selectNodeContents(p);
      const r = [...text.getClientRects()].find(r =>
        r.width > 210 && r.left >= box.left && r.right <= box.right && r.top >= box.top);
      if (r) return { x: r.left + 9, y: r.top + r.height / 2 };
    }
  });
  await page.mouse.move(glyph.x, glyph.y);
  await page.mouse.down();
  await page.mouse.move(glyph.x + 155, glyph.y, { steps: 5 });
  await page.mouse.up();
  expect(await page.evaluate(() => getSelection().toString().length)).toBeGreaterThan(1);
  await expect(turn(page)).toHaveCount(0);
  expect(await first(page)).toBe(start + 2);
  expect(await writes(page)).toBe(1);
});

