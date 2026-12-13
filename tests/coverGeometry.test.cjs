const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname, '../src/reader/coverGeometry.ts'), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const geometry = {};
new Function('exports', compiled)(geometry);
const { coverStripPose: pose, COVER_STRIPS: count } = geometry;

test('both endpoints are flat, aligned, and fully reversed after opening', () => {
  for (const width of [180, 350, 500, 1200]) for (let i = 0; i < count; i++) {
    const a = pose(i, width, 0), b = pose(i, width, 1);
    assert.equal(a.x, i * width / count); assert.equal(a.z, 0); assert.equal(a.degrees, 0);
    assert.equal(b.x, -i * width / count); assert.equal(b.z, 0); assert.equal(b.degrees, -180);
  }
});

test('mid-turn has real curvature and remains continuous throughout the turn', () => {
  for (const width of [180, 500, 1200]) {
    const middle = Array.from({ length: count }, (_, i) => pose(i, width, .5));
    assert.ok(new Set(middle.map(p => Math.round(p.degrees))).size > 5);
    assert.ok(middle.some(p => p.z > width * .1));
    for (let i = 0; i < count; i++) for (let step = 0; step <= 100; step++) {
      const t = step / 100, a = pose(i, width, t), b = pose(i, width, Math.min(1, t + .00001));
      assert.ok(Object.values(a).every(Number.isFinite));
      assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < .1, `discontinuity at ${width}/${i}/${t}`);
      assert.ok(Math.abs(a.degrees - b.degrees) < .1);
    }
  }
});

test('neighboring curved strips join at the same edge without bright gaps', () => {
  for (const width of [180, 500, 1200]) for (let step = 1; step < 100; step++) {
    for (let i = 0; i < count - 1; i++) {
      const a = pose(i, width, step / 100), b = pose(i + 1, width, step / 100);
      const length = width / count * a.scaleX, angle = a.degrees * Math.PI / 180;
      assert.ok(Math.hypot(a.x + length * Math.cos(angle) - b.x, a.z - length * Math.sin(angle) - b.z) < .00001);
    }
  }
});

test('paperback flex extends to the outer edge and does not detach from the spine', () => {
  for(const t of [.25,.5,.75]){
    const first=pose(0,480,t), last=pose(count-1,480,t);
    assert.equal(Math.hypot(first.x,first.z),0);
    assert.ok(last.degrees-first.degrees>65);
    assert.ok(last.z>280);
    assert.ok(Number.isFinite(pose(4,0,t).scaleX));
  }
});

test('4G: the softer ridge is continuous on desktop and compact, duration stays at 650 ms', () => {
  assert.equal(geometry.COVER_DURATION_MS, 650);
  for (const compact of [true, false]) {
    const edge = pose(0, 400, .5, compact);
    const ridge = pose(count / 2, 400, .5, compact);
    assert.equal(Math.abs(edge.y), 0);
    assert.ok(ridge.y < -3);
    for (let i = 0; i < count - 1; i++) {
      const a = pose(i, 400, .5, compact), b = pose(i + 1, 400, .5, compact);
      assert.ok(Math.abs(a.y + Math.tan(a.shear) * 400 / count - b.y) < 1e-8);
      assert.equal(a.lightEnd, b.lightStart);
    }
  }
});
