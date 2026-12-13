// Opt-in: after npm run build, run node scripts/measure-progress4a.cjs [baseline.html] [candidate.html].
// Each standalone opens offline in a fresh, disposable Chromium context. JSON goes to stdout only.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium, expect } = require('@playwright/test');
const { stored } = require('../tests/browser/reader-fixture.cjs');

const fixture = { bookId: 'synthetic-4a', title: 'Đo tiến độ 4A', count: 2400, revision: 'timing-v1' };
const viewport = { width: 1440, height: 900 };

async function installBook({ bookId, title, count, revision }) {
  const db = await new Promise((resolve, reject) => {
    const r = indexedDB.open('keyv_library_v2');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  const key = bookId + ':' + count;
  const text = 'Gió về qua thung lũng, tiếng suối xa dần. ';
  const blocks = Array.from({ length: 300 }, (_, i) =>
    ({ id: 'b' + i, type: 'p', text: 'Đoạn ' + i + '. ' + text.repeat(12) }));
  const before = (count - 1) * text.length * 10;
  const length = blocks.reduce((sum, b) => sum + b.text.length, 0);
  const pct = Math.floor(100 * before / (before + length));
  try {
    const tx = db.transaction(['books', 'chapters', 'progress'], 'readwrite');
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error || new Error('Fixture aborted'));
    });
    const book = { id: bookId, title, kind: 'prose', format: 'KVB', author: 'QA', genre: 'QA',
      quote: '', summary: '', hours: '', pinned: true, showcase: true, pal: 'fjord',
      coverStyle: 'scifi-astral', chapters: count, updatedAt: Date.now(),
      curCh: count, pct, pctKnown: true, status: 'reading' };
    tx.objectStore('books').add(book);
    tx.objectStore('progress').add({ bookId, curCh: count, pct, pctKnown: true,
      status: 'reading', updatedAt: book.updatedAt,
      location: { chapterKey: key, contentRevision: revision, blockId: 'b0', offset: 0 } });
    for (let n = 1; n <= count; n++) {
      tx.objectStore('chapters').add({ key: bookId + ':' + n, bookId, chapterIndex: n,
        title: 'Chương ' + n, revision, preview: false,
        blocks: n === count ? blocks : [{ id: 'b0', type: 'p', text: text.repeat(10) }] });
    }
    await done; // The app, not this fixture, builds the catalog during reload.
    return { key, length, before };
  } finally { db.close(); }
}

