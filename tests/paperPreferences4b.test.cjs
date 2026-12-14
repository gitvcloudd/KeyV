const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs')();
const { initialMode, loadMeasures, saveMeasure, changeMode } = load('src/reader/paperPreferences.ts');
const ratioKey = 'keyv.reader.paperRatio';
const modeKey = 'keyv.reader.book.v1.a.mode';

function storage(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const values = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: k => values.get(k) ?? null,
      setItem: (k, v) => values.set(k, String(v)),
      removeItem: k => values.delete(k),
    },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous);
    else delete globalThis.localStorage;
  });
  return values;
}

test('4B: upgrading a numeric ratio preserves its mode across a switch, reload and local reset', t => {
  const values = storage(t);
  for (const mode of ['single', 'double', 'auto']) {
    values.clear();
    values.set(modeKey, mode);
    values.set(ratioKey, '0.75');
    const old = loadMeasures(initialMode('a'));
    assert.deepEqual(old.measures, { [mode]: { ratio: 0.75, paired: false } });
    assert.equal(values.get(ratioKey), '0.75');
    const other = mode === 'single' ? 'double' : 'single';
    changeMode(old, other, true, 'a');
    assert.equal(initialMode('a'), other);
    const after = loadMeasures(initialMode('a'));
    assert.deepEqual(after.measures, old.measures);
    const manual = { ratio: 0.54, paired: other === 'double' };
    saveMeasure(after, other, manual);
    assert.deepEqual(loadMeasures(other).measures, { ...old.measures, [other]: manual });
    saveMeasure(loadMeasures(other), other);
    assert.deepEqual(loadMeasures(other).measures, old.measures);
    saveMeasure(loadMeasures(mode), mode);
    assert.equal(values.get(ratioKey), '0.75');
    assert.deepEqual(loadMeasures(mode).measures, {});
    values.set(ratioKey, '0.90'); // Old build edits the global number after rollback.
    assert.deepEqual(loadMeasures(mode).measures, {});
  }
});

test('4B: a legacy width in scroll mode follows the first paged choice without forcing a narrow pair', t => {
  const values = storage(t);
  for (const [next, fits, slot] of [
    ['single', false, 'single'], ['double', true, 'double'], ['double', false, 'single'], ['auto', false, 'auto'],
  ]) {
    values.clear();
    values.set(modeKey, 'scroll');
    values.set(ratioKey, fits ? '0.78' : '0.45');
    const old = loadMeasures(initialMode('a'));
    assert.deepEqual(old.measures, {});
    assert.equal(saveMeasure(old, 'scroll'), old);
    changeMode(old, next, fits, 'a');
    assert.equal(initialMode('a'), next);
    assert.deepEqual(loadMeasures(next).measures, { [slot]: { ratio: Number(old.legacy), paired: false } });
  }
});

test('4B: validate saved ratios independently; unavailable storage does not disable resizing', t => {
  const values = storage(t);
  values.set(modeKey, 'bad-mode');
  assert.equal(initialMode('a'), 'auto');
  for (const raw of ['0', 'Infinity', '-1', '1.1', 'null', 'oops', '[]']) {
    values.set(ratioKey, raw);
    assert.deepEqual(loadMeasures('auto').measures, {});
  }
  const single = { ratio: 0.45, paired: false };
  values.set(ratioKey + '.v2.single', JSON.stringify(single));
  values.set(ratioKey + '.v2.double', JSON.stringify({ ratio: -1 }));
  values.set(ratioKey + '.v2.auto', JSON.stringify({ ratio: '0.5' }));
  assert.deepEqual(loadMeasures('single').measures, { single });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, get() { throw new Error('No storage'); },
  });
  assert.equal(initialMode('a'), 'auto');
  const memory = saveMeasure(loadMeasures('single'), 'single', single);
  assert.deepEqual(changeMode(memory, 'double', true, 'a').measures, { single });
});

test('4B: edits in two open tabs do not overwrite a different mode or revive a reset width', t => {
  const values = storage(t);
  values.set(modeKey, 'single');
  values.set(ratioKey, '0.4');
  const first = loadMeasures('single'), second = loadMeasures('single');
  const single = { ratio: 0.6, paired: false }, double = { ratio: 0.8, paired: true };
  saveMeasure(first, 'single', single);
  const other = changeMode(second, 'double', true, 'a');
  saveMeasure(other, 'double', double);
  assert.deepEqual(loadMeasures('double').measures, { single, double });
  saveMeasure(first, 'single');
  assert.deepEqual(loadMeasures('single').measures, { double });
});

test('4G: scroll owns its width without consuming an unclaimed legacy page width', t => {
  const values = storage(t);
  values.set(modeKey, 'scroll');
  values.set(ratioKey, '0.67');
  const single = { ratio: .67, paired: false };
  const scroll = { ratio: .51, paired: false };
  saveMeasure(loadMeasures('scroll'), 'scroll', scroll);
  const reopened = loadMeasures('scroll');
  assert.equal(reopened.legacy, .67);
  assert.deepEqual(reopened.measures, { scroll });
  changeMode(reopened, 'single', true, 'a');
  assert.deepEqual(loadMeasures('single').measures, { scroll, single });
  saveMeasure(loadMeasures('single'), 'scroll');
  assert.deepEqual(loadMeasures('single').measures, { single });
  assert.equal(values.get(ratioKey), '0.67');
});

