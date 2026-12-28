const {test,expect}=require('@playwright/test');
const {seed, ready}=require('./reader-fixture.cjs');

test.use({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
const button=(page,name)=>page.getByRole('button',{name,exact:true});
const tap=(page,name)=>button(page,name).tap();
async function enter(page){
  await page.locator('.home-actions button').first().tap();
  await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase','cover');
}
async function settings(page){
  await tap(page,'Mở công cụ');
  await tap(page,'Tùy chỉnh đọc');
  await tap(page,'Trang');
  await page.locator('dialog.reading-panel[open]').evaluate(async panel => {
    await Promise.all(panel.getAnimations().map(animation => animation.finished));
  });
}
test('book preferences survive reload and do not leak to another title',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('keyv.animate','no');
    localStorage.setItem('keyv.reader.mode','scroll');
    localStorage.setItem('keyv.reader.style.v1.motion','none');
    localStorage.setItem('keyv.reader.style.v1.frame','flat');
  });
  await seed(page,{progress:false});
  const room=page.locator('[data-keyv-reader]');
  const defaults=async()=>{
    await expect(room).toHaveAttribute('data-mode','auto');
    await expect(room).toHaveAttribute('data-frame','physical');
    await expect(room.locator('.reader-cover-layer:visible,.flat-soft-cover:visible')).toBeVisible();
    await settings(page);
    await expect(button(page,'Lật giấy')).toHaveAttribute('aria-pressed','true');
  };
  await expect(page.locator('.home-trial h1')).toContainText('Tam Thể 1');
  await enter(page);await defaults();
  await expect(room).toHaveAccessibleName(/Tam Thể 1/);
  for (const name of ['Trượt','Trang phẳng','Cuộn dọc']) {
    const control = button(page,name);
    await control.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
    await control.tap();
    await expect(control).toHaveAttribute('aria-pressed','true');
  }
  await expect(room).toHaveAttribute('data-mode','scroll');
  await expect(room).toHaveAttribute('data-frame','flat');
  await tap(page,'Đóng tùy chỉnh');await tap(page,'Thoát phòng đọc');
  await page.locator('.kv-hit[aria-label="Kiếm Lai"]').tap();
  await expect(page.locator('.home-trial h1')).toHaveText('Kiếm Lai');
  await enter(page);await defaults();
  await tap(page,'Không chuyển động');await tap(page,'Đóng tùy chỉnh');await tap(page,'Thoát phòng đọc');
  // Check the durable per-title choices on both sides of the reload,
  // then target the hydrated shelf instead of its initial placeholder.
  const savedMode = () => page.evaluate(()=>localStorage.getItem('keyv.reader.book.v1.tam-the-1.mode'));
  await expect(room).toHaveCount(0);
  expect(await savedMode()).toBe('scroll');
  await page.reload();
  await expect(page.locator('.home-actions button').first()).toBeEnabled();
  expect(await savedMode()).toBe('scroll');
  const firstBook=page.locator('.kv-hit[aria-label^="Tam Thể 1"]').first();
  if(await firstBook.getAttribute("aria-pressed") !== "true") await firstBook.tap();
  await expect(page.locator('.home-trial h1')).toContainText('Tam Thể 1');
  await enter(page);
  await expect(room).toHaveAccessibleName(/Tam Thể 1/);
  await expect(room).toHaveAttribute('data-frame','flat');
  await expect(room).toHaveAttribute('data-mode','scroll');
  await expect(room).toHaveAttribute('data-page-motion','none');
  await settings(page);
  await expect(button(page,'Khung sách')).toBeDisabled();
  await tap(page,'Phân trang');
  await expect(room).toHaveAttribute('data-frame','physical');
  await expect(button(page,'Trượt')).toHaveAttribute('aria-pressed','true');
});
test('launcher fans out, survives Aa and resets when the overlay is hidden',async({page},info)=>{
  await page.addInitScript(()=>localStorage.setItem('keyv.animate','no'));
  await ready(page);await enter(page);
  const snap=name=>page.screenshot({path:info.outputPath(name+'.jpg')});
  const tools=page.locator('.reader-page-tools');
  await snap('compact');
  const sample=await tools.evaluate(async root=>{
    root.querySelector('.page-tools-expand').click();
    await new Promise(resolve=>requestAnimationFrame(resolve));
    const buttons=[...root.querySelectorAll('.page-tools-stack button')];
    const tracks=buttons.map(b=>b.getAnimations().find(a=>a.transitionProperty==='transform'));
    if(tracks.some(a=>!a))return [];
    for(const b of buttons)for(const a of b.getAnimations()){a.pause();a.currentTime=100;}
    return buttons.map(b=>[b.getBoundingClientRect().top,Number(getComputedStyle(b).opacity)]);
  });
  expect(sample).toHaveLength(4);
  expect(sample[0][1]).toBeLessThan(sample[3][1]);
  await snap('opening');
  await tools.evaluate(root=>root.getAnimations({subtree:true}).forEach(a=>a.finish()));
  await snap('open');
  await tap(page,'Tùy chỉnh đọc');await tap(page,'Đóng tùy chỉnh');
  await expect(button(page,'Cử chỉ')).toBeVisible();
  await page.touchscreen.tap(190,365);await expect(tools).toBeHidden();
  await page.touchscreen.tap(190,365);await expect(button(page,'Mở công cụ')).toBeVisible();
  await expect(button(page,'Cử chỉ')).toHaveCount(0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await tap(page,'Mở công cụ');
  await expect(button(page,'Cử chỉ')).toBeVisible();
  expect(await tools.evaluate(root=>root.getAnimations({subtree:true}).length)).toBe(0);
});
