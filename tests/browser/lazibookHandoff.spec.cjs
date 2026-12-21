const { test, expect } = require('@playwright/test');
const { ready, showTools, evidence, exitReader, stored, transport } = require('./reader-fixture.cjs');
const reader = page => page.locator('[data-keyv-reader]');
const pages = page => page.locator('.reader-pages[data-page-first]');
async function openBook(page, title) {
  await ready(page);
  if (title) {
    await page.locator('.kv-hit').and(page.getByRole('button', { name: title, exact: true })).click();
    await expect(page.locator('.home-trial h1')).toHaveText(title);
  }
  await page.locator('.home-actions button').first().click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'cover');
  await page.keyboard.press('ArrowRight');
  await expect(reader(page)).toHaveAttribute('data-phase', 'title');
  const front=reader(page).locator('.reader-right-page > .reader-title-page');
  if(page.viewportSize().width===390){
    await expect(reader(page).locator('.reader-book-shell')).toHaveAttribute('data-columns','1');
    await expect(front).toHaveAttribute('data-blank','true');
    await expect(front.locator('h1')).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(front).toHaveAttribute('data-blank','false');
  }
  await expect(front.locator('h1')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  await expect(pages(page)).toHaveAttribute('data-page-first', '1');
}
test.use({ reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
});

test('Esc toggles tools on the same Tam Thể spread', async ({ page }, info) => {
  await page.setViewportSize({ width: 1363, height: 936 });
  await openBook(page);
  await expect(reader(page)).toHaveAttribute('data-focused', 'false');
  await page.keyboard.press('PageDown');
  await expect(pages(page)).not.toHaveAttribute('data-page-first', '1');
  const before = await pages(page).getAttribute('data-page-first');
  await evidence(page, info, 'esc-before');
  await page.keyboard.press('Escape');
  await expect(reader(page)).toHaveAttribute('data-focused', 'true');
  await expect(pages(page)).toHaveAttribute('data-page-first', before);
  await page.keyboard.press('Escape');
  await expect(reader(page)).toHaveAttribute('data-focused', 'false');
  await expect(pages(page)).toHaveAttribute('data-page-first', before);
  for (const [name, dialog] of [['Tùy chỉnh đọc', '.reading-panel'], ['Mục lục', '.reader-navigator']]) {
    const trigger = reader(page).getByRole('button', { name, exact: true });
    await trigger.click();
    await expect(page.locator('dialog' + dialog + '[open]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(reader(page)).toHaveAttribute('data-focused', 'false');
    await expect(pages(page)).toHaveAttribute('data-page-first', before);
  }
  await evidence(page, info, 'esc-after');
  await exitReader(page);
});

test('Kiếm Lai printed chapter number agrees with its controls', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await openBook(page, 'Kiếm Lai');
  await showTools(page);
  await expect(page.locator('.reader-opening h1').first()).toHaveText('Ngõ Nê Bình Mùa Xuân');
  await expect(page.locator('.reader-opening .reader-page-kicker').first()).toHaveText('Chương 223');
  await expect(page.locator('.reader-folio > span').first()).toHaveText('Chương 223');
  await expect(page.locator('.reader-prose h2').filter({ hasText: 'Vấn Kiếm Ngàn Dặm' })).toHaveCount(0);
  await evidence(page, info, 'kiem-lai-chapter');
  await reader(page).getByRole('button', { name: 'Mục lục', exact: true }).click();
  await expect(page.locator('dialog[open] [data-toc-key="kiem-lai:1"]')).toContainText('Chương 223');
  await evidence(page, info, 'kiem-lai-toc');
});

test('Space and Shift+Space turn paged prose with focus on the reading area', async ({ page }) => {
  await openBook(page);
  const body = page.locator('.reader-body-scroll');
  await body.press('Space');
  await expect(pages(page)).not.toHaveAttribute('data-page-first', '1');
  const next = await pages(page).getAttribute('data-page-first');
  await body.evaluate(el => {
    const p = el.querySelector('[data-reader-block] p');
    const sel = getSelection();
    const range = document.createRange();
    range.selectNodeContents(p);
    sel.removeAllRanges();
    sel.addRange(range);
  });
  await body.press('Shift+Space');
  await expect(pages(page)).toHaveAttribute('data-page-first', next);
  await body.evaluate(() => getSelection().removeAllRanges());
  await body.press('Shift+Space');
  await expect(pages(page)).toHaveAttribute('data-page-first', '1');

  const toc = reader(page).getByRole('button', { name: 'Mục lục', exact: true });
  await toc.press('Space');
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  const filter = dialog.locator('input').first();
  await filter.fill('Chương');
  await filter.press('Space');
  await expect(filter).toHaveValue('Chương ');
  await page.keyboard.press('Escape');
  await expect(pages(page)).toHaveAttribute('data-page-first', '1');

  await reader(page).getByLabel('Chế độ đọc').selectOption('scroll');
  await expect(reader(page)).toHaveAttribute('data-mode', 'scroll');
  await body.press('Space');
  await expect.poll(() => body.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
});

async function writeChapters(page, chapters) {
  await page.evaluate(async chapters => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('keyv_library_v2');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('chapters', 'readwrite');
      const done = new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onabort = () => reject(tx.error);
      });
      for (const chapter of chapters) tx.objectStore('chapters').put(chapter);
      await done;
    } finally {
      db.close();
    }
  }, chapters);
}

