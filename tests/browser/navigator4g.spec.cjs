const { test, expect } = require('@playwright/test');
const { BOOK, seed, stored, progress, resume, evidence, showTools } = require('./reader-fixture.cjs');

test.use({ reducedMotion: 'reduce' });
const button = (root, name) => root.getByRole('button', { name, exact: true });
const nav = page => page.locator('dialog.reader-navigator');
const open = async page => {
  if (await page.locator('[data-keyv-reader]').getAttribute('data-focused') === 'true') await page.keyboard.press('F2');
  await page.getByRole('button', {name:'Mục lục', exact:true}).click();
};
const row = (page, index) => nav(page).locator('[data-toc-key="' + BOOK + ':' + index + '"]');
const key = index => ['keyv:toc:1', BOOK, BOOK + ':' + index];
const long = 'Con đường từ bờ sông qua rừng thông và những ngôi làng mùa nước nổi';

async function prepare(page, count) {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'scroll');
  });
  await seed(page);
  await page.evaluate(async ({ bookId, count, long }) => {
    const db = await new Promise(resolve => {
      const q = indexedDB.open('keyv_library_v2');
      q.onsuccess = () => resolve(q.result);
    });
    const tx = db.transaction(['chapters', 'books', 'assets_settings'], 'readwrite');
    const req = tx.objectStore('books').get(bookId);
    req.onsuccess = () => tx.objectStore('books').put({ ...req.result, chapters: count });
    for (let i = 2; i <= count; i++) {
      const record = { key: bookId + ':' + i, bookId, chapterIndex: i, title: i === count ? long : 'Bến đò ' + i,
        preview: false, revision: 'v2', blocks: [{ id: 'body', type: 'p', text: 'Đoạn văn ' + i }] };
      if (i === count) record.blocks = Array.from({ length: 56 }, (_, n) =>
        ({ type: 'p', id: 'b' + n, text: n === 23 ? 'Ngang bờ, ngọc lan chớm nở.' : 'Thuyền ngược dòng. '.repeat(10) }));
      if (count === 3 && i === 2) {
        const canvas = document.createElement('canvas');
        canvas.getContext('2d').fillRect(10, 10, 75, 39);
        record.blocks = [{ type: 'figure', id: 'fig', src: canvas.toDataURL(), alt: 'Dấu mực' }];
        const { blocks, ...meta } = record;
        tx.objectStore('assets_settings').put({ key: ['keyv:toc:1', bookId, record.key],
          value: { ...meta, role: 'chapter', downloaded: false, textLength: 0 } });
      }
      tx.objectStore('chapters').put(record);
    }
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { bookId: BOOK, count, long });
  await page.reload();
  await expect.poll(() => stored(page, 'assets_settings', key(count))).toBeTruthy();
  await resume(page);
  await open(page);
  await expect(nav(page).getByRole('heading')).toHaveText('Kiếm Lai');
  await expect(button(nav(page), 'Mục lục')).toHaveAccessibleDescription(String(count));
  await expect(row(page, 1)).toHaveAttribute('aria-current', 'location');
  await expect(row(page, 1)).toContainText('Đang đọc');
}

test('4G.6: verify a legacy uncaptioned image from the 3-item index, short keyboard and long titles', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await prepare(page, 3);
  const before = await progress(page);
  await expect(row(page, 2)).toBeEnabled();
  const lines = await row(page, 3).locator('span').evaluate(el => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight));
  expect(lines).toBeCloseTo(2, 1);
  await evidence(page, info, 'three-chapters');
  await page.setViewportSize({ width: 320, height: 568 });
  const field = nav(page).getByLabel('Lọc tiêu đề');
  await field.fill('rung thong');
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'height', { configurable: true, value: 306 });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect(nav(page).locator('[data-toc-key]')).toHaveCount(1);
  await expect(row(page, 3)).toBeInViewport({ ratio: .95 });
  const rect = await row(page, 3).boundingBox();
  expect(rect.y + rect.height).toBeLessThanOrEqual(306);
  expect(await nav(page).locator('.reader-nav-inner').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  await evidence(page, info, 'small-keyboard');
  await page.setViewportSize({ width: 568, height: 320 });
  await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'height', { configurable: true, value: 176 });
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await expect.poll(async () => {
    const box = await row(page, 3).boundingBox();
    return box.y + box.height;
  }).toBeLessThanOrEqual(176);
  await expect(button(nav(page), 'Đóng mục lục')).toBeInViewport({ ratio: .95 });
  await evidence(page, info, 'landscape-keyboard');
  await page.evaluate(() => {
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await page.setViewportSize({ width: 320, height: 568 });
  await field.fill('');
  await row(page, 2).click();
  await expect(page.locator('.reader-prose img[alt="Dấu mực"]')).toBeVisible();
  expect((await stored(page, 'assets_settings', key(2))).value).toMatchObject({ downloaded: true, textLength: 0 });
  expect(await progress(page)).toEqual(before);
  await open(page);
  await expect(row(page, 2)).toContainText('Đang đọc');
});

