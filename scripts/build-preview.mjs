import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const home = process.argv.includes('--home');
const trial = process.argv.includes('--shelf');
const dist = path.join(root, home ? 'dist-home' : trial ? 'dist-shelf' : 'dist');
let html = await readFile(path.join(dist, 'index.html'), 'utf8');
const localAsset = url => {
  const target = path.resolve(dist, url.replace(/^\/+/, ''));
  if (!target.startsWith(dist + path.sep)) throw new Error(`Invalid asset path: ${url}`);
  return target;
};
const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g)];
const styles = [...html.matchAll(/<link\b[^>]*\bhref="([^"]+)"[^>]*>/g)]
  .filter(match => /^\/?assets\/.+\.css$/.test(match[1]));
if (scripts.length !== 1 || styles.length !== 1) throw new Error('Expected one bundled JS and CSS asset; review preview packaging.');
const js = await readFile(localAsset(scripts[0][1]), 'utf8');
let css = await readFile(localAsset(styles[0][1]), 'utf8');
for (const [,url] of [...css.matchAll(/url\(["']?(\/assets\/[^"')]+\.woff2?)["']?\)/g)]) {
  if (!css.includes(url)) continue;
  const font = await readFile(localAsset(url));
  css = css.replaceAll(url, 'data:font/'+path.extname(url).slice(1)+';base64,'+font.toString('base64'));
}
const { dependencies } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const fontLicenses = path.join(dist, 'font-licenses');
await mkdir(fontLicenses, { recursive: true });
for (const dependency of Object.keys(dependencies).filter(name => name.startsWith('@fontsource/'))) {
  const name = dependency.split('/')[1];
  const license = await readFile(path.join(root,'node_modules','@fontsource',name,'LICENSE'),'utf8');
  await writeFile(path.join(fontLicenses, name + '-OFL.txt'), license, 'utf8');
  html = html.replace('</head>', () => '<!-- '+name+'\n'+license+' -->\n</head>');
}
// Keep deployment index.html intact; this artifact has no local module fetch.
html = html.replace(scripts[0][0], '').replace(styles[0][0], () => `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`);
html = html.replace('</body>', () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
const filename = home ? 'KeyV_Anh_Sang.html' : trial ? 'KeyV_Ke_Sach_AB.html' : 'KeyV-preview.html';
html = html.replace('</title>', home ? ' · Kệ sách</title>' : trial ? ' · Kệ sách A/B</title>' : ' · Bản xem trực tiếp</title>');
await writeFile(path.join(dist, filename), html, 'utf8');
console.log('Created '+path.join(dist, filename)+' (offline fonts).');
