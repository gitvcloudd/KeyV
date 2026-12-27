const { test, expect } = require('@playwright/test');
const { ready, transport } = require('./reader-fixture.cjs');

test.use({ isMobile: true, hasTouch: true, viewport: { width: 384, height: 662 }, deviceScaleFactor: 2 });
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.reader.mode','single'));
  await page.clock.install();
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  await page.locator('.home-actions').getByRole('button', { name: /Đọc thử/ }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
  await expect(page.locator('[data-keyv-reader]')).toHaveAccessibleName(/Tam Thể 1/);
});

const phase = (page, value) => expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', value);
const press = async (page, name) => {
  if (['Trang trước','Trang sau'].includes(name) && await page.locator('[data-phase=title]').count()) {
    await page.keyboard.press(name === 'Trang trước' ? 'ArrowLeft' : 'ArrowRight');
    return;
  }
  await page.locator('[data-keyv-reader]').getByRole('button', { name, exact: true }).evaluate(button => button.click());
};

async function chooseBinding(page, binding) {
  const expand = page.getByRole('button',{name:'Mở công cụ',exact:true});
  if (await expand.count()) await expand.click();
  await press(page, 'Tùy chỉnh đọc');
  await press(page, 'Trang');
  await press(page, binding);
  await expect(page.getByRole('button', { name: binding, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await press(page, 'Đóng tùy chỉnh');
}

async function prepare(page, binding) {
  await chooseBinding(page, binding);
  // The modal's inert exit veil uses the compositor clock, independent
  // of page.clock. Its backdrop changes every pixel in the rim sample.
  await expect(page.locator('.reader-departure')).toHaveCount(0);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000).toISOString()));
}

async function sample(page, ms, expectedPhase) {
  await page.clock.runFor(ms);
  await phase(page, expectedPhase);
  return page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const host = rect('.reader-cover-layer');
    const parts = [...document.querySelectorAll('.reader-soft-strip, .reader-hard-leaf')]
      .map(el => el.getBoundingClientRect()).filter(r => r.right > host.left + 1);
    return {
      fraction: Math.max(0, ...parts.map(r => (r.right - host.left) / host.width)),
      gap: Math.min(...parts.map(r => Math.min(r.top, innerHeight - 24 - r.bottom))),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
}

async function alignedAtHinge(page) {
  const edges = await page.evaluate(() => {
    const rect = selector => document.querySelector(selector).getBoundingClientRect();
    const page = rect('.reader-right-page');
    const cover = rect('.reader-cover-layer');
    return [page.top - cover.top, page.bottom - cover.bottom];
  });
  for (const delta of edges) expect(Math.abs(delta)).toBeLessThan(1);
}

// Compare the actual top pixels against the same frozen frame without the
// stationary board. The open book must still have a visible rim.
async function rearIsVisible(page, info, name) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const shell = await page.locator('.reader-book-shell').boundingBox();
  const clip = { x: Math.floor(shell.x - 8), y: Math.floor(shell.y - 9), width: Math.ceil(shell.width + 16), height: 14 };
  const board = page.locator('.reader-case');
  const before = await page.screenshot({ clip });
  const control = await page.screenshot({ clip });
  await info.attach(name, { body: before, contentType: 'image/png' });
  await info.attach(name + '-control', { body: control, contentType: 'image/png' });
  expect(control.equals(before), name + ': unstable frozen frame').toBe(true);
  await board.evaluate(el => { el.style.visibility = 'hidden'; });
  const after = await page.screenshot({ clip });
  await board.evaluate(el => el.style.removeProperty('visibility'));
  await info.attach(name + '-hidden', { body: after, contentType: 'image/png' });
  return !before.equals(after);
}