// Observe real read/write transactions without replacing their responses or timing.
// Only the progress write path is measured: opening the reader, the app's shelf refresh,
// seeding, and independent reads by this script must not inflate chapter read counts.
function observe({ bookId, title, count, revision, key, length, before }) {
  const state = window.probe4a = { started: 0, committed: 0, events: 0, failed: 0 };
  const watched = new WeakMap();
  const transaction = IDBDatabase.prototype.transaction;
  IDBDatabase.prototype.transaction = function (...args) {
    const begin = performance.now();
    const tx = transaction.apply(this, args);
    if (this.name !== 'keyv_library_v2' || tx.mode !== 'readwrite' || !tx.objectStoreNames.contains('progress')) return tx;
    state.started++;
    const batch = state.batch;
    const row = { begin };
    watched.set(tx, row);
    if (batch) batch.writes.push(row);
    tx.addEventListener('complete', () => { row.end = performance.now(); state.committed++; });
    tx.addEventListener('abort', () => { state.failed++; });
    return tx;
  };
  for (const proto of [IDBObjectStore.prototype, IDBIndex.prototype]) {
    for (const method of ['get', 'getAll', 'getAllKeys', 'getKey', 'getAllRecords',
      'openCursor', 'openKeyCursor', 'count', 'put', 'add', 'delete']) {
      const fn = proto[method];
      if (!fn) continue;
      proto[method] = function (...args) {
        const store = this.objectStore ?? this;
        const entry = watched.get(store.transaction);
        const request = fn.apply(this, args);
        if (!entry || !state.batch) return request;
        const name = [store.name, ...(this.objectStore ? [this.name] : []), method].join('.');
        const op = state.batch.operations[name] ??= { calls: 0, rows: 0 };
        op.calls++;
        if (store.name === 'progress' && ['put', 'add'].includes(method)) {
          const { location, bookId, curCh, pct, pctKnown } = args[0];
          Object.assign(entry, { location, bookId, curCh, pct, pctKnown });
        }
        request.addEventListener('success', () => {
          const result = request.result;
          op.rows += method.startsWith('getAll') ? result.length : Number(result != null);
        });
        return request;
      };
    }
  }
  window.addEventListener('keyv:reader-progress', e => {
    if (e.detail.id !== bookId) return;
    state.events++;
    state.notify?.();
  });
  state.run = async ({ turns, burst }) => {
    const root = document.querySelector('.reader-pages');
    const next = document.querySelector('[aria-label="Trang sau"]');
    const exit = document.querySelector('[aria-label="Thoát phòng đọc"]');
    const initial = +root.dataset.pageFirst;
    const blocks = [...root.querySelectorAll('[data-reader-block]')].map(el =>
      ({ id: el.dataset.readerBlock, size: el.textContent.length }));
    if (initial + turns > +root.dataset.pageTotal) throw new Error('Benchmark would cross chapter boundary');
    const events = state.events, commits = state.committed, starts = state.started;
    const batch = state.batch = { writes: [], operations: {}, peakOutstanding: 0, peakBacklog: 0 };
    const submissions = [];
    const waitFor = n => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Write queue did not drain: ' + (state.events - events))), 30000);
      state.notify = () => {
        if (state.events - events >= n || state.failed) {
          clearTimeout(timer);
          state.notify = null;
          resolve();
        }
      };
      state.notify();
    });
    for (let i = 1; i <= turns; i++) {
      if (next.disabled || !next.isConnected) throw new Error('Next page unavailable');
      const submitted = performance.now();
      next.click();
      if (+root.dataset.pageFirst !== initial + i) throw new Error('Expected exactly one new page');
      const { from } = JSON.parse(root.dataset.pageRanges)[0];
      submissions.push({ submitted, from });
      batch.peakOutstanding = Math.max(batch.peakOutstanding, i - (state.committed - commits));
      // FIFO depth behind the first uncommitted position, not an IndexedDB-internal queue.
      batch.peakBacklog = Math.max(0, batch.peakOutstanding - 1);
      if (!burst) await waitFor(i);
    }
    if (burst) {
      batch.outstandingAtExit = turns - (state.committed - commits);
      const exited = performance.now();
      batch.exitAfterLastClickMs = exited - submissions.at(-1).submitted;
      exit.click(); // same task as the last turn; resume on the next task, not after writes drain
      await new Promise(resolve => setTimeout(resolve, 0));
      const resume = document.querySelector('.home-resume button');
      if (root.isConnected || resume?.textContent !== 'Đọc tiếp · ' + title || resume.disabled)
        throw new Error('Reader did not exit or resume button not available');
      batch.outstandingAtResume = turns - (state.committed - commits);
      batch.exitToResumeMs = performance.now() - exited;
      resume.click();
    }
    await waitFor(turns);
    if (state.failed || state.started - starts !== turns || state.committed - commits !== turns ||
        state.events - events !== turns) throw new Error('Missing, duplicate or aborted commit');
    state.batch = null;
    for (const [i, write] of batch.writes.entries()) {
      const { submitted, from } = submissions[i];
      let offset = from;
      const block = blocks.find(b => {
        if (offset < b.size) return true;
        offset -= b.size;
      });
      const loc = write.location;
      if (write.bookId !== bookId || write.curCh !== count || loc?.chapterKey !== key ||
          loc?.contentRevision !== revision || loc?.blockId !== block?.id || loc?.offset !== offset ||
          !write.pctKnown || write.pct !== Math.min(99, Math.floor(100 * (before + from) / (before + length))) ||
          (i && submissions[i - 1].from >= from)) throw new Error('Incorrect committed point at turn ' + (i + 1));
      write.queueAndDispatchMs = write.begin - submitted;
      write.txMs = write.end - write.begin;
      write.clickToCommitMs = write.end - submitted;
    }
    return { ...batch, lastPage: initial + turns };
  };
}

