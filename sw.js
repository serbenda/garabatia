// Garabatia — offline support. The game at /game/ is left alone: it is a separate app with its own updates.
const VERSION = 'dev';   // the deploy writes the commit here, so every release gets a fresh cache
const CACHE = 'garabatia-' + VERSION;
const CORE = [
  './', 'en/', 'colorear.html', 'en/colorear.html', 'legal.html', 'en/legal.html',
  'carne.html', 'en/carne.html',
  'css/site.css', 'js/site.js', 'js/colorear.js', 'js/magic.js', 'js/time.js', 'js/reveal.js', 'js/sky.js', 'js/carne.js', 'colorear/laminas.json',
  'img/chispa.webp', 'img/noche-960.webp',
  'fonts/YoungSerif-Regular.woff', 'fonts/ComicRelief-Regular.woff', 'fonts/ComicRelief-Bold.woff',
  'img/logo-300.webp', 'img/logo-440.webp', 'img/portada-960.webp',
  'icons/icon-192.png', 'favicon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) =>
    Promise.all(CORE.map((url) => cache.add(url).catch(() => null)))   // a missing file must not block the rest
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k.startsWith('garabatia-') && k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/game')) return;

  if (req.mode === 'navigate') {
    // pages: always try the network first so a new version shows at once
    event.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./'))));
    return;
  }
  // files: from the cache when we have them, otherwise fetch and keep a copy
  event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
