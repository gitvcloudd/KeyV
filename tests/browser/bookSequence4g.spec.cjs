const { exitReader } = require('./reader-fixture.cjs');
const { test, expect } = require('@playwright/test');
const { ready, seed, progress, stored, BOOK, resume } = require('./reader-fixture.cjs');
const room = page => page.locator('[data-keyv-reader]');
const phase = (page, name) => expect(room(page)).toHaveAttribute('data-phase', name);
const shell = page => room(page).locator('.reader-book-shell');
const key = (page, value) => page.keyboard.press(value);
test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.addInitScript(() => localStorage.setItem('keyv.animate', 'no'));
});

test('4G.1: stable hinge and real paper in both directions on first desktop open', async ({ page }, info) => {
  await page.clock.install();
  await ready(page);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:info.outputPath('shelf-desktop.jpg'), quality:82});
  await page.locator('.home-actions button').first().click();
  await phase(page, 'cover');
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  const rect = await shell(page).boundingBox();
  const cover = await page.locator('.cover-hit').boundingBox();
  expect(cover.x).toBeCloseTo(rect.x + rect.width / 2, 0);
  expect(cover.height).toBeCloseTo(rect.height, 0);
  await key(page,'ArrowRight');
  await phase(page,'title');
  await expect(page.locator('.reader-colophon')).toBeEmpty();
  expect(await shell(page).boundingBox()).toEqual(rect);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now()+800).toISOString()));
  for (const [arrow, direction, end] of [['ArrowRight','1','content'],['ArrowLeft','-1','title']]) {
    // page.clock controls JS frames, but the compositor keeps running.
    // Hold the real fold at the sample time before assertions cross the wire.
    await page.evaluate(() => {
      const watch = new MutationObserver(() => {
        const fold = document.querySelector('.reader-paper-turn');
        if (!fold) return;
        const effects = fold.getAnimations({subtree:true});
        if (!effects.length) return;
        watch.disconnect();
        for (const effect of effects) {
          effect.pause();
          effect.currentTime = 140;
        }
      });
      watch.observe(document.querySelector('[data-keyv-reader]'), {childList:true,subtree:true});
    });
    await key(page,arrow);
    await page.clock.runFor(140);
    const turn = page.locator('.reader-paper-turn');
    await expect(turn).toHaveAttribute('data-direction',direction);
    try { await expect(turn.locator('.reader-title-page h1')).toHaveCount(1); }
    catch(error) {
      console.log('[turn diagnostic]', JSON.stringify(await page.evaluate(() => ({
        phase:document.querySelector('[data-keyv-reader]')?.getAttribute('data-phase'),
        liveTitle:!!document.querySelector('.reader-right-page > .reader-title-page h1'),
        titleBlank:document.querySelector('.reader-right-page > .reader-title-page')?.getAttribute('data-blank'),
        pages:document.querySelector('.reader-pages')?.getAttribute('data-page-first'),
        turns:[...document.querySelectorAll('.reader-paper-turn')].map(t=>({direction:t.dataset.direction,
          faces:[...t.querySelectorAll('.reader-turn-face')].map(f=>({face:f.dataset.face,chapter:f.dataset.chapter,
            page:f.dataset.page,title:!!f.querySelector('.reader-title-page h1'),ink:!!f.querySelector('.reader-turn-ink')}))}))
      }))));
      throw error;
    }
    await expect(turn.locator('.reader-turn-ink').first()).toBeVisible();
    const sample = await turn.evaluate(fold => {
      const effects = fold.getAnimations({subtree:true});
      const times = effects.map(effect => effect.currentTime);
      for (const effect of effects) effect.play();
      return times;
    });
    expect(sample.length).toBeGreaterThan(0);
    for (const time of sample) expect(time).toBeCloseTo(140, 1);
    await page.clock.runFor(600);
    await phase(page,end);
    await expect(turn).toHaveCount(0);
    expect(await shell(page).boundingBox()).toEqual(rect);
  }
  await key(page,'ArrowLeft');
  await page.clock.runFor(800);
  await phase(page,'cover');
});