async function measure(browser, html) {
  const ctx = await browser.newContext({ viewport, offline: true, reducedMotion: 'reduce', locale: 'vi-VN' });
  try {
    const errors = [];
    const page = await ctx.newPage();
    page.on('pageerror', error => errors.push(error.message));
    const cdp = await ctx.newCDPSession(page);
    const heapMiB = async () => {
      await cdp.send('HeapProfiler.collectGarbage');
      return +((await cdp.send('Runtime.getHeapUsage')).usedSize / 1048576).toFixed(2);
    };
    const reader = page.locator('[data-keyv-reader][data-phase="content"][data-reader-preview="false"]');
    const waitUntilReading = async () => {
      await reader.waitFor();
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await expect(reader.locator('article')).toHaveCount(1);
    };
    const resume = async () => {
      await page.getByRole('button', { name: 'Đọc tiếp · ' + fixture.title, exact: true }).click();
      await waitUntilReading();
    };
    const marker = () => stored(page, 'progress', fixture.bookId);
    await page.goto(pathToFileURL(html).href);
    await page.locator('.home-actions button:enabled').first().waitFor();
    await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
    const source = await page.evaluate(installBook, fixture);
    await page.reload();
    await resume();
    await page.evaluate(observe, { ...fixture, ...source });
    const zero = await marker();
    await page.getByRole('combobox', { name: 'Chế độ đọc' }).selectOption('single');
    await page.getByRole('button', { name: 'Tăng cỡ chữ' }).click();
    await page.getByRole('button', { name: 'Giảm cỡ chữ' }).click();
    await page.locator('.reader-pages[data-page-first="1"]').waitFor();
    assert.equal(await page.evaluate(() => window.probe4a.started), 0, 'Reflow must not write');
    assert.deepEqual(await marker(), zero);
    const run = (turns, burst = false) => page.evaluate(
      opts => window.probe4a.run(opts), { turns, burst });
    await run(1); // warm-up, excluded from both timing series
    const heapBeforeMiB = await heapMiB();
    const serial = await run(100);
    const heapAfterMiB = await heapMiB();
    const after100 = await marker();
    assert.deepEqual(after100.location, serial.writes.at(-1).location);
    const burst = await run(10, true);
    assert.ok(burst.outstandingAtExit > 0 && burst.outstandingAtResume > 0);
    await waitUntilReading();
    const saved = await marker();
    assert.deepEqual(saved.location, burst.writes.at(-1).location);
    const checkReopen = async () => {
      await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-first', String(burst.lastPage));
      const visible = await page.locator('.reader-pages').evaluate((root, location) => {
        const el = root.querySelector('[data-reader-block="' + location.blockId + '"] p').firstChild;
        const range = document.createRange();
        range.setStart(el, location.offset);
        range.setEnd(el, location.offset + 1);
        const r = range.getBoundingClientRect(), box = root.getBoundingClientRect();
        return r.left >= box.left - 1 && r.right <= box.right + 1 && r.bottom > box.top && r.top < box.bottom;
      }, saved.location);
      assert(visible, 'Reopened page must contain the committed character');
      assert.deepEqual(await marker(), saved);
    };
    await checkReopen();
    assert.equal(await page.evaluate(() => window.probe4a.started), 111, 'No extra flush on exit or resume');
    await page.reload();
    await resume();
    await checkReopen();
    assert.deepEqual(errors, []);
    return { sha256: createHash('sha256').update(fs.readFileSync(html)).digest('hex'),
      source, heapBeforeMiB, heapAfterMiB, serial: summarize(serial), burst: summarize(burst),
      savedPoint: saved.location, reopenedAndReloaded: true, extraReflowWrites: 0 };
  } finally { await ctx.close(); }
}

function summarize({ writes, ...batch }) {
  const stats = key => {
    const sorted = writes.map(row => row[key]).sort((a, b) => a - b);
    const mid = (sorted.length - 1) / 2;
    return { median: +((sorted[Math.floor(mid)] + sorted[Math.ceil(mid)]) / 2).toFixed(2),
      p95: +sorted[Math.ceil(sorted.length * .95) - 1].toFixed(2),
      max: +sorted.at(-1).toFixed(2) };
  };
  return { ...batch, committed: writes.length, transactionMs: stats('txMs'),
    clickToCommitMs: stats('clickToCommitMs'), queueAndDispatchMs: stats('queueAndDispatchMs'),
    rawTransactionMs: writes.map(w => +w.txMs.toFixed(2)),
    rawClickToCommitMs: writes.map(w => +w.clickToCommitMs.toFixed(2)) };
}

(async () => {
  const files = process.argv.slice(2);
  if (!files.length) files.push(path.join(__dirname, '../dist/KeyV-preview.html'));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.KEYV_BROWSER_EXECUTABLE,
    args: ['--enable-unsafe-swiftshader'] });
  try {
    const results = [];
    for (const file of files) results.push(await measure(browser, path.resolve(file)));
    console.log(JSON.stringify({ chromium: browser.version(), playwright: require('@playwright/test/package.json').version,
      platform: process.platform, node: process.version, viewport, fixture,
      memory: 'CDP renderer JS heap used MiB after GC, not total RAM', results }, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
