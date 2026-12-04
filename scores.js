// Pocket Arcade family leaderboards: player name, sending new bests, and top-10 boards.
// Scores go to a private Google Sheet through a small Apps Script web app.
(() => {
  const URL = 'https://script.google.com/macros/s/AKfycbzjhESd_JaHcYjm9pv1SAd2tZBwlECCEi6L0Nf9N8O8YGguEOeHnm1GiutdqZJhTQsP/exec'; // the Apps Script web app link goes here
  const GAMES = [
    { id: 'dragon', name: 'Dragon Slayer', keys: ['drag_best'], unit: 'stage' },
    { id: 'army', name: 'Army March', keys: ['army_best'], unit: 'level' },
    { id: 'veggie', name: 'Veggie Heroes', keys: ['veg_best'], unit: 'levels' },
    { id: '2048', name: '2048', keys: ['2048_best'] },
    { id: 'blocks', name: 'Block Fit', keys: ['blocks_best'] },
    { id: 'breaker', name: 'Gem Breaker', keys: ['breaker_best'] },
    { id: 'stack', name: 'Sky Tower', keys: ['stack_best'] },
    { id: 'merge', name: 'Cosmo Merge', keys: ['merge_best'] },
    { id: 'hop', name: 'Sky Climb', keys: ['hop_best'] },
    { id: 'dash', name: 'Rooftop Rush', keys: ['dash_best'], suffix: 'm' },
    { id: 'survivor', name: 'Star Ranger', keys: ['surv_best'], time: true },
    { id: 'evolve', name: 'Abyss', keys: ['evo_best'] },
    { id: 'dungeon', name: 'Deep Burrow', keys: ['dun_best'], unit: 'floor' },
    { id: 'defense', name: 'Garden Defense', keys: ['td_best0', 'td_best1', 'td_best2'], unit: 'wave' },
    { id: 'sudoku', name: 'Sudoku', keys: ['sudoku_solved'], unit: 'solved' },
    { id: 'nonogram', name: 'Picture Logic', keys: ['nono_done'], count: true, unit: 'pictures' },
    { id: 'chess', name: 'Chess Academy', keys: ['chess_points'], unit: 'points' },
    { id: 'farm', name: 'Cozy Acres', keys: ['acres_best'], unit: 'farm level' },
    { id: 'critters', name: 'Critter Quest', keys: ['crit_tower'], unit: 'tower floor' },
    { id: 'idle', name: 'Bloom Squad', keys: ['idle_best'], unit: 'stage' },
    { id: 'fourinrow', name: 'Four in a Row', keys: ['c4_best'], unit: 'beaten' },
    { id: 'solitaire', name: 'Solitaire', keys: ['sol_done'], unit: 'wins' },
    { id: 'dailyword', name: 'Daily Word', keys: ['word_best'], unit: 'day streak' },
    { id: 'bottles', name: 'Bottle Sort', keys: ['bottles_best'], unit: 'level' },
    { id: 'arrows', name: 'Arrow Escape', keys: ['arrows_best'], unit: 'level' },
    { id: 'conveyor', name: 'Color Conveyor', keys: ['conveyor_best'], unit: 'paintings' },
    { id: 'wash', name: 'Wash It Clean', keys: ['wash_best'], unit: 'jobs' },
    { id: 'diner', name: 'Fish and Diner', keys: ['diner_best'], unit: 'coins in a night' },
    { id: 'wave', name: 'Wave Guess', keys: ['wave_best'], unit: 'points' },
    { id: 'colorstory', name: 'Color Story', keys: ['color_done'], unit: 'pictures' },
    { id: 'crossstitch', name: 'Cross-Stitch Cottage', keys: ['stitch_done'], unit: 'frames' },
    { id: 'stickers', name: 'Sticker Book', keys: ['stickers_done'], unit: 'trips' },
    { id: 'bakery', name: 'Bake Shop', keys: ['bake_best'], unit: 'level' }
  ];
  if (typeof Store === 'undefined') return;
  const byKey = {};
  for (const g of GAMES) for (const k of g.keys) byKey[k] = g;
  const num = (g, v) => g.count ? (Array.isArray(v) ? v.length : 0) : (Number(v) || 0);
  const localBest = g => Math.max(0, ...g.keys.map(k => num(g, Store.get(k, g.count ? [] : 0))));
  const show = (g, v) => g.time ? Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0') : Math.floor(v).toLocaleString() + (g.suffix || '') + (g.unit ? ' ' + g.unit : '');
  const myName = () => Store.get('player', '');
  const showOn = () => Store.get('lb_show', true) !== false;
  const shareOn = () => Store.get('lb_share', true) !== false;
  const hidden = () => Store.get('lb_hidden', []);
  const isHidden = n => hidden().includes(String(n).toLowerCase());

  // ---- sending scores (retries later if the phone is offline) ----
  let busy = false;
  async function sync() {
    if (!URL || !myName() || busy || !shareOn()) return;
    busy = true;
    try {
      const sent = Store.get('score_sent', {});
      for (const g of GAMES) {
        const v = localBest(g), key = g.id + '|' + myName();
        if (v > 0 && v > (sent[key] || 0)) {
          const r = await fetch(URL, { method: 'POST', body: JSON.stringify({ game: g.id, name: myName(), score: v }) });
          const j = await r.json().catch(() => ({}));
          if (j.ok) { sent[key] = v; Store.set('score_sent', sent); }
        }
      }
    } catch (e) { /* offline: try again next time */ }
    busy = false;
  }
  // Watch every saved best: when one improves, send it.
  const rawSet = Store.set;
  Store.set = function (k, v) {
    const g = byKey[k], before = g ? localBest(g) : 0;
    rawSet.call(Store, k, v);
    if (g && localBest(g) > before) setTimeout(sync, 300);
  };

  // ---- reading boards ----
  let loadFailed = false;
  async function load() {
    if (!URL) return null;
    try {
      const r = await fetch(URL + (URL.includes('?') ? '&' : '?') + 't=' + Date.now());
      const j = await r.json();
      if (j && j.ok) { loadFailed = false; Store.set('board_cache', j.scores || {}); return j.scores || {}; }
    } catch (e) {}
    loadFailed = true;
    return Store.get('board_cache', null);
  }
  function top(all, g) {
    return ((all && all[g.id]) || []).filter(r => r.name && isFinite(r.score) && !isHidden(r.name)).sort((a, b) => b.score - a.score).slice(0, 10);
  }

  // ---- styles and screens ----
  const css = document.createElement('style');
  css.textContent = `
.lb-list{list-style:none;margin:0 0 14px;padding:0;text-align:left}
.lb-list li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px 10px;border-radius:12px;margin-bottom:4px;background:rgba(0,0,0,.18)}
.lb-list li.me{background:rgba(255,201,60,.18);box-shadow:inset 0 0 0 2px rgba(255,201,60,.6)}
.lb-list .r{font-weight:900;color:var(--sun);text-align:center}
.lb-list .n{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lb-list .s{font-weight:800;font-variant-numeric:tabular-nums}
.lb-empty{color:var(--dim);margin:6px 0 14px}
.lb-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 2px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.lb-chips button{flex:none;appearance:none;border:0;font:inherit;font-weight:800;font-size:14px;color:var(--ink);background:var(--panel2);border-radius:20px;padding:8px 14px;cursor:pointer}
.lb-chips button.on{background:var(--sun);color:#2b1d00}
.lb-me{color:var(--dim);font-size:14px;margin:4px 0 0}
.lb-me button{appearance:none;border:0;background:none;color:var(--sky);font:inherit;font-weight:800;cursor:pointer;padding:4px}
.lb-name input{width:100%;height:50px;border:0;border-radius:14px;padding:0 14px;background:var(--deep);color:var(--ink);font:inherit;font-size:18px;margin-bottom:14px;text-align:center}
.lb-name input:focus-visible{outline:3px solid var(--sun)}
.lb-card{max-height:86vh;overflow-y:auto}
.bar .lb-tro{min-width:38px;padding:0 6px}
@media (max-width:420px){.bar{gap:6px}.bar .lb-tro{min-width:34px;padding:0 4px}.bar h1{font-size:18px}}
.lb-head{display:flex;align-items:center;gap:8px}
.lb-head h2{margin:0 auto 6px 0}
.lb-gear{appearance:none;border:0;background:var(--panel2);color:var(--ink);border-radius:12px;width:40px;height:40px;font-size:18px;cursor:pointer}
.lb-set{text-align:left}
.lb-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 4px;border-bottom:1px solid rgba(255,255,255,.08)}
.lb-row b{display:block}
.lb-row small{display:block;color:var(--dim);font-size:13px}
.lb-sw{appearance:none;border:0;flex:none;width:56px;height:32px;border-radius:16px;background:var(--deep);position:relative;cursor:pointer}
.lb-sw::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:var(--dim);transition:left .15s}
.lb-sw.on{background:var(--mint)}
.lb-sw.on::after{left:28px;background:#fff}
.lb-pl{appearance:none;border:0;font:inherit;font-weight:800;font-size:13px;border-radius:10px;padding:6px 12px;cursor:pointer;background:var(--panel2);color:var(--ink)}
.lb-pl.h{background:var(--coral);color:#2b0a0a}
.lb-list li.tap{cursor:pointer}
.lb-off{color:var(--dim);margin:4px 0 0}
`;
  document.head.appendChild(css);

  function overlay(html) {
    const o = document.createElement('div');
    o.className = 'overlay on'; o.innerHTML = '<div class="card lb-card">' + html + '</div>';
    document.body.appendChild(o);
    return o;
  }
  function askName(force) {
    if (!force && myName()) return;
    const o = overlay('<h2>' + (myName() ? 'Change your name' : 'Welcome!') + '</h2><p>What\'s your name? It shows next to your scores on the family leaderboard.</p>' +
      '<form class="lb-name"><input maxlength="16" autocomplete="nickname" placeholder="Your name" aria-label="Your name"><div class="row"><button class="btn big" type="submit">Save</button></div></form>');
    o.classList.add('lb-name');
    const inp = o.querySelector('input'); inp.value = myName();
    setTimeout(() => inp.focus(), 50);
    o.querySelector('form').onsubmit = e => {
      e.preventDefault();
      const n = inp.value.replace(/[<>]/g, '').trim().slice(0, 16);
      if (!n) { inp.focus(); return; }
      Store.set('player', n); o.remove();
      document.querySelectorAll('[data-lb-me]').forEach(el => el.textContent = n);
      sync(); if (typeof refreshHome === 'function') refreshHome();
    };
  }
  function fillList(ul, all, g) {
    ul.innerHTML = '';
    const rows = top(all, g);
    if (!rows.length) { const p = document.createElement('p'); p.className = 'lb-empty'; p.textContent = !URL ? 'Leaderboards are not connected yet.' : loadFailed && !all ? 'Could not load scores right now. Check your internet and try again.' : 'No scores yet. Be the first!'; ul.replaceWith(p); return p; }
    rows.forEach((r, i) => {
      const li = document.createElement('li'), mine = r.name.toLowerCase() === myName().toLowerCase();
      li.className = mine ? 'me' : 'tap';
      if (!mine) li.onclick = () => confirmHide(r.name);
      const a = document.createElement('span'); a.className = 'r'; a.textContent = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1;
      const b = document.createElement('span'); b.className = 'n'; b.textContent = r.name;
      const c = document.createElement('span'); c.className = 's'; c.textContent = show(g, r.score);
      li.append(a, b, c); ul.appendChild(li);
    });
    return ul;
  }

  function confirmHide(n) {
    const o = overlay('<h2>Hide this player?</h2><p></p><div class="row"><button class="btn">Cancel</button><button class="btn big">Hide</button></div>');
    o.querySelector('p').textContent = n + "'s scores won't show on this phone. You can bring them back in leaderboard settings.";
    o.querySelector('.btn:not(.big)').onclick = () => o.remove();
    o.querySelector('.btn.big').onclick = () => { const h = hidden(); h.push(n.toLowerCase()); Store.set('lb_hidden', [...new Set(h)]); o.remove(); refreshAll(); };
  }
  function settings() {
    const o = overlay('<h2>Leaderboard settings</h2><div class="lb-set">' +
      '<div class="lb-row"><div><b>Show leaderboards</b><small>Boards on the home screen and 🏆 in games</small></div><button class="lb-sw" data-k="lb_show" aria-label="Show leaderboards"></button></div>' +
      '<div class="lb-row"><div><b>Share my scores</b><small>Post my best scores for the family</small></div><button class="lb-sw" data-k="lb_share" aria-label="Share my scores"></button></div>' +
      '<div class="lb-row"><div><b>My name</b><small data-lb-me></small></div><button class="lb-pl" data-act="name">Change</button></div>' +
      '<h3 style="margin:16px 4px 4px;font-size:16px">Players</h3><div class="lb-players"></div>' +
      '<p class="lb-off" style="font-size:13px">Hiding a player only changes this phone.</p></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn big">Done</button></div>');
    const paint = () => {
      o.querySelectorAll('.lb-sw').forEach(b => { const on = Store.get(b.dataset.k, true) !== false; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      o.querySelector('[data-lb-me]').textContent = myName() || 'not set';
      const box = o.querySelector('.lb-players'); box.innerHTML = '';
      const names = new Map();
      const all = Store.get('board_cache', {}) || {};
      for (const list of Object.values(all)) for (const r of list || []) if (r && r.name && r.name.toLowerCase() !== myName().toLowerCase()) names.set(r.name.toLowerCase(), r.name);
      for (const h of hidden()) if (!names.has(h)) names.set(h, h);
      if (!names.size) { const p = document.createElement('p'); p.className = 'lb-off'; p.textContent = 'No other players yet.'; box.appendChild(p); }
      for (const [k, n] of [...names].sort((a, b) => a[1].localeCompare(b[1]))) {
        const row = document.createElement('div'); row.className = 'lb-row';
        const lab = document.createElement('b'); lab.textContent = n;
        const btn = document.createElement('button'); btn.className = 'lb-pl' + (isHidden(k) ? ' h' : ''); btn.textContent = isHidden(k) ? 'Hidden · Show' : 'Hide';
        btn.onclick = () => { const h = hidden(); Store.set('lb_hidden', isHidden(k) ? h.filter(x => x !== k) : [...h, k]); paint(); refreshAll(); };
        row.append(lab, btn); box.appendChild(row);
      }
    };
    o.querySelectorAll('.lb-sw').forEach(b => b.onclick = () => { Store.set(b.dataset.k, !(Store.get(b.dataset.k, true) !== false)); paint(); refreshAll(); if (b.dataset.k === 'lb_share') sync(); });
    o.querySelector('[data-act="name"]').onclick = () => { o.remove(); askName(true); };
    o.querySelector('.btn.big').onclick = () => { o.remove(); refreshAll(); };
    paint();
  }
  const trophies = [];
  function refreshAll() {
    for (const b of trophies) b.style.display = showOn() ? '' : 'none';
    if (typeof refreshHome === 'function') refreshHome();
  }

  // ---- in-game trophy button ----
  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const here = GAMES.find(g => g.id === page);
  if (here) {
    const open = async () => {
      const o = overlay('<div class="lb-head"><h2>🏆 ' + here.name + '</h2><button class="lb-gear" aria-label="Leaderboard settings">⚙️</button></div><p>Family top 10. Your best: <b>' + show(here, localBest(here)) + '</b></p><ul class="lb-list"><li><span></span><span class="n">Loading...</span><span></span></li></ul><div class="row"><button class="btn big">Close</button></div>');
      o.querySelector('.btn.big').onclick = () => o.remove();
      o.querySelector('.lb-gear').onclick = () => { o.remove(); settings(); };
      fillList(o.querySelector('.lb-list'), await load(), here);
      sync();
    };
    for (const bar of document.querySelectorAll('.bar')) {
      const b = document.createElement('button'); b.className = 'btn lb-tro'; b.textContent = '🏆'; b.setAttribute('aria-label', 'Family leaderboard');
      b.onclick = open; b.style.display = showOn() ? '' : 'none'; trophies.push(b);
      const h1 = bar.querySelector('h1'); h1 && h1.nextSibling ? bar.insertBefore(b, h1.nextSibling) : bar.appendChild(b);
    }
  }

  // ---- home screen section ----
  let refreshHome = null;
  const home = document.querySelector('.home');
  if (home) {
    const sec = document.createElement('section'); sec.className = 'how'; sec.id = 'boards';
    sec.innerHTML = '<div class="lb-head"><h2>🏆 Family leaderboards</h2><button class="lb-gear" type="button" aria-label="Leaderboard settings">⚙️</button></div><div class="lb-body"><div class="lb-chips" role="tablist"></div><ul class="lb-list"></ul><p class="lb-me">Playing as <b data-lb-me></b> <button type="button">Change name</button></p></div><p class="lb-off" hidden>Leaderboards are turned off on this phone. Tap ⚙️ to turn them back on.</p>';
    sec.querySelector('.lb-gear').onclick = settings;
    const mount = document.getElementById('boardsMount'), firstHow = home.querySelector('section.how');
    if (mount) mount.appendChild(sec); else firstHow ? home.insertBefore(sec, firstHow) : home.appendChild(sec);
    let cur = Store.get('board_pick', 'dragon'), all = Store.get('board_cache', null);
    const chips = sec.querySelector('.lb-chips');
    for (const g of GAMES) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = g.name; b.dataset.g = g.id;
      b.onclick = () => { cur = g.id; Store.set('board_pick', cur); draw(); };
      chips.appendChild(b);
    }
    const draw = () => {
      sec.querySelector('.lb-body').hidden = !showOn(); sec.querySelector('.lb-off').hidden = showOn();
      chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.g === cur));
      const g = GAMES.find(x => x.id === cur) || GAMES[0];
      let list = sec.querySelector('.lb-list, .lb-empty');
      if (list.tagName !== 'UL') { const ul = document.createElement('ul'); ul.className = 'lb-list'; list.replaceWith(ul); list = ul; }
      fillList(list, all, g);
      sec.querySelector('[data-lb-me]').textContent = myName() || 'no name yet';
    };
    refreshHome = async () => { draw(); all = await load() || all; draw(); };
    sec.querySelector('.lb-me button').onclick = () => askName(true);
    const on = chips.querySelector('[data-g="' + cur + '"]'); if (on) setTimeout(() => on.scrollIntoView({ block: 'nearest', inline: 'center' }), 0);
    refreshHome();
  }

  window.Scores = { sync, load, askName, settings, games: GAMES };
  askName(false);
  sync();
})();
