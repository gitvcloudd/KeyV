const { test, expect } = require('@playwright/test');
const { setReadingMode, showTools, BOOK, ready, progress, stored, transport } = require('./reader-fixture.cjs');

const key = i => BOOK + ':' + i;
const live = '.reader-pages[data-page-total]';
const stack = '.reader-paper-turn';
const button = (page, name) => page.getByRole('button', { name, exact: true });
const first = page => page.locator(live).evaluate(el => Number(el.dataset.pageFirst));
const note = 'A\u0306\u0301nh đèn soi con dốc. 👩🏽‍💻 Gió qua khung cửa sổ. ';
// The roomier 4G spread can now fit the former sample on five leaves.
// Provide at least three *complete* spreads for the interior face checks.
const text = note.repeat(240);
const chapter = (i, body) => ({
  key: key(i), bookId: BOOK, chapterIndex: i, revision: 'r4e', preview: false,
  title: 'Khung cửa số ' + i, blocks: [{ id: 'a', type: 'p',
    runs: [{ text: body.slice(0, 1), bold: true }, { text: body.slice(1) }] }]
});

async function write(page, data) {
  await page.evaluate(async data => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open('keyv_library_v2');
      r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
    });
    try {
      const tx = db.transaction(Object.keys(data), 'readwrite');
      for (const [store, rows] of Object.entries(data)) for (const row of rows) tx.objectStore(store).put(row);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
  }, data);
}

async function open(page, mode, end = false) {
  await ready(page);
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
  if (transport === 'file') await page.context().setOffline(true);
  const book = await stored(page, 'books', BOOK);
  await write(page, {
    books: [{ ...book, chapters: 2, curCh: 1 }],
    chapters: [chapter(1, text), chapter(2, note)],
    progress: [{ bookId: BOOK, curCh: 1, pct: 0, status: 'reading', updatedAt: 60,
      location: { chapterKey: key(1), blockId: 'a', contentRevision: 'r4e', offset: end ? text.lastIndexOf('👩') : 0 } }],
  });
  await page.reload();
  await button(page, 'Đọc tiếp · Kiếm Lai').evaluate(b => b.click());
  await showTools(page);
  await setReadingMode(page, mode);
  await page.waitForSelector(live);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function drag(page, direction) {
  if (await page.locator('[data-keyv-reader]').getAttribute('data-focused') !== 'true')
    await page.keyboard.press('F2');
  const point = (type, t) => page.evaluate(({ direction, type, t }) => {
    const paper = document.querySelector('.reader-content-page').getBoundingClientRect();
    const clientX = paper.left + (direction === 1 ? .96-t : .04+t) * paper.width;
    const clientY = paper.top + paper.height * .89;
    const target = document.elementFromPoint(clientX, clientY);
    target.dispatchEvent(new PointerEvent(type, {
      pointerType: 'touch', isPrimary: true, pointerId: 5, buttons: type === 'pointerup' ? 0 : 1,
      clientX, clientY, bubbles: true, cancelable: true
    }));
  }, { direction, type, t });
  await point('pointerdown', 0);
  await point('pointermove', .25);
  await page.waitForSelector(stack, { state: 'attached', timeout: 3000 });
  return {
    move: t => point('pointermove', t), release: () => point('pointerup', .75),
    cancel: () => point('pointercancel', .25)
  };
}

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
});

