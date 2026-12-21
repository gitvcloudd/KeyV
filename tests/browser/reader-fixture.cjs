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

async function durableReady(page) {
  page.on('console',msg=>{
    if(msg.text().startsWith('KeyV storage initialization failed:')) console.log('[storage]',msg.text());
  });
  await ready(page);
  await expect(page.locator('#library-shell'), 'Durable IndexedDB required; data-storage-reason identifies explicit RAM fallback').toHaveAttribute('data-storage','indexeddb');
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

// Independent viewport check for the exact source glyph (not the first block
// in DOM order). CSS columns can leave offscreen text at the same vertical
// coordinate; a vertical-only bounding box cannot prove a restored position.
async function sourceGlyphVisible(page, blockId) {
  return page.locator('.reader-content-page > .reader-body-scroll:not(.reader-turn-measure)').evaluate((root, id) => {
    const node = [...root.querySelectorAll('[data-reader-block]')].find(el => el.dataset.readerBlock === id);
    if (!node) return false;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {acceptNode: text =>
      text.length && !text.parentElement.closest('[data-reader-decoration]') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT});
    const text = walker.nextNode();
    if (!text) return false;
    const glyph = new Intl.Segmenter('vi', {granularity:'grapheme'}).segment(text.data).containing(0);
    if (!glyph) return false;
    const range = document.createRange();
    range.setStart(text, 0); range.setEnd(text, glyph.segment.length);
    const viewport = root.getBoundingClientRect();
    return [...range.getClientRects()].some(r => r.width > 0 && r.height > 0 &&
      r.left >= Math.max(0, viewport.left) - 1 && r.right <= Math.min(innerWidth, viewport.right) + 1 &&
      r.top >= Math.max(0, viewport.top) - 1 && r.bottom <= Math.min(innerHeight, viewport.bottom) + 1);
  }, blockId);
}

async function showTools(page) {
  const room = page.locator('[data-keyv-reader]');
  await expect(room).toHaveAttribute('data-phase', 'content');
  if (await room.getAttribute('data-focused') === 'true') await page.keyboard.press('F2');
  const controls = room.locator('.reader-page-tools');
  await expect(room.locator('.reader-page-tools, .reader-toolbar').first()).toBeVisible();
  if (await controls.count()) {
    await expandPageTools(room);
    await expect(controls.getByRole('button', { name: 'Tùy chỉnh đọc', exact: true })).toBeVisible();
  } else {
    await expect(room.locator('.reader-toolbar')).toBeVisible();
  }
}

async function expandPageTools(room) {
  const expand = room.locator('.reader-page-tools').getByRole('button', { name: 'Mở công cụ', exact: true });
  if (await expand.count()) await expand.click();
}

// Phones have one leaf. Use the same sheet a reader uses to switch modes.
async function setReadingMode(page, choice) {
  const { width, height } = page.viewportSize();
  if (width > 760 && height > 520) {
    await page.getByLabel('Chế độ đọc', { exact: true }).selectOption(choice);
    return;
  }
  const reader = page.locator('[data-keyv-reader]');
  await expect(reader.locator('.reader-mode,.reader-resize-grip')).toHaveCount(0);
  await expect(reader.locator('.reader-page-tools')).toBeAttached();
  if (await reader.getAttribute('data-focused') === 'true') await page.keyboard.press('F2');
  await expect(reader.locator('.reader-page-tools')).toBeVisible();
  await expandPageTools(reader);
  await reader.getByRole('button', { name: 'Tùy chỉnh đọc' }).click();
  const panel = reader.locator('dialog.reading-panel');
  const press = name => panel.getByRole('button', { name, exact: true }).click();
  await press('Trang');
  await expect(panel.getByLabel('Khổ sách', { exact: true })).toHaveCount(0);
  await press(choice === 'scroll' ? 'Cuộn dọc' : 'Phân trang');
  await expect(panel.getByRole('group', { name: 'Số cột' })).toHaveCount(0);
  await press('Đóng tùy chỉnh');
  await expect(reader).toHaveAttribute('data-paging', String(choice !== 'scroll'));
}

async function resume(page) {
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  if (await page.locator('.reader-pages').count()) {
    // In a spread the restored glyph can sit anywhere on either visible leaf.
    await expect.poll(() => page.locator('.reader-pages').evaluate(root => {
      const viewport = root.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(root.querySelector('[data-reader-block="p32"]'));
      const r = range.getClientRects()[0];
      return !!r && r.left >= viewport.left - 1 && r.left < viewport.right &&
        r.top >= viewport.top - 1 && r.top < viewport.bottom;
    })).toBe(true);
  } else await expect.poll(() => visibleBlock(page)).toBe('p32');
  await showTools(page);
}

async function evidence(page, testInfo, name) {
  const file = testInfo.outputPath(`${name}.png`);
  await page.screenshot({ path: file, animations: 'disabled' });
  await testInfo.attach(name, { path: file, contentType: 'image/png' });
}

module.exports = { setReadingMode, showTools, BOOK, transport, ready, durableReady, seed, progress, stored, visibleBlock, sourceGlyphVisible, resume, evidence };

async function exitReader(page) {
  const reader = page.locator('[data-keyv-reader]');
  if (await reader.getAttribute('data-focused') === 'true') await page.keyboard.press('F2');
  await reader.getByRole('button', { name: 'Thoát phòng đọc', exact: true }).click();
  await expect(reader).toHaveCount(0);
}
module.exports.exitReader = exitReader;

// The single-page inside board has no text address. Assert it explicitly
// and wait for the moving copy to clear before interacting with the title.
module.exports.passEndpaper=async function passEndpaper(page,advance=()=>page.keyboard.press('ArrowRight')){
  const shell=page.locator('.reader-book-shell');
  const title=shell.locator('.reader-right-page > .reader-title-page');
  await expect(shell).toHaveAttribute('data-columns','1');
  await expect(title).toHaveAttribute('data-blank','true');
  await expect(title.locator('h1')).toBeHidden();
  await advance();
  await expect(title).toHaveAttribute('data-blank','false');
  await expect(title.locator('h1')).toBeVisible();
  await expect(shell.locator('.reader-paper-turn')).toHaveCount(0);
};
