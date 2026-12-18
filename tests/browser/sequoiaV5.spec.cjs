const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
test('Background keeps drawing throughout continuous pointer movement',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.addInitScript(()=>{
    const gl=WebGLRenderingContext.prototype,draw=gl.drawArrays;
    window.framesDrawn=0;
    gl.drawArrays=function(...args){
      if(this.canvas.classList.contains('three-plaster-stage'))window.framesDrawn++;
      return draw.apply(this,args);
    };
  });
  await ready(page);
  await page.waitForSelector('canvas.three-plaster-stage.is-ready');
  const count=await page.evaluate(async()=>{
    const start=performance.now(),before=window.framesDrawn;
    await new Promise(resolve=>{
      function move(t){
        dispatchEvent(new PointerEvent('pointermove',{clientX:200+(t-start)%500,clientY:170}));
        if(t-start>1600)resolve();else requestAnimationFrame(move);
      }
      move(start);
    });
    return window.framesDrawn-before;
  });
  expect(count).toBeGreaterThan(2);
});
for(const width of [360,430])test('Vertical touch and inline links '+width,async({page})=>{
  await page.setViewportSize({width,height:691});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('keyv.reader.book.v1.tam-the-1.mode','scroll'));
  await ready(page);
  await page.locator('.home-actions button').first().tap();
  await page.locator('.flow-cover').waitFor();
  const cdp=await page.context().newCDPSession(page);
  const swipe=async dir=>{
    const pt=y=>({x:Math.floor(width/2),y});
    const start=dir>0?480:200;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt(start)]});
    for(let k=1;k<=6;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[pt(start-dir*35*k)]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForTimeout(350);
  };
  await swipe(1);
  const title=page.locator('.reader-title-page');
  await expect(title).toBeVisible();
  await swipe(1);
  await expect(title).toHaveAttribute('data-intro','true');
  await title.locator('.flow-next').tap();
  await expect(page.locator('.reader-body-scroll')).toBeVisible();
  const body=page.locator('.reader-body-scroll');
  await body.evaluate(el=>el.scrollTop=210);
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-focused','true');
  await page.touchscreen.tap(width/2,320);
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-focused','false');
  await body.evaluate(el=>el.scrollTop=0);
  await page.waitForTimeout(250);
  await swipe(-1);
  await expect(title).toHaveAttribute('data-intro','true');
  await title.locator('.flow-prev').tap();
  await expect(title).toHaveAttribute('data-intro','false');
  await swipe(-1);
  await expect(page.locator('.flow-cover')).toBeVisible();
});
