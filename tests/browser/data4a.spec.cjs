const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { BOOK, ready, seed, progress, stored, resume, transport } = require('./reader-fixture.cjs');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'scroll'));
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function edit(page, changes) {
  await page.evaluate(async changes => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction([...new Set(changes.map(c => c.store))], 'readwrite');
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
        for (const { store, value, key } of changes) {
          if (key) tx.objectStore(store).delete(key);
          else tx.objectStore(store).put(value);
        }
      });
    } finally { db.close(); }
  }, changes);
}

async function proof(testInfo, data) {
  await testInfo.attach('data-4a', { body: JSON.stringify({ transport, ...data }), contentType: 'application/json' });
}

async function dossier(page) {
  const button = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
  if (await button.getAttribute('aria-pressed') !== 'true') await button.click();
  await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
  await page.locator('.home-actions').getByRole('button', { name: 'Hồ sơ' }).click();
  await expect(page.getByRole('dialog', { name: 'Hồ sơ ấn bản' }).locator('h2')).toHaveText('Kiếm Lai');
}

test('4A: two open tabs add one listing, no download/marker; stale tab cannot erase a real 5%', async ({ page, context }, info) => {
  const other = await context.newPage();
  other.on('pageerror', e => { throw e; });
  await Promise.all([ready(page), ready(other)]);
  if (transport === 'file') await context.setOffline(true);
  const id = 'dai-viet-su-ky';
  for (const tab of [page, other]) {
    await tab.locator('.nav-pill-tab').filter({ hasText: 'Kho sách' }).click();
    await expect(tab.locator('.catalog-actions button').first()).toHaveAccessibleName(/^Lưu vào tủ Đại Việt/);
  }
  const save = tab => tab.locator('.catalog-actions').first().getByRole('button', { name: /^Lưu vào tủ Đại Việt/ }).click();
  await save(page);
  await expect(page.locator('.catalog-actions button').first()).toHaveAccessibleName(/^Đã lưu Đại Việt/);
  const profile = await stored(page, 'books', id);
  expect(profile).toMatchObject({ status: 'unread', pct: 0, curCh: 0, hours: '' });
  expect(await stored(page, 'progress', id)).toBeNull();
  expect(await stored(page, 'chapters', id + ':1')).toBeNull();
  const existing = { bookId: id, status: 'reading', pct: 5, curCh: 2, updatedAt: Date.now() };
  await edit(page, [
    { store: 'progress', value: existing },
    { store: 'books', value: { ...profile, status: 'reading', pct: 5, curCh: 2 } }
  ]);
  await save(other);
  await expect(other.locator('.kv-toast')).toContainText('đã có sẵn');
  expect(await stored(other, 'progress', id)).toEqual(existing);
  expect((await stored(other, 'books', id)).pct).toBe(5);
  await proof(info, { tabs: 2, before: profile.pct, preserved: existing.pct });
});

