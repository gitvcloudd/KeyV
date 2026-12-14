const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { ready, transport, evidence } = require('./reader-fixture.cjs');

test.use({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 620 } });
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  if (transport === 'file') await page.context().setOffline(true);
});

test('mobile home: the selected cover stays proportional across browser-height changes', async ({ page }, testInfo) => {
  const book = page.getByRole('button', { name: 'Xứ Tuyết (Snow Country)', exact: true });
  if (await book.getAttribute('aria-pressed') !== 'true') await book.tap();
  await expect(page.locator('.home-trial h1')).toHaveText('Xứ Tuyết (Snow Country)');
  await page.evaluate(() => document.fonts.ready);
  // A Playwright tap can scroll the spine's touch target into view. Start
  // the first-fold comparison at the same origin as subsequent samples.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  const sizes = [[320, 568], [360, 620], [384, 662], [390, 690], [390, 691], [390, 844], [430, 691], [430, 932]];
  const measurements = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('.tray-spine-btn')).toHaveCount(11);
    const railScrolls = await page.locator('.rail-spines-stage').evaluate(el => el.scrollWidth > el.clientWidth);
    expect(railScrolls).toBe(true);
    await expect(book).toHaveAttribute('aria-pressed', 'true');
    const metrics = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const cover = rect('.lectern-book-anchor');
      const ledge = rect('.crystal-glass-ledge');
      const targets = [...document.querySelectorAll('.home-actions button, .tray-spine-btn')].map(el => el.getBoundingClientRect());
      const spines = [...document.querySelectorAll('.tray-spine-btn')].map(el => el.getBoundingClientRect());
      return {
        width: innerWidth, height: innerHeight, scrollY,
        overflow: document.documentElement.scrollWidth - innerWidth,
        cover: cover.width, tray: rect('.rail-spines-stage').height, ledgeY: ledge.top + scrollY,
        topOfTray: rect('.rail-spines-stage').top,
        bottomError: Math.max(...spines.map(rect => Math.abs(rect.bottom - ledge.top))),
        face: rect('.home-read-face').height,
        clearance: rect('.mobile-bottom-dock').top - ledge.bottom,
        headerSpace: cover.top - rect('.top-nav-shell').bottom,
        captions: rect('.rail-caption').height,
        target: Math.min(...targets.map(r => Math.min(r.width, r.height))),
        overlaps: targets.some((r, i) => targets.slice(i + 1).some(other =>
          r.left < other.right && r.right > other.left && r.top < other.bottom && r.bottom > other.top)),
      };
    });
    measurements.push(metrics);
    expect(metrics.overflow).toBe(0);
    expect(metrics.scrollY).toBe(0);
    expect(metrics.cover).toBeGreaterThanOrEqual(106);
    expect(metrics.tray).toBeGreaterThanOrEqual(144);
    expect(metrics.face).toBe(37);
    expect(metrics.bottomError).toBeLessThan(1);
    expect(metrics.overlaps).toBe(false);
    expect(metrics.topOfTray).toBeLessThan(height - 58);
    expect(metrics.headerSpace).toBeGreaterThan(0);
    expect(metrics.target).toBeGreaterThanOrEqual(44);
    expect(metrics.captions).toBe(0);
    if (width === 360 || (width === 430 && height === 691)) await evidence(page, testInfo, 'shelf-' + width);

    // The first fold may cut through the shelf. A short natural scroll must expose
    // the entire rail, including the ledge and all targets, above the fixed dock.
    const clearance = await page.evaluate(() => {
      const rail = document.querySelector('.sanctuary-rail-field');
      rail.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      const bounds = rail.getBoundingClientRect();
      return Math.min(bounds.top - document.querySelector('.top-nav-shell').getBoundingClientRect().bottom,
        document.querySelector('.mobile-bottom-dock').getBoundingClientRect().top - bounds.bottom);
    });
    expect(clearance).toBeGreaterThanOrEqual(8);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }
  for (const width of [390, 430]) {
    const samples = measurements.filter(m => m.width === width);
    for (const key of ['cover', 'tray', 'ledgeY']) {
      expect(Math.max(...samples.map(m => m[key])) - Math.min(...samples.map(m => m[key])),
        `${width}px ${key}: ${samples.map(m => m[key]).join(', ')}`).toBeLessThan(1);
    }
  }
  await testInfo.attach('shelf-measurements', { body: JSON.stringify(measurements), contentType: 'application/json' });

  await expect(book).toHaveAttribute('aria-pressed', 'true');
});

