const { test } = require('node:test');
const assert = require('node:assert/strict');
const loader = require('./loadTs.cjs')();
const { pageMap, pointAtOffset } = loader('src/reader/pageMap.ts');
const { indexChapter, graphemeStart } = loader('src/reader/textAddress.ts');

test('4B: physical leaves use half-open ranges; a final odd spread never gains a blank page', () => {
  const starts = [0, 2, 17, 38, 48, 52, 80];
  for (const columns of [1, 2]) {
    const map = pageMap(starts.length, columns, 88, i => starts[i]);
    const covered = [];
    for (let i = 0; i <= map.end; i += columns) {
      const page = map.visible(i);
      assert.equal(page.first, i + 1);
      assert.equal(page.last, Math.min(i + columns, 7));
      for (const { from, to } of page.ranges) {
        for (let n = from; n < to; n++) {
          assert.equal(map.containing(n), i);
          covered.push(n);
        }
      }
    }
    assert.deepEqual(covered, Array.from({ length: 88 }, (_, i) => i));
    assert.deepEqual(map.visible(map.end).ranges, [{ from: 80, to: 88 }]);
  }
});

test('4B: far anchor uses logarithmic boundary probes, repeated spread reuses measured cuts', () => {
  const calls = [];
  const map = pageMap(16384, 2, 163840, i => { calls.push(i); return 10 * i; });
  const start = map.containing(130821);
  assert.equal(start, 13082);
  map.visible(start);
  const once = calls.length;
  assert.ok(once <= 17);
  map.visible(map.containing(130821));
  assert.equal(calls.length, once);
});

test('4B: source offsets skip empty blocks without losing run, NFD, emoji or verse positions', () => {
  const source = indexChapter({ key: 'ch', blocks: [
    { id: 'a', type: 'p', runs: [{ text: 'A' }, { text: '\u0306\u0301' }, { text: '👩🏽‍💻' }] },
    { id: 'divider', type: 'hr' },
    { id: 'b', type: 'verse', lines: ['một', '', 'hai'] }
  ] });
  assert.equal(graphemeStart(source[0].text, 1), 0);
  assert.equal(graphemeStart(source[0].text, 5), 3);
  assert.deepEqual(pointAtOffset(source, 3), { blockId: 'a', offset: 3 });
  assert.deepEqual(pointAtOffset(source, 10), { blockId: 'b', offset: 0 });
  assert.deepEqual(pointAtOffset(source, 15), { blockId: 'b', offset: 5 });
  assert.equal(pointAtOffset(source, 18), undefined);
});

