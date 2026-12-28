const {test,expect}=require('@playwright/test');
const {durableReady,stored}=require('./reader-fixture.cjs');
const {sample}=require('../fixtures/epubSample.cjs');
const {createHash}=require('node:crypto');

test.use({viewport:{width:390,height:780},reducedMotion:'reduce',hasTouch:true,isMobile:true});

async function markedCover(page,width,height) {
  const encoded=await page.evaluate(([w,h])=>{
    const canvas=document.createElement('canvas');
    canvas.width=w;
    canvas.height=h;
    const ctx=canvas.getContext('2d');
    for(const [color,x,y,width,height] of [
      ['#f5efe1',0,0,w,h],['#f00000',0,0,w,12],['#00e000',w-12,0,12,h],
      ['#0000ff',0,h-12,w,12],['#ffcc00',0,0,12,h]
    ]) {
      ctx.fillStyle=color;
      ctx.fillRect(x,y,width,height);
    }
    return canvas.toDataURL().split(',')[1];
  },[width,height]);
  return Buffer.from(encoded,'base64');
}

async function printedBounds(page) {
  const screenshot=await page.locator('.flat-soft-cover,.reader-leaf-front,.reader-static-cover').first().screenshot();
  return page.evaluate(async bytes=>{
    const image=new Image();
    image.src='data:image/png;base64,'+bytes;
    await image.decode();
    const c=document.createElement('canvas');
    const w=c.width=image.width,h=c.height=image.height;
    const ctx=c.getContext('2d');
    ctx.drawImage(image,0,0);
    const data=ctx.getImageData(0,0,w,h).data;
    function edge(horizontal,reverse,match) {
      const count=horizontal?w:h;
      for(let i=0;i<count;i++) {
        const j=reverse?count-1-i:i;
        const offset=4*(horizontal?Math.floor(h/2)*w+j:j*w+Math.floor(w/2));
        if(match(data[offset],data[offset+1],data[offset+2]))return i;
      }
      return -1;
    }
    return {w,h,left:edge(true,false,(r,g,b)=>r>145&&g>105&&b<60),
      right:edge(true,true,(r,g,b)=>g>130&&r<65&&b<65),
      top:edge(false,false,(r,g,b)=>r>145&&g<65&&b<65),
      bottom:edge(false,true,(r,g,b)=>r<65&&g<65&&b>145)};
  },screenshot.toString('base64'));
}

for(const [w,h] of [[240,480],[400,400],[640,360]]) {
  test('E1: all four painted edges and shelf hit target '+w+'x'+h,async({page})=>{
    await durableReady(page);
    await expect.poll(()=>stored(page,'assets_settings','user_prefs')).not.toBeNull();
    const buffer=sample({coverPng:await markedCover(page,w,h)});
    const id='local-'+createHash('sha256').update(buffer).digest('hex');
    const button=name=>page.getByRole('button',{name,exact:true}).first();
    await button('Nguồn & Tệp').click();
    await page.locator('input[type=file][accept*=".epub"]').setInputFiles({name:'edges.epub',mimeType:'application/epub+zip',buffer});
    await expect.poll(async()=>(await stored(page,'books',id))?.coverAspect).toBeCloseTo(w/h,5);
    await button('Trang chủ').click();
    const hit=page.locator('.kv-hit[data-book-id="'+id+'"]');
    await expect(hit).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>hit.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return Math.abs(r.left+r.width/2-innerWidth/2)<2 &&
        document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el;
    })).toBe(true);
    await expect(hit.locator('+ .kv-pose .cub-front-clip img')).toHaveCSS('object-fit','contain');
    await page.locator('.home-actions button').first().click();
    await expect(page.locator('[data-keyv-reader]')).toHaveAttribute('data-phase','cover');
    await expect(page.locator('.reader-departure')).toHaveCount(0);
    const b=await printedBounds(page);
    for(const side of ['left','right','top','bottom'])expect(b[side],side).toBeGreaterThanOrEqual(0);
    expect(Math.abs(b.left-b.right)).toBeLessThanOrEqual(2);
    expect(Math.abs(b.top-b.bottom)).toBeLessThanOrEqual(2);
    const ratio=(b.w-b.left-b.right)/(b.h-b.top-b.bottom);
    expect(Math.abs(ratio/(w/h)-1)).toBeLessThan(.02);
  });
}
