/* Держит копию приложения в телефоне, чтобы оно открывалось без интернета.
   Цитаты здесь не хранятся, обновление приложения их не трогает. */
var CACHE = 'citaty-app';
var FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || r.url.indexOf(self.registration.scope) !== 0) return;
  var key = r.mode === 'navigate' ? self.registration.scope : r.url;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = fetch(key, { cache: 'no-cache' }).then(function (res) {
        if (res.ok) return c.put(key, res.clone()).then(function () { return res; });
        return res;
      });
      if (!hit) return net;
      e.waitUntil(net.catch(function () {}));
      return hit;
    });
  }));
});
