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
