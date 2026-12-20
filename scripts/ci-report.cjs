const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const baseline = require('../review/testing/regression-baseline.json');
const quote = value => String(value).replace(/[\r\n|]/g, ' ').replace(/`/g, "'");
function collect(report) {
  const rows = [];
  function walk(suite, parents = []) {
    const titles = suite.title === suite.file ? parents : [...parents, suite.title].filter(Boolean);
    for (const spec of suite.specs || []) for (const test of spec.tests || []) {
      rows.push({file:spec.file, title:[...titles,spec.title].join(' › '), status:test.status,
        expectedStatus:test.expectedStatus, attempts:test.results || []});
    }
    for(const child of suite.suites || []) walk(child,titles);
  }
  for(const suite of report.suites || []) walk(suite);
  return rows;
}
function summarize(report, known) {
  const rows=collect(report);
  const knownKeys=new Set(known.map(r=>`${r.file}\u0000${r.title}`));
  const failed=rows.filter(r=>r.status==='unexpected'||r.status==='flaky'||r.expectedStatus!=='passed'||r.attempts.some(a=>a.status==='failed'||a.status==='timedOut'||a.status==='interrupted'));
  const unseen=failed.filter(r=>!knownKeys.has(`${r.file}\u0000${r.title}`));
  return {total:rows.length,stats:report.stats||{},failed,unseen,errors:report.errors||[]};
}
function main() {
  const lines=['## KeyV test evidence', '', `SHA: ${process.env.GITHUB_SHA || 'local'}. Historical comparison: ${baseline.sourceCommit.slice(0,7)} / run ${baseline.sourceRun}. **Known does not mean accepted.**`, '',
    '| Transport | Listed | Expected | Unexpected | Flaky | Skipped | Not in historical failure list |', '|---|---:|---:|---:|---:|---:|---:|'];
  const details=[];
  for(const transport of ['file','http']) {
    const file=path.join(root,'test-results',transport,'results.json');
    if(!fs.existsSync(file)) {lines.push(`| ${transport} | No report | ? | ? | ? | ? | ? |`);continue;}
    const s=summarize(JSON.parse(fs.readFileSync(file,'utf8')),baseline[transport]);
    const {expected='?',unexpected='?',flaky='?',skipped='?'}=s.stats;
    lines.push(`| ${transport} | ${s.total} | ${expected} | ${unexpected} | ${flaky} | ${skipped} | ${s.unseen.length} |`);
    if(s.errors.length) details.push(`- ${transport}: ${s.errors.length} runner error(s); consult logs.`);
    const novel=new Set(s.unseen);
    for(const r of s.failed) details.push(`- ${transport} · ${novel.has(r)?'NEW OBSERVATION':'HISTORICAL'} · ${quote(r.file)} · ${quote(r.title)} (${quote(r.status)})`);
  }
  lines.push('',...details,'','Only the actual test exit statuses determine CI success. Skipped/missing reports are not passes.');
  const text=lines.join('\n')+'\n';
  if(process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,text);
  console.log(text);
}
if(require.main===module) main();
module.exports={collect,summarize};
