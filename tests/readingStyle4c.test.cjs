const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs')();
const { papers, faceGroups, loadReadingStyle, priorPaper, saveStyleChoice, lastPageMode, rememberPageMode } =
  load('src/reader/readingStyle.ts');

function storage(t, entries) {
  const values = new Map(Object.entries(entries));
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true,
    value: { getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return values;
}

test('4C: 15 distinct papers, two full 3 × 5 groups; explicit default for a new reader', t => {
  const values = storage(t, {});
  assert.equal(new Set(papers.map(p => p.id)).size, 15);
  assert.equal(papers.find(p => p.id === 'crisp').bg, '#FAFBFD');
  assert.deepEqual(faceGroups.map(g => g.length), [15, 15]);
  assert.deepEqual(loadReadingStyle(), { paper: 'crisp', font: 'literata', size: 19, weight: 400,
    leading: 1.75, inset: 0, align: 'left', frame: 'physical', motion: 'flip', running: 'off', folio: 'off' });
  assert.equal(values.size, 0);
});

test('4C: legacy paper and text remain exact; selecting one preference does not write other tabs or measures', t => {
  const ratio = 'keyv.reader.paperRatio.v2.single';
  const values = storage(t, { [ratio]: '{"ratio":0.47,"paired":false}', 'keyv.reader.mode': 'single' });
  for (const [i, id, color] of [[0, 'ivory', '#FAF4E5'], [1, 'white', '#FAFBFD'], [2, 'dark', '#202930']]) {
    values.set('keyv.reader.paper', String(i));
    assert.equal(loadReadingStyle().paper, id);
    assert.equal(priorPaper().bg, color);
  }
  for (let i = 0; i < 7; i++) {
    values.set('keyv.reader.size', String(i));
    assert.equal(loadReadingStyle().size, 15 + 2 * i);
  }
  saveStyleChoice('paper', 'night-navy');
  saveStyleChoice('size', 18);
  rememberPageMode('double');
  assert.equal(lastPageMode(), 'double');
  assert.equal(loadReadingStyle().paper, 'night-navy');
  assert.equal(loadReadingStyle().size, 18);
  assert.equal(values.get('keyv.reader.paper'), '2');
  assert.equal(values.get('keyv.reader.size'), '6');
  assert.equal(values.get('keyv.reader.mode'), 'single');
  assert.equal(values.get(ratio), '{"ratio":0.47,"paired":false}');
});

test('4C: invalid stored IDs, numbers or permissions never inject family names or crash the reader', t => {
  storage(t, {
    'keyv.reader.paper': '', 'keyv.reader.size': '9', 'keyv.reader.style.v1.size': '50',
    'keyv.reader.style.v1.font': 'local("other"),url(https://example.invalid/font)',
    'keyv.reader.style.v1.weight': '550', 'keyv.reader.style.v1.leading': 'NaN',
    'keyv.reader.style.v1.inset': '-8', 'keyv.reader.style.v1.running': 'invalid',
  });
  const prefs = loadReadingStyle();
  assert.equal(prefs.font, 'literata');
  assert.equal(prefs.paper, 'crisp');
  assert.equal(prefs.size, 19);
  assert.equal(prefs.weight, 400);
  assert.equal(prefs.leading, 1.75);
  assert.equal(prefs.inset, 0);
  assert.equal(prefs.running, 'off');
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('denied'); } });
  assert.doesNotThrow(() => saveStyleChoice('weight', 700));
  assert.deepEqual(loadReadingStyle(), prefs);
});

test('4E: page motion persists separately from layout, frame, binding and browser preferences', t => {
  const key = 'keyv.reader.style.v1.motion';
  const values = storage(t, { 'keyv.reader.style.v1.frame': 'flat', 'keyv.reader.mode': 'scroll', [key]: 'invalid' });
  assert.equal(loadReadingStyle().motion, 'flip');
  assert.equal(values.get(key), 'invalid');
  for (const motion of ['slide', 'none', 'flip']) {
    saveStyleChoice('motion', motion);
    const style = loadReadingStyle();
    assert.equal(style.motion, motion);
    assert.equal(style.frame, 'flat');
    assert.equal(values.get('keyv.reader.mode'), 'scroll');
    assert.equal(values.size, 3);
  }
});
