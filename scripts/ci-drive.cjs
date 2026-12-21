/* KeyV opt-in private Google Drive evidence uploader. Only CI-generated evidence. */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');

const CHUNK = 3 * 1024 * 1024;
const MAX = 24 * 1024 * 1024;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const endpoint = value => {
  const url = new URL(value);
  if (url.origin !== 'https://script.google.com' ||
      !/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) ||
      url.search || url.hash || url.username || url.password) {
    throw new Error('Invalid Apps Script deployment URL');
  }
  return url;
};
const responseUrl = value => {
  const url = new URL(value);
  if (url.origin !== 'https://script.googleusercontent.com' ||
      url.username || url.password) throw new Error('Unexpected Apps Script redirect');
  return url;
};
const validFilename = name => /^[a-zA-Z0-9_.-]{1,150}$/.test(name);
function context(env) {
  const run = env.GITHUB_RUN_ID + '-' + env.GITHUB_RUN_ATTEMPT;
  const prefix = env.KEYV_EVIDENCE_PREFIX;
  if (!/^[0-9]{1,25}-[0-9]{1,5}$/.test(run) ||
      !/^(quick|full-shard-[1-4])$/.test(prefix) ||
      !/^[a-f0-9]{40}$/.test(env.GITHUB_SHA || '')) {
    throw new Error('Invalid CI identity');
  }
  if (!env.KEYV_DRIVE_TOKEN) throw new Error('Drive token unavailable');
  return {url:endpoint(env.KEYV_DRIVE_URL), token:env.KEYV_DRIVE_TOKEN,
    run, prefix:prefix + '-' + env.GITHUB_SHA.slice(0,12), sha:env.GITHUB_SHA};
}
async function post(ctx, name, bytes, token=ctx.token, fetcher=fetch) {
  if (!validFilename(name) || bytes.length > CHUNK) throw new Error('Invalid upload payload');
  const signal = AbortSignal.timeout(45000);
  let res = await fetcher(ctx.url, {
    method:'POST', redirect:'manual', signal,
    headers:{'content-type':'application/json'},
    body:JSON.stringify({token, run:ctx.run, name, content:bytes.toString('base64')}),
  });
  // Never forward the POST body or token to another origin.
  if ([301,302,303].includes(res.status)) {
    const url = responseUrl(res.headers.get('location'));
    res = await fetcher(url, {method:'GET', redirect:'error', signal});
  }
  if (!res.ok) throw new Error('Drive HTTP request failed');
  let data;
  try { data = await res.json(); } catch { throw new Error('Drive response was not JSON'); }
  return data;
}
function receipt(data, name, bytes) {
  if (!data || data.ok !== true || data.name !== name || data.size !== bytes.length ||
      typeof data.id !== 'string' || !/^[A-Za-z0-9_-]+$/.test(data.id)) {
    throw new Error('Drive upload receipt invalid or rejected');
  }
  // Build a private file link from the ID; never echo arbitrary response text.
  return {name,bytes:bytes.length,sha256:hash(bytes),id:data.id,
    url:'https://drive.google.com/open?id='+data.id};
}
async function upload(ctx,name,bytes) {
  return receipt(await post(ctx,name,bytes),name,bytes);
}
function summary(lines) {
  const message=lines.join('\n')+'\n';
  console.log(message);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,message);
}
async function probe(ctx) {
  const name=ctx.prefix+'-probe.txt';
  const bytes=Buffer.from('KeyV CI storage probe\nSHA '+ctx.sha+'\nRun '+ctx.run+'\n');
  const rejected=await post(ctx,name,bytes,'invalid-keyv-probe-token');
  if (!rejected || rejected.ok !== false || rejected.error !== 'Unauthorized') {
    throw new Error('Endpoint did not reject an invalid token');
  }
  const file=await upload(ctx,name,bytes);
  summary(['### Google Drive connection: PASS', 'Invalid token rejected; authorized upload accepted.',
    '- ['+file.name+']('+file.url+') ('+file.bytes+' bytes, SHA-256 '+file.sha256+')']);
}
function chunks(bytes) {
  const parts=[];
  for (let i=0;i<bytes.length;i+=CHUNK) parts.push(bytes.subarray(i,i+CHUNK));
  return parts;
}
// Keep text diagnostics and a bounded selection of screenshots when traces exceed quota.
function pack(roots,archive,max=MAX){
  const create=files=>execFileSync('tar',['-czf',archive,'--',...files],{stdio:'ignore',timeout:60000});
  create(roots);
  const originalBytes=fs.statSync(archive).size;
  if(originalBytes<=max)return {partial:false,originalBytes};
  const candidates=[];
  function scan(dir){
    for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
      const file=path.join(dir,entry.name);
      if(entry.isDirectory())scan(file);
      else if(entry.isFile()&&/\.(json|md|txt|png)$/i.test(file))
        candidates.push({file,size:fs.statSync(file).size,rank:/\.png$/i.test(file)?(/shelf|p5/i.test(file)?1:2):0});
    }
  }
  roots.forEach(scan);
  candidates.sort((a,b)=>a.rank-b.rank||a.size-b.size||a.file.localeCompare(b.file));
  const selected=[];
  let budget=Math.floor(max*0.85);
  for(const {file,size} of candidates){
    const cost=size+1024+Buffer.byteLength(file);
    if(cost>budget||selected.length>=400||file.length>512)continue;
    selected.push(file);budget-=cost;
  }
  if(!selected.length)throw new Error('No diagnostics fit Drive limit');
  create(selected);
  if(fs.statSync(archive).size>max)throw new Error('Compact evidence exceeds Drive limit');
  return {partial:true,originalBytes,selectedCount:selected.length};
}
async function evidence(ctx) {
  const roots=['test-results','playwright-report'].filter(p=>fs.existsSync(p) && fs.lstatSync(p).isDirectory());
  if (!roots.length) {
    summary(['### Google Drive evidence: no generated reports']);
    return;
  }
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'keyv-drive-'));
  try {
    const archive=path.join(tmp,'evidence.tar.gz');
    const coverage=pack(roots,archive);
    if(coverage.partial)console.log('::warning::Partial evidence only. Traces and large reports omitted. See workflow logs.');
    const bytes=fs.readFileSync(archive);
    const base=ctx.prefix+'-evidence.tar.gz';
    const parts=[];
    for (const [i,part] of chunks(bytes).entries()) {
      parts.push(await upload(ctx,base+'.part'+String(i+1).padStart(2,'0'),part));
    }
    const manifest={version:1,coverage,commit:ctx.sha,run:ctx.run,archive:base,
      bytes:bytes.length,sha256:hash(bytes),parts};
    const file=await upload(ctx,ctx.prefix+'-manifest.json',Buffer.from(JSON.stringify(manifest,null,2)+'\n'));
    summary([coverage.partial?'### Google Drive evidence: partial diagnostics only':'### Google Drive evidence: saved', '- [Manifest]('+file.url+')',
      '- '+parts.length+' part(s), '+bytes.length+' compressed bytes.',
      '- Download parts in manifest order, concatenate, verify SHA-256 and extract tar.gz.',
      ...parts.map(p=>'- ['+p.name+']('+p.url+')')]);
  } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
}
async function main() {
  const mode=process.argv[2];
  if (!['probe','evidence'].includes(mode)) throw new Error('Invalid mode');
  const ctx=context(process.env);
  if (mode==='probe') await probe(ctx); else await evidence(ctx);
}
if (require.main===module) main().catch(err=>{
  // Only our fixed diagnostics, never arbitrary fetch errors which might contain secret URLs.
  summary(['### Google Drive storage: unavailable','Evidence upload did not complete. See fallback storage step; test exit statuses remain authoritative.']);
  process.exitCode=1;
});
module.exports={pack,endpoint,responseUrl,context,validFilename,post,receipt,chunks,hash,CHUNK,MAX};
