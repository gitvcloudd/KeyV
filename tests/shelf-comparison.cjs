const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('@playwright/test');

const pageFile = pathToFileURL(path.resolve('dist-shelf/KeyV_Ke_Sach_AB.html')).href;
const url = process.env.KEYV_TEST_URL || pageFile;
const selected = '.kv-hit[aria-pressed=true]';
const name = page => page.locator(selected).getAttribute('aria-label');
const rendered = page => page.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
const settled = async page => {
  await page.waitForFunction(() => {
    const rail = document.querySelector('.kv-rail');
    return rail && !rail.hasAttribute('data-moving');
  });
  await rendered(page);
};

function geometry() {
  const rail = document.querySelector('.kv-rail').getBoundingClientRect();
  const cards = [...document.querySelectorAll('.kv-volume:not([hidden])')].map(el => {
    const rects = [...el.querySelectorAll('.cub-front,.cub-back,.cub-spine,.cub-pages-right,.cub-pages-top,.cub-pages-bottom')]
      .map(face => face.getBoundingClientRect());
    return {
      left:Math.min(...rects.map(r=>r.left)),right:Math.max(...rects.map(r=>r.right)),
      top:Math.min(...rects.map(r=>r.top)),bottom:Math.max(...rects.map(r=>r.bottom))
    };
  }).sort((a,b)=>a.left-b.left);
  const title = document.querySelector('.kv-info h1');
  return {
    visible: cards.filter(c=>c.left>=rail.left && c.right<=rail.right).length,
    gap:Math.min(...cards.slice(1).map((c,i)=>c.left-cards[i].right)),
    space:Math.min(...cards.map(c=>c.top-rail.top)),
    titleFits:title.scrollWidth<=title.clientWidth+1 && title.getBoundingClientRect().height<parseFloat(getComputedStyle(title).lineHeight)+2,
    overflow:document.documentElement.scrollWidth-innerWidth
  };
}

async function exercise(page) {
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url);
  await page.waitForSelector('.kv-info .home-actions button:enabled');
  await page.evaluate(()=>document.fonts.ready);
  if (url.startsWith('file:')) await page.context().setOffline(true);
  const variants=page.locator('.kv-variants button');
  const initial=await name(page);
  for (const [width,height] of [[360,640],[390,844],[430,691],[2560,1600],[1440,900]]) {
    await page.setViewportSize({width,height});
    for (const i of [0,1]) {
      await variants.nth(i).click();
      await settled(page);
      assert.equal(await name(page),initial);
      const m=await page.evaluate(geometry);
      console.log(width, i?'B':'A', m);
      assert.ok(m.gap>=0 && m.space>=0 && m.visible>=3);
      assert.ok(m.titleFits && !m.overflow);
    }
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  const second = page.locator('[data-slot="1"]');
  const next = await second.getAttribute('aria-label');
  const before = await second.boundingBox();
  await page.mouse.move(before.x+before.width/2,before.y+before.height/2);
  await page.waitForSelector('.kv-volume[data-hot]');
  await settled(page);
  assert.equal(await name(page),initial);
  assert.ok((await second.boundingBox()).y < before.y-2);
  await page.mouse.click(before.x+before.width/2,before.y+before.height/2);
  await settled(page);
  assert.equal(await name(page),next);
  await page.mouse.wheel(0,104);
  await page.waitForFunction(old=>document.querySelector('h1').textContent!==old,next);
  await settled(page);
  assert.notEqual(await name(page),next);
  await page.locator(selected).press('ArrowLeft');
  await settled(page);
  assert.equal(await name(page),next);
  await page.locator(selected).press('Home');
  await settled(page);
  assert.equal(await name(page),initial);
  console.log('hover, click, wheel, keyboard OK');

  await page.setViewportSize({width:390,height:844});
  const session=await page.context().newCDPSession(page);
  for (const i of [0,1]) {
    await variants.nth(i).tap();
    await settled(page);
    const r=await page.locator('.kv-rail').boundingBox();
    const touch=(type,x=0,y=0)=>session.send('Input.dispatchTouchEvent',{
      type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y}]
    });
    const y=r.y+r.height*.5;
    const start=await name(page);
    await touch('touchStart',216,y);
    const gaps=[];
    for (const x of [207,193,171,153,134,110,133,151,171,190]) {
      await touch('touchMove',x,y);
      await rendered(page);
      const g=await page.evaluate(geometry);
      gaps.push(g.gap);
      assert.ok(g.space>=0 && g.gap>=0,JSON.stringify(g));
    }
    assert.equal(await page.locator('.kv-rail[data-dragging]').count(),1);
    await touch('touchCancel');
    await settled(page);
    assert.equal(await name(page),start);
    await touch('touchStart',253,y);
    for (const x of [220,184,142,106]) await touch('touchMove',x,y);
    await touch('touchEnd');
    await settled(page);
    assert.notEqual(await name(page),start);
    assert.equal(await page.locator('.kv-info h1').innerText(),await name(page));
    console.log(i?'B':'A','touch, reverse, cancel, minimum gap',Math.min(...gaps));
  }
  await page.getByRole('button',{name:'Cuốn tiếp theo'}).tap();
  await settled(page);
  await page.locator('.kv-info .home-actions button').nth(1).tap();
  await page.waitForSelector('[role=dialog]');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role=dialog]',{state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log('dossier and close OK');
}

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.KEYV_BROWSER_EXECUTABLE||undefined,
    args:['--disable-webgl'] // Interaction suite also covers the non-WebGL fallback.
  });
  try {
    const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'});
    page.setDefaultTimeout(60000);
    await exercise(page);
  } finally {await browser.close();}
})().catch(err=>{ console.error(err);process.exitCode=1; });
