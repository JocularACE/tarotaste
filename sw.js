'use strict';

var CACHE_NAME = 'tarotaste-v2.2.0';
// 线上首页是 build-pwa.mjs 生成的单文件（CSS/JS 全内联），首屏只需要这一个请求。
// 不要预缓存 './index.html'：Go 静态服务器会把它 301 到 '/'，带重定向的响应会被 WebKit 拒绝。
var PRECACHE_ASSETS = [
  './',
  './manifest.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

function isCacheable(response) {
  return !!response && response.status === 200 && response.type === 'basic';
}

// 读成 ArrayBuffer 再重新包成 Response：去掉 redirected 标记，并剥离可能过期的编码/长度头
function cleanResponse(response) {
  var headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.delete('content-length');
  return response.arrayBuffer().then(function (body) {
    return new Response(body, {
      status: response.status,
      statusText: response.statusText,
      headers: headers
    });
  });
}

function precacheOne(cache, asset) {
  return fetch(new Request(asset, { cache: 'reload' })).then(function (response) {
    if (!isCacheable(response)) {
      throw new Error('precache failed: ' + asset + ' status=' + (response && response.status));
    }
    return cleanResponse(response);
  }).then(function (clean) {
    return cache.put(asset, clean);
  });
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(PRECACHE_ASSETS.map(function (asset) {
        return precacheOne(cache, asset);
      }));
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) {
          return key !== CACHE_NAME;
        }).map(function (oldKey) {
          return caches.delete(oldKey);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.open(CACHE_NAME).then(function (cache) {
        return cache.match('./', { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          return fetch(req).then(function (response) {
            if (!isCacheable(response)) return response;
            return cleanResponse(response).then(function (clean) {
              cache.put('./', clean.clone());
              return clean;
            });
          }).catch(function () {
            return new Response('Offline', {
              status: 503,
              statusText: 'Offline',
              headers: { 'content-type': 'text/plain; charset=utf-8' }
            });
          });
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (response) {
        if (!isCacheable(response)) return response;
        return cleanResponse(response.clone()).then(function (clean) {
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clean);
          });
          return response;
        });
      }).catch(function () {
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