// Concurrent Windows GPU sessions can rasterize identical poses differently.
// Keep the independent hardware path in scripts/probe-rim4b.cjs.
const rimTest = process.platform !== 'win32' ? test : test.extend({
  launchOptions: [async ({ launchOptions }, use) => {
    await use({ ...launchOptions, args: [...(launchOptions.args || []), '--disable-gpu'] });
  }, { scope: 'worker' }],
});
rimTest('hardcover: no doubled top rim while lifting or settling, final case intact', async ({ page }, info) => {
  await prepare(page, 'Bìa cứng');
  await press(page, 'Chạm bìa để mở');
  await sample(page, 150, 'opening');
  await alignedAtHinge(page);
  expect(await rearIsVisible(page, info, 'lift')).toBe(false);
  await sample(page, 540, 'title');
  expect(await rearIsVisible(page, info, 'open')).toBe(true);
  await press(page, 'Trang trước');
  await sample(page, 500, 'closing');
  await alignedAtHinge(page);
  expect(await rearIsVisible(page, info, 'settle')).toBe(false);
  await sample(page, 190, 'cover');
  await expect(page.locator('.reader-leaf-front')).toBeVisible();
});

// Tam Thể has navy artwork on ivory paper. Measure its rendered outline,
// not just strip bounds (the single-page hinge clips some of those bounds).
async function paperbackOutline(page, info, name) {
  const box = await page.locator('.reader-cover-layer').boundingBox();
  const clip = { x: Math.floor(box.x), y: Math.floor(box.y - 30), width: Math.floor(box.width), height: Math.floor(box.height + 60) };
  const image = await page.screenshot({ clip, scale: 'css' });
  await info.attach(name, { body: image, contentType: 'image/png' });
  const contour = await page.evaluate(async encoded => {
    const bitmap = new Image();
    bitmap.src = 'data:image/png;base64,' + encoded;
    await bitmap.decode();
    const { width, height } = bitmap;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const navy = (x, y) => {
      const i = (y * width + x) * 4;
      return pixels[i] < 112 && pixels[i + 2] > pixels[i] + 14 && pixels[i + 2] > pixels[i + 1];
    };
    const right = y => {
      let x = width - 1;
      while (x && !navy(x, y)) x--;
      return x;
    };
    const edge = right(Math.floor(height / 2));
    const top = t => {
      let y = 0;
      while (y < 60 && !navy(Math.round(t * edge), y)) y++;
      return y;
    };
    return { bow: (top(.06) + top(.94)) / 2 - top(.5), curl: edge - right(46) };
  }, image.toString('base64'));
  expect(contour.bow).toBeGreaterThan(3);
  expect(contour.curl).toBeGreaterThanOrEqual(2);
}

