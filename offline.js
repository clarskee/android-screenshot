"use strict";

// Keeps the last version that was opened, for when there is no internet. With internet the newest one always comes first.
const KEEP = "screenshotter";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => {
  if (Array.isArray(e.data)) e.waitUntil(caches.open(KEEP).then(cache => cache.addAll(e.data)));
});
self.addEventListener("fetch", e => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const answer = await fetch(request);
      if (answer.ok) {
        const copy = answer.clone();
        e.waitUntil(caches.open(KEEP).then(cache => cache.put(request, copy)).catch(() => {}));
      }
      return answer;
    } catch (error) {
      const kept = await caches.match(request, { ignoreSearch: true });
      if (kept) return kept;
      throw error;
    }
  })());
});
