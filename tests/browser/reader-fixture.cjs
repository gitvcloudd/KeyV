const { expect } = require('@playwright/test');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

const BOOK = 'kiem-lai';
const transport = process.env.KEYV_TEST_TRANSPORT || 'file';
const entry = transport === 'http' ? 'http://127.0.0.1:4173/'
  : pathToFileURL(path.resolve(__dirname, '../../dist/KeyV-preview.html')).href;

async function ready(page) {
  await page.goto(entry);
  await expect(page.locator('.home-actions button:enabled').first()).toBeVisible();
}

async function seed(page, { progress = true, preview = false } = {}) {
  await ready(page);
  // The shelf renders from INITIAL_BOOKS before storageAdapter.init finishes.
  // user_prefs is committed only after the initial chapter/progress seed loop.
  // Wait for that durable boundary before writing a synthetic fixture.
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs'), {
    message: 'Initial IndexedDB seed must finish before installing the test fixture',
  }).not.toBeNull();
  await page.evaluate(async ({ bookId, progress, preview }) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction(['chapters', 'progress', 'books'], 'readwrite');
      const done = new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error || new Error('Fixture transaction aborted'));
      });
      const request = tx.objectStore('books').get(bookId);
      request.onsuccess = () => {
        if (!request.result) { tx.abort(); return; }
        tx.objectStore('books').put({ ...request.result, pct: 0,
          status: progress ? 'reading' : 'unread', curCh: 1 });
      };
      tx.objectStore('chapters').put({ key: `${bookId}:1`, bookId, chapterIndex: 1,
        title: 'Mốc kiểm tra 2.3.9', preview, revision: 'r',
        blocks: Array.from({ length: 70 }, (_, i) => ({ id: `p${i}`, type: 'p',
          text: i === 32 ? `Đọc đúng chương ${bookId}`
            : `Đoạn kiểm tra ${i} ` + 'Nội dung kiểm tra dài để buộc xuống dòng.'.repeat(8) })) });
      if (progress) tx.objectStore('progress').put({ bookId, pct: 0, status: 'reading',
        curCh: 1, updatedAt: Date.now(),
        location: { chapterKey: `${bookId}:1`, blockId: 'p32', contentRevision: 'r' } });
      else tx.objectStore('progress').delete(bookId);
      await done;
    } finally { db.close(); }
  }, { bookId: BOOK, progress, preview });
  await page.reload();
  await expect(page.locator('.home-actions button:enabled').first()).toBeVisible();
  if (transport === 'file') await page.context().setOffline(true);
}

async function stored(page, storeName, key) {
  return page.evaluate(async ({ storeName, key }) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise((resolve, reject) => {
        const request = db.transaction(storeName).objectStore(storeName).get(key);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  }, { storeName, key });
}

async function progress(page) { return stored(page, 'progress', BOOK); }

async function visibleBlock(page) {
  return page.locator('.reader-body-scroll').evaluate(el => {
    const top = el.getBoundingClientRect().top;
    return [...el.querySelectorAll('[data-reader-block]')]
      .find(node => node.getBoundingClientRect().bottom > top + 24)?.dataset.readerBlock;
  });
}

async function resume(page) {
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await expect.poll(() => visibleBlock(page)).toBe('p32');
}

async function evidence(page, testInfo, name) {
  const file = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path: file, animations: 'disabled' });
  await testInfo.attach(name, { path: file, contentType: 'image/png' });
}

module.exports = { BOOK, transport, ready, seed, progress, stored, visibleBlock, resume, evidence };
