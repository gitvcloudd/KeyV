// Intake-only fingerprint check. After intentional product changes, this
// remains a historical R4 baseline, not a test that forbids development.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const manifestPath = path.join(root, 'review/cloud/R4_SOURCE_SHA256.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const binary = file => /\.(png|jpg|jpeg|woff2?)$/.test(file);
function hash(file, normalize) {
  let data = fs.readFileSync(path.join(root, file));
  if (normalize) data = Buffer.from(data.toString('utf8').replace(/\r\n/g, '\n'));
  return crypto.createHash('sha256').update(data).digest('hex');
}
if (process.argv.includes('--write-lf-fingerprints')) {
  for (const file of manifest.files) {
    if (!binary(file.path)) file.gitLfSha256 = hash(file.path, true);
  }
  manifest.runtimeFiles = ['index.html', 'package.json', 'package-lock.json',
    'tsconfig.json', 'vite.config.ts', 'vercel.json', 'KeyV-Phien-4-R4.html']
    .map(file => ({ path: file, gitLfSha256: hash(file, true) }));
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
for (const file of [...manifest.files, ...manifest.runtimeFiles]) {
  const expected = binary(file.path) ? file.sha256 : file.gitLfSha256;
  if (hash(file.path, !binary(file.path)) !== expected) throw Error('Changed: ' + file.path);
}
for (const file of manifest.handoffOverrides) {
  if (hash(file.path, true) !== file.sha256) throw Error('Changed handoff config: ' + file.path);
}
console.log('R4 baseline verified: ' + manifest.files.length + ' source/test/public/script files, '
  + manifest.runtimeFiles.length + ' runtime files; LF-normalized text, original binary bytes.');
