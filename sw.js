// sw.js (im Root von bernhardmuehlhaus/WaldFit)
const CACHE_NAME = "waldfit-v2";

const STATION_ICONS = Array.from({ length: 15 }, (_, i) => {
  const num = String(i + 1).padStart(2, "0");
  return `./assets/stations/station-${num}.svg`;
});

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./parcours_15.json",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  ...STATION_ICONS
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigation (HTML): erst Netzwerk, bei Offline-Betrieb Fallback auf gecachte index.html
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html").then((cached) => cached || caches.match("./")))
    );
    return;
  }

  // Statische Assets (Manifest, PNGs, SVGs, JSON): Cache-first mit Hintergrund-Update
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
