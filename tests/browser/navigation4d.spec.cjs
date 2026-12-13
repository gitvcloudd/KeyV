const { test, expect } = require('@playwright/test');
const { BOOK, seed, progress, stored, resume, visibleBlock, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const needle = 'Đêm đứng đợi'.normalize('NFD');
const nav = page => page.locator('dialog.reader-navigator');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const open = page => page.locator('.reader-nav-open').click();
const chapterTitle = page => page.locator('.reader-prose h1');
const mode = page => page.getByRole('combobox', { name: 'Chế độ đọc' });

async function setup(page, size = 2) {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => { localStorage.setItem('keyv.animate', 'no'); });
  await seed(page);
  await page.evaluate(async ({ bookId, size, needle }) => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction(['chapters','bookmarks'], 'readwrite');
    const store = tx.objectStore('chapters');
    tx.objectStore('bookmarks').put({ id: 'old', bookId, chapterIndex: 1, createdAt: 1, label: 'Bản cũ', excerpt: 'Câu cũ' });
    const base = { bookId, revision: 'r', preview: false, updatedAt: 1, chapterIndex: 2, blocks: [] };
    store.put({ ...base, key: 'v', title: 'Tập đầu', role: 'volume' });
    store.put({ ...base, key: 'p', title: 'Phần hai', role: 'part', parentKey: 'v' });
    store.put({ ...base, key: 'empty', title: 'Chưa có chữ', chapterIndex: 2, parentKey: 'p' });
    for (let n = 2; n <= size; n++) {
      const blocks = n < size ? [{ type: 'p', text: 'Văn bản ngắn.' }] :
        Array.from({ length: 44 }, (_, i) => i === 32
          ? { id: 'target', type: 'p', runs: [{ text: '👩🏽‍💻 ' + needle.slice(0,2), ruby: 'ngoài' },
            { text: needle.slice(2) + ' trước cổng.', bold: true }] }
          : { id: 'b' + i, type: 'p', text: 'Nội dung thử nghiệm. '.repeat(18) });
      store.put({ ...base, blocks, chapterIndex: n, key: bookId + ':' + n, title: 'Đảo số ' + n, parentKey: 'p' });
    }
    store.put({ ...base, key: 'preview', title: 'Chỉ đọc thử', chapterIndex: size + 1, preview: true,
      blocks: [{ type: 'p', text: needle }] });
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { bookId: BOOK, size, needle });
  await page.reload();
  await expect.poll(() => stored(page, 'assets_settings', ['keyv:toc:1', BOOK, BOOK + ':' + size])).toBeTruthy();
  await resume(page);
  await page.evaluate(() => {
    window.audit = { bodies: [], writes: 0 };
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(...args) {
      if (this.name === 'progress') window.audit.writes++;
      return put.apply(this, args);
    };
    for (const proto of [IDBObjectStore.prototype, IDBIndex.prototype]) {
      for (const method of ['get', 'getAll', 'getAllRecords', 'openCursor']) {
        const orig = proto[method];
        if (!orig) continue;
        proto[method] = function(...args) {
          if ((this.objectStore ?? this).name === 'chapters') window.audit.bodies.push(method === 'get' ? args[0] : method);
          return orig.apply(this, args);
        };
      }
    }
  });
}

async function find(page) {
  await open(page);
  await button(nav(page), 'Tìm trong sách').click();
  const field = nav(page).getByRole('searchbox', { name: 'Tìm trong sách' });
  await field.fill('dem dung doi');
  await field.press('Enter');
  await expect(nav(page).locator('mark')).toHaveText(needle);
}

async function highlight(page) {
  await expect.poll(() => page.evaluate(() => {
    const ranges = [...(CSS.highlights.get('keyv-found') || [])];
    const box = document.querySelector('.reader-body-scroll').getBoundingClientRect();
    return { text: ranges.map(r => r.toString()).join(''), visible: ranges.length > 0 && ranges.every(r => {
      const rect = r.getBoundingClientRect();
      return rect.top >= box.top && rect.bottom <= box.bottom && rect.left >= box.left && rect.right <= box.right;
    }) };
  })).toEqual({ text: needle, visible: true });
}

