const { test, expect } = require('@playwright/test');
const {ready}=require('./reader-fixture.cjs');
test.use({viewport:{width:1706,height:936},reducedMotion:'no-preference'});
for(const mode of ['auto','single']) test('4G.4: no exposed chapter between the last folding frame and title in '+mode, async({page})=>{
  await page.addInitScript(mode=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.book.v1.tam-the-1.mode',mode);
  },mode);
  await ready(page);
  await page.locator('.home-actions button').first().click();
  const room=page.locator('[data-keyv-reader]');
  const phase=value=>expect(room).toHaveAttribute('data-phase',value);
  await phase('cover');
  await page.keyboard.press('ArrowRight');
  await phase('title');
  if(mode==='single'){
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  }
  await room.evaluate(root=>{
    window.handoffs=[];
    new MutationObserver(records=>{
      for(const record of records)for(const el of record.removedNodes){
        if(el.nodeType===1 && el.matches('.reader-paper-turn[data-direction="-1"]') &&
           el.querySelector('[data-chapter="title"]') && Number(el.dataset.progress)===1){
          window.handoffs.push([root.dataset.phase,root.querySelector('.reader-content-page').hidden,
            root.querySelector('.reader-title-page').hidden]);
        }
      }
    }).observe(root,{subtree:true,childList:true});
  });
  for(const wheel of [false,true]){
    await page.mouse.move(1040,450);
    if(wheel) await page.mouse.wheel(0,120); else await page.keyboard.press('ArrowRight');
    await phase('content');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
    await expect(page.locator('.reader-pages')).toHaveAttribute('data-page-first','1');
    if(wheel) await page.mouse.wheel(0,-120);else await page.keyboard.press('ArrowLeft');
    await phase('title');
    await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
  }
  expect(await page.evaluate(()=>window.handoffs)).toEqual([['title',true,false],['title',true,false]]);
});

