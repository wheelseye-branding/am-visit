/* AMM Tracker: lets Chrome install the app. Only this page's own files are kept, Apps Script calls are never touched. */
var CACHE = 'amm-tracker-v1';
var FILES = ['/am-visit/', '/am-visit/index.html', '/am-visit/admin/', '/am-visit/admin/index.html', '/am-visit/logoblack.webp',
  '/am-visit/icon-192.png', '/am-visit/icon-512.png', '/am-visit/manifest.json', '/am-visit/admin/manifest.json'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.indexOf('/am-visit/') !== 0) return;
  // always try the network first (newest page), the saved copy only when offline
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('/am-visit/index.html'); });
  }));
});
