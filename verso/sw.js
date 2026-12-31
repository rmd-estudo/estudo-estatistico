/* RMD Versículo na Memória: busca sempre a versão nova com internet; sem internet, usa a cópia guardada. */
const CACHE = "rmd-verso-ff6fde-mudou";
const ARQ = ["./", "index.html", "capa.jpg", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png", "../memoria/memoria.js", "../memoria/estilo.css", "../memoria/voz/lista.json", "../jogos/motor/three.module.min.js", "../jogos/motor/three.core.min.js", "../jogos/motor/RoundedBoxGeometry.js", "../jogos/motor/qrcode.js", "../jogos/motor/texto.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARQ.map((a) => fetch(new Request(a, { cache: "reload" })).then((r) => r.ok && c.put(a, r)).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith("rmd-verso-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return; // vídeo vai direto, sem cópia guardada
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match("index.html"))));
});
