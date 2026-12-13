// Opt in: node scripts/measure-layout4b.cjs baseline.html candidate.html > layout.ndjson
// Reports one line per trial and a median per artifact. No user data or external network.
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { stored } = require('../tests/browser/reader-fixture.cjs');

const fixture = { id: 'layout4b', title: 'Sách đo khổ', count: 2400, revision: 'layout-v1' };
const viewport = { width: 1440, height: 900 };
const log = row => process.stdout.write(JSON.stringify(row) + '\n');

async function install({ id, title, count, revision }) {
  const db = await new Promise((resolve, reject) => {
    const r = indexedDB.open('keyv_library_v2');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  localStorage.setItem('keyv.reader.mode', 'auto');
  const timestamp = Date.now();
  const status = { curCh: count, pct: 99, pctKnown: true, status: 'reading', updatedAt: timestamp };
  try {
    const tx = db.transaction(['books', 'chapters', 'progress'], 'readwrite');
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error('Fixture transaction aborted'));
    });
    tx.objectStore('books').add({ id, title, author: 'QA', genre: 'QA', kind: 'prose', format: 'KVB',
      pal: 'fjord', quote: '', summary: '', hours: '', pinned: true, showcase: true,
      coverStyle: 'scifi-astral', chapters: count, ...status });
    tx.objectStore('progress').add({ bookId: id, ...status, location: {
      chapterKey: id + ':' + count, contentRevision: revision, blockId: 'b0', offset: 0 } });
    for (let n = 1; n <= count; n++) {
      const blocks = Array.from({ length: n === count ? 24 : 1 }, (_, i) => ({
        id: 'b' + i, type: 'p', text: n + '.' + i + ' ' + 'Gió về qua đồi, cành lá lay động bên hồ. '.repeat(10),
      }));
      tx.objectStore('chapters').add({ key: id + ':' + n, bookId: id, chapterIndex: n,
        title: 'Chương ' + n, revision, preview: false, blocks });
    }
    await done; // The production startup migration builds the index before timing begins.
  } finally { db.close(); }
}

function instrument({ id, count }) {
  const state = window.probe4b = { active: 0, transactions: 0 };
  const transact = IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction = function (...args) {
    const tx = transact.apply(this, args);
    if (this.name !== 'keyv_library_v2') return tx;
    state.active++;
    state.transactions++;
    const finish = () => { state.active--; };
    tx.addEventListener('complete', finish);
    tx.addEventListener('abort', () => { state.failed = true; finish(); });
    return tx;
  };
  for (const proto of [IDBObjectStore.prototype, IDBIndex.prototype]) {
    for (const method of ['get', 'getAll', 'getAllKeys', 'getAllRecords', 'openCursor']) {
      const orig = proto[method];
      if (!orig) continue;
      proto[method] = function (...args) {
        const store = (this.objectStore ?? this).name, row = state.row;
        const request = orig.apply(this, args);
        if (!row || !['chapters', 'assets_settings'].includes(store)) return request;
        request.addEventListener('success', () => {
          const result = request.result;
          const size = method.startsWith('getAll') ? result.length : Number(result != null);
          if (store === 'chapters' && method !== 'getAllKeys') {
            row.bodies += size;
            if (size && method === 'get') row.bodyKey = result.key;
          } else if (store === 'chapters') row.keys += size;
          else if (method === 'getAll') row.catalog += size;
          row.lastData = performance.now();
        });
        return request;
      };
    }
  }
  const mounted = () => document.querySelectorAll('article.reader-prose').length;
  new MutationObserver(() => {
    if (state.row) state.row.peakMounted = Math.max(state.row.peakMounted, mounted());
  }).observe(document.body, { childList: true, subtree: true });
  const frame = () => new Promise(requestAnimationFrame);
  state.idle = async () => {
    const start = performance.now();
    do {
      const old = state.transactions;
      await frame();
      await frame();
      if (state.failed) throw new Error('Aborted IndexedDB transaction');
      if (!state.active && old === state.transactions) return;
    } while (performance.now() - start < 15000);
    throw new Error('Shelf refresh not settled');
  };
  state.measure = async action => {
    const open = action === 'dossier';
    const button = open ? Array.from(document.querySelectorAll('.home-actions button'))
      .find(n => n.textContent === 'Hồ sơ') : document.querySelector('.home-resume button');
    const target = open ? '.toc-mini-grid [data-chapter-key="' + id + ':1"]'
      : '[data-phase="content"][data-reader-preview="false"] .reader-pages[data-page-total]';
    if (!button || button.disabled) throw new Error('Missing ' + action + ' entry');
    const row = state.row = { bodies: 0, keys: 0, catalog: 0, peakMounted: 0 };
    const begin = performance.now();
    button.click();
    while (!document.querySelector(target)) {
      if (performance.now() - begin > 15000) throw new Error('Could not reach ' + action);
      await frame();
    }
    await document.fonts.ready;
    await frame();
    const el = document.querySelector(target);
    if (!el?.getBoundingClientRect().width || !row.lastData) throw new Error('Missing geometry or data');
    const end = performance.now();
    row.visibleMs = +(end - begin).toFixed(2);
    row.postDataMs = +(end - row.lastData).toFixed(2);
    delete row.lastData;
    row.mounted = mounted();
    row.peakMounted = Math.max(row.peakMounted, row.mounted);
    const css = getComputedStyle(open ? el : el.querySelector('article'));
    row.font = css.fontSize + ' ' + css.fontFamily;
    if (open) {
      row.rows = document.querySelectorAll('.toc-mini-grid [data-chapter-key]').length;
      if (!document.querySelector('.kvb-preview-head').textContent.includes(count + ' chương'))
        throw new Error('Wrong catalog');
    } else {
      if (el.querySelector('h1')?.textContent !== 'Chương ' + count) throw new Error('Wrong destination');
      row.mapMs = Number(el.dataset.layoutMs);
      row.pages = Number(el.dataset.pageTotal);
      row.columns = Number(el.dataset.columns);
    }
    state.row = null;
    return row;
  };
}

