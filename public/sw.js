// The app asks for /version.json on every open and reloads once when the build
// it gets back is not the one running, so a new deploy shows up without the
// user clearing anything. Bump CACHE_NAME when the precache list changes.
const CACHE_NAME = "fafs-static-v5";
const PRECACHE = [
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./favicon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigations: network first, fall back to cache when offline.
  if (request.mode === "navigate") {
    // A new-build check ("build" query) must never be stored: the page only
    // asks for it to see what the server serves now.
    const isBuildCheck = url.searchParams.has("build");
    event.respondWith(
      // "reload" skips the browser's ten-minute HTML cache, so opening the app
      // asks the server for the page as it is now.
      fetch(request, { cache: "reload" })
        .then((response) => {
          if (response.ok && !isBuildCheck) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match("./")),
        ),
    );
    return;
  }

  // Static build assets and icons: cache first.
  if (
    url.pathname.startsWith("/assets/") ||
    /\.(?:js|css|svg|png|webp|woff2?)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});
