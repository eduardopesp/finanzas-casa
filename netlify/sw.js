// Sistema Financiero Familiar (diseño sencillo) · caché sin conexión y avisos en el móvil
// La app (HTML) va "red primero": si hay conexión siempre carga la última versión publicada
// y si no, la última que se descargó. Las fuentes van "caché primero".
// Los datos NO están aquí: viven en el almacenamiento del navegador (localStorage).
const CACHE = 'sff-sencillo-12';
const APP = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // solo las fuentes van a la caché; el asistente (generativelanguage.googleapis.com) va siempre a la red
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); return res; })));
    return;
  }
  if (url.origin !== location.origin) return;
  // el servidor de avisos nunca se guarda en la caché
  if (url.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return res; })
    .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))));
});

/* ---------- avisos (push) ---------- */
// iOS exige enseñar siempre una notificación por cada aviso recibido
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Finanzas', body: e.data ? e.data.text() : '' }; }
  const tareas = [
    self.registration.showNotification(d.title || 'Finanzas', { body: d.body || '', tag: d.tag || undefined, icon: './icon-192.png', badge: './icon-192.png', data: { url: d.url || './#hoy' } }),
    // si la app está abierta, que mire otra vez lo pendiente
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => cs.forEach((c) => c.postMessage({ tipo: 'aviso', tag: d.tag }))),
  ];
  if (typeof d.badge === 'number' && self.navigator && self.navigator.setAppBadge) {
    tareas.push((d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {}));
  }
  e.waitUntil(Promise.all(tareas));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#hoy', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    if (c) return c.focus().then((w) => (w && w.navigate ? w.navigate(url) : w)).catch(() => self.clients.openWindow(url));
    return self.clients.openWindow(url);
  }));
});
