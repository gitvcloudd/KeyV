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
  assert.equal(papers.find(p => p.id === 'crisp').bg, '#FCFCFC');
  assert.deepEqual(faceGroups.map(g => g.length), [15, 15]);
  assert.deepEqual(loadReadingStyle('a'), { paper: 'crisp', font: 'literata', size: 19, weight: 400,
    verticalTap: false, wideTap: false, reverseTap: false,
    initialStyle: 'auto', headingStyle: 'centered', dropCap: true, indent: true, paragraphGap: .25, leading: 1.6, inset: 0, align: 'justify', frame: 'physical', motion: 'flip', running: 'head', folio: 'head' });
  assert.equal(values.size, 0);
});

test('4C: legacy paper and text remain exact; selecting one preference does not write other tabs or measures', t => {
  const ratio = 'keyv.reader.paperRatio.v2.single';
  const values = storage(t, { [ratio]: '{"ratio":0.47,"paired":false}', 'keyv.reader.mode': 'single' });
  for (const [i, id, color] of [[0, 'ivory', '#FAF4E5'], [1, 'white', '#FAFBFD'], [2, 'dark', '#202930']]) {
    values.set('keyv.reader.paper', String(i));
    assert.equal(loadReadingStyle('a').paper, id);
    assert.equal(priorPaper().bg, color);
  }
  for (let i = 0; i < 7; i++) {
    values.set('keyv.reader.size', String(i));
    assert.equal(loadReadingStyle('a').size, 15 + 2 * i);
  }
  saveStyleChoice('paper', 'night-navy');
  saveStyleChoice('size', 18);
  rememberPageMode('double', 'a');
  assert.equal(lastPageMode('a'), 'double');
  assert.equal(loadReadingStyle('a').paper, 'night-navy');
  assert.equal(loadReadingStyle('a').size, 18);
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
  const prefs = loadReadingStyle('a');
  assert.equal(prefs.font, 'literata');
  assert.equal(prefs.paper, 'crisp');
  assert.equal(prefs.size, 19);
  assert.equal(prefs.weight, 400);
  assert.equal(prefs.leading, 1.6);
  assert.equal(prefs.inset, 0);
  assert.equal(prefs.running, 'head');
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('denied'); } });
  assert.doesNotThrow(() => saveStyleChoice('weight', 700));
  assert.deepEqual(loadReadingStyle('a'), prefs);
});

test('4E: page motion persists separately from layout, frame, binding and browser preferences', t => {
  const key = 'keyv.reader.book.v1.a.motion';
  const values = storage(t, { 'keyv.reader.book.v1.a.frame': 'flat', 'keyv.reader.mode': 'scroll', [key]: 'invalid' });
  assert.equal(loadReadingStyle('a').motion, 'flip');
  assert.equal(values.get(key), 'invalid');
  for (const motion of ['slide', 'none', 'flip']) {
    saveStyleChoice('motion', motion, 'a');
    const style = loadReadingStyle('a');
    assert.equal(style.motion, motion);
    assert.equal(style.frame, 'flat');
    assert.equal(values.get('keyv.reader.mode'), 'scroll');
    assert.equal(values.size, 3);
  }
});

