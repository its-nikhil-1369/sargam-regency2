const CACHE_NAME = 'hotel-sargam-v2';
const ASSETS = [
    './',
    './index.html',
    './about.html',
    './rooms.html',
    './room-deluxe.html',
    './dining.html',
    './experiences.html',
    './amenities.html',
    './gallery.html',
    './virtual-tour.html',
    './contact.html',
    './booking.html',
    './src/style.css',
    './src/main.js',
    './src/features.js',
    './src/data.js',
    './manifest.json',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/css/all.min.css',
    'https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css',
    'https://cdn.jsdelivr.net/npm/flatpickr'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
    );
});

self.addEventListener('fetch', (e) => {
    e.respondWith(
        caches.match(e.request).then((response) => response || fetch(e.request))
    );
});
