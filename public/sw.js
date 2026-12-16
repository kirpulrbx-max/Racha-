// Offline cache: network first for the page, cache first for files with hashed names.
const CACHE = 'racha-v4';
self.addEventListener('install', (e) => {
  // cache the page plus every file it links (hashed JS/CSS, fonts, icons)
  e.waitUntil(
    caches.open(CACHE).then(async (c) => {
      const html = await (await fetch('./index.html', { cache: 'reload' })).text();
      const refs = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
      await c.addAll(['./', './index.html', ...new Set(refs)]);
    }),
  );
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => { caches.open(CACHE).then((c) => c.put('./index.html', r.clone())); return r; }).catch(() => caches.match('./index.html', { ignoreVary: true })));
    return;
  }
  const path = new URL(req.url).pathname;
  // hashed bundles and fonts never change: cache first
  if (/\/(assets|fonts)\//.test(path)) {
    e.respondWith(caches.match(req, { ignoreVary: true }).then((hit) => hit || fetch(req).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone())); return r; })));
    return;
  }
  // icons, manifest and everything else: network first, cache only when offline
  e.respondWith(fetch(req).then((r) => { if (r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone())); return r; }).catch(() => caches.match(req, { ignoreVary: true, ignoreSearch: true })));
});

// Reminders sent by the GitHub Action
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Racha', { body: d.body || '', icon: './icon-192.png', badge: './icon-192.png', data: { h: d.h } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL('./' + (e.notification.data && e.notification.data.h ? `?h=${e.notification.data.h}` : ''), self.registration.scope).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
      for (const c of cs) if ('navigate' in c) return c.navigate(url).then((w) => w && w.focus());
      return self.clients.openWindow(url);
    }),
  );
});
