const {test,expect}=require('@playwright/test');
const {load}=require('../../scripts/private-epub-corpus.cjs');
const {durableReady,stored}=require('../browser/reader-fixture.cjs');
const norm=s=>s.replace(/\s+/gu,' ').trim();
const samples=load();

for(const s of samples) for(const viewport of [{width:1440,height:900},{width:430,height:691}]) {
  test(s.alias+' private EPUB '+viewport.width+'x'+viewport.height, async({browser})=>{
    if(s.spineCount>512)test.setTimeout(150_000);
    const ctx=await browser.newContext({viewport,isMobile:viewport.width<760,hasTouch:viewport.width<760,reducedMotion:'reduce'});
    try {
      const page=await ctx.newPage(),id='local-'+s.sha256;
      let external=0;
      page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:4173/')) external++;});
      await page.addInitScript(id=>{
        localStorage.setItem('keyv.animate','no');
        localStorage.setItem('keyv.reader.book.v1.'+id+'.mode','scroll');
      },id);
      await durableReady(page);
      await expect.poll(async()=>!!(await stored(page,'assets_settings','user_prefs'))).toBe(true);
      if(process.env.KEYV_TEST_TRANSPORT!=='http') await ctx.setOffline(true);
      await page.getByRole('button',{name:'Nguồn & Tệp',exact:true}).click();
      await page.locator('input[type=file][accept*=".epub"]').setInputFiles({
        name:s.alias+'.epub',mimeType:'application/epub+zip',buffer:s.buffer
      });
      await expect.poll(async()=>!!(await stored(page,'books',id)),{message:'Private EPUB persisted',timeout:s.spineCount>512?90_000:6000}).toBe(true);
      const book=await stored(page,'books',id);
      expect(book.chapters).toBe(s.spineCount);
      expect(await stored(page,'progress',id)).toBeNull();
      const rawHash=await page.evaluate(async id=>{
        const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
        try {
          const rec=await new Promise((resolve,reject)=>{const r=db.transaction('assets_settings').objectStore('assets_settings').get(['keyv:source:1',id]);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
          const hash=await crypto.subtle.digest('SHA-256',await rec.value.blob.arrayBuffer());
          return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
        } finally {db.close();}
      },id);
      expect(rawHash===s.sha256,'Stored original SHA-256').toBe(true);
      const result=await page.evaluate(async ({id,expected,chapterIndex,marker,sectionMarkers})=>{
        const db=await new Promise((res,rej)=>{const r=indexedDB.open('keyv_library_v2');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
        try{
          return await new Promise((res,rej)=>{
            const r=db.transaction('chapters').objectStore('chapters').index('by_bookId').openCursor(IDBKeyRange.only(id));
            const seen=new Set();let preserved=false,valid=true,sectionsMatch=true;
            const norm=s=>s.replace(/\s+/gu,' ').trim();
            r.onerror=()=>rej(r.error);
            r.onsuccess=()=>{
              const cursor=r.result;
              if(!cursor){res({inventory:seen.size===expected&&valid,preserved,sectionsMatch});return;}
              const c=cursor.value;
              if(c.preview!==false||c.chapterIndex<1||c.chapterIndex>expected||seen.has(c.chapterIndex))valid=false;
              seen.add(c.chapterIndex);
              const pair=sectionMarkers[c.chapterIndex-1];
              if(c.chapterIndex===chapterIndex || pair?.length){
                const text=c.blocks.map(b=>b.runs?.map(r=>r.text).join('')||b.text||'').join(' ');
                const normalized=norm(text);
                if(c.chapterIndex===chapterIndex)preserved=normalized.includes(norm(marker));
                if(pair?.some(t=>!normalized.includes(norm(t))))sectionsMatch=false;
              }
              cursor.continue();
            };
          });
        }finally{db.close();}
      },{id,expected:s.spineCount,chapterIndex:s.chapterIndex,marker:s.marker,sectionMarkers:s.sectionMarkers});
      expect(result.inventory,'All source sections persisted').toBe(true);
      expect(result.preserved,'Independent paragraph preserved').toBe(true);
      expect(result.sectionsMatch,'First and last paragraph samples preserved per section').toBe(true);
      await page.reload();
      await expect(page.locator('#library-shell')).toHaveAttribute('data-storage','indexeddb');
      await page.getByRole('button',{name:'Tìm kiếm',exact:true}).click();
      await page.getByRole('textbox',{name:'Tìm kiếm nhanh'}).fill(book.title);
      await page.locator('.smart-shelf-tile').filter({hasText:book.title}).click();
      await page.locator('[data-chapter-key="'+id+':'+s.chapterIndex+'"]').click();
      const reader=page.locator('[data-keyv-reader]');
      await expect(reader).toHaveAttribute('data-phase','content');
      await expect(reader).toHaveAttribute('data-reader-preview','false');
      await expect.poll(async()=>norm(await reader.locator('.reader-body-scroll').innerText()).includes(norm(s.marker)),
        {message:'Independent paragraph rendered after reload'}).toBe(true);
      expect(external,'External network requests').toBe(0);
    } catch(error) {
      // Locator diagnostics may contain private titles, so keep them out of
      // the test reporter. Inspect the actual local session when diagnosing.
      throw new Error('Private EPUB check failed: '+(error.name||'Error')+'; inspect locally.');
    } finally {await ctx.close();}
  });
}
