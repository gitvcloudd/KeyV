const { test, expect } = require('@playwright/test');
const { seed, resume, progress, evidence } = require('./reader-fixture.cjs');

test.use({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });

test('single flat running head aligns chapter and page number to the right', async ({ page }, info) => {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.frame', 'flat');
    localStorage.setItem('keyv.reader.style.v1.running', 'head');
    localStorage.setItem('keyv.reader.style.v1.folio', 'head');
  });
  await seed(page);
  await resume(page);
  const room = page.locator('[data-keyv-reader]');
  await expect(room).toHaveAttribute('data-frame', 'flat');
  const head = room.locator('.reader-content-page .reader-furniture[data-position=head] > div');
  await expect(head.locator('span')).toHaveText('Mốc kiểm tra 2.3.9');
  await expect(head.locator('b')).toBeVisible();
  const headPosition = () => head.evaluate(row => [...row.children].map(item => {
    const r = item.getBoundingClientRect();
    return [r.left, r.right, r.top, r.bottom];
  }));
  const toc = room.getByRole('button', { name: 'Mục lục', exact: true });
  await expect(toc).toBeVisible();
  const shown = await headPosition();
  await page.keyboard.press('Escape');
  await expect(room).toHaveAttribute('data-focused', 'true');
  await expect(toc).toBeHidden();
  expect(await headPosition()).toEqual(shown);
  const rightGap = await head.evaluate(row => {
    const bounds = row.getBoundingClientRect();
    const number = row.querySelector('b').getBoundingClientRect();
    return Math.abs(bounds.right - number.right - parseFloat(getComputedStyle(row).paddingRight));
  });
  expect(rightGap).toBeLessThan(1);
  await evidence(page, info, 'head-right-single-flat');
});

test('scroll controls reach introduction and cover and return to the exact reading point', async ({ page }, info) => {
  await page.addInitScript(() => {
    localStorage.setItem('keyv.animate', 'no');
    localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode', 'scroll');
  });
  await seed(page);
  await resume(page);
  const room = page.locator('[data-keyv-reader]');
  const body = room.locator('.reader-body-scroll');
  const phase = value => expect(room).toHaveAttribute('data-phase', value);
  const tap = name => room.getByRole('button', { name, exact: true }).tap();
  const scrollTop = () => body.evaluate(el => el.scrollTop);
  const initial = await scrollTop();
  await body.press('PageDown');
  await expect.poll(scrollTop).toBeGreaterThan(initial);
  await expect.poll(async () => (await progress(page)).location.blockId).not.toBe('p32');
  const saved = (await progress(page)).location;
  const before = await scrollTop();
  if (await room.getAttribute('data-focused')==='true') await page.touchscreen.tap(195,380);
  await tap('Về trang giới thiệu');
  await phase('title');
  await evidence(page, info, 'scroll-introduction');
  await tap('Về trang tên sách');
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','false');
  await tap('Về bìa sách');
  await phase('cover');
  await tap('Mở trang tên sách');
  await page.locator('.reader-title-page .flow-next').tap();
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await phase('title');
  if (await room.getByRole('button', { name: 'Mở công cụ', exact: true }).count()) await tap('Mở công cụ');
  await page.locator('.reader-title-page .flow-next').tap();
  await phase('content');
  await expect.poll(scrollTop).toBeCloseTo(before, 0);
  expect((await progress(page)).location).toEqual(saved);
  await evidence(page, info, 'scroll-return-reading-point');
});

