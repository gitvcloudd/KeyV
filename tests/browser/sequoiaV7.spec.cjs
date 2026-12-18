const {test,expect}=require('@playwright/test');
const {ready,seed,resume}=require('./reader-fixture.cjs');
test.use({reducedMotion:'no-preference'});
for (const [width,height] of [[1440,900],[430,691]]) {
  test('Đọc thử từ bìa đang chọn '+width,async({page})=>{
    await page.setViewportSize({width,height});
    await ready(page);
    await page.evaluate(()=>{
      const rect = node => {const {x,y,width,height}=node.getBoundingClientRect();return [x,y,width,height]};
      document.querySelector('.home-actions button').addEventListener('click',()=>{
        window.startBox=rect(document.querySelector('.kv-hit[aria-pressed=true]+.kv-pose .cub-front-clip'));
      },true);
      new MutationObserver(()=>{
        const shell=document.querySelector('[data-phase=arriving] .reader-book-shell');
        const effect=shell?.getAnimations().find(a=>a.effect.getKeyframes()[0].transform);
        if (!effect || window.zoom) return;
        const face=shell.querySelector('.flat-soft-cover,.reader-cover-layer,.reader-static-cover');
        const saved=effect.currentTime;
        window.zoom=[0,0.4,1].map(t=>{
          effect.currentTime=t*effect.effect.getTiming().duration;
          return rect(face);
        });
        effect.currentTime=saved;
      }).observe(document.body,{subtree:true,attributes:true,childList:true});
    });
    await page.locator('.home-actions button').first().click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase','cover');
    const {startBox,zoom}=await page.evaluate(()=>({startBox:window.startBox,zoom:window.zoom}));
    console.log(width,startBox,zoom);
    for(let i=0;i<4;i++) expect(Math.abs(startBox[i]-zoom[0][i])).toBeLessThan(2);
    expect(zoom[1][3]).toBeGreaterThan(zoom[0][3]);
    expect(zoom[1][3]).toBeLessThan(zoom[2][3]);
    expect(await page.locator('.reader-book-shell').evaluate(el=>el.getAnimations().length)).toBe(0);
  });
  test('Giữ mốc trang thật tới khi lật xong hai chiều '+width,async({page})=>{
    await page.setViewportSize({width,height});
    await seed(page);await resume(page);
    const first=await page.evaluate(()=>{
      const read=()=>[...document.querySelectorAll('.reader-content-page > .reader-furniture b')].map(el=>{
        const r=el.getBoundingClientRect();return [Number(el.textContent),Math.round(r.right),Math.round(r.top)];
      });
      window.samples=[];
      const sample=()=>{
        if(document.querySelector('.reader-paper-turn')) window.samples.push(read());
        requestAnimationFrame(sample);
      };
      sample();window.readNumbers=read;return read();
    });
    expect(first.length).toBe(width===430?1:2);
    let current=first;
    for(const arrow of ['ArrowRight','ArrowLeft']){
      await page.keyboard.press(arrow);
      await expect.poll(()=>page.evaluate(()=>window.samples.length)).toBeGreaterThan(0);
      await expect(page.locator('.reader-paper-turn')).toHaveCount(0);
      const [samples,after]=await page.evaluate(()=>[window.samples.splice(0),window.readNumbers()]);
      for(const sample of samples) expect(sample).toEqual(current);
      expect(after).toEqual(first.map(([n,x,y])=>[n+(arrow==='ArrowRight'?first.length:0),x,y]));
      current=after;
    }
  });
}
