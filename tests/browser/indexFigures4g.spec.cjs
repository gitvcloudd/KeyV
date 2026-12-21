const { test, expect } = require('@playwright/test');
const { showTools, BOOK, seed, stored, progress, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, reducedMotion: 'reduce' });
const key = n => BOOK + ':' + n;
const indexKey = n => ['keyv:toc:1', BOOK, key(n)];
const link = n => '#/read/' + BOOK + '/' + encodeURIComponent(key(n));
const item = (page, n) => page.locator('[data-toc-key="' + key(n) + '"]');
const nav = page => page.locator('dialog.reader-navigator');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const chapter = page => page.locator('.reader-prose h1');
const open = page => button(page, 'Đọc tiếp · Kiếm Lai').click();

async function install(page, clean = false) {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.mode', 'single');
    localStorage.setItem('keyv.reader.style.v1.motion', 'none');
  });
  await seed(page);
  await expect.poll(async () => (await stored(page, 'assets_settings', indexKey(1)))?.value.revision).toBe('r');
  await page.evaluate(async ({ bookId, clean }) => {
    const db = await new Promise(resolve => {
      const q = indexedDB.open('keyv_library_v2');
      q.onsuccess = () => resolve(q.result);
    });
    const tx = db.transaction(['chapters', 'assets_settings', 'progress'], 'readwrite');
    const image = document.createElement('canvas');
    image.width = 160; image.height = 90;
    image.getContext('2d').fillRect(4, 4, 152, 82);
    const figure = { id: 'pic', type: 'figure', alt: 'Viền trắng', src: image.toDataURL('image/png') };
    const rows = [
      ['Bến sông', [{ id: 'p0', type: 'p', text: 'Trúc đào bên suối. Một nhánh trúc đào.' }]],
      ['Một bức tranh', [figure]],
      ['Tranh có lời', [{ ...figure, caption: 'Hình chữ nhật.' }]],
      ['Tranh lỗi', [{ ...figure, src: figure.src.slice(0, 22 + 96) }]],
      ['Rỗng', []],
      ['Cánh rừng', [{ id: 'late', type: 'p', text: 'Màu cánh gián.' }]],
    ];
    for (const [i, [title, blocks]] of rows.entries()) {
      const key = bookId + ':' + (i + 1);
      const entry = { key, bookId, chapterIndex: i + 1, title, preview: false, revision: 'r2' };
      tx.objectStore('chapters').put({ ...entry, blocks });
      if (clean) tx.objectStore('assets_settings').delete(['keyv:toc:1', bookId, key]);
      else if (i === 5) tx.objectStore('assets_settings').put({ key: ['keyv:toc:1', bookId, key],
        value: { ...entry, title: 'Tên cũ', role: 'chapter', revision: 'r', downloaded: true, textLength: 10 } });
    }
    tx.objectStore('progress').put({ bookId, curCh: 1, pct: 0, status: 'reading', updatedAt: Date.now(),
      location: { chapterKey: bookId + ':1', contentRevision: 'r2', blockId: 'p0', offset: 0 } });
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { bookId: BOOK, clean });
  await page.reload();
  await expect.poll(() => stored(page, 'assets_settings', indexKey(3))).toBeTruthy();
}

async function search(page, query) {
  await button(nav(page), 'Tìm trong sách').click();
  const input = nav(page).getByRole('searchbox');
  await input.fill(query);
  await input.press('Enter');
  await expect(nav(page).getByRole('button', { name: 'Hủy tìm' })).toHaveCount(0);
}

