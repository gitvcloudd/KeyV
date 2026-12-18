const test = require('node:test');
const assert = require('node:assert/strict');
const { turnSlots, foldAt, turnDuration } = require('./loadTs.cjs')()('src/reader/pageFold.ts');

test('4E: physical faces are reciprocal, including a blank outside slot', () => {
  assert.deepEqual(turnSlots(2, 4, 2, 1), { side: 1, front: 3, back: 4, base: 5 });
  assert.deepEqual(turnSlots(4, 2, 2, -1), { side: 0, front: 4, back: 3, base: 2 });
  assert.deepEqual(turnSlots(0, 0, 2, 1), { side: 1, front: 1, back: 0, base: 1 });
  assert.deepEqual(turnSlots(1, 0, 1, -1), { side: 0, front: 1, back: 0, base: 0 });
  // Since Sequoia v2 both title and body share the shorter turn.
  assert.equal(turnDuration, 420);
});

test('4E: front, verso and crease intersect exactly from either corner; endpoint has no mirrored ink', () => {
  const near = (a, b) => assert.ok(Math.abs(a-b) < 1e-8, a + ' != ' + b);
  for (const [w,h] of [[355.6875,558.40625],[551.414,698],[500,240]]) {
    for (const dir of [-1, 1]) for (const corner of [0, .5, .86, 1]) {
      for (const t of [0, .25, .5, .75, 1]) {
        const { top, bottom, matrix: [a,b,c,d,e,f], lift } = foldAt(w,h,dir,corner,t);
        near(a*d - b*c, 1);
        for (const [x,y] of [[top,0],[bottom,h]]) {
          assert.ok(x >= -1e-8 && x <= w + 1e-8);
          near(a*(w-x)+c*y+e, x); near(b*(w-x)+d*y+f, y);
        }
        if (t === 1 || !t) {
          near(lift, 0); near(a,1); near(d,1); near(f,0);
          near(e, (t ? -1 : 1)*dir*w);
        }
      }
    }
  }
});

test('4G: lift the touched corner first, then release the whole crease in either direction', () => {
  for (const [w, h] of [[342, 614], [555, 790], [498, 182]]) {
    for (const dir of [-1, 1]) for (const corner of [.08, .92]) {
      const seed = foldAt(w, h, dir, corner, .08);
      const edge = dir === 1 ? w : 0;
      const near = corner < .5 ? seed.top : seed.bottom;
      const far = corner < .5 ? seed.bottom : seed.top;
      assert.ok(Math.abs(near - edge) > .15 * w);
      assert.ok(Math.abs(far - edge) < 1e-8);
      const mid = foldAt(w, h, dir, corner, .5);
      assert.ok(Math.min(mid.top, mid.bottom, w - mid.top, w - mid.bottom) > w * .3);
    }
  }
});


