const { test } = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./loadTs.cjs');
const isolated = () => loadTs({'../data/catalog':{INITIAL_BOOKS:[],SEED_CHAPTERS:[]}})('src/db/storageAdapter.ts').storageAdapter;
test('P5 storage: concurrent initialization shares one IndexedDB open; explicit unavailability is reported as RAM', async () => {
  const old=global.indexedDB;
  let opens=0;
  global.indexedDB={open(){opens++;const req={error:new DOMException('denied','SecurityError')};queueMicrotask(()=>req.onerror());return req;}};
  try {
    const db=isolated(), a=db.init(), b=db.init();
    assert.equal(a,b);
    const [first,second]=await Promise.all([a,b]);
    assert.equal(opens,1);
    assert.equal(first.diagnostics.fallbackReason,'SecurityError');
    assert.deepEqual(first,second);
    assert.equal(db.durableStorage,false);
    assert.equal((await db.init()).diagnostics.fallbackReason,'SecurityError');
    assert.equal(opens,1);
  } finally {global.indexedDB=old;}
});
test('P5 storage: unexpected and quota opening errors never produce a fake RAM library or import',async()=>{
  const old=global.indexedDB;
  try {
    for(const name of ['UnknownError','QuotaExceededError','VersionError']){
      global.indexedDB={open(){const req={error:new DOMException('open failed',name)};queueMicrotask(()=>req.onerror());return req;}};
      const db=isolated();
      await assert.rejects(db.init(),{name});
      assert.equal((await db.getAllBooks()).length,0);
      await assert.rejects(db.storeImportedBook({id:'test'},[],{}),/Kho sách chưa mở/);
      assert.equal((await db.getAllBooks()).length,0);
    }
  } finally {global.indexedDB=old;}
});
