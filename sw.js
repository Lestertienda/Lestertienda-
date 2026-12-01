/* Lester Tienda - Service Worker
   Siempre pide primero la versión NUEVA a internet; solo usa la copia
   guardada si no hay conexión o la red tarda mucho.
   No hace falta editar este archivo cuando actualices la página. */
const CACHE = 'lt-cache';
const SCOPE = self.registration.scope;
const PRECACHE = ['manifest.json', 'icon-192.png', 'icon-512.png'].map(p => new URL(p, SCOPE).href);
const ESPERA = 7000; // ms antes de usar la copia guardada

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    PRECACHE.map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r))))));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function conTiempo(req) {
  return new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('lento')), ESPERA);
    fetch(req, { cache: 'no-cache' }).then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); });
  });
}

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;           // el Worker/API no se toca
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await conTiempo(r);
      if (res && res.ok) c.put(r, res.clone());
      return res;
    } catch (_) {
      const hit = await c.match(r, { ignoreSearch: r.mode === 'navigate' })
        || (r.mode === 'navigate' ? await c.match(new URL('index.html', SCOPE).href) : null);
      return hit || Response.error();
    }
  })());
});

self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || 'Lester Tienda', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: { url: d.url || './index.html' }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(u);
  }));
});