test('only the untouched legacy Kiếm Lai sample loses its alternate heading', async ({ page }) => {
  await ready(page);
  const key = 'kiem-lai:1';
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
  const current = await stored(page, 'chapters', key);
  const marker = await stored(page, 'progress', 'kiem-lai');
  const obsolete = { type: 'subhead', text: 'Chương 223 · Vấn Kiếm Ngàn Dặm' };
  const old = { ...current, blocks: [obsolete, ...current.blocks] };
  await writeChapters(page, [old]);
  await page.reload();
  await expect.poll(() => stored(page, 'chapters', key)).toEqual(current);
  const edited = { ...old, revision: 'personal-edition', preview: false };
  await writeChapters(page, [edited]);
  await page.reload();
  await expect.poll(() => stored(page, 'assets_settings', ['keyv:toc:1', 'kiem-lai', key]))
    .toMatchObject({ value: { revision: 'personal-edition' } });
  expect(await stored(page, 'chapters', key)).toEqual(edited);
  expect(await stored(page, 'progress', 'kiem-lai')).toEqual(marker);
});

test('local structured edition keeps heading text, order and reading position', async ({ page }, info) => {
  await ready(page);
  await expect.poll(() => stored(page, 'assets_settings', 'user_prefs')).not.toBeNull();
  const bookId = 'kiem-lai';
  const volume = { bookId, key: bookId + ':1', chapterIndex: 1, role: 'volume',
    title: 'Quyển IV: Ngoài thềm', subtitle: 'Trang mở quyển', updatedAt: 100, revision: 'fixture-1',
    preview: false, blocks: [
      { id: 'v0', type: 'p', text: 'Mở đầu quyển thứ tư.' },
      { id: 'table', type: 'table', rows: [['Mục', 'Giá trị'], ['Số quyển', 'IV']] },
    ] };
  const chapter = { ...volume, key: bookId + ':2', chapterIndex: 2, role: 'chapter',
    parentKey: volume.key, subtitle: undefined, title: 'Chương 203: Mưa đêm',
    blocks: Array.from({ length: 45 }, (_, i) => ({ id: 'p' + i, type: 'p',
      text: ('Đoạn ' + i + '. Một câu gốc để kiểm tra mốc đọc và cách trình bày. ').repeat(7) })) };
  await writeChapters(page, [volume, chapter]);
  await page.reload();
  await openBook(page, 'Kiếm Lai');
  if (transport === 'file') await page.context().setOffline(true);
  await expect(page.locator('.reader-opening h1').first()).toHaveText('Ngoài thềm');
  await expect(page.locator('.reader-folio > span').first()).toHaveText('Quyển IV');
  const table = page.getByRole('region', { name: 'Bảng dữ liệu' });
  await table.press('Space');
  await expect(table).toBeFocused();
  await table.press('Shift+Space');
  await expect(page.locator('.reader-opening h1').first()).toHaveText('Ngoài thềm');
  await expect(pages(page)).toHaveAttribute('data-page-first', '1');
  await page.locator('.reader-body-scroll').press('ArrowRight');
  await expect(page.locator('.reader-opening h1').first()).toHaveText('Mưa đêm');
  await expect(page.locator('.reader-folio > span').first()).toHaveText('Chương 203');
  await reader(page).getByRole('button', { name: 'Mục lục', exact: true }).click();
  const toc = page.locator('dialog[open]');
  await expect(toc.locator('[data-toc-role=volume]')).toContainText(volume.title);
  await expect(toc.locator('[data-toc-role=chapter][aria-current=location]')).toContainText(chapter.title);
  await evidence(page, info, 'desktop-toc-structured');
  await page.keyboard.press('Escape');
  await page.locator('.reader-body-scroll').press('Space');
  await expect(pages(page)).not.toHaveAttribute('data-page-first', '1');
  await expect.poll(async () => (await stored(page, 'progress', bookId))?.location?.chapterKey).toBe(chapter.key);
  await exitReader(page);
  const saved = (await stored(page, 'progress', bookId)).location;
  await page.reload();
  await page.getByRole('button', { name: 'Đọc tiếp · Kiếm Lai', exact: true }).click();
  await expect(reader(page)).toHaveAttribute('data-phase', 'content');
  await expect(page.locator('.reader-opening h1').first()).toHaveText('Mưa đêm');
  expect((await stored(page, 'progress', bookId)).location).toEqual(saved);
});
