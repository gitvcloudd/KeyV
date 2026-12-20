const { test, expect } = require('@playwright/test');
const { showTools, BOOK, seed, progress, resume, sourceGlyphVisible, transport, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 704 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
const room = page => page.locator('[data-keyv-reader]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const first = '#/read/kiem-lai/kiem-lai%3A1';
const secondKey = 'quyển/2: %2F #2'.normalize('NFD');
const second = '#/read/kiem-lai/' + encodeURIComponent(secondKey);
const back = page => page.evaluate(() => history.back());
const hash = page => page.evaluate(() => location.hash);

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
  await seed(page);
});

async function chapter(page, remove = false) {
  await page.evaluate(async ({ bookId, key, remove }) => {
    const db = await new Promise((resolve, reject) => {
      const q = indexedDB.open('keyv_library_v2');
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error);
    });
    const tx = db.transaction('chapters', 'readwrite');
    const store = tx.objectStore('chapters');
    if (remove) store.delete(key);
    else store.put({ key, bookId, chapterIndex: 2, title: 'Chương hai', preview: false,
      revision: 'r', blocks: [{ id: 'p1', type: 'p', text: 'Nội dung chương thứ hai.' }] });
    await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    db.close();
  }, { bookId: BOOK, key: secondKey, remove });
}

test('4F: open chapter locally, reload to same 0% glyph, change chapters and close one Back layer at a time', async ({ page, context }) => {
  const before = await progress(page);
  await chapter(page);
  const base = page.url();
  const linked = await context.newPage();
  linked.on('pageerror', error => { throw error; });
  await linked.goto(base + first);
  await expect(room(linked)).toHaveAttribute('data-phase', 'content');
  await expect.poll(() => sourceGlyphVisible(linked, 'p32')).toBe(true);
  const length = await linked.evaluate(() => history.length);
  await linked.reload();
  await expect(room(linked)).toHaveAttribute('data-phase', 'content');
  await expect.poll(() => sourceGlyphVisible(linked, 'p32')).toBe(true);
  expect(await linked.evaluate(() => history.length)).toBe(length);
  await showTools(linked);
  await button(linked, 'Mục lục').click();
  const row = linked.locator('[data-toc-key]').filter({ hasText: 'Chương hai' });
  if (transport === 'http') await expect(row).toHaveAttribute('href', second);
  await row.click();
  await expect(linked.locator('.reader-prose h1')).toHaveText('Chương hai');
  expect(await hash(linked)).toBe(second);
  expect(await linked.evaluate(() => history.length)).toBe(length);
  await button(linked, 'Tùy chỉnh đọc').click();
  await back(linked);
  await expect(button(linked, 'Tùy chỉnh đọc')).toBeFocused();
  expect(await hash(linked)).toBe(second);
  await back(linked);
  await expect(room(linked)).toHaveCount(0);
  await expect(linked.locator('.home-actions button:enabled').first()).toBeVisible();
  expect(await hash(linked)).toBe('');
  expect(await progress(linked)).toEqual(before);
  await linked.close();
});

test('4F: missing, deleted and malformed links return to a working shelf and preserve real progress', async ({ page }, info) => {
  const before = await progress(page);
  const base = page.url();
  await chapter(page);
  await page.goto(base + second);
  await expect(page.locator('.reader-prose h1')).toHaveText('Chương hai');
  await chapter(page, true);
  await page.reload();
  for (const [fragment, message] of [[second, 'Không tìm thấy chương'],
    ['#/read/missing/missing', 'chưa có trong thư viện'], ['#/read/a/%E0%A4', 'không hợp lệ']]) {
    if (fragment !== second) {
      // A bad pasted link in the middle of another linked session must
      // still return to the shelf rather than unexpectedly reopening it.
      if (fragment === '#/read/missing/missing') {
        await page.goto(base + first);
        await expect(room(page)).toHaveAttribute('data-phase', 'content');
      }
      await page.goto(base + fragment);
    }
    const dialog = page.getByRole('dialog', { name: 'Chưa mở được chương' });
    await expect(dialog).toContainText(message);
    await expect(button(page, 'Về thư viện')).toBeFocused();
    await expect(room(page)).toHaveCount(0);
    if (fragment === second) await evidence(page, info, 'deleted-chapter');
    await button(page, 'Về thư viện').click();
    await expect(dialog).toHaveCount(0);
    await expect.poll(() => hash(page)).toBe('');
    expect(await progress(page)).toEqual(before);
  }
  await resume(page);
  expect(await hash(page)).toBe('');
  expect(await progress(page)).toEqual(before);
});
