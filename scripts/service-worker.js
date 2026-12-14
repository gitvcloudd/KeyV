// BUILD and ASSETS are generated together in build-pwa.mjs. Keep /sw.js
// stable. Different shell bytes always install into distinct caches.
const CACHE = 'keyv-shell-v1-' + BUILD;
const types = {
  js: ['application/javascript', 'text/javascript'],
  css: ['text/css'],
  html: ['text/html'],
  png: ['image/png'],
  webmanifest: ['application/manifest+json', 'application/json'],
  woff: ['font/woff', 'application/font-woff', 'application/octet-stream'],
  woff2: ['font/woff2', 'application/font-woff2', 'application/octet-stream']
};

function shellRequest(path) {
  return new Request(path, {
    cache: 'no-store', credentials: 'omit', mode: 'same-origin',
    redirect: 'error', integrity: ASSETS[path]
  });
}

function validType(path, response) {
  const mime = response?.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  return response?.status === 200 && types[path.split('.').pop()]?.includes(mime);
}

async function install() {
  const cache = await caches.open(CACHE);
  try {
    // addAll is a single cache batch. SRI rejects even a 200 response if a
    // host provides a fallback page, truncated body or a different build.
    const paths = Object.keys(ASSETS);
    await cache.addAll(paths.map(shellRequest));
    for (const path of paths) {
      const asset = await cache.match(path, { ignoreVary: true });
      if (!validType(path, asset)) throw new Error('Invalid shell response: ' + path);
    }
  } catch (error) {
    await caches.delete(CACHE);
    throw error;
  }
}

self.addEventListener('install', event => event.waitUntil(install()));

// No skipWaiting. Existing readers keep the exact code that opened their
// book until all their windows close. Only remove our retired shell caches.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const retired = (await caches.keys()).filter(key =>
      /^keyv-shell-v1-[a-f0-9]{24}$/.test(key) && key !== CACHE);
    await Promise.allSettled(retired.map(key => caches.delete(key)));
  })());
});

async function fromShell(path) {
  const cached = await caches.match(path, { cacheName: CACHE, ignoreVary: true });
  if (cached) return cached;
  // Partial eviction: accept only this build's bytes, never another
  // generation's script or an HTML fallback disguised as a missing asset.
  const response = await fetch(shellRequest(path));
  if (!validType(path, response)) return Response.error();
  try {
    const cache = await caches.open(CACHE);
    await cache.put(path, response.clone());
  } catch { /* Quota must not block an otherwise usable online response. */ }
  return response;
}

const entryPath = url => url.origin === self.location.origin &&
  (url.pathname === '/' || url.pathname === '/index.html');
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && entryPath(url)) {
    event.respondWith(fromShell('/index.html'));
  } else if (url.origin === self.location.origin && !url.search &&
    Object.prototype.hasOwnProperty.call(ASSETS, url.pathname)) {
    event.respondWith(fromShell(url.pathname));
  }
});

// An idle tab must not suggest closing another tab mid-read or mid-save.
// Ask all clients, including the first unclaimed page. No reply => no advice.
// The browser's normal lifecycle, not this readiness check, gates activation.
function readyToClose(client) {
  return new Promise(resolve => {
    const { port1, port2 } = new MessageChannel();
    const stop = ready => {
      clearTimeout(timer);
      port1.close();
      resolve(ready);
    };
    const timer = setTimeout(() => stop(false), 2000);
    port1.onmessage = event => stop(event.data === true);
    client.postMessage('keyv:can-close', [port2]);
  });
}

let generation = 0;
async function checkWindows(busy) {
  const check = ++generation;
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const tabs = windows.filter(client => entryPath(new URL(client.url)));
  const ready = !busy && (await Promise.all(tabs.map(readyToClose))).every(Boolean);
  if (check !== generation) return;
  for (const tab of tabs) tab.postMessage({ type: 'keyv:update', ready, build: BUILD });
}
self.addEventListener('message', event => {
  if (event.data === 'keyv:busy' || event.data === 'keyv:check-update') {
    event.waitUntil(checkWindows(event.data === 'keyv:busy'));
  }
});
