const { test, expect } = require('@playwright/test');
const { BOOK, ready, seed, stored, progress } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

const key = n => BOOK + ':' + n;
const indexKey = n => ['keyv:toc:1', BOOK, key(n)];
const meta = (page, n) => stored(page, 'assets_settings', indexKey(n)).then(x => x?.value);
async function expectOpening(page, n, revision = 'r') {
  const opening = page.locator('.reader-body-scroll .reader-opening');
  await expect(opening.locator('.reader-page-kicker')).toHaveText('Chương ' + n);
  await expect(opening.locator('h1')).toHaveText(revision);
}
const next = page => page.getByRole('button', { name: 'Trang sau' }).click();
const status = page => page.locator('.reader-status');

// The second tab emulates an older v2 writer: it updates ONLY the body.
async function write(page, records, clearIndexes = false) {
  await page.evaluate(async ({ records, clearIndexes }) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction(clearIndexes ? ['chapters', 'assets_settings'] : 'chapters', 'readwrite');
      for (const record of records) {
        if (typeof record === 'string') tx.objectStore('chapters').delete(record);
        else {
          tx.objectStore('chapters').put(record);
          if (clearIndexes) tx.objectStore('assets_settings').delete(['keyv:toc:1', record.bookId, record.key]);
        }
      }
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }, { records, clearIndexes });
}

const chapter = (n, revision = 'r') => ({
  key: key(n), bookId: BOOK, chapterIndex: n, title: 'Chương ' + n + ' · ' + revision,
  revision, preview: false, updatedAt: 100,
  blocks: [{ id: 'p32', type: 'p', text: 'Chữ ' + n + ' · ' + revision }],
});

async function setup(page) {
  page.on('pageerror', e => { throw e; });
  await seed(page);
  // This synthetic edition has exactly one leaf per chapter. Do not inherit
  // the separate introduction from the seeded Kiếm Lai demonstration.
  await page.evaluate(async id=>{
    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
    const tx=db.transaction('books','readwrite'), books=tx.objectStore('books'),book=books.get(id);
    book.onsuccess=()=>books.put({...book.result,summary:''});
    await new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=()=>fail(tx.error)});
    db.close();
  },BOOK);
  await write(page, [chapter(1), chapter(2), chapter(3)], true);
  await page.reload();
  await expect.poll(async () => (await meta(page, 3))?.revision).toBe('r');
  const writer = await page.context().newPage();
  await ready(writer);
  return writer;
}

async function openFirst(page, revision) {
  const spine = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
  if (await spine.getAttribute('aria-pressed') !== 'true') await spine.click();
  await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
  await page.locator('.home-actions').getByRole('button', { name: 'Hồ sơ' }).click();
  await page.locator('[data-chapter-key="' + key(1) + '"]').click();
  await expectOpening(page, 1, revision);
  await page.getByRole('combobox', { name: 'Chế độ đọc' }).selectOption('single');
  await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-total', '1');
}

async function observeBoundary(page, abortFirst = false) {
  await page.evaluate(abortFirst => {
    window.boundary = { body: [], sidecars: [], progress: 0 };
    for (const proto of [IDBObjectStore.prototype, IDBIndex.prototype]) {
      for (const method of ['get', 'getAll', 'getAllRecords', 'openCursor']) {
        const orig = proto[method];
        if (!orig) continue;
        proto[method] = function(...args) {
          if ((this.objectStore ?? this).name === 'chapters') {
            window.boundary.body.push(method === 'get' ? args[0] : method);
          }
          return orig.apply(this, args);
        };
      }
    }
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(...args) {
      const result = put.apply(this, args);
      if (this.name === 'progress') window.boundary.progress++;
      if (this.name === 'assets_settings' && args[0].key?.[0] === 'keyv:toc:1') {
        window.boundary.sidecars.push(args[0].value.key);
        if (abortFirst) {
          abortFirst = false;
          result.addEventListener('success', () => this.transaction.abort());
        }
      }
      return result;
    };
  }, abortFirst);
}

