/* DukaanBuddy service worker: app shell is cached so the app opens offline.
   Customer data is in localStorage and is never touched here.
   Bump CACHE_VERSION whenever any file below changes. */
const CACHE_VERSION = 'dukaanbuddy-v3';
const SHELL = [
    './',
    'assistant.html',
    'dashboard.html',
    'purchase.html',
    'style.css',
    'script.js',
    'manifest.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/maskable-512.png',
    'icons/apple-touch-icon.png',
    'icons/favicon-32.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL)));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

// Network-first (so updates arrive when online), fall back to cache (so it works offline).
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res.ok) {
                    const copy = res.clone();
                    caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
                }
                return res;
            })
            .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('assistant.html')))
    );
});