test('4G.1: switching tones remembers a previous manual paper, including legacy and auto', t => {
  const { loadPaperChoices, savePaperChoice, weightsOf } = load('src/reader/readingStyle.ts');
  const values = storage(t, {});
  const key = 'keyv.reader.style.v1.';
  assert.equal(loadPaperChoices().mode, 'auto');
  assert.equal(values.size, 0);
  values.set('keyv.reader.paper', '2');
  const old = loadPaperChoices();
  assert.equal(old.mode, 'dark');
  assert.equal(old.dark.id, 'dark');
  savePaperChoice('light', papers.find(p => p.id === 'raw'), old.dark);
  assert.equal(loadPaperChoices().dark.id, 'dark');
  savePaperChoice('dark', papers.find(p => p.id === 'night-oled'), loadPaperChoices().light);
  const manual = loadPaperChoices();
  assert.equal(manual.light.id, 'raw');
  assert.equal(manual.dark.id, 'night-oled');
  savePaperChoice('auto', manual.light, manual.dark);
  assert.equal(values.get(key + 'paper'), 'night-oled');
  assert.deepEqual(loadPaperChoices(), { ...manual, mode: 'auto' });
  values.set(key + 'paragraphGap', '1.1');
  assert.equal(loadReadingStyle('a').paragraphGap, .25);
  saveStyleChoice('paragraphGap', 0);
  saveStyleChoice('dropCap', false);
  saveStyleChoice('indent', false);
  assert.equal(loadReadingStyle('a').paragraphGap, 0);
  assert.equal(loadReadingStyle('a').dropCap, false);
  assert.equal(loadReadingStyle('a').indent, false);
  assert.deepEqual(weightsOf(faceGroups[0][0]), [400, 600, 700]);
  assert.deepEqual(weightsOf(faceGroups[0].find(f => f.id === 'georgia')), [400, 700]);
});

test('4G: deliberate left alignment and hidden folios survive the refreshed defaults', t => {
  const key = 'keyv.reader.style.v1.';
  storage(t, { [key+'align']: 'left', [key+'running']: 'off', [key+'folio']: 'off' });
  const { align, running, folio } = loadReadingStyle('a');
  assert.deepEqual([align, running, folio], ['left', 'off', 'off']);
});


test('P5: typography choices and edits are scoped to the selected book and restore common defaults',t=>{
  const values=storage(t,{'keyv.reader.style.v1.font':'lora','keyv.reader.style.v1.folio':'foot'});
  localStorage.removeItem=k=>values.delete(k);
  const {loadTypography,saveTypography,presetPreference,readingPresets}=load('src/reader/readingPresets.ts');
  assert.equal(readingPresets.length,4);
  assert.equal(loadTypography('a').id,'default');
  saveTypography('a','classic',{leading:1.9,font:'literata',initialStyle:'accent'});
  const a=loadTypography('a');
  assert.equal(a.overrides.leading,1.9);
  assert.equal(a.overrides.font,'literata');
  assert.equal(a.overrides.initialStyle,'accent');
  assert.equal(loadTypography('b').id,'default');
  assert.equal(loadReadingStyle('b').font,'lora');
  assert.equal(loadReadingStyle('a').folio,'foot');
  values.set(presetPreference('a'),JSON.stringify({id:'webnovel',overrides:{font:'unknown',leading:99,initialStyle:'invalid'}}));
  assert.equal(loadTypography('a').overrides.font,'bevietnam');
  assert.equal(loadTypography('a').overrides.leading,1.8);
  assert.equal(loadTypography('a').overrides.initialStyle,'plain');
  saveTypography('a','default',{});
  assert.equal(loadTypography('a').id,'default');
  assert.equal(values.size,2);
});


test('P5: effective scroll presentation cannot inherit a physical frame or turn animation', t => {
  const { styleForReadingMode } = load('src/reader/readingStyle.ts');
  const values = storage(t, {'keyv.reader.book.v1.a.frame':'physical','keyv.reader.book.v1.a.motion':'slide'});
  const saved = loadReadingStyle('a');
  for (const frame of ['physical','flat']) for (const motion of ['flip','slide','none']) {
    const input = {...saved,frame,motion};
    assert.equal(styleForReadingMode(input,true,false),input);
    assert.deepEqual(styleForReadingMode(input,false,false),{...input,frame:'flat',motion:'none',running:'off'});
    assert.deepEqual(styleForReadingMode(input,false,true),{...input,frame:'flat',motion:'none'});
  }
  assert.deepEqual(loadReadingStyle('a'),saved);
  assert.equal(values.size,2);
});
