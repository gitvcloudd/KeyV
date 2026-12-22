const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
test.use({viewport:{width:390,height:740},hasTouch:true,isMobile:true});
async function launch(page,motion){
  await page.addInitScript(m=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.tam-the-1.mode','auto');
    localStorage.setItem('keyv.reader.book.v1.tam-the-1.motion',m);
  },motion);
  await ready(page);
  await page.locator('.home-actions button').first().tap();
  const room=page.locator('[data-keyv-reader]');
  const phase=v=>expect(room).toHaveAttribute('data-phase',v);
  await phase('cover');
  const c=await page.context().newCDPSession(page);
  async function stroke(from,to,dy=0,reverse=false){
    for(let i=0;i<=6;i++)await c.send('Input.dispatchTouchEvent',{
      type:i?'touchMove':'touchStart',touchPoints:[{x:from+(to-from)*i/6,y:360+dy*i/6}]});
    if(reverse)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from,y:360}]});
    await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  const rest=()=>expect(room.locator('.reader-paper-turn')).toHaveCount(0);
  const at=async n=>{
    await rest();
    await expect(room.locator('.reader-content-page > .reader-pages')).toHaveAttribute('data-page-first',String(n));
  };
  const tap=async name=>{
    const scope = room.locator('dialog[open]');
    const parent = await scope.count() ? scope : room;
    const control = parent.getByRole('button',{name,exact:true});
    if(name==='Tùy chỉnh đọc'){
      // Preserve the touch, hit target and modal lifecycle if the intermittent
      // setting tap fails. Do not retry it or synthesize a second click.
      await control.evaluate(button=>{
        const root=button.closest('[data-keyv-reader]');
        const events=[],controller=new AbortController();
        const label=el=>el?.closest?.('button')?.getAttribute('aria-label')||el?.tagName||null;
        const state=()=>({phase:root.dataset.phase,focused:root.dataset.focused,
          expanded:button.getAttribute('aria-expanded'),dialog:!!root.querySelector('dialog[open]')});
        for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend','click']){
          document.addEventListener(type,e=>{
            const p=e.changedTouches?.[0]||e;
            events.push({type,target:label(e.target),hit:label(document.elementFromPoint(p.clientX,p.clientY)),
              x:p.clientX,y:p.clientY,...state()});
          },{capture:true,signal:controller.signal});
        }
        const observer=new MutationObserver(()=>events.push({type:'mutation',...state()}));
        observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['open','aria-expanded','data-focused']});
        window.keyvTapDebug=()=>{controller.abort();observer.disconnect();return events.slice(-32);};
      });
      try{
        await control.tap();
        await expect(room.locator('dialog.reading-panel[open]')).toBeVisible();
      }catch(error){
        console.log('[settings touch diagnostic]',JSON.stringify(await page.evaluate(()=>window.keyvTapDebug())));
        throw error;
      }finally{await page.evaluate(()=>window.keyvTapDebug());}
    }else await control.tap();
    if(name.startsWith('Đóng ')) await expect(scope).toHaveCount(0);
  };
  return {phase,room,stroke,at,tap,rest};
}
for(const motion of ['slide','none','flip']) test('center touch policy '+motion,async({page})=>{
  const {phase,room,stroke,at,rest}=await launch(page,motion);
  // On a phone, opening exposes a blank inside board before the title.
  const title=room.locator('.reader-right-page > .reader-title-page');
  await stroke(201,69);await phase('title');
  await expect(title).toHaveAttribute('data-blank','true');
  await stroke(198,51);await expect(title).toHaveAttribute('data-blank','false');
  await phase('title');await rest();
  await stroke(198,51);await phase('content');await at(1);
  await page.touchscreen.tap(193,360);
  await expect(room).toHaveAttribute('data-focused','true');
  await stroke(200,160,111);await at(1);
  await stroke(200,60,0,true);await at(1);
  await stroke(201,80,26);await at(2);
  await expect(room).toHaveAttribute('data-focused','true');
  await stroke(198,317);await at(1);
  await stroke(198,317);await rest();await phase('title');
  await expect(title).toHaveAttribute('data-blank','false');
  await stroke(197,325);await expect(title).toHaveAttribute('data-blank','true');
  await phase('title');await rest();
  await stroke(197,325);await phase('cover');
});
test('same controls and physical bounds across scroll and page modes',async({page},info)=>{
  const {room,tap,stroke,phase,at,rest}=await launch(page,'slide');
  const snap=name=>page.screenshot({path:info.outputPath(name+'.jpg')});
  await tap('Mở công cụ');
  const bounds=()=>room.locator('.page-tools-lower button').evaluateAll(nodes=>nodes.map(b=>[b.ariaLabel,b.offsetLeft,b.getBoundingClientRect().y]));
  await room.locator(".page-tools-lower").evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
  const start=await bounds();
  await snap('cover');
  await tap('Cử chỉ');
  await snap('gestures');
  await room.getByRole('switch',{name:'Đảo hướng chạm'}).tap();
  await room.getByRole('switch',{name:'Chạm mép trên và dưới'}).tap();
  await tap('Đóng cử chỉ');
  await page.touchscreen.tap(192,78);await phase('title');
  const title=room.locator('.reader-right-page > .reader-title-page');
  await expect(title).toHaveAttribute('data-blank','true');
  await stroke(200,54);await expect(title).toHaveAttribute('data-blank','false');
  await phase('title');await rest();
  await stroke(200,54);await phase('content');await at(1);
  await page.touchscreen.tap(192,70);await at(2);
  await stroke(188,314);await at(1);
  await require('./reader-fixture.cjs').showTools(page);
  await room.locator('.page-tools-lower').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
  await snap('pages');
  await tap('Tùy chỉnh đọc');await tap('Trang');await tap('Cuộn dọc');
  await snap('sheet');
  await tap('Đóng tùy chỉnh');
  expect(await bounds()).toEqual(start);
  await snap('scroll');
  await stroke(185,319);await phase('content');
  await room.locator(".reader-body-scroll").evaluate(el=>{window.stopped=new Promise(resolve=>el.addEventListener("scrollend",()=>resolve(true),{once:true}))});
  await stroke(184,182,-200);
  await page.evaluate(()=>window.stopped);
  await expect.poll(()=>room.locator('.reader-body-scroll').evaluate(e=>e.scrollTop)).toBeGreaterThan(5);
  await require('./reader-fixture.cjs').showTools(page);
  await tap('Về trang giới thiệu');await phase('title');
  await expect(title).toHaveAttribute('data-intro','true');
  await tap('Về trang tên sách');
  await expect(title).toHaveAttribute('data-intro','false');
  await tap('Về bìa sách');await phase('cover');
  expect(await bounds()).toEqual(start);
  await tap('Tùy chỉnh đọc');await tap('Trang');await tap('Phân trang');await tap('Đóng tùy chỉnh');
  expect(await bounds()).toEqual(start);
});

