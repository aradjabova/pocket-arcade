// Pocket Arcade "fun kit": the same story cards, missions, stars, combos and retry in every game.
// Load after common.js:  <script src="fun.js"></script>   Everything is optional; use what a game needs.
// Saves under pa_fun_<game>. Respects the Calm setting (Store 'calm') for shakes and flashes.
const Fun = (() => {
  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const K = 'fun_' + page;
  let D = Object.assign({ story: {}, missions: null, stars: {}, done: 0 }, Store.get(K, {}));
  const save = () => Store.set(K, D);
  const calm = () => !!Store.get('calm', false);
  const css = document.createElement('style');
  css.textContent = `
.fun-ov{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:20px;background:rgba(3,10,16,.78);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}
.fun-card{width:min(360px,100%);max-height:calc(100dvh - 40px);overflow-y:auto;background:linear-gradient(180deg,#183447,#0f2332);border:1px solid rgba(255,255,255,.1);border-radius:24px;padding:20px;text-align:center;color:#f6f2e7;box-shadow:0 24px 60px rgba(0,0,0,.5);animation:funIn .25s ease-out}
@keyframes funIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.fun-card img,.fun-card canvas{display:block;width:100%;border-radius:16px;margin-bottom:12px;background:#0a1a26}
.fun-card .who{display:flex;align-items:center;gap:10px;text-align:left;margin-bottom:10px}
.fun-card .who img{width:56px;height:56px;border-radius:50%;margin:0;object-fit:cover}
.fun-card .who b{font-size:17px}
.fun-card h2{margin:0 0 6px;font-size:24px}
.fun-card p{margin:0 0 16px;color:#cfe0e4;line-height:1.45;text-align:left}
.fun-card .dots{display:flex;gap:6px;justify-content:center;margin:-6px 0 12px}
.fun-card .dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.25)}
.fun-card .dots i.on{background:#ffc93c}
.fun-row{display:flex;gap:10px;justify-content:center}
.fun-skip{appearance:none;border:0;background:none;color:#a9c6c3;font:inherit;font-weight:800;padding:10px;cursor:pointer;min-height:44px}
.fun-stars{display:flex;justify-content:center;gap:6px;font-size:44px;margin:4px 0 10px}
.fun-stars span{filter:grayscale(1) opacity(.25);transform:scale(.6);transition:transform .3s,filter .3s}
.fun-stars span.on{filter:none;transform:scale(1)}
.fun-combo{position:fixed;left:50%;top:22%;transform:translate(-50%,-50%);z-index:45;pointer-events:none;font:900 34px ui-rounded,system-ui,sans-serif;color:#ffc93c;text-shadow:0 3px 0 rgba(0,0,0,.4),0 0 24px rgba(255,201,60,.6);animation:funPop .8s ease-out forwards;white-space:nowrap}
@keyframes funPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}100%{opacity:0;transform:translate(-50%,-80%) scale(1)}}
.fun-miss{text-align:left;list-style:none;padding:0;margin:0 0 14px}
.fun-miss li{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.2);margin-bottom:5px;font-size:15px}
.fun-miss li.done{color:#86aaa6;text-decoration:line-through}
.fun-miss em{font-style:normal;font-weight:800;color:#ffc93c;font-size:13px}`;
  document.head.appendChild(css);

  function overlay(html) { const o = document.createElement('div'); o.className = 'fun-ov'; o.innerHTML = '<div class="fun-card">' + html + '</div>'; document.body.appendChild(o); return o; }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Story cards. pages: [{ title, text, pic, who, face }]. Shown once per id unless force. Returns a Promise.
  function story(id, pages, force) {
    return new Promise(res => {
      if (!force && D.story[id]) return res(false);
      let i = 0; const o = overlay('');
      const draw = () => {
        const p = pages[i], last = i === pages.length - 1;
        o.firstChild.innerHTML = (p.pic ? '<img alt="" src="' + esc(p.pic) + '">' : '') +
          (p.who ? '<div class="who">' + (p.face ? '<img alt="" src="' + esc(p.face) + '">' : '') + '<b>' + esc(p.who) + '</b></div>' : '') +
          (p.title ? '<h2>' + esc(p.title) + '</h2>' : '') + '<p>' + esc(p.text) + '</p>' +
          (pages.length > 1 ? '<div class="dots">' + pages.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('') + '</div>' : '') +
          '<div class="fun-row">' + (last ? '' : '<button class="fun-skip">Skip</button>') + '<button class="btn big">' + (last ? (p.btn || 'Let\'s go') : 'Next') + '</button></div>';
        o.querySelector('.btn').onclick = () => { if (last) end(); else { i++; draw(); } };
        const sk = o.querySelector('.fun-skip'); if (sk) sk.onclick = end;
      };
      const end = () => { D.story[id] = 1; save(); o.remove(); res(true); };
      draw();
    });
  }

  // Missions: 3 at a time from a pool [{ id, t, goal, reward }]. Call Fun.track(id, amount) from the game.
  let pool = [];
  function missions(list) { pool = list; if (!D.missions) D.missions = []; fill(); return D.missions; }
  function fill() {
    const have = new Set(D.missions.map(m => m.id)), doneIds = new Set(D.doneIds || []);
    for (const m of pool) { if (D.missions.length >= 3) break; if (!have.has(m.id) && !doneIds.has(m.id)) D.missions.push({ id: m.id, n: 0 }); }
    if (D.missions.length < 3 && pool.length) { D.doneIds = []; } // all done once: start the pool again
    save();
  }
  function track(id, amount = 1, set) {
    if (!D.missions) return;
    for (const m of D.missions) {
      if (m.id !== id) continue; const def = pool.find(p => p.id === id); if (!def) continue;
      m.n = set ? Math.max(m.n, amount) : m.n + amount;
      if (m.n >= def.goal) {
        D.missions = D.missions.filter(x => x !== m); (D.doneIds = D.doneIds || []).push(id); D.done++;
        if (typeof Arcade !== 'undefined') { Arcade.xp(15); Arcade.toast('Mission done: ' + def.t); }
        if (def.onDone) def.onDone(); fill();
      }
    }
    save();
  }
  function missionList() { return (D.missions || []).map(m => { const d = pool.find(p => p.id === m.id) || { t: m.id, goal: 1 }; return { id: m.id, t: d.t, n: Math.min(m.n, d.goal), goal: d.goal }; }); }
  function showMissions(title) {
    const l = missionList();
    const o = overlay('<h2>' + esc(title || 'Missions') + '</h2><ul class="fun-miss">' + l.map(m => '<li><span>🎯</span><span>' + esc(m.t) + '</span><em>' + m.n + '/' + m.goal + '</em></li>').join('') + '</ul><div class="fun-row"><button class="btn big">OK</button></div>');
    o.querySelector('.btn').onclick = () => o.remove();
  }

  // Stars per level: Fun.stars('lvl3', 2) keeps the best. Fun.starCard(n, opts) shows the result card.
  function stars(level, n) { if (n != null && n > (D.stars[level] || 0)) { D.stars[level] = n; save(); } return D.stars[level] || 0; }
  const totalStars = () => Object.values(D.stars).reduce((a, b) => a + b, 0);
  function starCard(n, o = {}) {
    return new Promise(res => {
      const ov = overlay('<h2>' + esc(o.title || (n >= 3 ? 'Perfect!' : n === 2 ? 'Great job!' : n === 1 ? 'Level clear' : 'Try again')) + '</h2><div class="fun-stars"><span>⭐</span><span>⭐</span><span>⭐</span></div>' +
        (o.text ? '<p style="text-align:center">' + esc(o.text) + '</p>' : '') + '<div class="fun-row">' + (o.retry !== false ? '<button class="fun-skip" data-a="retry">Retry</button>' : '') + '<button class="btn big" data-a="next">' + esc(o.btn || 'Next') + '</button></div>');
      ov.querySelectorAll('.fun-stars span').forEach((s, i) => setTimeout(() => { if (i < n) { s.classList.add('on'); if (typeof Sound !== 'undefined') Sound.tone(660 + i * 220, 0.12, 'triangle', 0.1); } }, 250 + i * 280));
      if (n >= 3 && typeof celebrate === 'function' && !calm()) setTimeout(() => celebrate(), 1100);
      ov.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { ov.remove(); res(b.dataset.a); });
    });
  }

  // Combos: const c = Fun.combo({ window: 1.5 }); c.hit() returns the multiplier (1, 2, 3...) and shows "x3 Combo!"
  function combo(o = {}) {
    let n = 0, last = 0; const win = (o.window || 1.5) * 1000, max = o.max || 10;
    return {
      hit(label) {
        const now = performance.now(); n = now - last < win ? Math.min(max, n + 1) : 1; last = now;
        if (n > 1) { pop((label || 'Combo') + ' x' + n + '!'); if (typeof Sound !== 'undefined') Sound.tone(440 * Math.pow(1.12, n), 0.09, 'triangle', 0.09); }
        return n;
      },
      reset() { n = 0; last = 0; }, get count() { return n; }
    };
  }
  function pop(text) { const el = document.createElement('div'); el.className = 'fun-combo'; el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 800); }

  // Instant retry: Fun.retry(onRetry) shows a big Retry button over the game; one tap and you are playing again.
  function retry(fn, o = {}) {
    const ov = overlay((o.title ? '<h2>' + esc(o.title) + '</h2>' : '') + (o.text ? '<p style="text-align:center">' + esc(o.text) + '</p>' : '') +
      '<div class="fun-row"><a class="fun-skip" href="index.html">Home</a><button class="btn big">' + esc(o.btn || 'Play again') + '</button></div>');
    const b = ov.querySelector('.btn'); b.onclick = () => { ov.remove(); fn(); }; setTimeout(() => b.focus(), 50);
  }

  // Juice helpers that respect Calm
  function shakeEl(el, px = 6) { if (!calm() && typeof shake === 'function') shake(el, px); }
  function party(x, y, n) { if (!calm() && typeof celebrate === 'function') celebrate(x, y, n); }

  return { story, missions, track, missionList, showMissions, stars, totalStars, starCard, combo, pop, retry, shake: shakeEl, party, calm, data: () => D, save };
})();
