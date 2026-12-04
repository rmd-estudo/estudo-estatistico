/* RMD Orça-Vidros: busca sempre a versão nova com internet; sem internet, usa a cópia guardada. */
const CACHE = "orcavidros-v2";
const ARQ = ["./", "index.html", "estilo.css", "js/dados.js", "js/calc.js", "js/desenho.js", "js/app.js", "js/vendor/jspdf.umd.min.js", "js/vendor/html2canvas.min.js", "manifest.webmanifest", "icones/icone-192.png", "icones/icone-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQ))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith("orcavidros-") && n !== CACHE).map((n) => caches.delete(n))))); self.clients.claim(); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((x) => x || caches.match("index.html"))));
});
