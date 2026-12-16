const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('@playwright/test');
const url = process.env.KEYV_TEST_URL || pathToFileURL(path.resolve(process.argv.includes('--home') ? 'dist-home/KeyV_Anh_Sang.html' : 'dist/KeyV-preview.html')).href;
const localTime = t => new Date('2026-12-16T'+t+':00+07:00');

async function check(page) {
  const errors=[];
  page.on('pageerror', error=>errors.push(error.message));
  const state = async (lighting, auto) => {
    await page.waitForFunction(([value, followed]) => {
      const ids=['morning','noon','golden','sunset','night'];
      const root=document.documentElement.dataset;
      return root.lighting===value && root.theme===(value==='night'?'night':'day')
        && document.querySelector('.home-trial')?.dataset.light===value
        && [...document.querySelectorAll('.light-dial')].every(el=>
          ids[Number(el.querySelector('input').value)]===value &&
          el.querySelector('button').getAttribute('aria-pressed')===String(followed));
    },[lighting,auto]);
  };
  const open=page.getByRole('button',{name:'Không gian',exact:true});
  const panel=page.locator('.top-theme-popover');
  const strip=page.locator('.light-strip input');
  await page.clock.setFixedTime(localTime('21:35'));
  await page.goto(url);
  await page.waitForSelector('.kv-info .home-actions button:enabled');
  await page.evaluate(()=>document.fonts.ready);
  await state('night',true);
  assert.equal(await page.locator('.kv-variants').count(),0);
  assert.equal(await page.locator('.kv-hit').count(),10);
  assert.equal(await page.locator('.palette-row-btn,.light-orb-pill').count(),0);
  await page.clock.setFixedTime(localTime('08:30'));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await state('morning',true);
  console.log('local clock on first visit and resume OK');
  for(const [width,height] of [[2560,1600],[1440,900],[1366,768],[1081,790],[360,640],[390,844],[430,691]]){
    await page.setViewportSize({width,height});
    await open.click();
    await panel.waitFor();
    const g=await page.evaluate(()=>{
      const box=el=>el.getBoundingClientRect();
      const menu=document.querySelector('.top-theme-popover');
      const core=menu.firstElementChild;
      const dial=menu.querySelector('.hour-scale');
      const marks=[...dial.querySelectorAll('span')];
      const labels=marks.map(el=>{
        const range=document.createRange();
        range.selectNodeContents(el);
        return box(range);
      });
      const bar=[...document.querySelector('.hero-colophon-bar').children].map(box);
      return {fits:box(menu).right<=innerWidth && box(menu).left>=0 && box(menu).bottom<=innerHeight &&
        box(menu).top>=0 && core.scrollWidth<=core.clientWidth+1 && core.scrollHeight<=core.clientHeight+1,
        marks:labels.every((rect,i)=>rect.left>=box(menu).left && rect.right<=box(menu).right &&
          (!i || rect.left>=labels[i-1].right+3)),
        noOverlap:innerWidth<1081 || (bar[0].right<=bar[1].left && bar[1].right<=bar[2].left),
        noOverflow:document.documentElement.scrollWidth<=innerWidth,
        title:document.querySelector('.kv-info h1').scrollWidth<=document.querySelector('.kv-info h1').clientWidth+1};
    });
    console.log(width,g);
    assert.ok(Object.values(g).every(Boolean));
    await page.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
  }
  await open.tap();
  const track=await panel.locator('input').boundingBox();
  const cdp=await page.context().newCDPSession(page);
  const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{x,y:track.y+19}]});
  await touch('touchStart',track.x+11);
  for(const pct of [.15,.3,.55,.75,.98]) await touch('touchMove',track.x+track.width*pct);
  await touch('touchEnd');
  await state('night',false);
  await panel.locator('.clock-mode').tap();
  await state('morning',true);
  await panel.locator('select').selectOption({index:1});
  await panel.getByRole('button',{name:'Quang',exact:true}).tap();
  await state('morning',true);
  await page.keyboard.press('Escape');
  console.log('touch drag, automatic, weather, landscape OK');
  await page.setViewportSize({width:1440,height:900});
  const box=await strip.boundingBox();
  await page.mouse.move(box.x+11,box.y+19);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width/2,box.y+19,{steps:5});
  await page.mouse.up();
  await state('golden',false);
  await strip.press('ArrowRight');
  await state('sunset',false);
  await page.reload();
  await strip.waitFor();
  await state('sunset',false);
  await page.locator('.light-strip button').click();
  await state('morning',true);
  await page.clock.setFixedTime(localTime('10:00'));
  await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
  await state('noon',true);
  console.log('desktop, arrow, saved manual choice and clock OK');
  const selected=page.locator('.kv-hit[aria-pressed=true]');
  const initial=await selected.getAttribute('data-book-id');
  await selected.press('ArrowLeft');
  await page.waitForFunction(id=>document.querySelector('.kv-hit[aria-pressed=true]').dataset.bookId!==id,initial);
  await selected.press('ArrowRight');
  await page.waitForFunction(id=>document.querySelector('.kv-hit[aria-pressed=true]').dataset.bookId===id,initial);
  await page.locator('.kv-info .home-actions button').first().click();
  const room=page.locator('[data-keyv-reader]');
  await room.waitFor();
  const exit=room.getByRole('button',{name:'Thoát phòng đọc',exact:true});
  if(!await exit.isVisible())await page.keyboard.press('Escape');
  await exit.click();
  await room.waitFor({state:'hidden'});
  await state('noon',true);
  assert.equal(await selected.getAttribute('data-book-id'),initial);
  assert.deepEqual(errors,[]);
  console.log('book loop and reader round trip OK');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.KEYV_BROWSER_EXECUTABLE||undefined,args:['--disable-webgl']});
  try {
    const page=await browser.newPage({hasTouch:true,reducedMotion:'reduce',viewport:{width:1440,height:900},
      offline:url.startsWith('file:'),timezoneId:'Asia/Ho_Chi_Minh',colorScheme:'dark'});
    page.setDefaultTimeout(30000);
    await check(page);
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
