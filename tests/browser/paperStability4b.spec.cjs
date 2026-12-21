const { test, expect } = require('@playwright/test');
const { seed, progress } = require('./reader-fixture.cjs');

const desktop = { width: 1440, height: 900 };
const portrait = { width: 390, height: 844 };
const shell = page => page.locator('.reader-book-shell');
const mode = page => page.locator('.reader-mode');
const grip = (page, side) => page.locator('.reader-resize-grip[data-side="' + side + '"]');
const state = page => shell(page).evaluate(el => ({
  width: Math.round(el.getBoundingClientRect().width),
  columns: Number(el.dataset.columns),
}));
const prefs = page => page.evaluate(() =>
  Object.fromEntries(Object.entries(localStorage).filter(([key]) => key.startsWith('keyv.reader.paperRatio'))));

test.use({ viewport: desktop, reducedMotion: 'reduce' });
// These cases exercise several complete reader opens and layouts, not
// a single action. Keep the default action/expect limits and zero retries.
test.describe.configure({ timeout: 75_000 });
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await seed(page);
});

async function read(page) {
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(mode(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function anchor(page) {
  // The seeded source anchor is the first glyph of p32. A saved marker alone
  // does not prove it is in the visible leaf after the text reflows.
  await expect.poll(() => page.locator('.reader-body-scroll').evaluate(el => {
    const range = document.createRange();
    const text = el.querySelector('[data-reader-block="p32"] p').firstChild;
    range.setStart(text, 0); range.setEnd(text, 1);
    const r = range.getBoundingClientRect(), box = el.getBoundingClientRect();
    return r.width > 0 && r.left >= box.left && r.right <= box.right &&
      r.top >= box.top && r.bottom <= box.bottom;
  })).toBe(true);
}

async function start(page, side) {
  const box = await grip(page, side).boundingBox();
  const initial = await shell(page).evaluate(el => parseFloat(el.style.getPropertyValue('--paper-width')));
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-resizing', 'true');
  return async width => {
    await page.mouse.move(x + side * (width - initial) / 2, y);
    await expect(grip(page, side)).toHaveAttribute('aria-valuenow', String(width));
    return state(page);
  };
}

async function resize(page, side, width) {
  const move = await start(page, side);
  await move(width);
  await page.mouse.up();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-resizing', 'false');
  await anchor(page);
}

test('4B: thresholds follow each live drag, not only the width before pointerdown', async ({ page }, info) => {
  await read(page);
  const before = await progress(page);
  await mode(page).selectOption('auto');
  const samples = [];
  for (const side of [-1, 1]) {
    const move = await start(page, side);
    const steps = [];
    for (const width of [772, 770, 772, 834, 836, 834, 772, 770, 772]) {
      steps.push(await move(width));
    }
    await expect(page.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
    await page.mouse.up();
    const released = await state(page);
    samples.push({ side, steps, released });
    await anchor(page);
    await grip(page, side).dblclick();
    await expect(shell(page)).toHaveAttribute('data-columns', '2');
  }
  await info.attach('held-pointer', { body: JSON.stringify(samples), contentType: 'application/json' });
  for (const { steps, released } of samples) {
    expect(steps.map(s => s.columns)).toEqual([2, 1, 1, 1, 2, 2, 2, 1, 1]);
    expect(released).toEqual({ width: 772, columns: 1 });
  }
  expect(await progress(page)).toEqual(before);
});

test('4B: single, double and auto keep distinct measures through reflow, reload and reset', async ({ page }) => {
  await read(page);
  const before = await progress(page);
  await mode(page).selectOption('single');
  await resize(page, 1, 480);
  await mode(page).selectOption('double');
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  await resize(page, -1, 960);
  await mode(page).selectOption('single');
  expect(await state(page)).toEqual({ width: 480, columns: 1 });
  await page.reload();
  await read(page);
  expect(await state(page)).toEqual({ width: 480, columns: 1 });
  await anchor(page);
  await mode(page).selectOption('auto');
  await resize(page, 1, 800);
  const saved = await prefs(page);
  await page.setViewportSize(portrait);
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await expect(page.locator('.reader-resize-grip')).toHaveCount(0);
  await anchor(page);
  await page.setViewportSize(desktop);
  await expect.poll(() => state(page)).toEqual({ width: 800, columns: 2 });
  expect(await prefs(page)).toEqual(saved);
  await mode(page).selectOption('double');
  expect(await state(page)).toEqual({ width: 960, columns: 2 });
  await grip(page, -1).press('ArrowRight');
  await expect.poll(() => state(page)).toEqual({ width: 928, columns: 2 });
  await mode(page).selectOption('single');
  await grip(page, 1).dblclick();
  expect((await state(page)).width).not.toBe(480);
  await page.reload();
  await read(page);
  expect((await state(page)).width).not.toBe(480);
  await mode(page).selectOption('double');
  expect(await state(page)).toEqual({ width: 928, columns: 2 });
  await mode(page).selectOption('auto');
  expect(await state(page)).toEqual({ width: 800, columns: 2 });
  await anchor(page);
  expect(await progress(page)).toEqual(before);
});

test('4B: cancel restores the in-band column choice, even if the last draft crossed the threshold', async ({ page }) => {
  await read(page);
  await mode(page).selectOption('auto');
  await resize(page, 1, 800);
  const saved = await prefs(page);
  const before = await progress(page);
  for (const kind of ['escape', 'capture', 'rotation']) {
    const move = await start(page, -1);
    expect(await move(690)).toEqual({ width: 690, columns: 1 });
    if (kind === 'escape') await page.keyboard.press('Escape');
    if (kind === 'capture') {
      await grip(page, -1).evaluate(el => el.releasePointerCapture(1));
      await page.mouse.move(404, 122);
    }
    if (kind === 'rotation') {
      await page.setViewportSize(portrait);
      await expect(page.locator('.reader-resize-grip')).toHaveCount(0);
      await expect(shell(page)).toHaveAttribute('data-columns', '1');
      await anchor(page);
    }
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-resizing', 'false');
    await page.mouse.up();
    if (kind === 'rotation') await page.setViewportSize(desktop);
    await expect.poll(() => state(page)).toEqual({ width: 800, columns: 2 });
    await anchor(page);
    expect(await prefs(page)).toEqual(saved);
  }
  // End exactly at the starting x coordinate after crossing the low
  // threshold. The width is unchanged but the active branch is different.
  const move = await start(page, 1);
  await move(770);
  expect(await move(800)).toEqual({ width: 800, columns: 1 });
  await page.mouse.up();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-resizing', 'false');
  expect(await state(page)).toEqual({ width: 800, columns: 1 });
  await page.reload();
  await read(page);
  expect(await state(page)).toEqual({ width: 800, columns: 1 });
  await anchor(page);
  expect(await progress(page)).toEqual(before);
});

test('4B: legacy width stays with its previous mode after switching and reloading', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'single');
    localStorage.setItem('keyv.reader.paperRatio', '0.45');
  });
  await read(page);
  await expect(mode(page)).toHaveValue('single');
  const initial = await state(page);
  expect(initial.columns).toBe(1);
  expect(initial.width).toBeGreaterThan(550);
  expect(initial.width).toBeLessThan(650);
  await mode(page).selectOption('double');
  await page.reload();
  await read(page);
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  await mode(page).selectOption('single');
  expect(await state(page)).toEqual(initial);
});

test('4B: resizing the desktop window also retains hysteresis without overwriting the saved measure', async ({ page }, info) => {
  await read(page);
  await mode(page).selectOption('auto');
  await resize(page, 1, 920);
  const saved = await prefs(page);
  const before = await progress(page);
  const steps = [];
  // Exercise the same paper widths even when the toolbar gutters change.
  const available = Number(await grip(page, 1).getAttribute('aria-valuemax'));
  const gutters = desktop.width - available;
  for (const desired of [772, 770, 772, 834, 836, 920]) {
    const width = gutters + Math.round(desired * available / 920);
    await page.setViewportSize({ width, height: 900 });
    await expect(grip(page, 1)).toHaveAttribute('aria-valuenow', String(desired));
    steps.push(await state(page));
  }
  await info.attach('window-thresholds', { body: JSON.stringify(steps), contentType: 'application/json' });
  expect(steps.map(s => s.columns)).toEqual([2, 1, 1, 1, 2, 2]);
  expect(await prefs(page)).toEqual(saved);
  await anchor(page);
  expect(await progress(page)).toEqual(before);
});
