// Keeps the app on the device so it opens with no internet. Invoices are not stored here.
// It opens the saved copy at once and fetches any newer version for next time.
const CACHE = 'nicks-invoices-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// only this app's old copies: a GitHub address can be shared with other sites of yours
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('nicks-invoices-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const newer = caches.open(CACHE).then(async c => {
    const r = await fetch(e.request.url, { cache: 'no-cache' });
    if (r.ok) await c.put(e.request.url, r.clone());
    return r;
  });
  e.waitUntil(newer.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || newer));
});