test('4G.1: switching to scroll uses static cover and explicit navigation through front matter', async ({ page }) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await phase(page,'cover');
  await page.locator('.reading-open').click();
  await page.getByRole('button',{name:'Trang',exact:true}).click();
  await page.getByRole('button',{name:'Cuộn dọc',exact:true}).click();
  await page.getByRole('button',{name:'Đóng tùy chỉnh'}).click();
  await expect(room(page)).toHaveAttribute('data-mode','scroll');
  await expect(room(page)).toHaveAttribute('data-frame','flat');
  await expect(room(page)).toHaveAttribute('data-page-motion','none');
  const box = await shell(page).boundingBox();
  const art = await page.locator('.reader-static-cover').boundingBox();
  expect(art.height).toBeLessThan(box.height);
  await expect(page.locator('.flow-cover')).toBeInViewport();
  await page.mouse.move(720,400);
  const wheel=async dy=>{await page.waitForTimeout(260);await page.mouse.wheel(0,dy)};
  await wheel(120);
  await phase(page,'title');
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','false');
  await wheel(120);
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await wheel(120);
  await phase(page,'content');
  await wheel(-210);
  await phase(page,'title');
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
  await wheel(-120);
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-intro','false');
  await wheel(-120);
  await phase(page,'cover');
  await page.locator('.flow-cover').click();
  await page.locator('.reader-title-page .flow-next').click();
  await page.locator('.reader-title-page .flow-next').click();
  await phase(page,'content');
  await page.mouse.move(720,400);
  await wheel(500);
  await expect.poll(() => page.locator('.reader-body-scroll').evaluate(e=>e.scrollTop)).toBeGreaterThan(0);
  for (const end of ['title','title','cover']) {
    await key(page,'ArrowLeft');
    await phase(page,end);
    await expect(page.locator('.reader-cover-layer,.reader-paper-turn')).toHaveCount(0);
  }
  await exitReader(page);
  await page.locator('.home-actions button').first().click();
  await phase(page,'cover');
  await expect(room(page)).toHaveAttribute('data-mode','scroll');
});

for(const input of ['wheel','touch','button']) test('4H: only fresh input at the bottom advances a chapter via '+input, async ({page})=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.reader.book.v1.kiem-lai.mode','scroll'));
  await seed(page);
  const source=await stored(page,'chapters',BOOK+':1');
  await page.evaluate(async source=>{
    const db=await new Promise(resolve=>{const req=indexedDB.open('keyv_library_v2'); req.onsuccess=()=>resolve(req.result)});
    const tx=db.transaction('chapters','readwrite');
    tx.objectStore('chapters').put({...source,key:source.bookId+':2',chapterIndex:2,title:'Chương kế tiếp'});
    await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject});
    db.close();
  },source);
  await page.reload();
  await expect.poll(() => stored(page,"assets_settings",["keyv:toc:1",BOOK,BOOK+":2"])).toBeTruthy();
  await resume(page);
  await key(page,'ArrowRight');
  await expect.poll(async()=>(await progress(page)).curCh).toBe(2);
  const body=page.locator('.reader-body-scroll');
  await body.hover();
  await page.mouse.wheel(0,-65);
  await page.waitForTimeout(300);
  await phase(page,'content');
  expect((await progress(page)).curCh).toBe(2);
  await page.mouse.wheel(0,600);
  await expect.poll(()=>body.evaluate(e=>e.scrollTop)).toBeGreaterThan(0);
  if(input==='wheel'){
    await body.evaluate(el=>el.scrollTop=0);
    await page.waitForTimeout(270);
    await page.mouse.wheel(0,-2000);
  }else if(input==='button'){
    await body.locator('.flow-prev').click();
  }else await room(page).getByRole('button',{name:'Trang trước'}).click();
  await expect.poll(async()=>(await progress(page)).curCh).toBe(1);
  await body.hover();
  await page.mouse.wheel(0,50000);
  await page.waitForTimeout(300);
  expect((await progress(page)).curCh).toBe(1);
  await expect.poll(()=>body.evaluate(e=>e.scrollHeight-e.clientHeight-e.scrollTop)).toBeLessThan(2);
  if(input==='wheel'){
    await page.mouse.wheel(0,70);
    await page.waitForTimeout(260);
    expect((await progress(page)).curCh).toBe(1);
    await page.mouse.wheel(0,210);
  }else if(input==='button'){
    await body.locator('.flow-next').click();
  }else{
    await body.evaluate(el=>{
      for(const [type,y] of [['touchstart',360],['touchend',220]]){
        const point=new Touch({identifier:1,target:el,clientX:160,clientY:y});
        el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchstart'?[point]:[],changedTouches:[point]}));
      }
    });
  }
  await expect.poll(async()=>(await progress(page)).curCh).toBe(2);
});