async function measure(browser, html) {
  const sha256 = createHash('sha256').update(fs.readFileSync(html)).digest('hex');
  const ctx = await browser.newContext({ viewport, locale: 'vi-VN', offline: true, reducedMotion: 'reduce' });
  try {
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const cdp = await ctx.newCDPSession(page);
    const heap = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      return +((await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(2);
    };
    await page.goto(pathToFileURL(path.resolve(html)).href);
    await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
    await page.evaluate(install, fixture);
    await page.reload();
    await page.getByRole('button', { name: 'Đọc tiếp · ' + fixture.title, exact: true }).waitFor({ timeout: 30000 });
    await expect(page.locator('.home-trial h1')).toHaveText(fixture.title);
    const saved = await stored(page, 'progress', fixture.id);
    await page.evaluate(instrument, fixture);
    const metric = async action => {
      await page.evaluate(() => window.probe4b.idle());
      const row = await page.evaluate(action => window.probe4b.measure(action), action);
      row.heapMiB = await heap();
      return row;
    };
    const values = {};
    for (let i = 0; i <= 5; i++) {
      const dossier = await metric('dossier');
      assert.equal(dossier.bodies, 0);
      assert.equal(dossier.peakMounted, 0);
      assert.equal(dossier.rows, 12);
      assert.equal(dossier.catalog, fixture.count);
      assert.equal(dossier.keys, fixture.count);
      await page.locator('.dossier-top-close').evaluate(button => button.click());
      await page.locator('.dossier-top-close').waitFor({ state: 'detached' });
      const jump = await metric('jump');
      assert.equal(jump.bodies, 1);
      assert.equal(jump.bodyKey, fixture.id + ':' + fixture.count);
      assert.equal(jump.mounted, 1);
      assert.equal(jump.peakMounted, 1);
      assert(Number.isFinite(jump.mapMs) && jump.pages > 1);
      log({ sha256, trial: i, warmup: i === 0, dossier, jump });
      if (i) for (const [phase, row] of Object.entries({ dossier, jump })) {
        for (const [name, value] of Object.entries(row)) {
          if (typeof value === 'number') (values[phase + '.' + name] ??= []).push(value);
        }
      }
      await page.locator('[aria-label="Thoát phòng đọc"]').evaluate(button => button.click());
      await page.locator('[data-keyv-reader]').waitFor({ state: 'detached' });
    }
    await page.evaluate(() => window.probe4b.idle());
    assert.deepEqual(await stored(page, 'progress', fixture.id), saved);
    assert.deepEqual(errors, []);
    log({ sha256, n: 5, median: Object.fromEntries(Object.entries(values).map(
      ([k, series]) => [k, series.sort((a, b) => a - b)[2]])) });
  } finally { await ctx.close(); }
}

(async () => {
  const files = process.argv.slice(2);
  if (!files.length) files.push('dist/KeyV-preview.html');
  const browser = await chromium.launch({ executablePath: process.env.KEYV_BROWSER_EXECUTABLE,
    headless: true, args: ['--enable-unsafe-swiftshader'] });
  try {
    log({ node: process.version, platform: process.platform, chromium: browser.version(),
      playwright: require('@playwright/test/package.json').version, viewport, fixture,
      visibleMs: 'DOM click to measured visible target after fonts.ready and a frame',
      postDataMs: 'Last observed body/catalog result to that layout, including scheduling and rendering',
      mapMs: 'Reader layout only, from data-layout-ms; no paginator on dossier',
      heapMiB: 'CDP renderer JS heap used after GC, not total RAM' });
    for (const file of files) await measure(browser, file);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
