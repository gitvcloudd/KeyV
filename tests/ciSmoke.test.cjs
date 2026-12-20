const { test } = require('node:test');
const assert = require('node:assert/strict');
const { verify } = require('../scripts/ci-smoke.cjs');
const expected = [['a.spec.cjs', 'one'], ['b.spec.cjs', 'two']];
function report() {
  return { suites: [{ suites: [{ specs: expected.map(([file,title]) => ({file,title, tests:[{projectName:'chromium', expectedStatus:'passed', status:'expected', results:[{status:'passed'}]}]})) }] }], stats:{expected:2,unexpected:0,flaky:0,skipped:0},errors:[] };
}
test('Smoke verifies exact case identities and completed results',()=>{
  assert.equal(verify(report(), expected, true),2);
  const r=report();r.suites[0].suites[0].specs[1].title='renamed';
  assert.throws(()=>verify(r,expected),/selection differs/);
});
test('Smoke cannot silently pass zero, missing, duplicate, skipped, retried or failed tests',()=>{
  assert.throws(()=>verify({suites:[]},[],true),/selection differs/);
  for (const edit of [
    r=>r.suites[0].suites[0].specs.pop(),
    r=>r.suites[0].suites[0].specs.push(r.suites[0].suites[0].specs[0]),
    r=>r.suites[0].suites[0].specs[0].tests[0].expectedStatus='skipped',
    r=>r.suites[0].suites[0].specs[0].tests[0].results.push({status:'passed'}),
    r=>r.suites[0].suites[0].specs[0].tests[0].results[0].status='failed',
    r=>r.stats.skipped=1,
  ]) {const r=report();edit(r);assert.throws(()=>verify(r,expected,true));}
});

test('Report distinguishes historical and new failures without changing gate status',()=>{
  const {summarize}=require('../scripts/ci-report.cjs');
  const r={suites:[{file:'reader.spec.cjs',title:'reader.spec.cjs',suites:[{title:'mobile',specs:[
    {file:'reader.spec.cjs',title:'old',tests:[{status:'unexpected',expectedStatus:'passed',results:[{status:'failed'}]}]},
    {file:'reader.spec.cjs',title:'new',tests:[{status:'unexpected',expectedStatus:'passed',results:[{status:'failed'}]}]}
  ]}]}],stats:{unexpected:2,expected:0}};
  const s=summarize(r,[{file:'reader.spec.cjs',title:'mobile › old'}]);
  assert.equal(s.failed.length,2);assert.equal(s.unseen.length,1);assert.equal(s.unseen[0].title,'mobile › new');
});
