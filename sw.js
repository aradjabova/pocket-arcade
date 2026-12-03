// Offline support: serve saved copies right away, refresh them in the background.
const CACHE = 'pocket-arcade-v7';
const FILES = ['./', 'index.html', 'blocks.html', '2048.html', 'breaker.html', 'stack.html', 'survivor.html', 'merge.html', 'sudoku.html', 'nonogram.html', 'hop.html', 'dash.html', 'defense.html', 'evolve.html', 'idle.html', 'dungeon.html', 'bakery.html', 'critters.html', 'farm.html', 'army.html', 'dragon.html', 'veggie.html',
  'art-hero.png', 'art-dragon.png', 'art-soldier.png', 'art-goblin.png', 'art-mushroom.png', 'art-pea.png', 'art-onion.png', 'art-radish.png', 'art-beetle.png', 'art-blueberry.png', 'art-cake.png', 'art-can.png', 'art-carrot.png', 'art-chicken.png', 'art-cookie.png', 'art-corn.png', 'art-cow.png', 'art-egg.png', 'art-golem.png', 'art-grown.png', 'art-hedgehog.png', 'art-loaf.png', 'art-maple.png', 'art-milk.png', 'art-moth.png', 'art-newt.png', 'art-pine1.png', 'art-pine2.png', 'art-pine3.png', 'art-pumpkin.png', 'art-seeds.png', 'art-sheep.png', 'art-shroom.png', 'art-slime.png', 'art-sprout.png', 'art-stormbird.png', 'art-strawberry.png', 'art-sunflower.png', 'art-tea.png', 'art-tiramisu.png', 'art-tomato.png', 'art-vine1.png', 'art-vine2.png', 'art-vine3.png', 'art-wheat.png',
  'common.css', 'common.js', 'scores.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return; // leaderboard requests go straight to Google
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  }));
});
