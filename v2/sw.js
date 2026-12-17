/* ============================================================
   وِرد — عامل الخدمة (service worker)
   أحمد شريف — Ahmed Sherif
   ------------------------------------------------------------
   بيخزّن القشرة والخطوط والملفات الثابتة، فالزيارة التانية
   بتفتح فورًا من غير نت تقريبًا. الـHTML بنجيبه من الشبكة
   الأول (عشان أي تحديث يظهر)، ولو النت قطع بنرجع للكاش.
   ملفات المصحف الكبيرة بتتخزّن بس لما حد يفتحها.
   ============================================================ */
'use strict';

var VERSION = 'wird-v2-3';
var SHELL = [
  'index.html',
  'css/shell.css',
  'css/tokens.css',
  'css/base.css',
  'css/pages/landing.css',
  'assets/fonts/amiri-quran-2.woff2',
  'assets/favicon.svg',
  'js/data/model.js',
  'js/router.js',
  'js/firebase.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return cache.addAll(SHELL.map(function (url) { return new Request(url, { cache: 'reload' }); }));
    }).catch(function () {}).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;

  if (req.method !== 'GET') { return; }

  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin !== self.location.origin) { return; }

  /* صفحات HTML: الشبكة الأول وبعدين الكاش */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); }).catch(function () {});
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('index.html'); });
      })
    );
    return;
  }

  /* الباقي: الكاش الأول مع تحديث في الخلفية */
  event.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () { return hit; });

      return hit || net;
    })
  );
});
