/* EyeG · service worker — guarda a "casca" para abrir rápido. Dados sempre pela rede. */
const CACHE = 'eyeg-1.0.0';
const ARQS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './eyeg.png', './unilever.png', './objetiva.png', './clauze.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // motor e fontes: direto na rede
  // rede primeiro (pega versão nova), cache se estiver sem sinal
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
