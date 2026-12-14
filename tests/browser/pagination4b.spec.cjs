const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, seed, ready, progress, stored, transport, BOOK } = require('./reader-fixture.cjs');
const sample = require('../../src/reader/tamTheFixture.json');

const run = 'Gió đẩy ánh nắng qua ô cửa. A\u0306\u0301, đêm đứng đợi 👩🏽‍💻. ';
const prefix = run.repeat(43);
const marker = '👩🏽‍💻' + run.repeat(76);
const fixture = [
  { id: 'text', type: 'p', runs: [{ text: prefix, italic: true }, { text: marker, bold: true, ruby: 'âm', footnote: '7' }] },
  { id: 'hr', type: 'hr' },
  { id: 'poem', type: 'verse', lines: ['Nước chảy', '', 'Mây bay'] },
  { id: 'quote', type: 'quote', text: 'Lời trích dẫn. '.repeat(33) },
  { id: 'table', type: 'table', rows: Array.from({ length: 34 }, (_, i) => [String(i), 'Dòng dữ liệu', 'một ô dài '.repeat(4)]) },
  { id: 'code', type: 'code', text: 'ghi_dữ_liệu(ngày, tháng);\n'.repeat(38) },
  { id: 'end', type: 'figure', caption: 'Dòng cuối chương thử.' }
];
const pages = page => page.locator('.reader-pages');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const canon = blocks => blocks.map(b => b.runs?.map(r => r.text).join('') ??
  b.lines?.join('\n') ?? b.rows?.map(row => row.join('\t')).join('\n') ?? b.caption ?? b.text ?? '');

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

async function install(page) {
  await seed(page);
  await page.evaluate(async ({ id, blocks, offset }) => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open('keyv_library_v2');
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const tx = db.transaction(['progress', 'chapters'], 'readwrite');
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || Error('fixture aborted'));
    });
    const key = id + ':1';
    tx.objectStore('chapters').put({ key, bookId: id, title: 'Thử khổ sách', chapterIndex: 1,
      revision: '4b', updatedAt: 44, preview: false, blocks });
    tx.objectStore('progress').put({ bookId: id, curCh: 1, pct: 0, status: 'reading', updatedAt: 60,
      location: { chapterKey: key, blockId: 'text', offset, contentRevision: '4b' } });
    await done;
    db.close();
  }, { id: BOOK, blocks: fixture, offset: prefix.length });
  await button(page, 'Đọc tiếp · Kiếm Lai').click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
}

// Independent oracle: examine the actual glyph of EVERY non-whitespace cluster
// once in its physical CSS column. Then check the live source cuts on every
// forward AND backward spread against those coordinates, not just concatenation.
async function audit(page, blocks, info, name) {
  await expect(pages(page)).toHaveAttribute('data-page-total', /^\d+$/);
  const result = await pages(page).evaluate(async (root, source) => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const prev = document.querySelector('[aria-label="Trang trước"]');
    const next = document.querySelector('[aria-label="Trang sau"]');
    const errors = [];
    const check = (condition, error) => { if (!condition && errors.length < 5) errors.push(error); };
    const total = Number(root.dataset.pageTotal), columns = Number(root.dataset.columns);
    const spreadCount = Math.ceil(total / columns);
    for (let i = 0; i < spreadCount && Number(root.dataset.pageFirst) > 1; i++) {
      prev.click(); await Promise.resolve();
    }
    const rootBox = root.getBoundingClientRect();
    const flow = root.querySelector('.reader-page-flow');
    const leaves = Array.from(flow.getClientRects());
    const walker = document.createTreeWalker(flow, NodeFilter.SHOW_TEXT);
    const segments = new Intl.Segmenter('vi', { granularity: 'grapheme' });
    const ranges = Array.from({ length: total }, () => ({ first: Infinity, end: 0 }));
    const boundaries = new Set([0]);
    const blocks = [...flow.querySelectorAll('[data-reader-block]')];
    const probe = document.createRange();
    let offset = 0, count = 0, prior = 0, tallTable = false;
    check(blocks.length === source.length, 'wrong block count');
    for (let n = 0; n < blocks.length; n++) {
      const block = blocks[n], text = source[n], table = block.querySelector('.reader-table-scroll');
      const rendered = table ? [...table.querySelectorAll('tr')].map(row =>
        [...row.cells].map(cell => cell.textContent).join('\t')).join('\n') : block.textContent;
      check(rendered === text, 'rendered text differs at block ' + n);
      let node = block.firstChild, cursor = 0;
      if (table) tallTable ||= table.scrollHeight > table.clientHeight;
      else { walker.currentNode = block; node = walker.nextNode(); }
      for (const { index, segment } of segments.segment(text)) {
        boundaries.add(offset + index);
        if (!segment.trim()) continue;
        let box;
        if (table) box = table.getBoundingClientRect();
        else {
          while (node && cursor + node.length <= index) { cursor += node.length; node = walker.nextNode(); }
          probe.setStart(node, index - cursor);
          probe.setEnd(node, index - cursor + segment.length);
          box = probe.getBoundingClientRect();
        }
        const physical = Math.floor((box.left + box.width / 2 - rootBox.left) / (rootBox.width / columns));
        check(physical >= prior && physical < total, 'incorrect leaf at ' + (offset + index));
        prior = physical;
        const leaf = leaves[physical];
        if (!leaf || !ranges[physical]) continue;
        check(box.left >= leaf.left - 2 && box.right <= leaf.right + 2, 'horizontal clipping at ' + (offset + index));
        check(box.top >= rootBox.top - 2 && box.bottom <= rootBox.bottom + 2, 'vertical clipping at ' + (offset + index));
        const group = ranges[physical];
        group.first = Math.min(group.first, offset + index);
        group.end = Math.max(group.end, offset + index + segment.length);
        count++;
      }
      offset += text.length;
    }
    boundaries.add(offset);
    const forward = [];
    let end = 0, drift = 0;
    for (let i = 0; i < spreadCount; i++) {
      if (i) { next.click(); await Promise.resolve(); }
      const first = Number(root.dataset.pageFirst) - 1;
      const last = Number(root.dataset.pageLast);
      const cuts = JSON.parse(root.dataset.pageRanges);
      check(first === i * columns && last === Math.min(first + columns, total), 'wrong interval ' + i);
      check(cuts.length === last - first, 'unexpected blank filler');
      const actual = flow.getClientRects();
      for (let j = 0; j < cuts.length; j++) {
        const { from, to } = cuts[j], group = ranges[first + j];
        check(from === end && to >= from && boundaries.has(from) && boundaries.has(to), 'gap or unsafe boundary ' + i);
        check(from <= group.first && to >= group.end, 'physical text mismatch ' + JSON.stringify({ i, j, from, to, group }));
        drift = Math.max(drift, Math.abs(actual[first+j].left - leaves[j].left));
        end = to;
      }
      forward.push(root.dataset.pageRanges);
    }
    check(end === offset && ranges.at(-1).end > 0, 'missing source or empty final page');
    for (let i = spreadCount - 2; i >= 0; i--) {
      prev.click(); await Promise.resolve();
      check(root.dataset.pageRanges === forward[i], 'reverse order changed at ' + i);
    }
    return { total, columns, spreadCount, drift, count, length: offset, tallTable, errors };
  }, canon(blocks));
  await info.attach('source-proof-' + name, { contentType: 'application/json', body: JSON.stringify(result) });
  expect(result.errors).toEqual([]);
  expect(result.drift).toBeLessThanOrEqual(0.5);
  expect(result.count).toBeGreaterThan(1000);
  return result;
}

