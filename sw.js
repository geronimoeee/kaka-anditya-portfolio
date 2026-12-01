/* sw.js — network first: visitors always get the newest deploy while online,
   and the last copy they saw when offline. */
const CACHE = "porto-v1";
const CORE = [
  "./",
  "index.html",
  "projects/rocketprintz.html",
  "projects/kurasi.html",
  "assets/css/style.css",
  "assets/css/lando-fx.css",
  "assets/css/features.css",
  "assets/js/data.js",
  "assets/js/app.js",
  "assets/js/detail.js",
  "assets/js/github.js",
  "assets/js/palette.js",
  "assets/js/pwa.js",
  "assets/js/lando-fx.js",
  "assets/js/swarm-init.js",
  "assets/js/swarm.js",
  "assets/img/foto-profil.webp",
  "assets/img/certs/imphnen.webp",
  "assets/img/projects/rocketprintz/rocketprintz1.png",
  "assets/img/projects/rocketprintz/rocketprintz2.png",
  "assets/img/projects/rocketprintz/rocketprintz3.png",
  "assets/img/projects/rocketprintz/rocketprintz4.png",
  "assets/img/projects/rocketprintz/rocketprintz5.png",
  "assets/img/projects/rocketprintz/rocketprintz6.png",
  "assets/img/icon-192.png",
  "assets/img/projects/kurasi/cover.webp",
  "assets/img/projects/kurasi/kurasi1.webp",
  "assets/img/projects/kurasi/kurasi2.webp",
  "assets/img/projects/kurasi/kurasi3.webp",
  "assets/img/projects/kurasi/kurasi4.webp",
  "assets/img/projects/kurasi/kurasi5.webp",
  "assets/img/projects/kurasi/kurasi6.webp",
  "assets/img/projects/kurasi/kurasi7.webp",
  "assets/img/projects/kurasi/kurasi8.webp",
];

self.addEventListener("install", (event) => {
  // one missing file must not cancel the whole install
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => Promise.allSettled(CORE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.status === 200) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then((cache) => cache.put(request, copy)),
          );
        }
        return response;
      })
      .catch(async () => {
        const hit = await caches.match(request, { ignoreSearch: true });
        return hit || Response.error();
      }),
  );
});
