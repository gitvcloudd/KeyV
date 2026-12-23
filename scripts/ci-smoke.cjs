const { spawnSync } = require('node:child_process');
const { readFileSync, rmSync } = require('node:fs');
const { resolve } = require('node:path');

// Exact case identities, not a moving substring or a list of known failures.
// The original eight cases were observed passing on both transports in run 50650824244.
const CORE = [
  ['pagedFrontTools.spec.cjs', 'paged cover search can preview a result and return to the cover without saving'],
  ['sequoia.spec.cjs', 'Điều hướng ở 430'],
  ['navigation4d.spec.cjs', '4D: choose to resume from a hit, export, remove and restore the exact bookmark via backup v2'],
  ['personalP5.spec.cjs', 'P5 personal shelf: detach, reconnect by hash and restore on clean device'],
  ['formatsP53.spec.cjs', 'P5.3: mixed format import commits original bytes and rejects unsupported records'],
  ['ingestP5.spec.cjs', 'P5: real import persists source, chapter and reports unsupported input'],
  ['epubP5.spec.cjs', 'P5 EPUB: import EPUB2 and EPUB3 preserves spine, source, notes, text and illustrations'],
  ['epubP5.spec.cjs', 'P5 EPUB: skip duplicate cover and keep opening initial inline on phones'],
  ['epubP5.spec.cjs', 'P5 EPUB: typography presets and structural recovery preserve book content'],
  ['epubP5.spec.cjs', 'P5 EPUB: open imported book offline, open note and visit nested source anchor'],
  ['epubP5.spec.cjs', 'P5 EPUB: opt into a local embedded font offline and safely fall back'],
  ['bookSequence4g.spec.cjs', '4G.1: stable hinge and real paper in both directions on first desktop open'],
  ['bookSequence4g.spec.cjs', '4G.1: switching to scroll uses static cover and explicit navigation through front matter'],
  ['bookSequence4g.spec.cjs', '4G.2: first phone visit opens a physical book and supports switching both ways'],
  ['library4h.spec.cjs', '4H: search, compose filters, discard draft and clear an empty result'],
  ['sequoiaV8.spec.cjs', 'Header blends without shifting and search replaces the palette'],
  ['readerR4.spec.cjs', 'R4 usable print area and capacity 390x670'],
  ['gestureModes.spec.cjs', 'same controls and physical bounds across scroll and page modes'],
  ['epubLongP5.spec.cjs', 'P5 EPUB: long novel 2471 sections retains distant links, notes and source'],
  ['ingestP5.spec.cjs', 'P5: reopen imported KVB, Markdown and UTF-16 text in the reader after reload'],
  ['epubP5.spec.cjs', 'P5 EPUB: publication credits and imported hard/soft boards keep the same reading geometry'],
  ['pageFaces4e.spec.cjs', '4E: single folds the actual grapheme slices forwards/back; cancel keeps the same point'],
  ['pagedMaterial.spec.cjs', 'edge is wider and upper and lower pulls lift differently'],
  ['reader-portrait-margin.spec.cjs', '4B portrait paper leaves symmetric space and keeps settled text and controls'],
  ['pageControls4e.spec.cjs', '4E: page effects belong to pagination only; preserve choices, frame and paged default'],
  ['bookDefaults.spec.cjs', 'book preferences survive reload and do not leak to another title'],
  ['gestureModes.spec.cjs', 'Aa accepts one stationary touch without a compatibility click and ignores canceled gestures'],
];
const identity = (file, title) => `${file}\u0000${title}`;
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function collect(report) {
  const cases = [];
  function walk(suite) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) cases.push({ ...test, file: spec.file, title: spec.title });
    }
    for (const child of suite.suites || []) walk(child);
  }
  for (const suite of report.suites || []) walk(suite);
  return cases;
}
function verify(report, expected = CORE, completed = false) {
  const actual = collect(report);
  const keys = expected.map(([file, title]) => identity(file, title)).sort();
  const seen = actual.map(c => identity(c.file, c.title)).sort();
  if (keys.length === 0 || new Set(keys).size !== keys.length || JSON.stringify(keys) !== JSON.stringify(seen))
    throw new Error(`Smoke selection differs: expected ${keys.length} exact identities, got ${seen.length}. Check renamed, duplicate or missing cases.`);
  if (actual.some(c => c.projectName !== 'chromium' || c.expectedStatus !== 'passed'))
    throw new Error('Smoke contains non-Chromium, skipped or expected-failure case.');
  if (completed && (actual.some(c => c.status !== 'expected' || c.results?.length !== 1 || c.results[0].status !== 'passed') ||
      report.errors?.length || report.stats?.expected !== keys.length || report.stats?.unexpected || report.stats?.flaky || report.stats?.skipped))
    throw new Error('Smoke did not pass every case exactly once. See Playwright report.');
  return actual.length;
}
function main() {
  const args = process.argv.slice(2);
  if (args.some(x => x !== '--list') || args.length > 1) throw new Error('Only --list is supported; use the normal test:browser command for custom selections.');
  const transport = process.env.KEYV_TEST_TRANSPORT || 'file';
  if (!['file', 'http'].includes(transport)) throw new Error('Invalid test transport.');
  const cli = require.resolve('@playwright/test/cli');
  const paths = [...new Set(CORE.map(([file]) => `tests/browser/${file}`))];
  const grep = `(?:${CORE.map(([, title]) => escape(title)).join('|')})$`;
  const options = ['test', '--workers=1', '--project=chromium', ...paths, '--grep', grep];
  const listing = spawnSync(process.execPath, [cli, ...options, '--list', '--reporter=json'], {encoding:'utf8', maxBuffer:4*1024*1024});
  if (listing.error || listing.status !== 0) throw new Error(listing.error?.message || listing.stderr || 'Playwright listing failed.');
  const count = verify(JSON.parse(listing.stdout));
  console.log(`KeyV ${transport}: ${count} exact smoke cases selected.`);
  if (args.includes('--list')) { CORE.forEach(([f,t]) => console.log(`${f}: ${t}`)); return; }
  const report = resolve(__dirname, '..', 'test-results', transport, 'results.json');
  rmSync(report, {force:true});
  const run = spawnSync(process.execPath, [cli, ...options], {stdio:'inherit'});
  if (run.error || run.status !== 0) throw new Error(run.error?.message || `Playwright smoke failed (${run.status}).`);
  verify(JSON.parse(readFileSync(report, 'utf8')), CORE, true);
  console.log(`KeyV ${transport}: all ${count} smoke cases passed exactly once.`);
}
if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { CORE, collect, verify };
