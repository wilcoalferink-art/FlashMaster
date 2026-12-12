const CACHE = 'flashmaster-offline-v5';

const FILES = [
    './',
    './index.html',
    './style.css',
    './app.js',
    './woordenschieter.js',
    './manifest.webmanifest',
    './icon-192.png',
    './icon-512.png'
];

// Nieuwe versie installeren
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE)
            .then(cache => cache.addAll(FILES))
            .then(() => self.skipWaiting())
    );
});

// Oude caches verwijderen
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key =>
                        key.startsWith('flashmaster-offline-') &&
                        key !== CACHE
                    )
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Online eerst de nieuwste versie ophalen
self.addEventListener('fetch', event => {

    if (event.request.method !== 'GET') {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(response => {

                if (
                    response.ok &&
                    new URL(event.request.url).origin === self.location.origin
                ) {
                    const copy = response.clone();

                    event.waitUntil(
                        caches.open(CACHE).then(cache =>
                            cache.put(event.request, copy)
                        )
                    );
                }

                return response;
            })
            .catch(() => caches.match(event.request))
    );
});
