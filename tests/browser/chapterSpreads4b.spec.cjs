const { test, expect } = require('@playwright/test');
const { BOOK, ready, transport, stored, progress } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const key = n => BOOK + ':' + n;
const sentence = 'Qua đường đèo, A\u0306\u0301nh ngẩng đầu. 👩🏽‍💻 Gió từ một hẻm núi thổi lên. ';
const chapters = [11, 1, 6].map((count, i) => ({
  key: key(i + 1), bookId: BOOK, chapterIndex: i + 1, revision: 'r4b',
  preview: false, title: 'Cửa sổ ' + (i + 1),
  blocks: Array.from({ length: count }, (_, j) => ({
    id: 'b' + j, type: 'p', text: (i + 1) + '.' + j + ' ' + sentence.repeat(i === 1 ? 1 : 5),
  })),
}));
const paged = page => page.locator('.reader-pages');
const selection = page => page.getByLabel('Chế độ đọc', { exact: true });
async function turn(page, forward) {
  const control = page.getByRole('button', { name: forward ? 'Trang sau' : 'Trang trước', exact: true });
  await expect(control).toBeEnabled();
  await control.evaluate(button => button.click());
}

async function start(page, marker, mode) {
  page.on('pageerror', e => { throw e; });
  await ready(page);
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
  if (transport === 'file') await page.context().setOffline(true);
  const book = await stored(page, 'books', BOOK);
  await page.evaluate(async ({ book, chapters, marker }) => {
    const curCh = chapters.find(ch => ch.key === marker.chapterKey).chapterIndex;
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction(['books', 'chapters', 'assets_settings', 'progress'], 'readwrite');
      tx.objectStore('books').put({ ...book, summary:'', curCh, chapters: chapters.length });
      for (const chapter of chapters) {
        tx.objectStore('chapters').put(chapter);
        tx.objectStore('assets_settings').delete(['keyv:toc:1', book.id, chapter.key]);
      }
      tx.objectStore('progress').put({ bookId: book.id, curCh, pct: 0, status: 'reading',
        updatedAt: Date.now(), location: marker });
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    } finally { db.close(); }
  }, { book, chapters, marker });
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).evaluate(button => button.click());
  await selection(page).selectOption('scroll');
  await expect(selection(page)).toHaveValue('scroll');
  if (mode !== 'scroll') {
    await selection(page).selectOption(mode);
    await expect(paged(page)).toHaveAttribute('data-page-total', /^\d+$/);
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

test('4B: crossing the last spread and returning restores the original in-paragraph marker',
  async ({ page }) => {
    const block = chapters[0].blocks.at(-1);
    const marker = { chapterKey: key(1), blockId: block.id, contentRevision: 'r4b',
      offset: block.text.lastIndexOf('👩🏽‍💻') };
    await start(page, marker, 'scroll');
    const position = () => page.locator('.reader-body-scroll').evaluate(el => ({
      top: el.scrollTop, max: el.scrollHeight - el.clientHeight,
    }));
    const pos = await position();
    expect(pos.top).toBeGreaterThan(0);
    expect(pos.top).toBeCloseTo(pos.max, 0);
    await turn(page, true);
    await expect.poll(async () => (await progress(page)).curCh).toBe(2);
    await turn(page, false);
    await expect.poll(async () => (await progress(page)).curCh).toBe(1);
    expect(await position()).toEqual(pos);
    expect((await progress(page)).location).toEqual(marker);
    await selection(page).selectOption('double');
    await expect(paged(page)).toHaveAttribute('data-page-last', await paged(page).getAttribute('data-page-total'));
    const saved = await progress(page);
    expect(saved.location).toEqual(marker);
    const before = await paged(page).getAttribute('data-page-ranges');
    await turn(page, true);
    await expect.poll(async () => (await progress(page)).curCh).toBe(2);
    await expect(paged(page)).toHaveAttribute('data-page-total', '1');
    await turn(page, false);
    await expect.poll(async () => (await progress(page)).curCh).toBe(1);
    expect(await paged(page).getAttribute('data-page-ranges')).toBe(before);
    expect((await progress(page)).location).toEqual(marker);
  });

test('4B: return to the first leaf retains a middle cluster but not after an old tab rewrites it',
  async ({ page, context }) => {
    const chapter = chapters[1], block = chapter.blocks[0];
    const marker = { chapterKey: chapter.key, blockId: block.id, contentRevision: chapter.revision,
      offset: block.text.indexOf('A\u0306\u0301') };
    await start(page, marker, 'single');
    await turn(page, false);
    await expect.poll(async () => (await progress(page)).curCh).toBe(1);
    await turn(page, true);
    await expect.poll(async () => (await progress(page)).location).toEqual(marker);
    await turn(page, false);
    await expect.poll(async () => (await progress(page)).curCh).toBe(1);
    const previous = await progress(page);
    // Overwrite the departed chapter in another v2 tab, keeping every ID,
    // the revision, length and the sidecar unchanged.
    const writer = await context.newPage();
    await writer.goto(page.url());
    await writer.evaluate(async chapter => {
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('keyv_library_v2');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        const tx = db.transaction('chapters', 'readwrite');
        chapter.blocks[0].text = chapter.blocks[0].text.replace('đèo', 'đồi');
        tx.objectStore('chapters').put(chapter);
        await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
      } finally { db.close(); }
    }, chapter);
    await writer.close();
    await turn(page, true);
    await expect(page.locator('.reader-status')).toContainText('mở lại');
    await expect(paged(page).locator('h1')).toHaveText(chapters[0].title);
    expect(await progress(page)).toEqual(previous);
  });

test('4B: odd spread and three chapters preserve every source interval on a full round trip',
  async ({ page }, info) => {
    const marker = { chapterKey: key(1), blockId: 'b0', contentRevision: 'r4b', offset: 0 };
    await start(page, marker, 'double');
    const forward = [];
    for (const chapter of chapters) {
      await expect(paged(page).locator('h1')).toHaveText(chapter.title);
      const length = chapter.blocks.reduce((n, block) => n + block.text.length, 0);
      const total = Number(await paged(page).getAttribute('data-page-total'));
      let covered = 0;
      for (let first = 1; first <= total; first += 2) {
        await expect(paged(page)).toHaveAttribute('data-page-first', String(first));
        const cuts = JSON.parse(await paged(page).getAttribute('data-page-ranges'));
        expect(cuts).toHaveLength(Math.min(2, total - first + 1));
        for (const { from, to } of cuts) {
          expect(from).toBe(covered);
          expect(to).toBeGreaterThan(from);
          covered = to;
        }
        forward.push({ title: chapter.title, first, total, cuts });
        if (covered !== length || chapter !== chapters.at(-1)) await turn(page, true);
      }
      expect(covered).toBe(length);
    }
    expect(forward.some(row => row.total === 1 && row.cuts.length === 1)).toBe(true);
    await info.attach('chapter-round-trip', { body: JSON.stringify(forward), contentType: 'application/json' });
    for (const row of forward.slice(0, -1).reverse()) {
      await turn(page, false);
      await expect(paged(page).locator('h1')).toHaveText(row.title);
      await expect(paged(page)).toHaveAttribute('data-page-ranges', JSON.stringify(row.cuts));
      await expect(page.locator('.reader-prose')).toHaveCount(1);
    }
    await expect.poll(async () => (await progress(page)).location).toEqual(marker);
  });
