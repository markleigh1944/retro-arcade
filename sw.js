// Offline support. Always try the internet first so updates show up straight away;
// fall back to the saved copy when offline (or if the network takes more than 4 seconds).
const CACHE = 'retro-arcade-v11';
const ASSETS = ['./', './index.html', './firefly.html', './adventure.html', './adventure-gen.js', './swarm.html', './wordsearch.html', './bricks.html', './asteroids.html', './pinball.html', './icons/swarm-192.png', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const net = fetch(e.request, {cache: 'no-cache'}).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; });
    const timeout = new Promise(r => setTimeout(r, 4000));
    try {
      const res = await Promise.race([net, timeout]);
      if (res) return res;
    } catch (err) {}
    return (await cache.match(e.request, {ignoreSearch: true})) || net;
  }));
});