test('4G.2: narrowing an open book never opts the reader into scrolling or changes a saved choice', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await phase(page, 'cover');
  await key(page, 'ArrowRight');
  await phase(page, 'title');
  const preference = () => page.evaluate(() => localStorage.getItem('keyv.reader.book.v1.tam-the-1.mode'));
  expect(await preference()).toBeNull();
  await page.setViewportSize({ width: 560, height: 790 });
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await expect(room(page)).toHaveAttribute('data-mode', 'auto');
  await key(page, 'ArrowRight');
  await phase(page, 'content');
  await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-first', '1');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(shell(page)).toHaveAttribute('data-columns', '2');
  expect(await preference()).toBeNull();
  if (await room(page).getAttribute('data-focused') === 'true') await key(page, 'F2');
  await page.locator('.reader-mode').selectOption('single');
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await exitReader(page);
  await expect(room(page)).toHaveCount(0);
  await page.locator('.home-actions button').first().click();
  await phase(page, 'cover');
  await expect(room(page)).toHaveAttribute('data-mode', 'single');
  await expect(room(page).locator('.reader-cover-layer')).toHaveCount(1);
  await key(page, 'ArrowRight');
  await phase(page, 'title');
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-blank','true');
  await expect(page.locator('.reader-right-page > .reader-title-page h1')).toBeHidden();
  await key(page, 'ArrowRight');
  await expect(page.locator('.reader-right-page > .reader-title-page h1')).toBeVisible();
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  await key(page, 'ArrowRight');
  await phase(page, 'content');
  await expect(shell(page)).toHaveAttribute('data-columns', '1');
  await expect(room(page).locator('.reader-paper-turn')).toHaveCount(0);
});

test('4G.2: first phone visit opens a physical book and supports switching both ways', async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await ready(page);
  await page.locator('.home-actions button').first().click();
  await phase(page, 'cover');
  await expect(room(page)).toHaveAttribute('data-mode', 'auto');
  await expect(room(page).locator('.reader-cover-layer:visible,.flat-soft-cover:visible')).toBeVisible();
  await page.getByRole('button', { name: 'Mở công cụ', exact: true }).click();
  await page.locator('.reading-open').click();
  await page.getByRole('button', { name: 'Trang', exact: true }).click();
  await page.getByRole('button', { name: 'Cuộn dọc', exact: true }).click();
  await expect(room(page).locator('.reader-static-cover')).toBeVisible();
  await page.getByRole('button', { name: 'Phân trang', exact: true }).click();
  await page.getByRole('button', { name: 'Đóng tùy chỉnh' }).click();
  await expect(shell(page)).toHaveAttribute('data-columns','1');
  await expect(room(page).locator('.reader-static-cover')).toHaveCount(0);
  await expect(room(page).locator('.reader-cover-layer')).toHaveCount(1);
  await key(page, 'ArrowRight');
  await phase(page, 'title');
  await expect(page.locator('.reader-title-page')).toHaveAttribute('data-blank','true');
  await expect(page.locator('.reader-right-page > .reader-title-page h1')).toBeHidden();
  await key(page, 'ArrowRight');
  await expect(page.locator('.reader-right-page > .reader-title-page h1')).toBeVisible();
  await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  await key(page, 'ArrowRight');
  await phase(page, 'content');
  await expect(room(page).locator('.reader-paper-turn')).toHaveCount(0);
  await expect(room(page).locator('.reader-pages')).toHaveAttribute('data-page-first','1');
  await page.screenshot({path:info.outputPath('reader-preview.jpg'),quality:88});
});
