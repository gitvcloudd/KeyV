const {test} = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs')();
const {LIGHTING_TIMES, LIGHTING_ORDER, getAutoLightingByClock} = load('src/shaders/atmosphereConfigs.ts');

test('Home lighting follows the local clock across midnight and at every marked minute', () => {
  const local = (hour, minute) => getAutoLightingByClock(new Date(2026, 11, 16, hour, minute));
  assert.deepEqual(LIGHTING_ORDER.map(key=>LIGHTING_TIMES[key]),['05:30','10:00','15:00','17:00','19:00']);
  assert.equal(local(0,0),'night');
  assert.equal(local(23,59),'night');
  LIGHTING_ORDER.forEach((id, i) => {
    const [h, m] = LIGHTING_TIMES[id].split(':').map(Number);
    assert.equal(local(h,m-1), LIGHTING_ORDER.at(i-1));
    assert.equal(local(h,m), id);
  });
});

test('Ten-book loop keeps one centered cover without duplicated books', () => {
  const {placeVolumes,wrap} = load('src/components/shelf/shelfProjection.ts');
  const items = Array.from({length:10},(_,i)=>({thickness:i%2?.135:.194,height:.75,hover:0}));
  for (let i=-100; i<=100; i++) {
    const pos=i/10;
    const poses=placeVolumes(items,pos,410,1094,1,0,0,false);
    assert.equal(new Set(poses.map(p=>p.index)).size,10);
    assert.ok(poses.every(p=>Math.abs(p.order-pos)<=5));
    if(Number.isInteger(pos)){
      const book=poses.find(p=>p.index===wrap(pos,10));
      assert.ok(Math.abs(book.x+book.span/2-547)<.01);
    }
  }
});
