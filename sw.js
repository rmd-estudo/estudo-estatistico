// Guarda a tela no aparelho para abrir mesmo sem internet.
// Os dados novos sempre vêm da internet quando houver conexão.
const CACHE = "estudo-v10";
const ARQS = ["./", "./index.html", "./dados.js", "./dados_quina.js", "./config.js", "./manifest.webmanifest", "./icone-v2-192.png", "./icone-v2-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;           // consultas à fonte oficial passam direto
  e.respondWith(fetch(e.request).then(r => {           // rede primeiro; se falhar, usa o guardado
    const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request)));
});