for (const clean of [true, false]) test('4G.0: open and search before moving, ' + (clean ? 'clean' : 'old') + ' index',
  async ({ page }, info) => {
    await install(page, clean);
    const before = await progress(page);
    await expect(button(page, 'Đọc tiếp · Kiếm Lai')).toBeVisible();
    expect((await stored(page, 'assets_settings', indexKey(1))).value.revision).toBe(clean ? 'r2' : 'r');
    await open(page);
    await expect(chapter(page)).toHaveText('Bến sông');
    await showTools(page);
    await page.locator('.reader-nav-open').click();
    await expect.soft(item(page, 1)).toContainText('Bến sông', { timeout: 1200 });
    await search(page, 'truc dao');
    await expect.soft(nav(page).locator('mark')).toHaveText(['Trúc đào', 'trúc đào'], { timeout: 1800 });
    await evidence(page, info, clean ? 'clean-search' : 'repaired-search');
    await search(page, 'canh gian');
    await expect.soft(nav(page).locator('mark')).toHaveText('cánh gián', { timeout: 1800 });
    await button(nav(page), 'Mục lục').click();
    await expect.soft(item(page, 6)).toContainText('Cánh rừng', { timeout: 1200 });
    for (const n of [1, 6]) expect((await stored(page, 'assets_settings', indexKey(n))).value.revision).toBe('r2');
    expect(await progress(page)).toEqual(before);
  });

for (const n of [2, 3]) test('4G.0: local PNG, caption ' + (n === 3 ? 'present' : 'absent'),
  async ({ page }, info) => {
    await install(page);
    const before = await progress(page);
    await page.goto(page.url() + link(n));
    const img = page.locator('.reader-pages figure img[alt="Viền trắng"]');
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate(el => el.naturalWidth)).toBe(160);
    expect((await stored(page, 'assets_settings', indexKey(n))).value).toMatchObject({
      downloaded: true, textLength: n === 2 ? 0 : 'Hình chữ nhật.'.length
    });
    await evidence(page, info, 'local-figure-' + n);
    await page.reload();
    await expect(img).toBeVisible();
    expect(await progress(page)).toEqual(before);
    if (n === 2) {
      await showTools(page);
      for (const [dir, title] of [
        ['Trang sau', 'Tranh có lời'], ['Trang trước', 'Một bức tranh'],
        ['Trang trước', 'Bến sông'], ['Trang sau', 'Một bức tranh']
      ]) {
        await button(page, dir).click();
        await expect(chapter(page)).toHaveText(title);
      }
      expect((await progress(page)).location.chapterKey).not.toBe(key(2));
    }
  });

for (const n of [4, 5, 7]) test('4G.0: bad PNG, empty or absent chapter keeps marker once / ' + n, async ({ page }) => {
  await install(page);
  const before = await progress(page);
  await page.goto(page.url() + link(n));
  const alert = page.locator('.chapter-unavailable');
  await expect(alert).toBeVisible();
  if (n === 4) await expect(alert).toContainText('hình minh họa');
  expect((await alert.innerText()).match(/giữ nguyên/gi)).toHaveLength(1);
  expect(await progress(page)).toEqual(before);
});

async function abortOnce(page, n, sync = false) {
  await page.evaluate(({ key, sync }) => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(row, ...args) {
      if (this.name !== 'assets_settings' || row?.key?.[2] !== key) return put.call(this, row, ...args);
      IDBObjectStore.prototype.put = put;
      if (sync) throw new DOMException('Quota exceeded', 'QuotaExceededError');
      const op = put.call(this, row, ...args);
      op.addEventListener('success', () => this.transaction.abort());
      return op;
    };
  }, { key: key(n), sync });
}

test('4G.0: failed projection writes do not publish a repair, good retry succeeds', async ({ page }) => {
  await install(page);
  const before = await progress(page);
  expect((await stored(page, 'assets_settings', indexKey(1))).value.revision).toBe('r');
  await abortOnce(page, 1, true);
  await page.evaluate(fragment => { location.hash = fragment; }, link(1));
  await expect(page.locator('.chapter-unavailable')).toContainText('thử lại');
  expect((await stored(page, 'assets_settings', indexKey(1))).value.revision).toBe('r');
  expect(await progress(page)).toEqual(before);
  await page.reload();
  await expect(chapter(page)).toHaveText('Bến sông');
  await showTools(page);
  await page.locator('.reader-nav-open').click();
  await abortOnce(page, 6);
  await search(page, 'canh gian');
  await expect(nav(page).getByRole('status')).toContainText('thử lại');
  expect((await stored(page, 'assets_settings', indexKey(6))).value.revision).toBe('r');
  await expect(nav(page).locator('mark')).toHaveCount(0);
  await search(page, 'canh gian');
  await expect(nav(page).locator('mark')).toHaveText('cánh gián');
  expect((await stored(page, 'assets_settings', indexKey(6))).value.revision).toBe('r2');
  expect(await progress(page)).toEqual(before);
});

