const CACHE_NAME = "zion-streams-v1.0.2";
const APP_ASSETS = [
  "index.html",
  "styles.css",
  "app.js",
  "logo.svg",
  "manifest.webmanifest",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const scope = self.registration.scope;
    await cache.addAll(APP_ASSETS.map((asset) => new URL(asset, scope).href));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith("zion-streams-") && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/remote-config.json") || url.pathname.endsWith("/service-worker.js")) return;

  const scopeUrl = new URL(self.registration.scope);
  if (!url.pathname.startsWith(scopeUrl.pathname)) return;
  const assetPath = url.pathname.slice(scopeUrl.pathname.length);
  if (assetPath && !APP_ASSETS.includes(assetPath)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === "navigate") {
        const appShell = await cache.match(new URL("index.html", scopeUrl).href);
        if (appShell) return appShell;
      }
      throw error;
    }
  })());
});
