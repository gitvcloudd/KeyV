const {test,expect}=require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
for(const [width,height,mobile,mode] of [[390,670,true,'auto'],[390,844,true,'scroll'],[900,1440,false,'auto'],[980,1680,false,'auto'],[1200,1920,false,'auto']]){
 test('R3 stable book '+width+'x'+height+' '+mode,async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const page=await context.newPage();
  try{
   await page.addInitScript(mode=>{localStorage.setItem('keyv.reader.book.v1.tam-the-1.mode',mode);localStorage.setItem('keyv.animate','no')},mode);
   await ready(page);await page.locator('.home-actions button').first().click();
   const room=page.locator('[data-keyv-reader]'),shell=room.locator('.reader-book-shell');
   await expect(room).toHaveAttribute('data-phase','cover');
   const rect=()=>shell.boundingBox();const cover=await rect();
   if(!mobile){expect(cover.height/cover.width).toBeGreaterThan(1.35);expect(cover.width).toBeLessThanOrEqual(780)}
   const art=room.locator('.reader-cover-art').first();
   // Measure the printed SVG, including the board overhang or the scroll
   // layout's navigation space. The paper rectangle is checked separately.
   await expect(art).toBeVisible();
   await expect.poll(()=>art.evaluate(svg=>{
     const box=svg.viewBox.baseVal;
     return box.height*svg.width.baseVal.value/svg.height.baseVal.value;
   })).toBeCloseTo(300,1);
   await room.getByRole('button',{name:'Chạm bìa để mở'}).click();
   await expect(room).toHaveAttribute('data-phase','title');
   if(mode==='auto') await require('./reader-fixture.cjs').passEndpaper(page);
   else {
     await expect(room.locator('.reader-title-page')).toHaveAttribute('data-intro','false');
     await page.keyboard.press('ArrowRight');
     await expect(room.locator('.reader-title-page')).toHaveAttribute('data-intro','true');
   }
   await page.keyboard.press('F2');
   await expect(room).toHaveAttribute('data-focused','true');
   await expect(room.locator(mobile ? '.reader-page-tools' : '.reader-toolbar')).toBeHidden();
   expect(await rect()).toEqual(cover);
   await page.keyboard.press('F2');await expect(room.locator(mobile ? '.reader-page-tools' : '.reader-toolbar')).toBeVisible();
   expect(await rect()).toEqual(cover);
   await page.keyboard.press('F2');await page.keyboard.press('ArrowRight');
   await expect(room).toHaveAttribute('data-phase','content');
   expect(await rect()).toEqual(cover);
   await page.keyboard.press('Alt+PageUp');await expect(room).toHaveAttribute('data-phase','cover');
   expect(await rect()).toEqual(cover);
   await room.getByRole('button',{name:'Chạm bìa để mở'}).click();
   await expect(room).toHaveAttribute('data-phase','content');expect(await rect()).toEqual(cover);
   if(!mobile){
    await page.setViewportSize({width:height,height:width});
    await expect(shell).toHaveAttribute('data-columns','2');
    await page.setViewportSize({width,height});
    await expect(shell).toHaveAttribute('data-columns','1');
    await expect.poll(rect).toEqual(cover);
   }
  }finally{await context.close()}
 });
}

test('E1: both outer margins on a wide spread belong to the live paper',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await ready(page);
  await page.locator('.home-actions button').first().click();
  const room=page.locator('[data-keyv-reader]');
  for(const phase of ['cover','title','content']){
    if(phase!=='cover') await page.keyboard.press('ArrowRight');
    await expect(room).toHaveAttribute('data-phase',phase);
  }
  await expect(room.locator('.reader-book-shell')).toHaveAttribute('data-columns','2');
  const paper=room.locator('.reader-content-page');
  await expect.poll(()=>paper.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const misses=[];
    for(const dx of [15,39,r.width-39,r.width-15]){
      for(const y of [.27,.5,.73]){
        if(!el.contains(document.elementFromPoint(r.x+dx,r.y+y))) misses.push([dx,y]);
      }
    }
    return misses;
  })).toEqual([]);
});