test('paperback: visible arc, rolled fore-edge and printed face on both passes', async ({ page }, info) => {
  await prepare(page, 'Bìa mềm');
  await expect(page.locator('.flat-soft-cover')).toBeVisible();
  await press(page, 'Chạm bìa để mở');
  await sample(page, 261, 'opening');
  await paperbackOutline(page, info, 'paper-opening');
  const opening = await sample(page, 75, 'opening');
  await sample(page, 354, 'title');
  await press(page, 'Trang trước');
  const closing = await sample(page, 336, 'closing');
  await sample(page, 65, 'closing');
  await paperbackOutline(page, info, 'paper-closing');
  for (const pose of [opening, closing]) {
    expect(pose.fraction).toBeGreaterThan(.09);
    expect(pose.fraction).toBeLessThan(.32);
    expect(pose.overflow).toBe(0);
  }
  await sample(page, 289, 'cover');
  await expect(page.locator('.flat-soft-cover')).toBeVisible();
});

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 670 }]) {
  test(`compact chapter: folding and reopening stay within the safe viewport at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 24 } });
    await prepare(page, 'Bìa mềm');
    await press(page, 'Chạm bìa để mở');
    await sample(page, 690, 'title');
    await press(page, 'Trang sau');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    await press(page, 'Trang sau');
    await phase(page, 'content');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    const marker = () => page.locator('.reader-pages').getAttribute('data-page-first');
    const before = await marker();
    for (const [action, phase, end] of [['Xem bìa', 'closing', 'cover'], ['Chạm bìa để mở', 'opening', 'content']]) {
      if (phase === 'closing') await page.keyboard.press('Alt+PageUp');
      else await press(page, action);
      const middle = await sample(page, 336, phase);
      expect(middle.fraction).toBeGreaterThan(.09);
      await expect(page.locator('.reader-toolbar')).toBeHidden();
      await expect(page.locator('.reader-footer')).toBeHidden();
      expect(Number.isFinite(middle.gap)).toBe(true);
      expect(middle.gap).toBeGreaterThanOrEqual(0);
      expect(middle.overflow).toBe(0);
      await sample(page, 354, end);
    }
    expect(await marker()).toBe(before);
  });
}

test('4E: a redundant resize or browser-bar height change does not finish a cover in mid-turn', async ({ page }) => {
  await prepare(page, 'Bìa cứng');
  await press(page, 'Chạm bìa để mở');
  await sample(page, 160, 'opening');
  await page.evaluate(() => dispatchEvent(new Event('resize')));
  await sample(page, 160, 'opening');
  await sample(page, 370, 'title');
  await press(page, 'Trang trước');
  await sample(page, 160, 'closing');
  await page.setViewportSize({ width: 384, height: 732 });
  await sample(page, 160, 'closing');
  await sample(page, 370, 'cover');
  await chooseBinding(page, 'Bìa mềm');
  await press(page, 'Chạm bìa để mở');
  await sample(page, 200, 'opening');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(32);
  await phase(page, 'title');
  await press(page, 'Trang trước');
  await phase(page, 'cover');
});

test('4G: rapid presses and interruption settle a committed cover on its intended face', async ({ page }) => {
  await prepare(page, 'Bìa mềm');
  const rapid = async name => {
    if (name==='Trang trước') {
      for (let i=0;i<3;i++) await page.keyboard.press('ArrowLeft');
      return;
    }
    await page.locator('[data-keyv-reader]').getByRole('button', { name, exact: true }).evaluate(button => { button.click(); button.click(); button.click(); });
  };
  const hide = () => page.evaluate(() => {
    // Model a tab becoming hidden while the animation clock is suspended.
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await rapid('Chạm bìa để mở');
  await sample(page, 230, 'opening');
  await hide();
  await phase(page, 'title');
  await rapid('Trang trước');
  await sample(page, 170, 'closing');
  await page.setViewportSize({ width: 662, height: 384 });
  await sample(page, 540, 'cover');
  await rapid('Chạm bìa để mở');
  await sample(page, 170, 'opening');
  await page.setViewportSize({ width: 384, height: 662 });
  await sample(page, 540, 'title');
  await rapid('Trang trước');
  await sample(page, 380, 'closing');
  await hide();
  await phase(page, 'cover');
  await page.clock.runFor(800);
  await phase(page, 'cover');
  await expect(page.getByRole('button', { name: 'Chạm bìa để mở' })).toBeFocused();
});

test('4G.2: blank inside cover and stable title proportions during the next turn', async ({page}) => {
  await prepare(page,'Bìa cứng');
  await press(page,'Chạm bìa để mở');
  await sample(page,275,'opening');
  const title=page.locator('.reader-right-page > .reader-title-page h1');
  await expect(title).toBeHidden();
  await sample(page,450,'title');
  await expect(title).toBeHidden();
  await press(page,'Trang sau');
  await expect(page.locator('.reader-paper-turn')).toHaveCount(1);
  const proportions = () => title.evaluate(el => {
    const r=el.getBoundingClientRect();
    return r.width / r.height;
  });
  const during=await proportions();
  expect(during).toBeGreaterThan(0);
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  await expect(title).toBeVisible();
  expect(during).toBeCloseTo(await proportions(),2);
});