test('mobile home: dynamic bottom safe area moves only the dock, not the book, shelf or canvas', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 384, height: 662 });
  await expect(page.locator('.home-read-face')).toContainText('Đọc thử');
  await expect(page.locator('.three-plaster-stage.is-ready')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  // is-ready can describe the 360px first frame. Wait for the 384px
  // setup resize to reach the backing store before observing inset changes.
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.three-plaster-stage.is-ready');
    return canvas?.clientWidth === 384 && canvas.width === 384 && canvas.height === canvas.clientHeight;
  });
  await page.evaluate(() => {
    window.canvasWrites = 0;
    new MutationObserver(records => { window.canvasWrites += records.length; })
      .observe(document.querySelector('.three-plaster-stage'), { attributeFilter: ['width', 'height'] });
  });
  const cdp = await page.context().newCDPSession(page);
  const samples = [];
  for (const [height, bottom, offset] of [[662, 0, 0], [662, 24, 0], [662, 0, 0], [770, 24, 110], [662, 0, 0]]) {
    await page.setViewportSize({ width: 384, height });
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom } });
    const sample = await page.evaluate(async y => {
      scrollTo({ top: y, behavior: 'instant' });
      window.dispatchEvent(new Event('resize'));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      return {
        ledge: rect('.crystal-glass-ledge').top + scrollY,
        cover: rect('.lectern-book-anchor').top + scrollY,
        tray: rect('.rail-spines-stage').height, offset: scrollY,
        safeBottom: innerHeight - rect('.mobile-bottom-dock').bottom - 10,
        resizes: window.canvasWrites,
      };
    }, offset);
    expect(sample.offset).toBe(offset);
    expect(sample.safeBottom).toBe(bottom);
    expect(sample.tray).toBe(148);
    expect(sample.resizes).toBe(0);
    samples.push(sample);
    expect(Math.abs(sample.ledge - samples[0].ledge)).toBeLessThan(1);
    expect(Math.abs(sample.cover - samples[0].cover)).toBeLessThan(1);
  }
  await testInfo.attach('insets', { body: JSON.stringify(samples), contentType: 'application/json' });
});

test('mobile home: concise actions, complete dossier and accessible return', async ({ page }, testInfo) => {
  const home = page.locator('.home-trial');
  const actions = home.locator('.home-actions');
  await expect(actions.getByRole('button', { name: 'Đọc thử' })).toBeEnabled();
  await expect(home.locator('.home-note')).toBeVisible();
  await expect(home.locator('.home-note')).toHaveText('Không lưu tiến độ', { useInnerText: true });
  await home.getByRole('button', { name: 'Xứ Tuyết (Snow Country)', exact: true }).tap();
  await expect(actions.getByRole('button', { name: 'Xem bìa' })).toBeEnabled();
  for (const part of ['.home-genre', '.home-author span', '.home-summary', '.home-note', '.rail-caption']) {
    await expect(home.locator(part)).toBeHidden();
  }
  await expect(home.locator('.home-author')).toBeVisible();
  await actions.getByRole('button', { name: 'Hồ sơ' }).tap();
  const dossier = page.getByRole('dialog', { name: 'Hồ sơ ấn bản' });
  await expect(dossier.locator('h2')).toHaveText('Xứ Tuyết (Snow Country)');
  await expect(dossier.locator('.dossier-summary')).toBeVisible();
  await expect(dossier).toContainText('Lam Anh');
  await dossier.getByRole('button', { name: 'Đóng', exact: true }).tap();
  await actions.getByRole('button', { name: 'Xem bìa' }).tap();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase', 'cover');
  await exitReader(page);
  await expect(page.locator('[data-keyv-reader]')).toHaveCount(0);
  await actions.getByRole('button', { name: 'Cất về kệ', exact: true }).tap();
  await expect(home.locator('.tray-spine-btn[aria-pressed=true]')).toHaveCount(0);
  await expect(home.locator('.lectern-resting-cuboid')).toHaveCount(0);
  await expect(page.locator('.flight-copy')).toHaveCount(0);
});

test('appearance: motion defaults on, remembers explicit choices and respects the system', async ({ page }, testInfo) => {
  const theme = page.getByRole('button', { name: 'Không gian', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Tùy chỉnh Không gian Kính Toàn Cảnh' });
  const toggle = dialog.getByRole('switch', { name: 'Chuyển động nền' });
  const note = dialog.getByText(/Nền đang đứng yên/);
  const saved = () => page.evaluate(() => localStorage.getItem('keyv.animate'));
  await expect(page.locator('.home-trial .scenery, .home-trial [role="switch"]')).toHaveCount(0);
  await theme.tap();
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await expect(note).toBeVisible();
  expect(await saved()).toBeNull();
  await toggle.tap();
  await expect(toggle).not.toBeChecked();
  await expect(note).toBeHidden();
  expect(await saved()).toBe('no');
  await page.reload();
  await theme.tap();
  await expect(toggle).not.toBeChecked();
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  expect(await saved()).toBe('yes');
  await page.reload();
  await theme.tap();
  await expect(toggle).toBeChecked();
  await expect(note).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(note).toBeHidden();
  await evidence(page, testInfo, 'appearance-motion-on');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
