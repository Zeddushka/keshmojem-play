'use strict';

const scope = self.registration.scope;
const prefix = 'keshmojem:' + encodeURIComponent(scope) + ':';
const cacheName = prefix + '26fb2de6881d7025';
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(file => new URL(file, scope).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // addAll commits the whole set together. A failed download keeps the old worker active.
    await cache.addAll(files.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    // The running game is self-contained. Only future navigations use the new HTML.
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === scope ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.match(key, {cacheName}).then(hit => hit || fetch(request)));
});
