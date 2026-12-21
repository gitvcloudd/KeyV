// Union of previously passing failures and nonhistorical observations in 50875499581.
const {spawnSync} = require('node:child_process');
const group = process.env.KEYV_HISTORY_GROUP;
if (group && !/^[1-4]$/.test(group)) throw Error('Invalid diagnostic group');
const titles = group ? require('./p5-history.json').filter((_,i) => i % 4 === Number(group)-1) : [
  "4A: live body replacement with an unchanged sidecar preserves the old marker and requires reopening",
  "4D: 2,400 chapters, virtual TOC, title filter, jump, focus restore, bounded cancel",
  "4D: inspect an NFD match across runs, reflow, restore results and sentence without writing",
  "4E: the copy of a scrolled table preserves its position without cancelling the turn",
  "4G.6: 1,000 indexed rows, keyboard travel and accent-insensitive title filtering",
  "Bảng đọc neo dưới, giữ khổ giấy 1440",
  "Bảng đọc neo dưới, giữ khổ giấy 2560",
  "Cancel a lifted corner without committing another spread",
  "Lật giấy › Hai chiều trên 2 trang",
  "Moving ink is registered to each leaf 1440 head",
  "local structured edition keeps heading text, order and reading position",
  "Điều hướng và tìm kiếm"
];
const mode = process.argv[2];
if (!['file','http'].includes(mode)) throw Error('Expected file or http');
const escaped = titles.map(t => t.replaceAll(' › ', ' ').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const result = spawnSync(process.execPath, [require.resolve('@playwright/test/cli'), 'test',
  '--project=chromium', '--workers=1', '--grep', '(?:' + escaped.join('|') + ')$', ...process.argv.slice(3)],
  {stdio:'inherit', env:{...process.env, KEYV_TEST_TRANSPORT:mode}});
if (result.error) throw result.error;
if (!process.argv.includes('--list')) {
  const {collect} = require('../../scripts/ci-report.cjs');
  const rows = collect(require('../../test-results/' + mode + '/results.json'));
  require('node:assert/strict').deepEqual(rows.map(r => r.title).sort(), [...titles].sort());
  if (rows.some(r => r.status !== 'expected' || r.attempts.length !== 1 || r.attempts[0].status !== 'passed')) process.exitCode = 1;
}
if (result.status !== 0) process.exitCode = result.status || 1;
