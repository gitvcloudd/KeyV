const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.KEYV_BROWSER_EXECUTABLE,
    args: ['--enable-unsafe-swiftshader'] });
  try {
    for (const [width, height, mode] of [[390, 704, 'auto'], [844, 390, 'auto'],
      [1440, 900, 'auto'], [390, 704, 'scroll']]) {
      const compact = width <= 760 || height <= 520;
      const shared = compact && mode !== 'scroll';
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: compact,
        isMobile: compact, reducedMotion: 'reduce', offline: true });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(7000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.addInitScript(mode => {
          localStorage.setItem('keyv.reader.mode', mode);
          localStorage.setItem('keyv.animate', 'no');
        }, mode);
        await page.goto(pathToFileURL(resolve('dist/KeyV-preview.html')).href);
        await page.locator('.home-actions button').first().click();
        const phase = name => page.locator('[data-keyv-reader][data-phase=' + name + ']').waitFor();
        const tap = async name => {
          const button = page.getByRole('button', {name, exact: true});
          if (compact) await button.tap();
          else await button.click();
        };
        const closeDialog = async () => {
          await page.keyboard.press('Escape');
          await page.locator('dialog[open]').waitFor({state: 'hidden'});
        };
        await phase('cover');
        if (shared) {
          const hit = await page.locator('.cover-hit').boundingBox();
          assert(hit);
          const center = () => page.touchscreen.tap(hit.x + hit.width / 2, hit.y + hit.height / 2);
          await center();
          await page.locator('.reader-page-tools').waitFor({state: 'hidden'});
          await phase('cover');
          await center();
          await tap('Mở công cụ');
        }
        let original;
        for (const name of ['cover', 'title', 'content']) {
          if (name !== 'cover') {
            await page.keyboard.press('ArrowRight');
            await phase(name);
          }
          const root = page.locator('[data-keyv-reader]');
          if (mode === 'scroll') {
            assert.equal(await root.locator('.reader-page-tools').count(), 0);
            continue;
          }
          const settings = root.getByRole('button', {name: 'Tùy chỉnh đọc', exact: true});
          const bounds = await settings.boundingBox();
          assert(bounds && bounds.width >= 44 && bounds.height >= 44);
          original ??= bounds;
          assert.deepEqual(bounds, original);
          await tap('Tùy chỉnh đọc');
          await root.locator('dialog.reading-panel[open]').waitFor();
          await closeDialog();
          await tap('Mục lục');
          await root.locator('dialog.reader-navigator[open]').waitFor();
          await closeDialog();
          await tap('Mở tìm kiếm');
          await root.locator('dialog.reader-navigator[open]').waitFor();
          await closeDialog();
          await phase(name);
          if (mode !== 'scroll' && process.env.KEYV_TOOLS_SCREENSHOTS) {
            await page.screenshot({path: resolve(process.env.KEYV_TOOLS_SCREENSHOTS, width + '-' + name + '.jpg')});
          }
        }
        if (shared) {
          await page.getByRole('button', {name: 'Trang trước', exact: true}).tap();
          await phase('title');
          await page.keyboard.press('ArrowLeft');
          await phase('cover');
          assert.deepEqual(await page.getByRole('button', {name:'Tùy chỉnh đọc',exact:true}).boundingBox(), original);
        }
        assert.deepEqual(errors, []);
        console.log(width + ' × ' + height + ' ' + mode + ' passed');
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
