const C="field-planner-v1",A=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
// Pehle internet se naya version, offline ho to saved copy
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.registration.scope))return;
e.respondWith(fetch(r).then(n=>{if(n.ok){const x=n.clone();caches.open(C).then(c=>c.put(r,x))}return n}).catch(()=>caches.match(r,{ignoreSearch:true})))});
