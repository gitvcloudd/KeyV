const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./loadTs.cjs');

test('4F: exiting the reader does not release the last pending write', () => {
  const { holdReaderUpdate, watchReaderUpdate, readerUpdateSafe } = load()('src/pwa/readerUpdateGate.ts');
  const events = [];
  const stop = watchReaderUpdate(() => events.push(readerUpdateSafe()));
  const exit = holdReaderUpdate();
  const commit = holdReaderUpdate();
  exit();
  exit();
  assert.equal(readerUpdateSafe(), false);
  commit();
  stop();
  assert.deepEqual(events, [false, true]);
});

test('4F: later successful writes cannot conceal an earlier failed save', () => {
  const { holdReaderUpdate, readerUpdateSafe } = load()('src/pwa/readerUpdateGate.ts');
  const exit = holdReaderUpdate();
  const fail = holdReaderUpdate();
  fail(false);
  exit();
  holdReaderUpdate()();
  assert.equal(readerUpdateSafe(), false);
});
