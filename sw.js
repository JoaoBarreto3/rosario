// Guarda o app no aparelho pra abrir sem internet.
// Estratégia: responde na hora com o que está guardado e atualiza por trás.
const CACHE = 'rosario-c39661af';
const ARQUIVOS = ["./","assets/index-B7UtSyKu.js","assets/index-DGFR0MmW.css","apple-touch-icon.png","icone-192.png","icone-512.png","icone.svg","manifest.webmanifest"]; // preenchido pelo build (vite.config.js)

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((nomes) =>
    Promise.all(nomes.filter((n) => n !== CACHE).map((n) => caches.delete(n)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const daRede = fetch(e.request).then((r) => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    }).catch(() => guardado);
    return guardado || daRede;
  }));
});
