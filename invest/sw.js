// RMD Invest: guarda a tela para abrir sem internet; dados novos sempre vêm da rede quando houver.
const CACHE = "rmdinvest-v5";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html", "./manifest.webmanifest", "./icone-192.png"]))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rmdinvest") && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || !u.pathname.includes("/invest/")) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});

// 07/12/2026: avisos no celular (ordens prontas) — chegam mesmo com o app fechado; tocar abre a aba "Ordens prontas"
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { texto: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "RMD Invest", {
    body: d.texto || "", icon: "icone-192.png", badge: "icone-192.png", tag: d.tag || "invest", renotify: true, vibrate: [120, 60, 120], data: { aba: d.aba || "ordens" },
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL("./#" + ((e.notification.data && e.notification.data.aba) || "ordens"), self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) { c.navigate(url).catch(() => {}); return c.focus(); }
    return clients.openWindow(url);
  }));
});
