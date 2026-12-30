'use strict';

var CACHE_NAME = 'tarotaste-v2.1.0';
var PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './src/styles.css',
  './src/rng.js',
  './src/cards-data.js',
  './src/cat-assets.js',
  './src/card-art.js',
  './src/spreads.js',
  './src/app.js',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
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

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      if (cached) {
        return cached;
      }
      if (req.mode === 'navigate') {
        return caches.match('./index.html', { ignoreSearch: true }).then(function (indexCached) {
          if (indexCached) return indexCached;
          return caches.match('./', { ignoreSearch: true }).then(function (rootCached) {
            if (rootCached) return rootCached;
            return fetch(req).then(function (response) {
              if (response && response.status === 200 && response.type === 'basic') {
                var clone = response.clone();
                caches.open(CACHE_NAME).then(function (cache) {
                  cache.put(req, clone);
                });
              }
              return response;
            }).catch(function () {
              return new Response('Offline', { status: 503, statusText: 'Offline' });
            });
          });
        });
      }
      return fetch(req).then(function (response) {
        if (response && response.status === 200 && response.type === 'basic') {
          var clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clone);
          });
        }
        return response;
      }).catch(function () {
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