test('4G.6: 1,000 indexed rows, keyboard travel and accent-insensitive title filtering', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await prepare(page, 1000);
  await expect(nav(page).getByRole('status')).toContainText('1000 mục');
  const sheet = await nav(page).boundingBox();
  expect(sheet.x + sheet.width / 2).toBeCloseTo(720, 0);
  await row(page, 1).focus();
  await page.keyboard.press('PageDown');
  await page.keyboard.press('End');
  await expect(row(page, 1000)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(row(page, 999)).toBeFocused();
  await page.keyboard.press('Home');
  await expect(row(page, 1)).toBeFocused();
  expect(await nav(page).locator('[data-toc-key]').count()).toBeLessThan(24);
  await evidence(page, info, 'thousand-chapters');
  await nav(page).getByLabel('Lọc tiêu đề').fill('rung thong');
  await expect(nav(page).locator('[data-toc-key]')).toHaveCount(1);
  await button(nav(page), 'Tìm trong sách').click();
  const field = nav(page).getByRole('searchbox');
  await field.fill('rung thong');
  await field.press('Enter');
  await expect(nav(page).getByRole('status')).toContainText('Không tìm thấy', { timeout: 15000 });
});

test('4G.6: keep a highlighted phrase and jump to its exact bookmark after font reflow, cancel then confirm delete',
  async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await prepare(page, 3);
    const before = await progress(page);
    await button(nav(page), 'Tìm trong sách').click();
    const query = nav(page).getByRole('searchbox');
    await query.fill('ngoc lan');
    await query.press('Enter');
    await expect(nav(page).locator('mark')).toHaveText('ngọc lan');
    await evidence(page, info, 'match-in-sentence');
    await page.setViewportSize({ width: 568, height: 320 });
    await page.evaluate(() => {
      Object.defineProperty(visualViewport, 'height', { configurable: true, value: 176 });
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await expect.poll(async () => {
      const box = await nav(page).locator('mark').boundingBox();
      return box.y + box.height;
    }).toBeLessThanOrEqual(176);
    await evidence(page, info, 'landscape-keyboard-match');
    await page.evaluate(() => {
      delete visualViewport.height;
      visualViewport.dispatchEvent(new Event('resize'));
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await nav(page).locator('[data-hit]').click();
    const selected = () => page.evaluate(() => [...(CSS.highlights.get('keyv-found') ?? [])].map(r => r.toString()).join(''));
    await expect.poll(selected).toBe('ngọc lan');
    await open(page);
    await button(nav(page), 'Dấu trang').click();
    await button(nav(page), 'Thêm dấu trang').click();
    await expect(button(nav(page), 'Dấu trang')).toHaveAccessibleDescription('1');
    const mark = nav(page).locator('[data-bookmark]');
    await expect(mark).toContainText(long);
    await expect(mark).toContainText('ngọc lan');
    const id = await mark.getAttribute('data-bookmark');
    const saved = await stored(page, 'bookmarks', id);
    expect(saved.location).toMatchObject({ chapterKey: BOOK + ':3', blockId: 'b23', offset: 'Ngang bờ, '.length });
    await button(nav(page), 'Đóng mục lục').click();
    // A phone offers return/resume instead of Aa during a temporary visit.
    await button(page, 'Về câu cũ').click();
    await expect(page.locator('.reader-prose h1')).toHaveText('Mốc kiểm tra 2.3.9');
    await showTools(page);
    await button(page, 'Tùy chỉnh đọc').click();
    const panel = page.locator('dialog.reading-panel');
    await expect(panel).toBeVisible();
    const face = panel.locator('[data-font-id="notoserif"]');
    await face.click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.reader-prose')).toHaveCSS('font-family', /Noto Serif/);
    await open(page);
    await button(nav(page), 'Tìm trong sách').click();
    await nav(page).locator('[data-hit]').click();
    await expect.poll(selected).toBe('ngọc lan');
    await button(page, 'Về câu cũ').click();
    await expect(page.locator('.reader-prose h1')).toHaveText('Mốc kiểm tra 2.3.9');
    await open(page);
    await button(nav(page), 'Dấu trang').click();
    await mark.click();
    await expect(page.locator('.reader-prose h1')).toHaveText(long);
    await expect(page.locator('[data-reader-block="b23"]')).toBeInViewport();
    await open(page);
    await button(nav(page), 'Dấu trang').click();
    const remove = button(nav(page), 'Xóa dấu trang');
    await remove.click();
    await expect(button(nav(page), 'Giữ lại')).toBeFocused();
    await evidence(page, info, 'confirm-delete');
    await page.keyboard.press('Escape');
    await expect(remove).toBeFocused();
    expect(await stored(page, 'bookmarks', id)).toEqual(saved);
    await remove.click();
    await button(nav(page), 'Xác nhận xóa').click();
    await expect(button(nav(page), 'Dấu trang')).toHaveAccessibleDescription('0');
    await expect(nav(page)).toBeVisible();
    expect(await stored(page, 'bookmarks', id)).toBeNull();
    expect(await progress(page)).toEqual(before);
  });