test('4A: legacy migration, hierarchical bounded dossier reads zero bodies and refuses a removed target', async ({ page }, info) => {
  await seed(page);
  const original = await stored(page, 'chapters', BOOK + ':1');
  const prev = await progress(page);
  const chapter = (key, chapterIndex, extra = {}) => ({ store: 'chapters', value: {
    ...original, key, title: key, chapterIndex, blocks: [{ id: 'p', type: 'p', text: 'Nội dung ' + key }], ...extra
  } });
  const location = { ...prev.location, chapterKey: 'z-two' };
  await edit(page, [
    { store: 'chapters', key: original.key },
    chapter('a-ten', 10), chapter('z-two', 2, { parentKey: 'part', blocks: original.blocks }),
    chapter('vol', 1, { role: 'volume', blocks: [] }),
    chapter('part', 1, { role: 'part', parentKey: 'vol', blocks: [] }),
    ...Array.from({ length: 14 }, (_, i) => chapter('later-' + i, 11 + i)),
    { store: 'progress', value: { ...prev, location } },
    { store: 'bookmarks', value: { id: 'survivor', bookId: BOOK, label: 'Giữ nguyên' } }
  ]);
  await page.reload();
  await expect(page.locator('.home-actions')).toContainText('Đọc tiếp');
  const state = await page.evaluate(async () => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const state = { version: db.version, stores: [...db.objectStoreNames] };
    db.close();
    window.bodyReads = [];
    for (const proto of [IDBObjectStore.prototype, IDBIndex.prototype]) {
      for (const method of ['get', 'getAll', 'getAllRecords', 'openCursor']) {
        const orig = proto[method];
        if (!orig) continue;
        proto[method] = function(...args) {
          if ((this.objectStore ?? this).name === 'chapters') window.bodyReads.push(method);
          return orig.apply(this, args);
        };
      }
    }
    return state;
  });
  expect(state).toEqual({ version: 2, stores: ['assets_settings', 'bookmarks', 'books', 'chapters', 'progress'] });
  await dossier(page);
  const grid = page.locator('.toc-mini-grid');
  const keys = () => grid.locator('[data-chapter-key]').evaluateAll(els => els.map(e => e.dataset.chapterKey));
  await expect(grid.locator('button')).toHaveCount(12);
  expect((await keys()).slice(0, 2)).toEqual(['z-two', 'a-ten']);
  const folder = grid.getByRole('button', { name: /part/ });
  await folder.click();
  await expect(folder).toHaveAttribute('aria-expanded', 'false');
  await expect(grid.locator('[data-chapter-key="z-two"]')).toHaveCount(0);
  await folder.click();
  const reads = await page.evaluate(() => window.bodyReads);
  expect(reads).toEqual([]);
  await edit(page, [{ store: 'chapters', key: 'z-two' }]);
  await grid.locator('[data-chapter-key="z-two"]').click();
  await expect(page.locator('.reader-status')).toContainText('không còn trên thiết bị');
  await expect(page.locator('[data-reader-block]')).toHaveCount(0);
  expect((await progress(page)).location).toEqual(location);
  expect((await stored(page, 'bookmarks', 'survivor')).label).toBe('Giữ nguyên');
  await proof(info, { ...state, dossierBodyReads: reads, preserved: location });
});

test('4A: rereading keeps completion until movement, remembers it once, and cannot finish a partial book', async ({ page }, info) => {
  await seed(page);
  const original = { ...await progress(page), status: 'completed', pct: 100 };
  await edit(page, [
    { store: 'books', value: { ...await stored(page, 'books', BOOK), status: 'completed', pct: 100 } },
    { store: 'progress', value: original }
  ]);
  await page.reload();
  await expect(page.locator('.home-actions button:enabled').first()).toBeVisible();
  await dossier(page);
  await page.locator('[data-chapter-key="kiem-lai:1"]').click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  expect(await progress(page)).toEqual(original);
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-mode', 'scroll');
  const root = page.locator('.reader-body-scroll');
  await root.press('PageDown');
  await expect.poll(async () => (await progress(page)).status).toBe('reading');
  const marker = await progress(page);
  await root.press('End');
  await expect.poll(async () => (await progress(page)).location.blockId).not.toBe(marker.location.blockId);
  const reread = await progress(page);
  expect(reread).toMatchObject({ status: 'reading', pctKnown: false, pct: 0 });
  expect(reread.completionHistory).toHaveLength(1);
  expect(reread.completionHistory[0]).toMatchObject({ recordedAt: original.updatedAt, location: original.location, pct: 100 });
  await exitReader(page);
  await page.reload();
  await expect(page.locator('.home-note')).toContainText('Chương 1');
  await expect(page.locator('.home-note')).not.toContainText('%');
  expect(await progress(page)).toEqual(reread);
  await proof(info, { history: reread.completionHistory, current: reread.location, pctKnown: reread.pctKnown });
});

test('4A: aborted progress write rolls both stores back, reports failure and allows retry', async ({ page }, info) => {
  await seed(page);
  await resume(page);
  const original = await progress(page), book = await stored(page, 'books', BOOK);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(...args) {
      const req = put.apply(this, args);
      if (this.name === 'progress') {
        IDBObjectStore.prototype.put = put;
        req.addEventListener('success', () => this.transaction.abort());
      }
      return req;
    };
  });
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-mode', 'scroll');
  const root = page.locator('.reader-body-scroll');
  await root.press('PageDown');
  await expect(page.locator('.reader-status')).toContainText('Chưa lưu được vị trí đọc');
  expect(await progress(page)).toEqual(original);
  expect(await stored(page, 'books', BOOK)).toEqual(book);
  await root.press('PageDown');
  await expect.poll(async () => (await progress(page)).location.blockId).not.toBe(original.location.blockId);
  await proof(info, { rollback: original.location, retry: (await progress(page)).location });
});

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});
