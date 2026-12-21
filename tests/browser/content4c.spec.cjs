const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, BOOK, seed, progress } = require('./reader-fixture.cjs');

// Synthetic edition / expectation table (no imported text or media).
// 1 volume, ordinal 1; 2 notes (dictionary + inline), 1 ruby, offset 0.
// 2 verses: 6/8 + gap + 6/8, then a long unbroken line and NFD/emoji.
// 1 table 32×8, 1 code, 2 blocked URLs, 2 valid tall PNGs (last captionless).
const first = 'A\u0306\u0301nh';
const note = 'Vệt sáng qua tán lá. <em>Chỉ là văn bản.</em>';
const stanza = ['Cánh đồng xanh mướt mưa qua', 'Lời ai theo gió bay xa giữa trời', '',
  'Con thuyền qua bến sông trôi', 'Màn sương tan giữa đất trời quê ta'];
const lines = ['Dài' + 'ươ'.repeat(102), first + ' trăng 👩🏽‍💻'];
const code = 'ghi_dữ_liệu(' + 'tên_biến'.repeat(30) + ');\n'.repeat(2) + 'xong();';
const chapter = {
  role: 'volume', key: BOOK + ':1', bookId: BOOK, revision: '4c', chapterIndex: 1,
  title: 'Nơi dòng sông gặp biển', subtitle: 'Những ngày đầu mùa', preview: false,
  footnotes: { fn1: note }, updatedAt: 7,
  blocks: [
    { id: 'line', type: 'p', runs: [{ text: first, ruby: 'Ánh', footnote: 'fn1' }, { text: ' trăng ở lại.' }] },
    { id: 'stanzas', type: 'verse', lines: stanza },
    { id: 'wrapped', type: 'verse', lines },
    { id: 'subhead', type: 'subhead', text: 'Bên kia sông' },
    { id: 'table', type: 'table', rows: Array.from({ length: 32 }, (_, i) =>
      Array.from({ length: 8 }, (_, j) => 'Ô ' + i + ':' + j)) },
    { id: 'code', type: 'code', text: code },
    { id: 'blocked', type: 'figure', src: 'https://invalid.example/blocked.png', caption: 'Chỉ có lời dẫn.' },
    { id: 'unsafe', type: 'figure', src: 'data:image/svg+xml;base64,PHN2Zy8+' },
    { id: 'late', type: 'p', runs: [{ text: 'Ngọn đèn.', footnote: 'Ghi chú tại ngọn đèn.' }] },
    { id: 'image', type: 'figure', caption: 'Đốm lửa.', alt: 'Một đốm sáng' },
    { id: 'final', type: 'figure' }
  ]
};
const area = page => page.locator('.reader-body-scroll');
const button = (page, name) => page.getByRole('button', { name, exact: true });

test.use({ viewport: { width: 390, height: 704 }, hasTouch: true, reducedMotion: 'reduce' });
async function open(page, saved = { blockId: 'line', offset: 0 }, edition = chapter) {
  page.on('pageerror', e => { throw e; });
  page.on('request', req => { if (req.url().includes('invalid.example')) throw Error('External raster request'); });
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode','scroll');
  });
  await seed(page);
  await page.evaluate(async ({ ch, saved }) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1250; canvas.height = 2200;
    const g = canvas.getContext('2d');
    g.fillStyle = '#456'; g.fillRect(0, 0, canvas.width, canvas.height);
    for (const block of ch.blocks.slice(-2)) if (block.type === 'figure') block.src = canvas.toDataURL();
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('keyv_library_v2');
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    const tx = db.transaction(['chapters', 'progress', 'assets_settings'], 'readwrite');
    tx.objectStore('chapters').put(ch);
    tx.objectStore('assets_settings').delete(['keyv:toc:1', ch.bookId, ch.key]);
    tx.objectStore('progress').put({ bookId: ch.bookId, curCh: 1, status: 'reading', updatedAt: 9, pct: 0,
      location: { chapterKey: ch.key, contentRevision: ch.revision, ...saved } });
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { ch: edition, saved });
  await button(page, 'Đọc tiếp · Kiếm Lai').click();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'content');
  await showTools(page);
}

