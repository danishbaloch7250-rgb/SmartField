// Opens from the internet; if that is slow or fails, opens the copy saved on the phone.
const CACHE = "smart-field-v2";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const WAIT = 3000; // milliseconds to wait for the internet

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("smart-field-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const cache = caches.open(CACHE);
  const net = fetch(req).then(async res => {
    if (res.ok) await (await cache).put(req, res.clone());
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(cache.then(async c => {
    const saved = await c.match(req, {ignoreSearch: true}) ||
      (req.mode === "navigate" ? await c.match("index.html") : undefined);
    if (!saved) return net;
    return Promise.race([
      net.then(res => res.ok ? res : saved).catch(() => saved),
      new Promise(done => setTimeout(() => done(saved), WAIT))
    ]);
  }));
});
