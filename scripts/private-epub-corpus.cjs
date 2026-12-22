const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
function load() {
  const manifestPath = process.env.KEYV_PRIVATE_CORPUS_MANIFEST;
  assert(manifestPath, 'Set KEYV_PRIVATE_CORPUS_MANIFEST to the private oracle file');
  const file = fs.realpathSync(manifestPath), root = path.dirname(file);
  const repo = fs.realpathSync(path.resolve(__dirname,'..'));
  assert(root !== repo && !root.startsWith(repo+path.sep), 'Private corpus must stay outside the repository');
  const samples = JSON.parse(fs.readFileSync(file,'utf8'));
  assert(Array.isArray(samples) && samples.length > 0, 'Empty private corpus');
  return samples.map((s,i) => {
    const alias = 'sample-'+String(i+1).padStart(2,'0');
    assert(typeof s.file==='string' && s.file===path.basename(s.file) && /\.epub$/i.test(s.file), alias+': invalid source filename');
    const source=fs.realpathSync(path.join(root,s.file));
    assert(path.dirname(source)===root, alias+': source escaped corpus directory');
    const buffer=fs.readFileSync(source);
    assert(sha(buffer)===s.sha256, alias+': source SHA-256 differs');
    assert(Number.isInteger(s.spineCount) && s.spineCount>0 &&
      Number.isInteger(s.chapterIndex) && s.chapterIndex>0 && s.chapterIndex<=s.spineCount &&
      typeof s.marker==='string' && s.marker.length>=20, alias+': invalid oracle');
    assert(Array.isArray(s.sectionMarkers) && s.sectionMarkers.length===s.spineCount &&
      s.sectionMarkers.every(pair=>Array.isArray(pair) && [0,2].includes(pair.length) &&
        pair.every(t=>typeof t==='string' && t.length>30 && Array.from(t).length<=60)),
      alias+': regenerate the local oracle with section markers');
    return {...s,alias,buffer};
  });
}
async function archiveCheck(samples) {
  const {openEpubArchive}=require('../tests/loadTs.cjs')()('src/engine/epubArchive.ts');
  for (const s of samples) {
    const archive=openEpubArchive(s.buffer);
    assert(archive.names.length===Object.keys(s.entries).length, s.alias+': archive entry count differs');
    for (const name of archive.names)
      assert(sha(await archive.read(name))===s.entries[name], s.alias+': archive entry bytes differ');
    console.log(s.alias+': '+archive.names.length+' entries match independent SHA-256 oracle');
  }
}
if (require.main===module) Promise.resolve().then(()=>archiveCheck(load())).catch(e=>{
  console.error('Private archive check failed:',e.message);process.exitCode=1;
});
module.exports={load,archiveCheck};
