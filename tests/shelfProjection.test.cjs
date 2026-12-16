const {test} = require('node:test');
const assert = require('node:assert/strict');
const {placeVolumes,wrap} = require('./loadTs.cjs')()('src/components/shelf/shelfProjection.ts');

test('shelf: all nine binding pairs separate while turning or reversing in both layouts',()=>{
  const bindings=[.135,.166,.194];
  for(const a of bindings) for(const b of bindings) {
    const items=Array.from({length:23},(_,i)=>({
      thickness:i%2?a:b,height:i%3/2,hover:i===2?1:0
    }));
    for(const [width,h] of [[328,202],[398,241],[1219,387]]) {
      for(const depth of [0,.5,1]) {
        for(let tick=0;tick<=100;tick++) {
          const pos=tick/100;
          const poses=placeVolumes(items,pos,h,width,depth,-.6,0,false);
          assert.equal(new Set(poses.map(p=>p.index)).size,items.length);
          for(let i=1;i<poses.length;i++) {
            const prev=poses[i-1],current=poses[i];
            assert.ok(current.x-prev.x-prev.span>=1.49);
            assert.ok(current.y<1.18*h);
          }
          const center=poses.reduce((sum,p)=>sum+(p.x+p.span/2)*Math.max(0,1-Math.abs(p.order-pos)),0);
          assert.ok(Math.abs(center-width/2)<.01);
        }
      }
    }
  }
});

test('shelf: wraps without duplicates, and small libraries stay entirely in view',()=>{
  assert.equal(wrap(-1,23),22);
  for(const count of [1,2]) {
    const items=Array.from({length:count},()=>({thickness:.194,height:1,hover:0}));
    const p=placeVolumes(items,0,210,328,1,0,0,true);
    assert.ok(p[0].x>=0 && p.at(-1).x+p.at(-1).span<=328);
  }
});
