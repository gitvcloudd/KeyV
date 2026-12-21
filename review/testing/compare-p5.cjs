// Usage: node review/testing/compare-p5.cjs chromium-list.txt before-dir after-dir
// Each directory contains four full GitHub job logs, one .txt per shard.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const baseline = require('./regression-baseline.json');
const read = file => fs.readFileSync(file, 'utf8').split(/\r?\n/);
const modes = ['file', 'http'];
const key = (file, title) => file + ' · ' + title;
function roster(lines) {
  const tests = new Set();
  for (const line of lines) {
    const match = line.match(/\[chromium\] › (?:tests\/browser\/)?(.+\.spec\.cjs):\d+:\d+ › (.+)$/);
    if (!match) continue;
    const id = key(match[1], match[2]);
    assert(!tests.has(id), 'Duplicate title ' + id);
    tests.add(id);
  }
  assert.equal(tests.size, 192, 'Unexpected P5 roster size');
  return tests;
}

function parse(files, tests) {
  const results = new Map();
  const shards = new Set();
  for (const [job, lines] of files) {
    let mode, shard;
    const counts = {file:[0,0,0,0,0,0], http:[0,0,0,0,0,0]};
    const summaries = new Set();
    for (const raw of lines) {
      const line = raw.replace(/\x1b\[[0-9;]*m/g, '');
      const start = line.match(/Running (\d+) tests using \d+ workers?, shard (\d+) of 4/);
      if (start) {
        assert.notEqual(mode, 'http', 'Extra run in ' + job);
        mode = mode ? 'http' : 'file';
        shard ??= start[2];
        assert.equal(start[2], shard);
        counts[mode][0] = Number(start[1]);
      }
      const row = line.match(/([✓✘])\s+\d+ \[chromium\] › tests\/browser\/(.+\.spec\.cjs):(\d+):\d+ › (.+) \(([^()]*)\)$/);
      if (row) {
        const [, mark, file, location, title, duration] = row;
        const name = key(file, title);
        assert(mode && tests.has(name), 'Unknown case ' + name);
        const id = key(mode, name);
        assert(!results.has(id), 'Repeated result ' + id);
        const pass = mark === '✓';
        const historical = baseline[mode].some(r => r.file === file && r.title === title);
        results.set(id, {mode,file,title,location,job,duration,pass,historical});
        counts[mode][pass ? 1 : 2]++;
        if (!pass && !historical) counts[mode][5]++;
      }
      const summary = line.match(/\| (file|http) \| ((?:\d+ \| ){5}\d+) \|\s*$/);
      if (summary) {
        const transport = summary[1];
        assert(!summaries.has(transport));
        summaries.add(transport);
        assert.deepEqual(counts[transport], summary[2].split(' | ').map(Number), job + ' ' + transport);
        assert.equal(counts[transport][0], counts[transport][1] + counts[transport][2]);
      }
      assert(!/- (file|http): \d+ runner error/.test(line), 'Runner error in ' + job);
    }
    assert.equal(summaries.size, 2, 'Missing summary ' + job);
    assert(['1','2','3','4'].includes(shard) && !shards.has(shard), 'Invalid shard ' + job);
    shards.add(shard);
  }
  assert.equal(shards.size, 4);
  assert.equal(results.size, tests.size * 2);
  return results;
}

function compare(tests, before, after) {
  const rows = [];
  for (const name of tests) for (const mode of modes) {
    const id = key(mode, name);
    const old = before.get(id);
    const current = after.get(id);
    rows.push({...current, previousPass: old.pass, previousJob: old.job});
  }
  return rows;
}

if (require.main === module) {
  const [, , list, a, b] = process.argv;
  const tests = roster(read(list));
  const load = dir => parse(fs.readdirSync(dir).filter(f => f.endsWith('.txt'))
    .map(f => [path.basename(f,'.txt'), read(path.join(dir, f))]), tests);
  const rows = compare(tests, load(a), load(b));
  console.log(JSON.stringify(rows, null, 2));
  if (rows.some(row => !row.pass)) process.exitCode = 1;
}
module.exports = {roster, parse, compare};