test('4D: inspect an NFD match across runs, reflow, restore results and sentence without writing', async ({ page }, info) => {
  await setup(page);
  const before = await progress(page);
  await find(page);
  await expect(nav(page).getByRole('status')).toContainText('2 chương đã tải');
  // Same-turn edit supersedes the selected row before its IDB reads finish.
  await nav(page).evaluate(dialog => {
    dialog.querySelector('[data-hit]').click();
    const input = dialog.querySelector('input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'câu mới');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(nav(page).locator('[data-hit]')).toHaveCount(0);
  await nav(page).getByRole('searchbox').fill('dem dung doi');
  await page.keyboard.press('Enter');
  await nav(page).locator('[data-hit]').click();
  await expect(chapterTitle(page)).toHaveText('Đảo số 2');
  const run = page.locator('[data-reader-block="target"] p > span').first();
  expect(await run.evaluate(el => el.textContent)).toBe('👩🏽‍💻 ' + 'Đê'.normalize('NFD'));
  await highlight(page);
  for (const layout of ['single', 'double']) {
    await mode(page).selectOption(layout);
    await expect(page.locator('.reader-pages')).toHaveAttribute('data-columns', layout === 'single' ? '1' : '2');
    await highlight(page);
  }
  await evidence(page, info, 'search-double');
  await open(page);
  await expect(nav(page).locator('[data-hit]')).toBeFocused();
  await page.keyboard.press('Escape');
  await button(page, 'Về câu cũ').click();
  await expect(chapterTitle(page)).toHaveText('Mốc kiểm tra 2.3.9');
  await mode(page).selectOption('scroll');
  await expect.poll(() => visibleBlock(page)).toBe('p32');
  await open(page);
  await nav(page).locator('[data-hit]').click();
  await highlight(page);
  await button(page, 'Trang sau').click();
  await button(page, 'Thoát phòng đọc').click();
  expect(await progress(page)).toEqual(before);
  expect(await page.evaluate(() => window.audit.writes)).toBe(0);
});

test('4D: preview → source bookmark, reload, reflow, protect legacy and reject replacement', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 704 });
  await setup(page);
  const before = await progress(page);
  await find(page);
  await evidence(page, info, 'mobile-results');
  await nav(page).locator('[data-hit]').click();
  await highlight(page);
  await open(page);
  await button(nav(page), 'Dấu trang').click();
  const marks = nav(page).locator('[data-bookmark]');
  await expect(marks).toHaveCount(1);
  await expect(marks).toBeDisabled();
  await button(nav(page), 'Thêm dấu trang').click();
  await expect(marks).toHaveCount(2);
  const id = await marks.first().getAttribute('data-bookmark');
  const saved = await stored(page, 'bookmarks', id);
  expect(saved.location).toEqual({ chapterKey: BOOK + ':2', blockId: 'target',
    contentRevision: 'r', offset: '👩🏽‍💻 '.length });
  expect(saved.sourceHash).toHaveLength(64);
  await page.keyboard.press('Escape');
  await button(page, 'Thoát phòng đọc').click();
  expect(await progress(page)).toEqual(before);
  await page.reload();
  await resume(page);
  await mode(page).selectOption('single');
  await open(page);
  await button(nav(page), 'Dấu trang').click();
  await marks.first().click();
  await expect(chapterTitle(page)).toHaveText('Đảo số 2');
  await mode(page).selectOption('scroll');
  await expect.poll(() => visibleBlock(page)).toBe('target');
  await open(page);
  await button(nav(page), 'Mục lục').click();
  await nav(page).locator('[data-toc-key="' + BOOK + ':1"]').click();
  await find(page);
  await page.evaluate(async key => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction('chapters', 'readwrite');
    const store = tx.objectStore('chapters'), get = store.get(key);
    get.onsuccess = () => {
      const body = get.result;
      body.blocks[0].text = 'X' + body.blocks[0].text.slice(1);
      store.put(body);
    };
    await new Promise(resolve => { tx.oncomplete = resolve; });
    db.close();
  }, BOOK + ':2');
  await nav(page).locator('[data-hit]').click();
  await expect(nav(page).getByRole('alert')).toContainText('thay đổi');
  await button(nav(page), 'Dấu trang').click();
  await marks.first().click();
  await expect(nav(page).getByRole('alert')).toContainText('thay đổi');
  expect(await progress(page)).toEqual(before);
  expect(await stored(page, 'bookmarks', id)).toEqual(saved);
  expect(await stored(page, 'bookmarks', 'old')).toMatchObject({ label: 'Bản cũ' });
});

