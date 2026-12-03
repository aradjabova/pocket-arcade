// Offline support.
// Pages, scripts and styles: get the newest copy first, so updates show right away.
// If the phone is offline (or the network takes over 4 seconds), use the saved copy.
// Pictures rarely change, so they load from the saved copy first for speed.
const CACHE = 'pocket-arcade-v22';
const FILES = ['./', 'index.html', 'blocks.html', '2048.html', 'breaker.html', 'stack.html', 'survivor.html', 'merge.html', 'sudoku.html', 'nonogram.html', 'hop.html', 'dash.html', 'defense.html', 'evolve.html', 'idle.html', 'dungeon.html', 'bakery.html', 'critters.html', 'farm.html', 'army.html', 'dragon.html', 'veggie.html', 'chess.html',
  'art-hero.png', 'art-dragon.png', 'art-soldier.png', 'art-goblin.png', 'art-mushroom.png', 'art-pea.png', 'art-onion.png', 'art-radish.png', 'art-beetle.png', 'art-blueberry.png', 'art-cake.png', 'art-can.png', 'art-carrot.png', 'art-chicken.png', 'art-cookie.png', 'art-corn.png', 'art-cow.png', 'art-egg.png', 'art-golem.png', 'art-grown.png', 'art-hedgehog.png', 'art-loaf.png', 'art-maple.png', 'art-milk.png', 'art-moth.png', 'art-newt.png', 'art-pine1.png', 'art-pine2.png', 'art-pine3.png', 'art-pumpkin.png', 'art-seeds.png', 'art-sheep.png', 'art-shroom.png', 'art-slime.png', 'art-sprout.png', 'art-stormbird.png', 'art-strawberry.png', 'art-sunflower.png', 'art-tea.png', 'art-tiramisu.png', 'art-tomato.png', 'art-vine1.png', 'art-vine2.png', 'art-vine3.png', 'art-wheat.png', 'art-defense.png',
  'art-crab1.webp', 'art-crab2.webp', 'art-crab3.webp', 'art-cactdillo.webp', 'art-conehoot.webp', 'art-jelly.webp', 'art-koi.webp', 'art-snail.webp', 'art-toastie.webp', 'art-slime2.webp', 'art-newt2.webp', 'art-hedgehog2.webp', 'art-shroom2.webp', 'art-fern.webp', 'art-sol.webp', 'art-coral.webp', 'bg-meadow.webp', 'bg-dunes.webp', 'bg-lagoon.webp', 'bg-arena.webp',
  'common.css', 'common.js', 'sprites.js', 'scores.js', 'manifest.webmanifest', 'pa-icon2-180.png', 'pa-icon2-192.png', 'pa-icon2-512.png', 'logo-blocks-b.jpg', 'logo-2048-b.jpg', 'logo-breaker-b.jpg', 'logo-stack-b.jpg', 'logo-survivor-b.jpg', 'logo-merge-b.jpg', 'logo-sudoku-b.jpg', 'logo-nonogram-b.jpg', 'logo-hop-b.jpg', 'logo-dash-b.jpg', 'logo-defense-b.jpg', 'logo-evolve-b.jpg', 'logo-idle-b.jpg', 'logo-dungeon-b.jpg', 'logo-bakery.jpg', 'logo-critters.jpg', 'logo-farm.jpg', 'logo-army-b.jpg', 'logo-dragon-b.jpg', 'logo-veggie.jpg', 'logo-chess-b.jpg'];

self.addEventListener('install', e => {
  // Save each file on its own, so one missing file never blocks the rest.
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

function networkFirst(req) {
  return caches.open(CACHE).then(cache => new Promise(resolve => {
    let done = false;
    const fallback = () => cache.match(req, { ignoreSearch: true }).then(hit => hit || cache.match('index.html'));
    const timer = setTimeout(() => { fallback().then(hit => { if (!done && hit) { done = true; resolve(hit); } }); }, 4000);
    fetch(req, { cache: 'no-cache' }).then(res => {
      clearTimeout(timer);
      if (res && res.ok) cache.put(req, res.clone());
      if (!done) { done = true; resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      fallback().then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } });
    });
  }));
}

function cacheFirst(req) {
  return caches.open(CACHE).then(cache => cache.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  })));
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // leaderboard requests go straight to Google
  e.respondWith(/\.(png|jpg|jpeg|webp|svg)$/i.test(url.pathname) ? cacheFirst(e.request) : networkFirst(e.request));
});
