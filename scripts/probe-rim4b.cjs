// Optional diagnostic, not a retry or replacement for coverMotion.spec.cjs.
// node scripts/probe-rim4b.cjs [preview.html] [output dir] [chromium|msedge|chrome]
const { chromium, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

const file = path.resolve(process.argv[2] || 'dist/KeyV-preview.html');
const out = process.argv[3] || 'test-results/rim4b';
const channel = process.argv[4] || 'chromium';
const viewport = { width: 384, height: 662 };
const deviceScaleFactor = 2;
const sha256 = createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// Compare rendered colors, not PNG bytes, at a single frozen pose. Box x/y
// are device-pixel offsets from the top left of the saved strip (inclusive).
async function compare(frames) {
  const pixels = [];
  const canvas = document.createElement('canvas');
  for (const encoded of frames) {
    const image = new Image();
    image.src = 'data:image/png;base64,' + encoded;
    await image.decode();
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    pixels.push(ctx.getImageData(0, 0, image.width, image.height).data);
  }
  const { width, height } = canvas;
  const delta = (a, b) => {
    let count = 0, maximum = 0, left = width, top = height, right = -1, bottom = -1;
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.max(...[0, 1, 2].map(c => Math.abs(a[i + c] - b[i + c])));
      if (!d) continue;
      const x = i / 4 % width, y = Math.floor(i / 4 / width);
      left = Math.min(left, x); top = Math.min(top, y);
      right = Math.max(right, x); bottom = Math.max(bottom, y);
      maximum = Math.max(maximum, d);
      count++;
    }
    return { count, maximum, box: count ? [left, top, right, bottom] : null };
  };
  const [a, a2, b, b2, restored] = pixels;
  return { width, height, AA: delta(a, a2), AB: delta(a2, b), BB: delta(b, b2),
    BA: delta(b2, restored), restored: delta(a, restored) };
}

async function sample(page, name, phase) {
  const shell = page.locator('.reader-book-shell');
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', phase);
  const bounds = await shell.boundingBox();
  const clip = { x: Math.floor(bounds.x - 8), y: Math.floor(bounds.y - 9),
    width: Math.ceil(bounds.width + 16), height: 14 };
  const pose = () => shell.evaluate(el => ({
    clipPath: el.querySelector('.reader-case').style.clipPath,
    transform: el.querySelector('.reader-hard-leaf').style.transform,
    scale: el.style.scale,
  }));
  const before = await pose();
  const board = page.locator('.reader-case');
  const frames = [];
  try {
    for (const id of ['A', 'A2', 'B', 'B2', 'restored']) {
      if (id === 'B') await board.evaluate(el => { el.style.visibility = 'hidden'; });
      if (id === 'restored') await board.evaluate(el => el.style.removeProperty('visibility'));
      const png = await page.screenshot({ clip, path: path.join(out, name + '-' + id + '.png') });
      frames.push(png.toString('base64'));
    }
  } finally { await board.evaluate(el => el.style.removeProperty('visibility')); }
  const after = await pose();
  return { name, clip, before, after, ...await page.evaluate(compare, frames) };
}

(async () => {
  assert(['chromium', 'msedge', 'chrome'].includes(channel));
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'],
    ...(channel === 'chromium' ? { executablePath: process.env.KEYV_BROWSER_EXECUTABLE } : { channel }) });
  try {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor, locale: 'vi-VN',
      offline: true, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    const errors = [], rows = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    await page.goto(pathToFileURL(file).href);
    const press = name => page.locator('[data-keyv-reader]').getByRole('button', { name, exact: true })
      .evaluate(button => button.click());
    await page.locator('.home-actions').getByRole('button', { name: /Đọc thử/ }).click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
    await press('Tùy chỉnh đọc');
    await press('Trang');
    await press('Bìa cứng');
    await expect(page.getByRole('button', { name: 'Bìa cứng', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await press('Đóng tùy chỉnh');
    await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 1000).toISOString()));
    await press('Chạm bìa để mở');
    await page.clock.runFor(150);
    rows.push(await sample(page, 'lift150', 'opening'));
    await page.clock.runFor(540);
    rows.push(await sample(page, 'open', 'title'));
    await press('Trang trước');
    let prev = 0;
    for (const ms of [484, 500, 516]) {
      await page.clock.runFor(ms - prev);
      rows.push(await sample(page, 'close' + ms, 'closing'));
      prev = ms;
    }
    const report = { sha256, platform: process.platform, viewport, deviceScaleFactor, channel,
      version: browser.version(), rows, errors };
    fs.writeFileSync(path.join(out, 'diff.json'), JSON.stringify(report, null, 2) + '\n');
    for (const row of rows) {
      console.log(row.name, 'AA/AB/BB/BA/restored:', row.AA.count, row.AB.count, row.BB.count, row.BA.count, row.restored.count);
      assert.deepEqual(row.before, row.after, row.name + ': pose changed');
      assert.equal(row.AA.count + row.BB.count + row.restored.count, 0, row.name + ': unstable control');
      assert.equal(row.AB.count, row.BA.count, row.name + ': asymmetric evidence');
      assert.equal(row.AB.count > 0, row.name === 'open', row.name + ': unexpected rear rim');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