test('4G.0: a stale hit cannot overwrite a later edition and marker from a second tab', async ({ page }) => {
  await install(page);
  await open(page);
  await showTools(page);
  await page.locator('.reader-nav-open').click();
  await search(page, 'canh gian');
  await expect(nav(page).locator('mark')).toHaveText('cánh gián');
  const writer = await page.context().newPage();
  await writer.goto(page.url().split('#')[0]);
  const chapter = await stored(writer, 'chapters', key(6));
  const marker = { ...await progress(writer), curCh: 6, updatedAt: Date.now(),
    location: { chapterKey: key(6), blockId: 'late', offset: 0, contentRevision: 'r3' } };
  await writer.evaluate(async ({ chapter, marker }) => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction(['chapters', 'progress'], 'readwrite');
    tx.objectStore('chapters').put({ ...chapter, title: 'Tập mới', revision: 'r3',
      blocks: [{ id: 'late', type: 'p', text: 'Dòng thay thế.' }] });
    tx.objectStore('progress').put(marker);
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { chapter, marker });
  await nav(page).locator('[data-hit]').click();
  await expect(nav(page).getByRole('alert')).toContainText('thay đổi');
  expect((await stored(page, 'assets_settings', indexKey(6))).value.revision).toBe('r3');
  await page.keyboard.press('Escape');
  await showTools(page);
  await button(page, 'Thoát phòng đọc').click();
  expect(await progress(writer)).toEqual(marker);
});

test('4G.0: opening from the shelf does not skip the 4F uncaptioned first plate for the next text', async ({ page }) => {
  await install(page);
  const picture = await stored(page, 'chapters', key(2));
  const text = await stored(page, 'chapters', key(1));
  await page.evaluate(async ({ bookId, picture, text }) => {
    const db = await new Promise(resolve => {
      const q = indexedDB.open('keyv_library_v2');
      q.onsuccess = () => resolve(q.result);
    });
    const tx = db.transaction(['chapters', 'assets_settings', 'progress', 'books'], 'readwrite');
    const req = tx.objectStore('books').get(bookId);
    req.onsuccess = () => tx.objectStore('books').put({ ...req.result, curCh: 0, status: 'unread', pct: 0 });
    tx.objectStore('progress').delete(bookId);
    const { blocks, ...meta } = { ...picture, chapterIndex: 1, key: bookId + ':1' };
    tx.objectStore('chapters').put({ ...meta, blocks });
    tx.objectStore('assets_settings').put({ key: ['keyv:toc:1', bookId, meta.key],
      value: { ...meta, role: 'chapter', downloaded: false, textLength: 0 } });
    tx.objectStore('chapters').put({ ...text, chapterIndex: 2, key: bookId + ':2' });
    tx.objectStore('assets_settings').delete(['keyv:toc:1', bookId, bookId + ':2']);
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { bookId: BOOK, picture, text });
  await page.reload();
  await expect.poll(() => stored(page, 'assets_settings', indexKey(2))).toBeTruthy();
  const spine = page.locator('.kv-hit[aria-label="Kiếm Lai"]');
  if (await spine.getAttribute('aria-pressed') !== 'true') await spine.click();
  await button(page.locator('.home-actions'), 'Đọc ngay').click();
  const room = page.locator('[data-keyv-reader]');
  await expect(room).toHaveAttribute('data-phase', 'cover');
  await button(room, 'Chạm bìa để mở').click();
  await expect(room).toHaveAttribute('data-phase', 'title');
  await require('./reader-fixture.cjs').passEndpaper(page);
  await page.keyboard.press('ArrowRight');
  await expect(room).toHaveAttribute('data-phase', 'content');
  await expect(chapter(page)).toHaveText('Một bức tranh');
  await expect(page.locator('.reader-pages img[alt="Viền trắng"]')).toBeVisible();
  expect((await stored(page, 'assets_settings', indexKey(1))).value).toMatchObject({ downloaded: true, textLength: 0 });
  expect(await progress(page)).toBeNull();
});