test('4D: 2,400 chapters, virtual TOC, title filter, jump, focus restore, bounded cancel', async ({ page }, info) => {
  await setup(page, 2400);
  const before = await progress(page);
  await open(page);
  const rows = nav(page).locator('[data-toc-key]');
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeLessThan(24);
  const group = nav(page).locator('[data-toc-key="v"]');
  await group.click();
  await expect(group).toHaveAttribute('aria-expanded', 'false');
  await expect(nav(page).locator('[data-toc-key="p"]')).toHaveCount(0);
  await group.click();
  const part = nav(page).locator('[data-toc-key="p"]');
  await part.focus();
  await page.keyboard.press('ArrowDown');
  await expect(nav(page).locator('[data-toc-key="' + BOOK + ':2"]')).toBeFocused();
  await page.keyboard.press('End');
  await expect(nav(page).locator('[data-toc-key="' + BOOK + ':2400"]')).toBeFocused();
  const field = nav(page).getByRole('searchbox', { name: 'Lọc tiêu đề' });
  await field.fill('phan hai');
  await part.click();
  await expect(field).toHaveValue('');
  await expect(part).toHaveAttribute('aria-expanded', 'true');
  await field.fill('dao so 2400');
  await expect(rows).toHaveCount(1);
  expect(await page.evaluate(() => window.audit.bodies)).toEqual([]);
  await rows.click();
  await expect(chapterTitle(page)).toHaveText('Đảo số 2400');
  expect(await page.evaluate(() => window.audit.bodies)).toEqual([BOOK + ':1', BOOK + ':2400']);
  await open(page);
  await expect(rows).toBeFocused();
  await field.fill('');
  await button(nav(page), 'Tìm trong sách').click();
  await nav(page).getByRole('searchbox').fill('không có');
  await button(nav(page), 'Tìm').click();
  await button(nav(page), 'Hủy tìm').click();
  await expect(nav(page).getByRole('status')).toContainText('Đã hủy');
  const count = await page.evaluate(() => window.audit.bodies.length);
  expect(count).toBeGreaterThanOrEqual(10);
  expect(count).toBeLessThan(2400);
  await nav(page).getByRole('searchbox').fill('dem dung doi');
  await page.keyboard.press('Enter');
  await expect(nav(page).locator('mark')).toHaveText(needle, { timeout: 12000 });
  await evidence(page, info, 'results-2400');
  await page.keyboard.press('Escape');
  await expect(page.locator('.reader-nav-open')).toBeFocused();
  expect(await progress(page)).toEqual(before);
  expect(await page.evaluate(() => window.audit.writes)).toBe(0);
});

test('4D: choose to resume from a hit, export, remove and restore the exact bookmark via backup v2', async ({ page }) => {
  await setup(page);
  await find(page);
  await nav(page).locator('[data-hit]').click();
  await button(page, 'Đọc từ đây').click();
  await expect.poll(async () => (await progress(page)).location).toEqual({
    chapterKey: BOOK + ':2', blockId: 'target', contentRevision: 'r', offset: '👩🏽‍💻 '.length
  });
  await open(page);
  await button(nav(page), 'Dấu trang').click();
  await button(nav(page), 'Thêm dấu trang').click();
  const marks = nav(page).locator('[data-bookmark]');
  await expect(marks).toHaveCount(2);
  const id = await marks.first().getAttribute('data-bookmark');
  const mark = await stored(page, 'bookmarks', id);
  await page.keyboard.press('Escape');
  await button(page, 'Thoát phòng đọc').click();
  await page.locator('.profile-chip-btn').click();
  const file = page.waitForEvent('download');
  await button(page, 'Xuất .kvbackup.json').click();
  const path = await (await file).path();
  const json = JSON.parse(require('node:fs').readFileSync(path, 'utf8'));
  expect(json.schema).toBe('keyv-backup-v2');
  expect(json.bookmarks.find(b => b.id === id)).toEqual(mark);
  // Emulate a device that still has the book but has lost its marks.
  await page.evaluate(async id => {
    const db = await new Promise(resolve => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result);
    });
    const tx = db.transaction('bookmarks', 'readwrite');
    tx.objectStore('bookmarks').delete(id);
    await new Promise(resolve => { tx.oncomplete = resolve; });
    db.close();
  }, id);
  expect(await stored(page, 'bookmarks', id)).toBeNull();
  await page.locator('label:has-text("Khôi phục gộp") input').setInputFiles({
    name: 'synthetic.kvbackup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(json))
  });
  await expect.poll(() => stored(page, 'bookmarks', id)).toEqual(mark);
  expect(await stored(page, 'bookmarks', 'old')).toMatchObject({ label: 'Bản cũ' });
});
