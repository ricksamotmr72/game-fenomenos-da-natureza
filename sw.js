/* =====================================================================
   Fenômenos da Natureza — service worker (funcionar sem internet)
   Só é usado quando o jogo é servido por http/https (ex.: hospedado num
   site ou servidor da escola). Abrindo o index.html direto, ele é ignorado.
   Ao mudar qualquer arquivo do jogo, aumente VERSION para atualizar o cache.
   ===================================================================== */
const VERSION = 'natureza-v2';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'assets/icons/icon.svg', 'assets/icons/icon-180.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png',
  'js/core/utils.js', 'js/core/canvas.js', 'js/core/audio.js', 'js/core/voice.js', 'js/core/draw.js',
  'js/core/draw-extras.js', 'js/core/particles.js', 'js/core/hints.js', 'js/core/celebrate.js',
  'js/scenes/01-rain.js', 'js/scenes/02-wind.js', 'js/scenes/03-day.js', 'js/scenes/04-volcano.js',
  'js/scenes/05-water.js', 'js/scenes/06-snow.js', 'js/scenes/07-tide.js', 'js/scenes/08-dress.js',
  'js/scenes/title.js', 'js/main.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
/* cache primeiro (rápido e offline); se não tiver, busca na rede */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