test('4C: local note returns focus without a turn or write; title, subtitle, poem and source stay separate', async ({ page }) => {
  await open(page);
  const before = await progress(page);
  const body = area(page);
  await expect(body.locator('.reader-opening h1')).toHaveText(chapter.title);
  await expect(body.locator('.reader-subtitle')).toHaveText(chapter.subtitle);
  await expect(body.locator('.reader-page-kicker')).toHaveText('Quyển');
  await expect(body.locator('ruby rt')).toHaveAttribute('data-ruby', 'Ánh');
  await expect(body.locator('.reader-note-ref')).toHaveCount(2);
  expect(await body.locator('[data-reader-block="line"]').textContent()).toBe(first + ' trăng ở lại.');
  expect(await body.locator('.reader-verse').allTextContents()).toEqual([stanza.join('\n'), lines.join('\n')]);
  await expect(body.locator('.reader-verse .v-luc')).toHaveCount(2);
  await expect(body.locator('.v-stanza-gap')).toHaveCount(1);
  expect(await body.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  const trigger = button(page, 'Chú thích 1');
  for (const [choice, width, height] of [['scroll', 390, 704], ['single', 390, 844], ['double', 1440, 900]]) {
    await page.setViewportSize({ width, height });
    await showTools(page);
    if (choice !== 'scroll') await setReadingMode(page, choice);
    // Read and tap the inline note with the temporary tool overlays put away.
    await page.keyboard.press('F2');
    const visible = () => body.evaluate(el => [el.scrollTop, el.dataset.pageFirst || 'scroll']);
    await expect(trigger).toBeInViewport();
    const original = await visible();
    await trigger.tap();
    await expect(page.locator('dialog.reader-note')).toBeInViewport({ ratio: .99 });
    await expect(page.locator('.reader-note-text')).toHaveText(note);
    await expect(page.locator('.reader-note-text em')).toHaveCount(0);
    await page.keyboard.press('ArrowRight');
    if (choice === 'single') await button(page, 'Đóng chú thích').tap();
    else await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    expect(await visible()).toEqual(original);
    if (choice !== 'scroll') expect(await body.locator('[data-note-number="2"]').evaluate(e => e.tabIndex)).toBe(-1);
  }
  expect(await progress(page)).toEqual(before);
});

test('4C: table edges and last image remain reachable; all line boxes fit each physical leaf', async ({ page }, info) => {
  await open(page);
  const body = area(page);
  await expect(body.locator('figure img')).toHaveCount(2);
  await expect(body.locator('[data-reader-block="blocked"]')).toHaveText('Chỉ có lời dẫn.');
  await expect(body.locator('pre')).toHaveText(code, { useInnerText: false });
  for (const [choice, width, height] of [['single', 390, 704], ['single', 844, 390], ['double', 1440, 900]]) {
    await page.setViewportSize({ width, height });
    await setReadingMode(page, choice);
    await expect(body).toHaveAttribute('data-columns', choice === 'double' ? '2' : '1');
    const evidence = await body.evaluate(async root => {
      await Promise.all([...root.querySelectorAll('img')].map(img => img.decode()));
      await document.fonts.ready;
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const next = document.querySelector('[aria-label="Trang sau"]');
      const prev = document.querySelector('[aria-label="Trang trước"]');
      const total = Number(root.dataset.pageTotal);
      for (let i = 0; i < total && Number(root.dataset.pageFirst) > 1; i++) { prev.click(); await Promise.resolve(); }
      const box = root.getBoundingClientRect();
      const leaves = [...root.querySelector('.reader-page-flow').getClientRects()];
      const within = (r, bounds) => r.left >= bounds.left - 1 && r.right <= bounds.right + 1 &&
        r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1;
      const errors = [];
      const check = (r, kind) => {
        if (r.width && !leaves.slice(0, total).some(leaf => within(r, leaf))) errors.push([kind, r.x, r.y]);
      };
      for (const line of root.querySelectorAll('.v-line, pre, h2, figcaption')) {
        const range = document.createRange();
        range.selectNodeContents(line);
        for (const rect of range.getClientRects()) check(rect, line.tagName);
      }
      for (const img of root.querySelectorAll('img')) check(img.getBoundingClientRect(), 'image');
      const table = root.querySelector('.reader-table-scroll');
      check(table.getBoundingClientRect(), 'table');
      let reached = false;
      for (let i = 0; i < total; i++) {
        if (within(table.getBoundingClientRect(), box)) {
          table.scrollLeft = table.scrollWidth; table.scrollTop = table.scrollHeight;
          const last = table.querySelector('tr:last-child td:last-child');
          reached = within(last.getBoundingClientRect(), box) && last.textContent === 'Ô 31:7';
        }
        if (Number(root.dataset.pageLast) === total) break;
        next.click(); await Promise.resolve();
      }
      const image = root.querySelector('[data-reader-block="final"] img');
      return { total, reached, errors: errors.slice(0, 5), last: within(image.getBoundingClientRect(), box),
        height: image.naturalHeight, columns: Number(root.dataset.columns) };
    });
    await info.attach(choice + '-' + height, { contentType: 'application/json', body: JSON.stringify(evidence) });
    expect(evidence.errors).toEqual([]);
    expect(evidence.reached).toBe(true);
    expect(evidence.height).toBe(2200);
    expect(evidence.last).toBe(true);
  }
});

test('4C: a saved cell inside nested overflow remains visible after rotation and mode changes', async ({ page }) => {
  const table = chapter.blocks.find(b => b.type === 'table').rows.map(row => row.join('\t')).join('\n');
  await open(page, { blockId: 'table', offset: table.lastIndexOf('Ô 31:7') });
  const old = await progress(page);
  for (const [choice, width, height] of [
    ['scroll', 390, 704], ['single', 390, 844], ['single', 844, 390], ['double', 1440, 900], ['scroll', 390, 704]
  ]) {
    await page.setViewportSize({ width, height });
    await setReadingMode(page, choice);
    await expect.poll(() => area(page).evaluate(root => {
      const table = root.querySelector('.reader-table-scroll');
      const range = document.createRange();
      range.selectNodeContents(table.querySelector('tr:last-child td:last-child'));
      const rect = range.getBoundingClientRect();
      return [table, root].every(el => {
        const box = el.getBoundingClientRect();
        return rect.left >= box.left && rect.right <= box.right && rect.top >= box.top && rect.bottom <= box.bottom;
      });
    })).toBe(true);
  }
  expect(await progress(page)).toEqual(old);
});

// With tight leading, adjacent Range rectangles overlap even though the ink
// does not. Retain the full line and still hide the clipped row at both ends.
test('4C: compact scroll keeps both Vietnamese accent edges after one step', async ({ page }, info) => {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.reader.style.v1.size', '32');
    localStorage.setItem('keyv.reader.style.v1.leading', '1.4');
  });
  const text = 'Ắ Ễ Ệ Ấ Ổ Ố Ự Ậ '.repeat(70);
  await open(page, { blockId: 'line', offset: 0 }, { ...chapter, role: 'chapter', subtitle: undefined,
    title: 'Đầu nguồn', blocks: [{ id: 'line', type: 'p', text }] });
  const body = area(page);
  await body.evaluate(async () => { await document.fonts.ready; });
  const initial = await body.evaluate(el => el.scrollTop);
  await body.press('PageDown');
  await expect.poll(() => body.evaluate(el => el.scrollTop)).toBeGreaterThan(initial);
  await expect.poll(() => body.evaluate(el => el.style.clipPath)).toContain('inset(');
  const data = await body.evaluate(root => {
    const range = document.createRange(), box = root.getBoundingClientRect();
    const p = root.querySelector('[data-reader-block] p');
    range.selectNodeContents(p);
    const rows = [...range.getClientRects()].filter(r => r.width > 0);
    const full = rows.filter(r => r.top >= box.top && r.bottom <= box.bottom);
    const canvas = document.createElement('canvas').getContext('2d');
    canvas.font = getComputedStyle(p).font;
    const ink = canvas.measureText(p.textContent.slice(0, 15));
    const baseline = row => row.top + ink.fontBoundingBoxAscent;
    const before = rows[rows.indexOf(full[0]) - 1], after = rows[rows.indexOf(full.at(-1)) + 1];
    const [top, , bottom = top] = root.style.clipPath.match(/[.\d]+/g).map(Number);
    return { size: getComputedStyle(p).fontSize, top, bottom,
      first: baseline(full[0]) - ink.actualBoundingBoxAscent - box.top,
      last: box.bottom - baseline(full.at(-1)) - ink.actualBoundingBoxDescent,
      prev: before ? baseline(before) + ink.actualBoundingBoxDescent - box.top : 0,
      next: after ? box.bottom - baseline(after) + ink.actualBoundingBoxAscent : 0 };
  });
  await info.attach('scroll-mask', { contentType: 'application/json', body: JSON.stringify(data) });
  expect(data.size).toBe('32px');
  for (const [mask, edge, outside] of [[data.top, data.first, data.prev], [data.bottom, data.last, data.next]]) {
    expect(mask).toBeLessThanOrEqual(edge + .01);
    expect(mask).toBeGreaterThanOrEqual(outside - .5);
  }
  await expect.poll(async () => (await progress(page)).location.offset).toBeGreaterThan(0);
});

