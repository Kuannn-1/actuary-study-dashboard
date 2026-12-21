"use strict";

const CACHE_NAME = "actuary-dashboard-shell-v1";
const SHELL_PATHS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];
const SHELL_URLS = SHELL_PATHS.map(path => new URL(path, self.registration.scope).href);
const SHELL_SET = new Set(SHELL_URLS);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("actuary-dashboard-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/__/auth/") || /(?:firebase|googleapis|google\.com|identitytoolkit|securetoken|firestore)/i.test(url.hostname)) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok && !url.search) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    }).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(request)) || (await cache.match(new URL("./", self.registration.scope))) || cache.match(new URL("./index.html", self.registration.scope));
    }));
    return;
  }

  if (SHELL_SET.has(url.href)) event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
});