for (const [width,height] of [[1440,900],[844,390],[740,346],[320,568]]) {
  test('visible tools receive input at '+width+'x'+height,async({page})=>{
    await page.setViewportSize({width,height});
    await page.emulateMedia({reducedMotion:'reduce'});
    const {room,tap,phase}=await launch(page,'flip');
    if(width < 1000)await tap('Mở công cụ');
    for (const state of ['cover','title','content','scroll']){
      if(state==='scroll'){
        await tap('Tùy chỉnh đọc');await tap('Trang');await tap('Cuộn dọc');await tap('Đóng tùy chỉnh');
      }else if(state!=='cover'){
        const one=await room.locator('.reader-book-shell').getAttribute('data-columns')==='1';
        const title=room.locator('.reader-right-page > .reader-title-page');
        if(state==='content' && one){
          await expect(title).toHaveAttribute('data-blank','true');
          await page.keyboard.press('ArrowRight');
          await phase('title');await expect(title).toHaveAttribute('data-blank','false');
        }
        await page.keyboard.press('ArrowRight');await phase(state);
      }
      const missed=await room.locator('button.reader-tool:visible,.reading-open:visible').evaluateAll(buttons=>
        buttons.filter(b=>{
          const r=b.getBoundingClientRect();
          return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }).map(b=>b.ariaLabel));
      expect(missed).toEqual([]);
    }
  });
}

test('Aa accepts one stationary touch without a compatibility click and ignores canceled gestures', async ({page}) => {
  const {room,tap}=await launch(page,'slide');
  await tap('Mở công cụ');
  const button=room.getByRole('button',{name:'Tùy chỉnh đọc',exact:true});
  await expect(button).toBeVisible();
  await room.locator('.page-tools-lower').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
  const box=await button.boundingBox();
  const point={x:box.x+box.width/2,y:box.y+box.height/2};
  const cdp=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const panel=room.locator('dialog.reading-panel[open]');
  await send('touchStart',point);
  await send('touchCancel');
  await expect(panel).toHaveCount(0);
  await send('touchStart',point);
  await send('touchMove',{...point,x:point.x-80});
  await send('touchEnd');
  await expect(panel).toHaveCount(0);
  await button.evaluate(el=>{
    window.keyvAaClicks=0;
    el.addEventListener('click',()=>window.keyvAaClicks++);
  });
  await button.tap();
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCount(1);
  expect(await page.evaluate(()=>window.keyvAaClicks)).toBe(0);
  await tap('Đóng tùy chỉnh');
  await expect(button).toBeFocused();
  await button.press('Enter');
  await expect(panel).toBeVisible();
  expect(await page.evaluate(()=>window.keyvAaClicks)).toBe(1);
});