test('4E: the copy of a scrolled table preserves its position without cancelling the turn', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, { blockId: 'table', offset: 0 });
  await setReadingMode(page, 'single');
  const root = area(page);
  await expect(root).toHaveAttribute('data-page-first', /\d+/);
  const before = Number(await root.getAttribute('data-page-first'));
  const table = root.locator('.reader-table-scroll');
  await expect(table).toBeInViewport();
  const settle = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const left = await table.evaluate(el => { el.scrollLeft = el.scrollWidth; return el.scrollLeft; });
  expect(left).toBeGreaterThan(0);
  await settle();
  await page.keyboard.press('F2');
  await expect(page.locator('.reader-footer')).toBeHidden();
  const paper = await page.locator('.reader-content-page').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, t) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: t === undefined ? [] : [{ x: paper.x + paper.width * t, y: paper.y + paper.height - 6 }]
  });
  await touch('touchStart', .96);
  await touch('touchMove', .7);
  await touch('touchMove', .45);
  await settle();
  const copy = page.locator('.reader-paper-turn [data-face=front] .reader-table-scroll');
  await expect(copy).toHaveCount(1);
  expect(await copy.evaluate(el => el.scrollLeft)).toBe(left);
  expect(Number(await root.getAttribute('data-page-first'))).toBe(before);
  await touch('touchEnd');
  await expect(root).toHaveAttribute('data-page-first', String(before + 1));
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
});
