// Chromium laboratory samples. Wall clock includes the file chooser simulation
// and Playwright polling. Heap snapshots are neither peak usage nor process RSS.
async function measure(page,file,bytes){
 const session=await page.context().newCDPSession(page);
 const snapshot=async()=>{
   const {usedSize}=await session.send('Runtime.getHeapUsage');
   const usage=await page.evaluate(async()=>{
     try{return (await navigator.storage.estimate()).usage??null;}catch{return null;}
   });
   return {jsHeap:usedSize,originBytes:usage};
 };
 const before=await snapshot();
 const started=performance.now();
 let openStart=0;
 return {
   async committed(){
     const roundTripMs=Math.round(performance.now()-started);
     console.log('[P5 import]',JSON.stringify({file,bytes,roundTripMs,before,after:await snapshot()}));
   },
   opening(){openStart=performance.now();},
   async verified(){
     const openMs=Math.round(performance.now()-openStart);
     console.log('[P5 reader]',JSON.stringify({file,openMs,visible:await snapshot()}));
     await session.detach();
   },
 };
}
module.exports={measure};
