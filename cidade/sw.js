/* RMD Cidade Dorme: busca sempre a versão nova com internet; sem internet, usa a cópia guardada. */
const CACHE = "rmd-cidade-3-mudou";
const ARQ = ["./", "index.html", "estilo.css", "mundo.css", "cena.js", "fontes/alegreya-sans-latin-500-normal.woff2", "fontes/alegreya-sans-latin-700-normal.woff2", "fontes/alegreya-sans-latin-800-normal.woff2", "fontes/berkshire-swash-latin-400-normal.woff2", "base.js", "jogo.js", "video.js", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARQ.map((a) => fetch(new Request(a, { cache: "reload" })).then((r) => r.ok && c.put(a, r)).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith("rmd-cidade-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return; // vídeo vai direto, sem cópia guardada
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match("index.html"))));
});
