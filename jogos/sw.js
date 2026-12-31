/* RMD Jogos: busca sempre a versão nova com internet; sem internet, usa a cópia guardada. */
const CACHE = "rmd-jogos-443015-mudou";
const ARQ = ["./", "index.html", "manifest.webmanifest", "motor/titulo.woff2", "motor/texto.woff2", "icones/icone-192.png", "icones/icone-512.png", "fotos/arca.jpg", "fotos/balanca-g.jpg", "fotos/balanca.jpg", "fotos/bingo.jpg", "fotos/camelos-g.jpg", "fotos/camelos.jpg", "fotos/caminho.jpg", "fotos/cidade.jpg", "fotos/davi-g.jpg", "fotos/davi.jpg", "fotos/desenha.jpg", "fotos/feira.jpg", "fotos/impostor.jpg", "fotos/jerico.jpg", "fotos/leilao.jpg", "fotos/naval-g.jpg", "fotos/naval.jpg", "fotos/pares.jpg", "fotos/pesca-g.jpg", "fotos/pesca.jpg", "fotos/quemsou.jpg", "fotos/sinos.jpg", "fotos/sumiu.jpg", "fotos/travessia-g.jpg", "fotos/travessia.jpg", "fotos/verdade.jpg", "fotos/verso.jpg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.all(ARQ.map((a) => fetch(new Request(a, { cache: "reload" })).then((r) => r.ok && c.put(a, r)).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith("rmd-jogos-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return; // vídeo vai direto, sem cópia guardada
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match("index.html"))));
});