test('4A: stale same-key source reopens from dossier, repairs only its row and crosses to the exact neighbor',
  async ({ page }) => {
    const writer = await setup(page);
    const before = await progress(page);
    await write(writer, [chapter(1, 'r2')]);
    await page.reload();
    expect((await meta(page, 1)).revision).toBe('r');
    await observeBoundary(page);
    await openFirst(page, 'r2');
    // 4G reconciles immediately, not on the next turn.
    expect(await page.evaluate(() => window.boundary.sidecars)).toEqual([key(1)]);
    expect(await meta(page, 1)).toMatchObject({ revision: 'r2', title: chapter(1, 'r2').title });
    expect(await progress(page)).toEqual(before);
    // Reset the counters without installing a second set of wrappers.
    await page.evaluate(() => { window.boundary = { body: [], sidecars: [], progress: 0 }; });
    await next(page);
    await expectOpening(page, 2);
    await expect.poll(async () => (await progress(page)).curCh).toBe(2);
    const counts = await page.evaluate(() => window.boundary);
    expect(counts.sidecars).toEqual([]);
    expect(counts.progress).toBe(1);
    // One live source check + one target read + one target validation on save.
    // A repair retries the projection only, never another body or a full scan.
    expect(counts.body).toEqual([key(1), key(2), key(2)]);
    expect(await meta(page, 1)).toMatchObject({ revision: 'r2', title: chapter(1, 'r2').title });
    await page.getByRole('button', { name: 'Trang trước' }).click();
    await expectOpening(page, 1, 'r2');
    await expect.poll(async () => (await progress(page)).location.contentRevision).toBe('r2');
  });

test('4A: live body replacement with an unchanged sidecar preserves the old marker and requires reopening',
  async ({ page }) => {
    const writer = await setup(page);
    await openFirst(page, 'r');
    const before = await progress(page);
    await write(writer, [chapter(1, 'r2')]);
    await observeBoundary(page);
    await next(page);
    await expect(status(page)).toContainText('mở lại');
    await expectOpening(page, 1);
    expect(await progress(page)).toEqual(before);
    expect(await page.evaluate(() => window.boundary.progress)).toBe(0);
    await page.keyboard.press('Escape');
    await page.reload();
    await openFirst(page, 'r2');
    await next(page);
    await expectOpening(page, 2);
  });

test('4A: aborted neighbor repair rolls back, manual retry succeeds, removal never skips a gap',
  async ({ page }) => {
    const writer = await setup(page);
    await openFirst(page, 'r');
    const before = await progress(page);
    await write(writer, [chapter(2, 'r2')]);
    await observeBoundary(page, true);
    await next(page);
    await expect(status(page)).toContainText('thử lại');
    expect((await meta(page, 2)).revision).toBe('r');
    expect(await progress(page)).toEqual(before);
    await expectOpening(page, 1);
    await next(page);
    await expectOpening(page, 2, 'r2');
    await expect.poll(async () => (await progress(page)).location.contentRevision).toBe('r2');
    expect((await meta(page, 2)).revision).toBe('r2');
    await page.getByRole('button', { name: 'Trang trước' }).click();
    await expect.poll(async () => (await progress(page)).curCh).toBe(1);
    const marker = await progress(page);
    await write(writer, [key(2)]);
    await next(page);
    await expect(status(page)).toContainText('Chương 2 chưa có');
    expect(await progress(page)).toEqual(marker);
    const audit = await page.evaluate(() => window.boundary);
    expect(audit.sidecars).toEqual([key(2), key(2)]);
    expect(audit.body.every(k => k === key(1) || k === key(2))).toBe(true);
  });

for (const revision of ['r2', 'r']) {
  test('4A: a replaced chapter cannot save an intra-chapter turn (r → ' + revision + ')', async ({ page }) => {
    await seed(page);
    const writer = await page.context().newPage();
    await ready(writer);
    await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
    await page.getByRole('combobox', { name: 'Chế độ đọc' }).selectOption('single');
    await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-total', /^[1-9]\d+$/);
    const before = await progress(page);
    const body = await stored(writer, 'chapters', key(1));
    // Same key, IDs, lengths and timestamps. Only the actual text must differ.
    body.blocks = body.blocks.map(block => ({ ...block, text: 'X'.repeat(block.text.length) }));
    await write(writer, [{ ...body, revision }]);
    await observeBoundary(page);
    await next(page);
    await expect(status(page)).toContainText('mở lại');
    expect(await progress(page)).toEqual(before);
    expect(await page.evaluate(() => window.boundary)).toEqual({ body: [key(1)], sidecars: [], progress: 0 });
  });
}

test.beforeEach(async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
});
