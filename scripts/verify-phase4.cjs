const {chromium}=require('playwright'), assert=require('node:assert/strict');
const url=file=>require('url').pathToFileURL(require('path').resolve(file)).href;
const out='review/P4/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KEYV_BROWSER_EXECUTABLE,args:['--enable-unsafe-swiftshader']});
 const stress=process.argv.includes('--stress'),errors=[];
 try{
 for(const file of stress?['KeyV-4G.5-Reader.html','KeyV-Phien-4.html']:['KeyV-Phien-4.html']){
 for(const scale of stress?[1]:[1,1.25,1.5,2])for(const size of stress?[0]:scale===1?[0,14,32]:[0]){
 const p=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:scale,reducedMotion:stress?'no-preference':'reduce'});
 p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(s=>{localStorage.setItem('keyv.animate','no');if(s)localStorage.setItem('keyv.reader.style.v1.size',String(s))},size);
 await p.goto(url(file));
 await p.locator('.home-actions button').first().click();
 await p.waitForSelector('[data-phase=cover]');
 for(const phase of ['title','content']){
 await p.keyboard.press('ArrowRight');
 await p.waitForSelector('[data-phase='+phase+']');
 }
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForSelector('.reader-pages[data-page-first="1"]');
 if(stress) {
   await p.waitForFunction(()=>!document.querySelector(".reader-paper-turn"));
   await p.waitForTimeout(850);
 }
 if(!stress){
 for(const [width,height] of scale===1?[[1440,900],[320,568],[390,704],[390,844],[844,390],[760,800],[761,800],[820,1180],[1180,820],[2560,1600]]:[[1440/scale,900/scale]]){
 await p.setViewportSize({width,height});
 await p.waitForTimeout(400);
 const state=await p.evaluate(()=>{
 const shell=document.querySelector('.reader-book-shell'),r=shell.getBoundingClientRect(),a=shell.querySelector('.reader-pages');
 return {columns:shell.dataset.columns,x:r.x,y:r.y,right:r.right,bottom:r.bottom,font:getComputedStyle(a.querySelector('article p')).fontSize,first:a.dataset.pageFirst,leaves:document.querySelectorAll('.reader-paper-turn').length};
 });
 console.log(JSON.stringify({width,height,scale,size,...state}));
 assert(state.x>=-1&&state.y>=-1&&state.right<=width+1&&state.bottom<=height+1&&state.leaves===0&&state.first==='1');
 if(!size&&scale===1)await p.screenshot({path:out+width+'x'+height+'.jpg',quality:88});
 }
 }else{
 const c=await p.context().newCDPSession(p);
 const heap=async()=>{await c.send('HeapProfiler.collectGarbage');return (await c.send('Runtime.getHeapUsage')).usedSize};
 const flip=async i=>{
 await p.keyboard.press(i%2?'ArrowLeft':'ArrowRight');
 await p.waitForFunction(n=>document.querySelector('.reader-pages')?.dataset.pageFirst===n&&!document.querySelector('.reader-paper-turn'),i%2?'1':'3',{timeout:6000});
 };
 await flip(0);await flip(1);
 const before=await heap();
 await p.evaluate(()=>{window.frames4=[];let last;requestAnimationFrame(function sample(t){if(last&&document.querySelector('.reader-paper-turn'))frames4.push(t-last);last=t;requestAnimationFrame(sample)})});
 for(let i=0;i<100;i++)await flip(i);
 const after=await heap();
 const metrics=await p.evaluate(()=>{const f=frames4.sort((a,b)=>a-b);return {frames:f.length,median:f[Math.floor(f.length/2)],p95:f[Math.floor(f.length*.95)],slow:f.filter(t=>t>50.5).length,leaves:document.querySelectorAll('.reader-paper-turn').length,articles:document.querySelectorAll('.reader-pages article').length}});
 console.log(JSON.stringify({file,before,after,...metrics}));
 assert(metrics.frames>0&&metrics.leaves===0&&metrics.articles===1);
 }
 await p.close();
 }}
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})()