test('4B: CSS leaves conserve Tam Thể preview in both directions without writes', async ({ page }, info) => {
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
  const original = await stored(page, 'progress', sample.bookId);
  await page.locator('.home-actions').getByRole('button', { name: /Đọc thử/ }).click();
  await page.getByRole('button', { name: 'Chạm bìa để mở' }).click();
  await page.keyboard.press('ArrowRight');
  await setReadingMode(page, 'double');
  const result = await audit(page, sample.blocks, info, 'preview');
  expect(result.columns).toBe(2);
  expect(await stored(page, 'progress', sample.bookId)).toEqual(original);
});

test('4B: mixed runs, verse, long table and code conserve all source spans', async ({ page }, info) => {
  await install(page);
  for (const choice of ['double', 'single']) {
    await setReadingMode(page, choice);
    const result = await audit(page, fixture, info, choice);
    expect(result.columns).toBe(choice === 'double' ? 2 : 1);
    expect(result.tallTable).toBe(true);
  }
});

test('4B: mid-run emoji survives reflow and exact out-and-back page navigation', async ({ page }) => {
  await install(page);
  const old = await progress(page);
  const check = async () => {
    await expect.poll(() => page.locator('.reader-body-scroll').evaluate(el => {
      const text = el.querySelector('[data-reader-block="text"] span:last-child').firstChild;
      const range = document.createRange();
      range.setStart(text, 0); range.setEnd(text, '👩🏽‍💻'.length);
      const box = el.getBoundingClientRect(), r = range.getBoundingClientRect();
      return r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom;
    })).toBe(true);
  };
  await check();
  await setReadingMode(page, 'double');
  await check();
  await button(page, 'Trang sau').click();
  await expect.poll(async () => (await progress(page)).location.offset).toBeGreaterThan(prefix.length);
  await button(page, 'Trang trước').click();
  await expect.poll(async () => (await progress(page)).location).toEqual(old.location);
  await check();
  const after = await progress(page);
  await page.getByRole('button', { name: 'Tùy chỉnh đọc' }).click();
  await button(page, 'Tăng cỡ chữ').click();
  await page.getByRole('button', { name: 'Đóng tùy chỉnh' }).click();
  await check();
  await setReadingMode(page, 'single');
  await check();
  await page.setViewportSize({ width: 390, height: 844 });
  await check();
  await page.keyboard.press('Alt+PageUp');
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
  await button(page, 'Chạm bìa để mở').click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await check();
  await showTools(page);
  await exitReader(page);
  await page.reload();
  await button(page, 'Đọc tiếp · Kiếm Lai').click();
  await expect(pages(page)).toHaveAttribute('data-columns', '1');
  await check();
  await showTools(page);
  await setReadingMode(page, 'scroll');
  await check();
  expect(await progress(page)).toEqual(after);
});