for (const [mode, columns, width, height] of [['single',1,390,704], ['double',2,1440,900]]) {
  test('4E: ' + mode + ' folds the actual grapheme slices forwards/back; cancel keeps the same point', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page, mode);
    expect(Number(await page.locator(live).getAttribute('data-page-total'))).toBeGreaterThanOrEqual(3 * columns);
    await button(page, 'Trang sau').evaluate(b => b.click());
    await expect.poll(() => first(page)).toBe(1 + columns);
    await expect.poll(async () => (await progress(page)).location.offset).toBeGreaterThan(0);
    for (const direction of [1,-1]) {
      const start = await first(page);
      const before = await progress(page);
      const dragger = await drag(page, direction);
      for (const t of [.25,.5,.75]) {
        await dragger.move(t);
        const probe = await page.locator(stack).evaluate(el => ({
          hidden: el.inert && el.getAttribute('aria-hidden') === 'true',
          progress: Number(el.dataset.progress), ids: el.querySelectorAll('[id]').length,
          blank: [...el.querySelectorAll('[data-face]:not([data-range])')].map(f => [f.dataset.face, f.dataset.page ?? null]),
          ghost: el.querySelector('[data-face=back] .reader-verso-ghost .reader-turn-ink')?.textContent,
          faces: [...el.querySelectorAll('[data-face][data-range]')].map(f => ({
            role: f.dataset.face, page: Number(f.dataset.page), ...JSON.parse(f.dataset.range),
            ink: f.querySelector('.reader-turn-ink').textContent,
          }))
        }));
        expect(probe.hidden).toBe(true);
        expect(probe.ids).toBe(0);
        expect(probe.progress).toBeCloseTo(t, 3);
        const target = start + direction * columns;
        // Reversing reuses the same physical sheet and moves the crease back.
        const left = Math.min(start, target);
        const right = Math.max(start, target);
        expect(probe.blank).toEqual(columns === 1 ? [['back', null]] : []);
        if(columns===1) expect(probe.ghost).toBe(probe.faces.find(f=>f.role==='front').ink);
        else expect(probe.ghost).toBeUndefined();
        const expected = columns === 1 ? {front:left, base:right}
          : {front:left+1, back:right, base:right+1, ...(direction < 0 ? {still:left} : {})};
        expect(probe.faces).toHaveLength(Object.keys(expected).length);
        expect(Object.fromEntries(probe.faces.map(f => [f.role, f.page]))).toEqual(expected);
        for (const f of probe.faces) {
          expect(f.ink).toBe(text.slice(f.from, f.to));
          expect(f.ink.length).toBeLessThan(text.length);
        }
        expect(await first(page)).toBe(start);
        expect(await progress(page)).toEqual(before);
      }
      await dragger.release();
      await expect.poll(() => first(page)).toBe(start + direction * columns);
      await expect(page.locator(stack)).toHaveCount(0);
      await expect.poll(async () => (await progress(page)).location.offset).not.toBe(before.location.offset);
    }
    const before = await progress(page);
    const dragger = await drag(page, 1);
    await dragger.cancel();
    await expect(page.locator(stack)).toHaveCount(0);
    const second = await drag(page, 1);
    await page.setViewportSize({ width: width - 10, height: height - 10 });
    await second.release();
    await expect(page.locator(stack)).toHaveCount(0);
    await page.waitForTimeout(460);
    expect(await progress(page)).toEqual(before);
  });
}

test('4E: odd chapter edges are inert until success; reject a same-revision replacement mid-turn', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, 'double', true);
  const marker = await progress(page);
  const forward = await drag(page, 1);
  await expect(page.locator('[data-face="base"]')).toHaveAttribute('data-page', 'blank');
  await expect(page.locator('[data-face="back"]')).toHaveAttribute('data-chapter', key(2));
  await expect(page.locator('[data-face="back"] .reader-turn-ink')).toContainText('Khung cửa số 2');
  await forward.release();
  await expect.poll(async () => (await progress(page)).curCh).toBe(2);
  const back = await drag(page, -1);
  await back.release();
  await expect.poll(async () => (await progress(page)).location).toEqual(marker.location);
  const before = await progress(page);
  const interrupted = await drag(page, 1);
  await write(page, { chapters: [chapter(2, note.replace('đèn', 'đỏ!'))] });
  await interrupted.release();
  await expect(page.locator('.reader-status')).toContainText('đã thay đổi');
  await expect(page.locator(stack + ',.reader-turn-measure')).toHaveCount(0);
  expect(await progress(page)).toEqual(before);
});
