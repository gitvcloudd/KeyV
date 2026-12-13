// npm run build && npm run test:pwa. Independent of the file:// and Vite
// suites: isolated profile, loopback only, the same origin throughout.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { mkdtemp, readFile, writeFile, cp, rm } = require('node:fs/promises');
const { join, extname } = require('node:path');
const { tmpdir } = require('node:os');
const { execFileSync } = require('node:child_process');
const { chromium, expect } = require('@playwright/test');
const { BOOK, stored, progress, resume } = require('./browser/reader-fixture.cjs');

const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2' };
const marker = page => page.locator('meta[name=keyv-shell]').getAttribute('content');
const update = page => page.evaluate(async () => (await navigator.serviceWorker.ready).update().then(() => true));
const cacheNames = page => page.evaluate(() => caches.keys()).then(names => names.sort());

function localServer(dist) {
  const state = { dist, broken: false };
  const server = createServer(async (request, response) => {
    const url = request.url === '/' ? '/index.html' : request.url;
    if (!/^\/(?:index\.html|sw\.js|manifest\.webmanifest|icons\/keyv-(?:192|512)\.png|assets\/[\w.-]+\.(?:css|js|woff2?))$/.test(url)) {
      response.writeHead(404).end();
      return;
    }
    try {
      // Simulate an interrupted update hidden behind a host's SPA rewrite.
      const name = state.broken && url === '/icons/keyv-512.png' ? '/index.html' : url;
      const body = await readFile(join(state.dist, name));
      response.writeHead(200, { 'Content-Type': mime[extname(name)], 'Cache-Control': 'no-store' }).end(body);
    } catch { response.writeHead(404).end(); }
  });
  return Object.assign(state, {
    listen: () => new Promise(resolve => server.listen(0, '127.0.0.1',
      () => resolve('http://127.0.0.1:' + server.address().port))),
    stop: () => new Promise(resolve => {
      if (!server.listening) return resolve();
      server.close(resolve);
      server.closeAllConnections();
    })
  });
}

async function fixture(page) {
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
  await page.evaluate(async bookId => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const tx = db.transaction(['books', 'chapters', 'progress'], 'readwrite');
    const book = tx.objectStore('books').get(bookId);
    book.onsuccess = () => tx.objectStore('books').put({ ...book.result, pct: 0, status: 'reading', curCh: 1 });
    const key = bookId + ':1';
    const prefix = '🗝️ Đêm mưa. '.normalize('NFD');
    const blocks = Array.from({ length: 70 }, (_, i) => ({ id: 'p' + i, type: 'p',
      text: i === 32 ? prefix + 'Mốc ngoại tuyến.' : 'Liền sau trang giấy. '.repeat(18) }));
    tx.objectStore('chapters').put({ key, bookId, chapterIndex: 1, title: 'Sách thử nội bộ',
      preview: false, revision: 'r', blocks });
    tx.objectStore('progress').put({ bookId, pct: 0, curCh: 1, status: 'reading', updatedAt: Date.now(),
      location: { chapterKey: key, contentRevision: 'r', blockId: 'p32', offset: prefix.length } });
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
    localStorage.setItem('keyv.reader.style.v1.paper', 'raw');
    await caches.open('unrelated-cache');
  }, BOOK);
}

