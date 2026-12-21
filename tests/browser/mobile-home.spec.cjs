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

async function snowCountry(page) {
  const book=page.locator('.kv-hit[data-book-id="xu-tuyet"]');
  const next=page.getByRole('button',{name:'Cuốn tiếp theo'});
  for(let i=0;i<10 && await book.getAttribute('aria-pressed')!=='true';i++){
    const last=await page.locator('.kv-hit[aria-pressed=true]').getAttribute('data-book-id');
    await next.tap();
    await expect(page.locator('.kv-hit[aria-pressed=true]')).not.toHaveAttribute('data-book-id',last);
  }
  await expect(page.locator('.kv-info h1')).toHaveText('Xứ Tuyết (Snow Country)');
  return book;
}

test('mobile home: the selected cover stays proportional across browser-height changes', async ({ page }, testInfo) => {
  const book = await snowCountry(page);
  await page.evaluate(() => document.fonts.ready);
  // A Playwright tap can scroll the spine's touch target into view. Start
  // the first-fold comparison at the same origin as subsequent samples.
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  const sizes = [[320, 568], [360, 620], [384, 662], [390, 690], [390, 691], [390, 844], [430, 691], [430, 932]];
  const measurements = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('.kv-hit')).toHaveCount(10);
    await expect(book).toHaveAttribute('aria-pressed', 'true');
    const metrics = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const cover = rect('.kv-hit[aria-pressed=true]');
      const ledge = rect('.kv-plinth');
      const targets = [...document.querySelectorAll('.home-actions button')].map(el => el.getBoundingClientRect());
      const spines = [...document.querySelectorAll('.kv-volume:not([hidden]) .kv-hit')].map(el => el.getBoundingClientRect());
      return {
        width: innerWidth, height: innerHeight, scrollY,
        overflow: document.documentElement.scrollWidth - innerWidth,
        cover: cover.width, tray: rect('.kv-rail').height, ledgeY: ledge.top + scrollY,
        topOfTray: rect('.kv-rail').top,
        centerError: Math.abs((cover.left+cover.right)/2-innerWidth/2),
        face: rect('.home-actions button').height,
        clearance: rect('.mobile-bottom-dock').top - ledge.bottom,
        headerSpace: cover.top - rect('.top-nav-shell').bottom,
        captions: document.querySelectorAll('.rail-caption').length,
        target: Math.min(...targets.map(r => Math.min(r.width, r.height))),
        spineTarget: Math.min(...spines.map(r => r.width)),
        overlaps: targets.some((r, i) => targets.slice(i + 1).some(other =>
          r.left < other.right && r.right > other.left && r.top < other.bottom && r.bottom > other.top)),
      };
    });
    measurements.push(metrics);
    expect(metrics.overflow).toBe(0);
    expect(metrics.scrollY).toBe(0);
    expect(metrics.cover).toBeGreaterThanOrEqual(106);
    expect(metrics.tray).toBeGreaterThanOrEqual(144);
    expect(metrics.face).toBeGreaterThanOrEqual(44);
    expect(metrics.centerError).toBeLessThan(1);
    expect(metrics.overlaps).toBe(false);
    expect(metrics.topOfTray).toBeLessThan(height - 58);
    expect(metrics.headerSpace).toBeGreaterThan(0);
    expect(metrics.target).toBeGreaterThanOrEqual(44);
    expect(metrics.spineTarget).toBeGreaterThanOrEqual(24);
    expect(metrics.captions).toBe(0);
    if (width === 360 || (width === 430 && height === 691)) await evidence(page, testInfo, 'shelf-' + width);

    // The first fold may cut through the shelf. A short natural scroll must expose
    // the entire rail, including the ledge and all targets, above the fixed dock.
    const clearance = await page.evaluate(() => {
      const rail = document.querySelector('.kv-display');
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
      const view = document.querySelector('#collection-viewport');
      view.scrollTo({ top: y, behavior: 'instant' });
      window.dispatchEvent(new Event('resize'));
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      return {
        ledge: rect('.kv-plinth').top + view.scrollTop,
        cover: rect('.kv-hit[aria-pressed=true]').top + view.scrollTop,
        tray: rect('.kv-rail').height, offset: view.scrollTop,
        // The full-width Sequoia dock paints through the inset. Only the
        // interactive capsule needs to end above the system gesture area.
        safeBottom: innerHeight - rect('.mobile-bottom-dock .dock-glass-capsule').bottom,
        resizes: window.canvasWrites,
      };
    }, offset);
    expect(sample.offset).toBe(offset);
    expect(sample.safeBottom).toBe(bottom);
    expect(sample.tray).toBeGreaterThan(200);
    if (samples.length) expect(sample.tray).toBe(samples[0].tray);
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
  await snowCountry(page);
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
  await expect(home.locator('.kv-hit[aria-pressed=true]')).toHaveAttribute('data-book-id','xu-tuyet');
  await home.getByRole('button', {name:'Cuốn trước'}).tap();
  await expect(home.locator('.kv-hit[aria-pressed=true]')).not.toHaveAttribute('data-book-id','xu-tuyet');
  await expect(home.locator('.kv-hit[aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('.flight-copy')).toHaveCount(0);
});

test('appearance: motion defaults on, remembers explicit choices and respects the system', async ({ page }, testInfo) => {
  const theme = page.getByRole('button', { name: 'Không gian', exact: true });
  const dialog = page.getByRole('dialog', { name: 'Không gian' });
  const toggle = dialog.getByRole('switch', { name: 'Chuyển động nền' });
  const reflection = () => page.locator('.kv-volume:not([hidden]) .cub-spine').first()
    .evaluate(el => getComputedStyle(el,'::after').animationName);
  const saved = () => page.evaluate(() => localStorage.getItem('keyv.animate'));
  await expect(page.locator('.home-trial .scenery, .home-trial [role="switch"]')).toHaveCount(0);
  await theme.tap();
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await expect.poll(reflection).toBe('none');
  expect(await saved()).toBeNull();
  await toggle.tap();
  await expect(toggle).not.toBeChecked();
  await expect(page.locator('.kv-trial')).toHaveAttribute('data-alive','false');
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
  await expect.poll(reflection).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(reflection).toBe('kv-reflection');
  await evidence(page, testInfo, 'appearance-motion-on');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
