// Run after the double-click preview has been inlined. Only the web entry
// gets a manifest, registration marker and external icons.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] || fileURLToPath(new URL('../dist/', import.meta.url)));
const load = url => readFile(resolve(dist, url.slice(1)));
const hash = input => createHash('sha256').update(input);
const integrity = input => 'sha256-' + hash(input).digest('base64');
const template = await readFile(new URL('./service-worker.js', import.meta.url), 'utf8');
const original = (await load('/index.html')).toString().replace(/<!-- keyv:pwa -->[\s\S]*?<!-- \/keyv:pwa -->\s*/, '');
const head = `<!-- keyv:pwa -->
    <meta name="keyv-shell" content="__BUILD__">
    <meta name="theme-color" content="#141E30">
    <link rel="manifest" href="/manifest.webmanifest">
    <link rel="icon" type="image/png" href="/icons/keyv-192.png">
    <link rel="apple-touch-icon" href="/icons/keyv-192.png">
    <!-- /keyv:pwa -->
  `;
const entry = original.replace('</head>', head + '</head>');
if (!entry.includes('content="__BUILD__"')) throw new Error('Invalid KeyV entry');

// An allowlist, not a directory scan. Never ship a stray JSON, book, private
// test file or the large standalone preview as an offline resource.
const urls = new Set(['/manifest.webmanifest', '/icons/keyv-192.png', '/icons/keyv-512.png']);
const links = [...original.matchAll(/(?:href|src)="(\/assets\/[\w.-]+\.(?:js|css))"/g)].map(match => match[1]);
if (!links.some(url => url.endsWith('.js')) || !links.some(url => url.endsWith('.css'))) {
  throw new Error('Expected the built JS and CSS links in dist/index.html');
}
for (const url of links) {
  urls.add(url);
  if (url.endsWith('.css')) {
    const css = (await load(url)).toString();
    for (const [,font] of css.matchAll(/url\(["']?(\/assets\/[\w.-]+\.woff2?)["']?\)/g)) urls.add(font);
  }
}

const assets = {};
for (const url of [...urls].sort()) assets[url] = integrity(await load(url));
const build = hash(JSON.stringify([template, entry, assets])).digest('hex').slice(0, 24);
const html = entry.replace('__BUILD__', build);
assets['/index.html'] = integrity(html);
const prelude = `const BUILD = ${JSON.stringify(build)};\nconst ASSETS = ${JSON.stringify(assets, null, 2)};\n`;
await writeFile(resolve(dist, 'index.html'), html);
await writeFile(resolve(dist, 'sw.js'), prelude + template);
console.log(`KeyV shell ${build}: ${Object.keys(assets).length} verified assets`);