test('4F: interrupted update, two live tabs, saved position and cold offline reboot', { timeout: 90000 }, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'keyv-4f-'));
  const server = localServer('dist');
  const origin = await server.listen();
  const errors = [];
  const open = async (dir, offline = false) => {
    const browser = await chromium.launchPersistentContext(join(temp, dir), {
      executablePath: process.env.KEYV_BROWSER_EXECUTABLE, headless: true, offline,
      viewport: { width: 390, height: 704 }, reducedMotion: 'reduce', args: ['--disable-webgl']
    });
    browser.on('weberror', e => errors.push(e.error().message));
    return browser;
  };
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally {
      await server.stop();
      await rm(temp, { recursive: true, force: true });
    }
  });

  const other = join(temp, 'other');
  await cp('dist', other, { recursive: true });
  const html = join(other, 'index.html');
  await writeFile(html, (await readFile(html, 'utf8')).replace('<title>', '<title>Update fixture · '));
  execFileSync(process.execPath, ['scripts/build-pwa.mjs', other]);
  const buildB = (await readFile(html, 'utf8')).match(/name="keyv-shell" content="([a-f0-9]+)"/)[1];

  browser = await open('reader');
  const shelf = await browser.newPage();
  await shelf.goto(origin);
  await shelf.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  const buildA = await marker(shelf);
  assert.notEqual(buildA, buildB);
  const shell = id => 'keyv-shell-v1-' + id;
  await fixture(shelf);
  const before = await progress(shelf);
  assert.deepEqual(await cacheNames(shelf), [shell(buildA), 'unrelated-cache']);
  await shelf.evaluate(async () => {
    window.updates = [];
    navigator.serviceWorker.addEventListener('message', event => {
      if (event.data?.type === 'keyv:update') window.updates.push(event.data.ready);
    });
  });

  server.dist = other;
  server.broken = true;
  await update(shelf);
  await expect(shelf.locator('[data-keyv-update="interrupted"]')).toBeVisible();
  assert.deepEqual(await cacheNames(shelf), [shell(buildA), 'unrelated-cache']);
  const reader = await browser.newPage();
  assert.ok((await reader.goto(origin)).fromServiceWorker());
  assert.equal(await marker(reader), buildA);
  await resume(reader);
  const button = name => reader.getByRole('button', { name, exact: true });
  await reader.locator('.reader-nav-open').click();
  await button('Dấu trang').click();
  await button('Thêm dấu trang').click();
  const bookmark = await reader.locator('[data-bookmark]').first().getAttribute('data-bookmark');
  const mark = await stored(reader, 'bookmarks', bookmark);
  assert.ok(mark.sourceHash);
  await reader.keyboard.press('Escape');

  server.broken = false;
  await update(shelf);
  await expect.poll(() => shelf.evaluate(() => window.updates.at(-1))).toBe(false);
  await expect(shelf.locator('[data-keyv-update="new"]')).toHaveCount(0);
  assert.equal(await marker(reader), buildA);
  await button('Thoát phòng đọc').click();
  await expect(shelf.locator('[data-keyv-update="new"]')).toBeVisible();
  await reader.close();
  assert.equal(await shelf.evaluate(async () => (await navigator.serviceWorker.ready).waiting?.state), 'installed');
  assert.deepEqual(await progress(shelf), before);
  await server.stop();
  await shelf.close();
  await browser.close();

  browser = await open('reader', true);
  const cold = await browser.newPage();
  assert.ok((await cold.goto(origin)).fromServiceWorker());
  assert.equal(await marker(cold), buildB);
  assert.deepEqual(await cacheNames(cold), [shell(buildB), 'unrelated-cache']);
  await resume(cold);
  assert.deepEqual(await progress(cold), before);
  assert.deepEqual(await stored(cold, 'bookmarks', bookmark), mark);
  assert.equal(await cold.evaluate(() => localStorage.getItem('keyv.reader.style.v1.paper')), 'raw');
  assert.ok(await cold.evaluate(async () => (await document.fonts.load('19px Literata', 'Đọc sách')).length));
  assert.deepEqual(errors, []);
  await browser.close();

  browser = await open('blank', true);
  await assert.rejects((await browser.newPage()).goto(origin), /ERR_INTERNET_DISCONNECTED|ERR_CONNECTION_REFUSED/);
  t.diagnostic(JSON.stringify({ buildA, buildB, bookmark: mark.location, saved: before.location }));
});

test('4G.3: cold offline chapter, explicit OLED on light OS, reload and unavailable link', { timeout: 90000 }, async t => {
  const temp = await mkdtemp(join(tmpdir(), 'keyv-4g-'));
  const server = localServer('dist');
  const origin = await server.listen();
  const start = offline => chromium.launchPersistentContext(temp, {
    executablePath: process.env.KEYV_BROWSER_EXECUTABLE, headless: true, offline,
    viewport: { width: 390, height: 704 }, colorScheme: 'light',
    reducedMotion: 'reduce', args: ['--disable-webgl']
  });
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally {
      await server.stop();
      await rm(temp, { recursive: true, force: true });
    }
  });
  browser = await start(false);
  const shelf = await browser.newPage();
  await shelf.goto(origin);
  await shelf.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
  await fixture(shelf);
  await shelf.evaluate(() => localStorage.setItem('keyv.reader.style.v1.paper', 'night-oled'));
  const saved = await progress(shelf);
  await browser.close();
  await server.stop();

  browser = await start(true);
  const page = await browser.newPage();
  // Inspect each rendered frame up to content rather than just the final
  // paper. about:blank before the navigation is not part of the application.
  await page.addInitScript(() => {
    window.readingFrames = [];
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const frame = () => {
      const room = document.querySelector('[data-keyv-reader]');
      const pending = document.querySelector('#library-shell[aria-hidden=true]');
      if (document.body && location.hash.startsWith('#/read/')) {
        const style = room ? getComputedStyle(room) : pending ? getComputedStyle(pending, '::after')
          : getComputedStyle(document.documentElement);
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = style.backgroundColor;
        ctx.fillRect(0, 0, 1, 1);
        const [r,g,b,a] = ctx.getImageData(0, 0, 1, 1).data;
        window.readingFrames.push({ phase: room?.dataset.phase ?? (pending ? 'pending' : 'boot'),
          dark: a === 255 && Math.max(r,g,b) < 128 });
      }
      if (room?.dataset.phase !== 'content' && !document.querySelector('.chapter-unavailable')) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  const room = page.locator('[data-keyv-reader]');
  for (const visit of ['open', 'reload']) {
    const response = visit === 'open' ? await page.goto(origin + '/#/read/kiem-lai/kiem-lai%3A1') : await page.reload();
    assert.ok(response.fromServiceWorker());
    await expect(room).toHaveAttribute('data-paper', 'night-oled');
    await page.waitForFunction(() => window.readingFrames.at(-1)?.phase === 'content');
    const frames = await page.evaluate(() => window.readingFrames);
    assert.deepEqual(frames.filter(f => !f.dark), []);
    assert.deepEqual(await progress(page), saved);
  }
  await page.goto(origin + '/#/read/missing/unknown');
  await expect(page.locator('.chapter-unavailable')).toHaveCSS('color-scheme', 'dark');
  await page.getByRole('button', { name: 'Về thư viện' }).click();
  await expect(page.locator('#library-shell')).not.toHaveAttribute('aria-hidden', 'true');
});
