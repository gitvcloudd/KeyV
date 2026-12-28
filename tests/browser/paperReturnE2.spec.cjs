const { test, expect } = require('@playwright/test');
const { seed, resume, progress } = require('./reader-fixture.cjs');

for (const width of [430,1440]) {
  test('E2: reversing a pull keeps the same paper and marker at '+width, async ({page})=>{
    await page.setViewportSize({width,height:width===430?691:900});
    await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
    await seed(page);
    await resume(page);
    const paper = page.locator('.reader-content-page');
    const live = paper.locator(':scope > .reader-pages');
    const turn = paper.locator('.reader-paper-turn');
    const box = await paper.boundingBox();
    const first = await live.getAttribute('data-page-first');
    const marker = (await progress(page)).location;
    const columns = width===430 ? 1 : 2;
    for(const sign of [1,-1]){
      const x = box.x + (sign===1 ? box.width-15 : 15);
      const y = box.y + box.height*(sign===1 ? .26 : .74);
      const drag = distance=>page.mouse.move(x-sign*box.width*distance,y,{steps:4});
      await page.mouse.move(x,y);
      await page.mouse.down();
      await drag(.58);
      await expect(turn).toHaveAttribute('data-direction',String(sign));
      const expected = Number(first)+(sign===1 ? 0 : -columns)+columns-1;
      const front = turn.locator('[data-face=front]');
      await expect(front).toHaveAttribute('data-page',String(expected));
      await expect(front.locator('.reader-furniture b')).toHaveText(String(expected));
      const back = turn.locator('[data-face=back]');
      if(columns===1){
        await expect(back.locator('.reader-verso-ghost')).toHaveCount(1);
        await expect(back.locator('.reader-furniture b')).toHaveText(String(expected));
      }else await expect(back.locator('.reader-furniture b')).toHaveText(String(expected+1));
      await drag(.32);
      await expect(turn).toHaveAttribute('data-direction',String(sign));
      expect(Number(await turn.getAttribute('data-progress'))).toBeCloseTo(.32,2);
      await page.mouse.up();
      await expect(turn).toHaveCount(0);
      await expect(live).toHaveAttribute('data-page-first',first);
      expect((await progress(page)).location).toEqual(marker);
    }
  });
}
