const CACHE_NAME = 'gym-app-v6';
const urlsToCache = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/components/GAIntroSplash.js',
  './js/services/DataStore.js',
  './js/services/ProgressStore.js',
  './js/views/HomeView.js',
  './js/views/WorkoutView.js',
  './js/views/SettingsView.js',
  './data/treinos.json',
  './site.webmanifest',
  './img/icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/icon-maskable-512.png',
  './img/zones/costas-biceps.svg',
  './img/zones/peito-triceps.svg',
  './img/zones/ombros-pernas.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});
