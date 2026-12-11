/* Service worker SIM-PLHL: cangkang aplikasi tersedia tanpa sinyal. Panggilan ke server (Apps Script) TIDAK pernah disimpan. */
var VERSI = '2.0.26.11.33n-mxiljjog';
var CACHE = 'sim-plhl-' + VERSI;
var INTI = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'config.js'];
var LUAR = ["https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css","https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css","https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap","https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js","https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    var tugas = INTI.map(function (u) { return c.add(u).catch(function () {}); });
    LUAR.forEach(function (u) { tugas.push(fetch(u, { mode: 'no-cors' }).then(function (r) { return c.put(u, r); }).catch(function () {})); });
    return Promise.all(tugas);
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('sim-plhl-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (/(^|\.)script\.google\.com$|googleusercontent\.com$|accounts\.google\.com$/.test(url.hostname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var salin = r.clone();
      caches.open(CACHE).then(function (c) { c.put('index.html', salin); });
      return r;
    }).catch(function () { return caches.match('index.html').then(function (m) { return m || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var jaringan = fetch(req).then(function (r) {
      if (r && (r.ok || r.type === 'opaque')) { var salin = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, salin); }); }
      return r;
    }).catch(function () { return hit; });
    return hit || jaringan;
  }));
});
