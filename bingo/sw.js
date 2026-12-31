/* RMD Bingo: busca sempre a versão nova com internet; sem internet, usa a cópia guardada. */
const CACHE = "rmd-bingo-10-mudou";
const ARQ = ["./", "index.html", "estilo.css", "mundo.css", "cena.js", "fontes/baloo-2-latin-600-normal.woff2", "fontes/baloo-2-latin-700-normal.woff2", "fontes/baloo-2-latin-800-normal.woff2", "fontes/chango-latin-400-normal.woff2", "fontes/josefin-sans-latin-400-normal.woff2", "fontes/josefin-sans-latin-600-normal.woff2", "fontes/josefin-sans-latin-700-normal.woff2", "fontes/limelight-latin-400-normal.woff2", "app.js", "brincadeiras.js", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARQ.map((a) => fetch(new Request(a, { cache: "reload" })).then((r) => r.ok && c.put(a, r)).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith("rmd-bingo-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match("index.html"))));
});
