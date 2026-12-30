// 有網路用最新版，沒網路（或 5 秒連不上）用上次存的版本
const C = "ziwei-v3.8-paused", FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("ziwei-") && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  const net = fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(x => x.put(key, c))); } return r; });
  net.catch(() => {});
  const slow = new Promise(r => setTimeout(r, 5000)).then(() => caches.match(key)).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(() => caches.match(key).then(r => r || Response.error())));
});
