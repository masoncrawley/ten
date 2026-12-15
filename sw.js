// Keeps a full copy of the app on the phone. Raise VERSION whenever any file changes.
const VERSION = 'ten-3';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/art.js', 'js/books.js', 'js/cards.js', 'js/deeper.js', 'js/lessons.js', 'js/logic.js', 'js/store.js', 'js/weekly-rules.js',
  'fonts/familjen-grotesk-latin.woff2', 'fonts/familjen-grotesk-latin-ext.woff2', 'fonts/literata-latin.woff2', 'fonts/literata-latin-ext.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

// Replace the old copy, then reload any open screen still showing it, so an update appears on the first open.
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('ten-') && k !== VERSION);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  if (!old.length) return;
  // Not awaited: the reload itself waits for this step to finish.
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.url.endsWith('/weekly.json')) return; // the app keeps its own copy and always asks for a fresh one
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
