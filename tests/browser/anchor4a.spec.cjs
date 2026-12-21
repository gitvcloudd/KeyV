const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { showTools, BOOK, seed, progress } = require('./reader-fixture.cjs');

const phone = { width: 390, height: 844 };
const landscape = { width: 844, height: 390 };
const entry = page => page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true });
const reader = page => page.locator('[data-keyv-reader]');
const body = page => page.locator('.reader-body-scroll');

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'scroll'));
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(phone);
  await seed(page);
});

async function installLongBlock(page, stale = false) {
  return page.evaluate(async ({ id, stale }) => {
    const db = await new Promise((resolve, reject) => {
      const q = indexedDB.open('keyv_library_v2');
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error);
    });
    const chapterKey = id + ':1';
    const run = 'Gió qua vòm cây A\u0306\u0301, đêm đứng đợi 👩🏽‍💻. ';
    const prefix = run.repeat(54);
    const middle = 'Ở đây có dấu kết hợp và một cụm ký tự. ';
    const offset = prefix.length;
    const tx = db.transaction(['chapters', 'progress'], 'readwrite');
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error('4A fixture transaction aborted'));
    });
    const req = tx.objectStore('chapters').get(chapterKey);
    req.onsuccess = () => {
      const blocks = [{ id: 'intro', type: 'verse', lines: ['Dòng đầu', '', 'Dòng cuối'] },
        { id: 'long', type: 'p', runs: [
          { text: prefix, italic: true }, { text: middle, bold: true, footnote: '2', ruby: 'phụ' },
          { text: run.repeat(91) }
        ] }];
      tx.objectStore('chapters').put({ ...req.result, blocks, updatedAt: 25 });
    };
    tx.objectStore('progress').put({ bookId: id, curCh: 1, status: 'reading', pct: 0, updatedAt: 22,
      location: { chapterKey, blockId: 'long', contentRevision: stale ? 'r-old' : 'r', offset } });
    await done;
    db.close();
    return offset;
  }, { id: BOOK, stale });
}

// Independent oracle: resolve the exact saved UTF-16 offset across styled runs,
// not the source block's top or a page count. No application helper is called.
async function measure(page, offset) {
  return body(page).evaluate(async (el, offset) => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const block = el.querySelector('[data-reader-block="long"]');
    const text = block.textContent;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const boundary = new Intl.Segmenter('vi').segment(text).containing(offset).index === offset;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (offset >= node.length) { offset -= node.length; continue; }
      const range = document.createRange();
      range.setStart(node, offset);
      range.setEnd(node, offset + 1);
      const rect = range.getBoundingClientRect(), viewport = el.getBoundingClientRect();
      return { boundary, top: rect.top - viewport.top, bottom: rect.bottom - viewport.top,
        line: parseFloat(getComputedStyle(node.parentElement).lineHeight),
        height: viewport.height, scroll: el.scrollTop, max: el.scrollHeight - el.clientHeight };
    }
    throw new Error('Saved point outside text');
  }, offset);
}

function visible(m, previous) {
  expect(m.boundary).toBe(true);
  expect(m.top).toBeGreaterThanOrEqual(-0.5);
  expect(m.bottom).toBeLessThanOrEqual(m.height + 0.5);
  if (m.scroll > 1 && m.scroll < m.max - 1) expect(Math.abs(m.top - previous)).toBeLessThanOrEqual(m.line);
}

test('4A: same source glyph across rotation, font, fold, reload and end clamp', async ({ page }, info) => {
  const start = await installLongBlock(page);
  const old = await progress(page);
  await entry(page).click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  const measures = { opened: await measure(page, start) };
  visible(measures.opened, 18);
  await page.setViewportSize(landscape);
  measures.rotated = await measure(page, start);
  visible(measures.rotated, measures.opened.top);
  await showTools(page);
  await page.getByRole('button', { name: 'Tùy chỉnh đọc' }).click();
  await page.getByRole('button', { name: 'Tăng cỡ chữ' }).click();
  await page.getByRole('button', { name: 'Đóng tùy chỉnh' }).click();
  measures.font = await measure(page, start);
  visible(measures.font, measures.opened.top);
  await page.setViewportSize(phone);
  expect(await progress(page)).toEqual(old);

  // Disable both caret shortcuts: fallback must resolve a real source glyph.
  await page.evaluate(() => {
    Object.defineProperty(document, 'caretPositionFromPoint', { value: undefined, configurable: true });
    Object.defineProperty(document, 'caretRangeFromPoint', { value: undefined, configurable: true });
  });
  await body(page).press('PageDown');
  await expect.poll(async () => (await progress(page)).location.offset).toBeGreaterThan(start);
  const next = await progress(page), saved = next.location.offset;
  expect(next.location).toEqual({ ...old.location, offset: saved });
  measures.moved = await measure(page, saved);
  visible(measures.moved, 18);
  await page.keyboard.press('Alt+PageUp');
  await expect(reader(page)).toHaveAttribute('data-phase', 'cover');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  measures.folded = await measure(page, saved);
  visible(measures.folded, measures.moved.top);
  await exitReader(page);
  await page.reload();
  await entry(page).click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  measures.reloaded = await measure(page, saved);
  visible(measures.reloaded, measures.moved.top);
  expect(await progress(page)).toEqual(next);

  await page.setViewportSize(landscape);
  await body(page).press('End');
  await expect.poll(async () => (await progress(page)).location.offset).toBeGreaterThan(saved);
  const last = await progress(page);
  await page.setViewportSize({ width: 844, height: 500 });
  measures.clamp = await measure(page, last.location.offset);
  visible(measures.clamp, 18);
  expect(Math.abs(measures.clamp.scroll - measures.clamp.max)).toBeLessThan(2);
  expect(await progress(page)).toEqual(last);
  await info.attach('source-glyph', { body: JSON.stringify({ start, saved, measures }), contentType: 'application/json' });
});

test('4A: changed revision cannot resume or replace old position without visible movement', async ({ page }) => {
  await installLongBlock(page, true);
  const old = await progress(page);
  await entry(page).click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'cover');
  await expect(page.locator('.reader-status')).toContainText(/mốc/i);
  await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await expect(reader(page)).toHaveAttribute('data-phase','title');
  await page.keyboard.press('ArrowRight');
  await expect(reader(page).locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await page.keyboard.press('ArrowRight');
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  // At chapter start this is now a real turn back to the title sheet.
  // Neither visiting it nor returning to the first text moves the marker.
  await body(page).press('ArrowLeft');
  await expect(reader(page)).toHaveAttribute('data-phase', 'title');
  expect(await progress(page)).toEqual(old);
  await page.keyboard.press('ArrowRight');
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  expect(await progress(page)).toEqual(old);
  await page.setViewportSize(landscape);
  await showTools(page);
  await page.getByRole('button', { name: 'Tùy chỉnh đọc' }).click();
  await page.getByRole('button', { name: 'Tăng cỡ chữ' }).click();
  await page.getByRole('button', { name: 'Đóng tùy chỉnh' }).click();
  await body(page).evaluate(el => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    el.scrollTop += 500;
    el.dispatchEvent(new Event('scroll'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForTimeout(260);
  expect(await progress(page)).toEqual(old);
  await body(page).press('PageDown');
  await expect.poll(async () => (await progress(page)).location.contentRevision).toBe('r');
});

