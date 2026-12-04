// Pocket Arcade shared helpers: saved data, sound, floating score text, offline support.
const Store = {
  get(k, d) { try { const v = localStorage.getItem('pa_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pa_' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('pa_' + k); } catch (e) {} }
};

const Sound = {
  on: Store.get('sound', true), ctx: null,
  tone(freq, dur = 0.08, type = 'sine', vol = 0.12, delay = 0) {
    if (!this.on) return;
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) {}
  },
  chord(list, step = 0.06, type = 'triangle') { list.forEach((f, i) => this.tone(f, 0.14, type, 0.1, i * step)); }
};

function setupSoundButton(btn) {
  const show = () => { btn.textContent = Sound.on ? '♫' : '×'; btn.setAttribute('aria-label', Sound.on ? 'Sound on' : 'Sound off'); };
  show();
  btn.addEventListener('click', () => { Sound.on = !Sound.on; Store.set('sound', Sound.on); show(); if (Sound.on) Sound.tone(660); });
}

function floatText(text, x, y, color) {
  const el = document.createElement('div');
  el.className = 'float'; el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px';
  if (color) el.style.color = color;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

// Offline support: works when hosted (GitHub Pages). Quietly skipped where not allowed.
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
} catch (e) {}

// Keep the page (and the app around it) from scrolling or bouncing while you play,
// so swipes and drags always reach the game. Lists and pop-ups can still scroll.
document.addEventListener('touchmove', e => {
  if (e.touches.length > 1) return;
  if (e.target.closest && e.target.closest('.list,.pane,.scroll,.overlay,.fun-card,.seeds,.lvls,.shop,.home,[data-scroll]')) return;
  if (e.cancelable) e.preventDefault();
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

// Small screen shake helper for games
function shake(el, px) {
  if (!el || !el.animate) return;
  try { el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${px}px,${-px / 2}px)` }, { transform: `translate(${-px}px,${px / 2}px)` }, { transform: 'translate(0,0)' }], { duration: 220, easing: 'ease-out' }); } catch (e) {}
}

// Sparkle burst for big moments (a solved puzzle, a big merge). celebrate(x, y) or celebrate() for the centre.
const celebrate = (() => {
  let cv = null, cx = null, parts = [], run = false, last = 0;
  const COLS = ['#ffd23c', '#ff6b8b', '#4cc9f0', '#3ddc97', '#9b8cff', '#ffffff'];
  function loop(t) {
    const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.vx *= 1 - dt; p.r += p.vr * dt;
      const a = Math.max(0, 1 - p.t / p.life); cx.globalAlpha = a; cx.fillStyle = p.c;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      if (p.star) { cx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.s * 0.4 : p.s; cx.lineTo(Math.cos(i * 0.628) * rr, Math.sin(i * 0.628) * rr); } cx.fill(); }
      else cx.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
      cx.restore();
    }
    cx.globalAlpha = 1;
    parts = parts.filter(p => p.t < p.life);
    if (parts.length) requestAnimationFrame(loop); else { run = false; cx.clearRect(0, 0, W, H); }
  }
  return function (x, y, n, colors) {
    try {
      if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:40'; document.body.appendChild(cv); cx = cv.getContext('2d'); }
      if (x == null) { x = innerWidth / 2; y = innerHeight * 0.45; }
      n = n || 40; const cols = colors || COLS;
      for (let i = 0; i < n && parts.length < 400; i++) { const a = Math.random() * 6.283, sp = 160 + Math.random() * 380; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 260, t: 0, life: 0.9 + Math.random() * 0.7, c: cols[i % cols.length], s: 3 + Math.random() * 4, r: Math.random() * 6, vr: Math.random() * 10 - 5, star: Math.random() < 0.4 }); }
      if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); }
    } catch (e) {}
  };
})();

// Back buttons. Two things can stop the back arrow on iPhone: a tiny finger slide swallows the tap,
// and a pop-up (start menu, game over) covers the whole screen, arrow included. So: a press that starts
// on the arrow, or on a pop-up's dark background right over the arrow, goes back when the finger lifts.
// Pages with their own back handler (it calls preventDefault) are left alone.
(() => {
  let down = null;
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const back = () => [...document.querySelectorAll('.bar a.btn[href], .bar #backBtn, a.cb[href="index.html"]')].find(vis);
  document.addEventListener('pointerdown', e => {
    down = null;
    const a = back(); if (!a || e.button > 0) return;
    const r = a.getBoundingClientRect(), x = e.clientX, y = e.clientY;
    if (x < r.left - 6 || x > r.right + 6 || y < r.top - 6 || y > r.bottom + 6) return;
    const t = e.target, onLink = t.closest && t.closest('a.btn, a.cb, #backBtn, #homeBtn') === a, onBackdrop = t.classList && (t.classList.contains('overlay') || t.classList.contains('ov'));
    if (onLink && a.tagName !== 'A') return; // a button arrow gets its own click
    if (onLink || onBackdrop) down = { a, x, y, onLink };
  }, true);
  document.addEventListener('pointerup', e => {
    const d = down; down = null;
    if (!d || (d.onLink && e.defaultPrevented)) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 30) return;
    if (d.a.tagName !== 'A') { setTimeout(() => d.a.click(), 10); return; } // e.g. Chess: closes the pop-up and goes to its menu, a second tap goes home
    const href = d.a.getAttribute('href'); if (!href || href[0] === '#') return;
    setTimeout(() => { try { window.dispatchEvent(new Event('pagehide')); } catch (x) {} location.href = href; }, 10);
  });
})();

// ---------------------------------------------------------------------------
// Taps land under your finger. iOS can leave a page shifted a little (after a bounce, a rotation or
// the keyboard), and then every tap lands away from what you see. Game pages stay pinned at the top.
// The home screen always opens at the top too (Safari would otherwise reopen it where you left it).
(() => {
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  const game = () => document.querySelector('.game');
  const pin = () => { if (game() && (window.scrollY || window.scrollX)) window.scrollTo(0, 0); };
  window.addEventListener('scroll', pin, { passive: true });
  document.addEventListener('focusout', () => setTimeout(pin, 80));
  if (window.visualViewport) { visualViewport.addEventListener('resize', () => setTimeout(pin, 80)); visualViewport.addEventListener('scroll', () => setTimeout(pin, 80)); }
  window.addEventListener('pageshow', () => { if (document.querySelector('.home')) window.scrollTo(0, 0); pin(); });
})();
// Finger position inside an element, in that element's own drawing units (w, h). Use for every canvas tap.
function touchPos(e, el, w, h) {
  const t = (e.changedTouches && e.changedTouches[0]) || e, r = el.getBoundingClientRect();
  return { x: (t.clientX - r.left) * ((w || r.width) / (r.width || 1)), y: (t.clientY - r.top) * ((h || r.height) / (r.height || 1)) };
}

// ---------------------------------------------------------------------------
// Arcade: player level, daily streak, recent games, favorites, daily quests and stickers.
// Works on every page by itself: opening a game counts as playing it, and any new best score counts too.
const Arcade = (() => {
  const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dayOff = (s, n) => { const [y, m, d] = s.split('-').map(Number); return day(new Date(y, m - 1, d + n)); };
  const seedOf = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const QUESTS = {
    play2: { t: 'Play 2 different games', goal: 2 }, play3: { t: 'Play 3 different games', goal: 3 },
    best1: { t: 'Beat your best score in any game', goal: 1 }, opens4: { t: 'Start a game 4 times', goal: 4 },
    fresh1: { t: 'Try a game you have not played this week', goal: 1 }, best2: { t: 'Beat 2 best scores', goal: 2 }
  };
  const STICKERS = {
    first: ['🎮', 'First game'], quest1: ['✅', 'First quest done'], quests10: ['🏅', '10 quests done'], allq: ['🌟', 'All 3 quests in a day'],
    streak3: ['🔥', '3-day streak'], streak7: ['🚀', '7-day streak'], streak30: ['👑', '30-day streak'],
    lvl5: ['⭐', 'Arcade level 5'], lvl10: ['💎', 'Arcade level 10'], best10: ['🏆', '10 new bests'], games10: ['🗺️', 'Played 10 different games'], fav: ['💛', 'Picked a favorite']
  };
  const fresh = () => ({ xp: 0, streak: 0, bestStreak: 0, lastDay: '', freeze: 1, recent: [], fav: [], seen: {}, plays: {}, week: {}, q: null, qDone: 0, bests: 0, stickers: [], newStk: [] });
  let A = Object.assign(fresh(), Store.get('arc', {}));
  const save = () => Store.set('arc', A);
  const level = (xp = A.xp) => Math.floor(Math.sqrt(xp / 30)) + 1;
  const nextAt = l => 30 * l * l;
  function sticker(k) { if (!STICKERS[k] || A.stickers.includes(k)) return; A.stickers.push(k); A.newStk.push(k); toast(STICKERS[k][0] + ' New sticker: ' + STICKERS[k][1]); }
  function xp(n) { const before = level(); A.xp += n; const l = level(); if (l > before) { toast('Arcade level ' + l + '!'); if (l >= 5) sticker('lvl5'); if (l >= 10) sticker('lvl10'); } }
  function quests() {
    const today = day();
    if (!A.q || A.q.day !== today) {
      const keys = Object.keys(QUESTS), s = seedOf(today), pick = [];
      for (let i = 0; pick.length < 3 && i < 20; i++) { const k = keys[(s + i * 7) % keys.length]; if (!pick.includes(k) && !(k === 'best2' && pick.includes('best1')) && !(k === 'play3' && pick.includes('play2'))) pick.push(k); }
      A.q = { day: today, games: [], list: pick.map(k => ({ k, n: 0, done: false })) };
    }
    return A.q;
  }
  function bump(kind, gameId) {
    const q = quests();
    for (const it of q.list) {
      if (it.done) continue;
      if (kind === 'open' && (it.k === 'play2' || it.k === 'play3')) it.n = q.games.length;
      if (kind === 'open' && it.k === 'opens4') it.n++;
      if (kind === 'fresh' && it.k === 'fresh1') it.n++;
      if (kind === 'best' && (it.k === 'best1' || it.k === 'best2')) it.n++;
      if (it.n >= QUESTS[it.k].goal) { it.done = true; A.qDone++; xp(25); toast('Quest done: ' + QUESTS[it.k].t); sticker('quest1'); if (A.qDone >= 10) sticker('quests10'); if (q.list.every(x => x.done)) sticker('allq'); }
    }
  }
  function streakTick() {
    const today = day(); if (A.lastDay === today) return;
    if (A.lastDay === dayOff(today, -1)) A.streak++;
    else if (A.lastDay === dayOff(today, -2) && A.freeze > 0) { A.freeze--; A.streak++; toast('Grace day used. Your streak is safe.'); }
    else A.streak = 1;
    A.lastDay = today; A.bestStreak = Math.max(A.bestStreak, A.streak);
    if (A.streak % 7 === 0 && A.freeze < 2) A.freeze++;
    if (A.streak >= 3) sticker('streak3'); if (A.streak >= 7) sticker('streak7'); if (A.streak >= 30) sticker('streak30');
  }
  function visit(id) {
    if (!id || id === 'index') return;
    streakTick();
    const today = day(), q = quests(), firstToday = !q.games.includes(id);
    for (const k of Object.keys(A.week)) if (k < dayOff(today, -7)) delete A.week[k];
    const playedWeek = Object.values(A.week).some(list => list.includes(id));
    (A.week[today] = A.week[today] || []).includes(id) || A.week[today].push(id);
    A.recent = [id, ...A.recent.filter(x => x !== id)].slice(0, 8);
    A.plays[id] = (A.plays[id] || 0) + 1;
    if (firstToday) { q.games.push(id); xp(5); }
    bump('open', id); if (!playedWeek) bump('fresh', id);
    sticker('first'); if (Object.keys(A.plays).length >= 10) sticker('games10');
    save();
  }
  function best() { A.bests++; xp(10); bump('best'); if (A.bests >= 10) sticker('best10'); save(); }
  function toggleFav(id) { A.fav = A.fav.includes(id) ? A.fav.filter(x => x !== id) : [id, ...A.fav]; if (A.fav.length) sticker('fav'); save(); return A.fav.includes(id); }
  let tq = [], tOn = false;
  function toast(msg) {
    tq.push(msg); if (tOn) return;
    const next = () => {
      const m = tq.shift(); if (!m) { tOn = false; return; } tOn = true;
      const el = document.createElement('div'); el.className = 'arc-toast'; el.textContent = m; el.setAttribute('role', 'status');
      (document.body || document.documentElement).appendChild(el);
      setTimeout(() => el.classList.add('out'), 2200); setTimeout(() => { el.remove(); next(); }, 2600);
    };
    if (document.body) next(); else document.addEventListener('DOMContentLoaded', next);
  }
  const st = document.createElement('style');
  st.textContent = '.arc-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 12px);transform:translateX(-50%);z-index:60;background:rgba(10,30,34,.94);color:#f6f2e7;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 16px;font:800 15px ui-rounded,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.4);pointer-events:none;animation:arcIn .3s ease-out;max-width:90vw;text-align:center}.arc-toast.out{opacity:0;transition:opacity .35s}@keyframes arcIn{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}';
  (document.head || document.documentElement).appendChild(st);
  // New bests count for quests and XP: watch every saved best.
  const BEST = /(_best\d?|_solved|_points|_tower|_done)$/;
  const raw = Store.set.bind(Store);
  Store.set = function (k, v) {
    let up = false;
    if (BEST.test(k) && k !== 'arc') { const old = Store.get(k, 0), n = Array.isArray(v) ? v.length : Number(v) || 0, o = Array.isArray(old) ? old.length : Number(old) || 0; up = n > o && o > 0; }
    raw(k, v); if (up) best();
  };
  const page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { if (document.querySelector('.game')) visit(page); });
  else if (document.querySelector('.game')) visit(page);
  return { get data() { return A; }, level, nextAt, quests, QUESTS, STICKERS, toggleFav, visit, best, xp, sticker, toast, save, day, page, clearNew() { A.newStk = []; save(); } };
})();

// First time a game opens: a preview card with its picture, what it is and three quick tips. Shown once.
(() => {
  if (Arcade.page === 'index') return;
  const go = () => {
    if (!document.querySelector('.game')) return;
    const show = () => {
      const g = (window.ARCADE_GAMES || []).find(x => x.id === Arcade.page);
      const A = Arcade.data; if (!g || !g.tips || A.seen[g.id]) return;
      A.seen[g.id] = 1; Arcade.save();
      const o = document.createElement('div'); o.className = 'overlay on arc-prev'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', g.name);
      o.innerHTML = '<div class="card"><img alt="" src="t2-' + g.pic + '-big.webp"><h2></h2><p class="w"></p><p class="p"></p><ul></ul><div class="row"><button class="btn big">Play</button></div></div>';
      o.querySelector('h2').textContent = g.name; o.querySelector('.w').textContent = g.what; o.querySelector('.p').textContent = g.pitch;
      o.querySelector('ul').innerHTML = g.tips.map(t => '<li></li>').join(''); o.querySelectorAll('li').forEach((li, i) => li.textContent = g.tips[i]);
      o.querySelector('.btn').onclick = () => o.remove();
      o.addEventListener('click', e => { if (e.target === o) o.remove(); });
      document.body.appendChild(o);
    };
    if (window.ARCADE_GAMES) show();
    else { const s = document.createElement('script'); s.src = 'games.js'; s.onload = show; document.head.appendChild(s); }
  };
  const st = document.createElement('style');
  st.textContent = '.arc-prev{z-index:45}.arc-prev .card{padding:0 0 20px;overflow:hidden}.arc-prev img{display:block;width:100%;aspect-ratio:16/11;object-fit:cover;background:#0a2326}.arc-prev h2{margin:14px 18px 2px}.arc-prev .w{margin:0 18px 8px;color:var(--sun);font-weight:800}.arc-prev .p{margin:0 18px 10px;color:var(--ink)}.arc-prev ul{text-align:left;margin:0 18px 16px;padding-left:20px;color:var(--dim)}.arc-prev li{margin:4px 0}';
  document.head.appendChild(st);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(go, 50)); else setTimeout(go, 50);
})();
