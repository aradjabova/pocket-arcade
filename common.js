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
  if (e.target.closest && e.target.closest('.list,.pane,.scroll,.overlay,.seeds,.lvls,.shop,.home,[data-scroll]')) return;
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
