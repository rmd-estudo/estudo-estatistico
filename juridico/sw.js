// RMD Jurídico — funciona sem internet (as telas abrem e os dados ficam no aparelho; sincroniza quando voltar)
const CACHE = "rmd-juridico-5";
const ARQ = ["./", "index.html", "estilo.css?v=5", "js/nucleo.js?v=5", "js/base.js?v=5", "js/telas1.js?v=5", "js/telas2.js?v=5", "js/telas3.js?v=5", "manifest.webmanifest?v=5", "icones/icone-192.png", "icones/icone-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQ)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("rmd-juridico-") && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /cliente\.html|instalar\.html/.test(u.pathname)) return;
  // página: rede primeiro (pega atualização), cache se estiver sem internet
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).catch(() => caches.match("index.html"))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return res; })));
});
