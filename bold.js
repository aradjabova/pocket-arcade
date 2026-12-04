// Pocket Arcade 2.0 "bold" character kit: modern, sleek heroes and enemies for the action games.
// No cute faces: helmets, visors, glowing eyes, rim light. Drawn in code, cached where it matters.
// Everything is drawn around (x, y) = the character's middle; r = about half its width.
const Bold = (() => {
  const TAU = Math.PI * 2;
  const cache = new Map();
  // Draw fn(ctx) into a cached canvas of size (w, h) at 2x and stamp it centered.
  function stamp(ctx, key, w, h, x, y, fn, o = {}) {
    let c = cache.get(key);
    if (!c) {
      const d = Math.min(devicePixelRatio || 1, 2); c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d);
      const g = c.getContext('2d'); g.scale(d, d); g.translate(w / 2, h / 2); fn(g);
      if (cache.size > 400) cache.delete(cache.keys().next().value);
      cache.set(key, c);
    }
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.flip) ctx.scale(-1, 1); if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
    ctx.drawImage(c, -w / 2, -h / 2, w, h); ctx.restore();
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const limb = (g, x1, y1, x2, y2, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const glow = (g, x, y, r, col, a = 0.5) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace(')', ',' + a + ')').replace('rgb', 'rgba')); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const q = (v, n) => Math.round(((v % 1) + 1) % 1 * n) % n;

  // ---------- Nova, the space ranger (top-down-ish 3/4 view, used by Star Ranger) ----------
  function ranger(ctx, x, y, r, o = {}) {
    const f = o.walk ? q(o.ph || 0, 6) : 0, fl = o.flash ? 1 : 0;
    stamp(ctx, 'rg' + Math.round(r) + f + fl, r * 3, r * 3.4, x, y, g => {
      const s = r / 20, sw = Math.sin(f / 6 * TAU) * (o.walk ? 1 : 0);
      g.scale(s, s);
      const white = fl ? '#ffffff' : '#e9eef5', shade = fl ? '#ffd0d0' : '#aab6c6', orange = '#ff8a3d', dark = '#1b2333';
      // legs
      limb(g, -6, 10, -6 - sw * 4, 26, 8, dark); limb(g, 6, 10, 6 + sw * 4, 26, 8, dark);
      limb(g, -6, 10, -6 - sw * 4, 24, 6, shade); limb(g, 6, 10, 6 + sw * 4, 24, 6, shade);
      // jetpack
      g.fillStyle = '#5d6a80'; rr(g, -11, -10, 22, 20, 5); g.fill();
      // torso armor
      const gr = g.createLinearGradient(-14, -14, 14, 14); gr.addColorStop(0, white); gr.addColorStop(1, shade);
      g.fillStyle = gr; g.strokeStyle = dark; g.lineWidth = 2; rr(g, -13, -12, 26, 25, 9); g.fill(); g.stroke();
      g.fillStyle = orange; g.fillRect(-13, -2, 26, 3); g.fillRect(-2, -12, 4, 10);
      g.fillStyle = '#4cc9f0'; g.beginPath(); g.arc(0, 5, 2.6, 0, TAU); g.fill();
      // arm with blaster
      limb(g, 11, -4, 19, 4 + sw * 2, 7, shade); g.fillStyle = dark; rr(g, 15, 2 + sw * 2, 13, 6, 2); g.fill(); g.fillStyle = '#4cc9f0'; g.fillRect(26, 3.5 + sw * 2, 3, 3);
      limb(g, -11, -4, -16, 6 - sw * 2, 7, shade);
      // helmet with visor
      g.fillStyle = white; g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.arc(0, -21, 12, 0, TAU); g.fill(); g.stroke();
      const vg = g.createLinearGradient(-8, -26, 8, -16); vg.addColorStop(0, '#7ee8ff'); vg.addColorStop(1, '#1b6ea8');
      g.fillStyle = vg; rr(g, -9, -27, 18, 10, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)'; rr(g, -6, -26, 7, 3, 1.5); g.fill();
      g.fillStyle = orange; g.fillRect(-12, -22, 3, 6); g.fillRect(9, -22, 3, 6);
    }, { flip: o.flip });
  }

  // ---------- the Hollow Swarm (purple alien bugs; kinds blob, bat, brute, elite) ----------
  function alien(ctx, kind, x, y, r, o = {}) {
    const f = q(o.ph || 0, 6), fl = o.flash ? 1 : 0, look = o.lx < 0 ? 1 : 0;
    stamp(ctx, 'al' + kind + Math.round(r) + f + fl, r * 3.2, r * 3.2, x, y, g => {
      const s = r / 20, a = f / 6 * TAU; g.scale(s, s);
      const body = fl ? '#ffffff' : kind === 'elite' ? '#5a2a8a' : kind === 'brute' ? '#3d3358' : '#6b3aa8';
      const edge = fl ? '#ffb0b0' : '#b77cff', eye = '#ffd23c';
      g.lineCap = 'round';
      if (kind === 'bat') {
        const fla = Math.sin(a) * 10;
        g.fillStyle = fl ? '#fff' : 'rgba(150,80,220,.85)';
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(sd * 18, -14 - fla, sd * 30, -4 - fla); g.quadraticCurveTo(sd * 20, 2, sd * 24, 8 - fla * 0.3); g.quadraticCurveTo(sd * 12, 4, 0, 6); g.fill(); }
        g.strokeStyle = edge; g.lineWidth = 1.5; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(sd * 18, -14 - fla, sd * 30, -4 - fla); g.stroke(); }
        g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 8, 11, 0, 0, TAU); g.fill();
        g.fillStyle = eye; g.beginPath(); g.ellipse(-3.5, -3, 2.2, 1.2, 0.3, 0, TAU); g.ellipse(3.5, -3, 2.2, 1.2, -0.3, 0, TAU); g.fill();
        return;
      }
      const big = kind === 'elite' ? 1.25 : kind === 'brute' ? 1.1 : 0.95;
      g.scale(big, big);
      // legs
      g.strokeStyle = fl ? '#fff' : '#2a1d40'; g.lineWidth = 3;
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const w = Math.sin(a + i * 2 + (sd > 0 ? 1 : 0)) * 3; g.beginPath(); g.moveTo(sd * 6, -4 + i * 6); g.lineTo(sd * 16, -8 + i * 7 + w); g.lineTo(sd * 20, 2 + i * 7 + w); g.stroke(); }
      // body segments
      const gr = g.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, fl ? '#fff' : Art_mix(body, '#ffffff', 0.18)); gr.addColorStop(1, body);
      g.fillStyle = gr; g.strokeStyle = edge; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(0, 6, 11, 12, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, -10, 9, 8, 0, 0, TAU); g.fill(); g.stroke();
      // carapace ridges
      g.strokeStyle = 'rgba(200,150,255,.45)'; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 4 + i * 5, 9 - i, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
      if (kind === 'brute') { g.fillStyle = fl ? '#fff' : '#9be7ff'; for (const sd of [-1, 0, 1]) { g.beginPath(); g.moveTo(sd * 7 - 3, -2 + Math.abs(sd) * 3); g.lineTo(sd * 7, -14 + Math.abs(sd) * 4); g.lineTo(sd * 7 + 3, -2 + Math.abs(sd) * 3); g.fill(); } }
      if (kind === 'elite') { g.fillStyle = fl ? '#fff' : '#ff5fb0'; g.beginPath(); g.moveTo(-9, -15); g.lineTo(-5, -26); g.lineTo(0, -17); g.lineTo(5, -26); g.lineTo(9, -15); g.closePath(); g.fill(); }
      // mandibles and eyes
      g.strokeStyle = fl ? '#fff' : '#d9b3ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -4); g.quadraticCurveTo(-8, 0, -4, 3); g.moveTo(4, -4); g.quadraticCurveTo(8, 0, 4, 3); g.stroke();
      g.fillStyle = eye; g.shadowColor = eye; g.shadowBlur = 6;
      g.beginPath(); g.ellipse(-4 + (look ? -1 : 1), -11, 2.6, 1.4, 0.35, 0, TAU); g.ellipse(4 + (look ? -1 : 1), -11, 2.6, 1.4, -0.35, 0, TAU); g.fill(); g.shadowBlur = 0;
    });
  }
  function Art_mix(a, b, t) { const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; }

  // alien planet ground tile (seamless)
  function planetTile(T = 360) {
    const d = Math.min(devicePixelRatio || 1, 2), c = document.createElement('canvas'); c.width = c.height = T * d;
    const g = c.getContext('2d'); g.scale(d, d);
    g.fillStyle = '#1c1830'; g.fillRect(0, 0, T, T);
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const wrap = (x, y, f) => { for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) f(x + dx, y + dy); };
    for (let i = 0; i < 14; i++) { const x = r() * T, y = r() * T, a = 30 + r() * 50, b = 16 + r() * 26, ro = r() * 3, col = r() < 0.5 ? 'rgba(70,50,120,.35)' : 'rgba(40,90,110,.28)'; wrap(x, y, (X, Y) => { g.fillStyle = col; g.beginPath(); g.ellipse(X, Y, a, b, ro, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 7; i++) { const x = r() * T, y = r() * T, rad = 10 + r() * 18; wrap(x, y, (X, Y) => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(X, Y, rad, 0, TAU); g.fill(); g.strokeStyle = 'rgba(150,130,200,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(X - 1, Y - 1, rad, Math.PI, 1.8 * Math.PI); g.stroke(); }); }
    for (let i = 0; i < 60; i++) { const x = r() * T, y = r() * T, s = 1 + r() * 2; wrap(x, y, (X, Y) => { g.fillStyle = 'rgba(160,150,200,.35)'; g.fillRect(X, Y, s, s); }); }
    for (let i = 0; i < 6; i++) { const x = r() * T, y = r() * T, k = r() < 0.5 ? '#7ee8ff' : '#c58bff'; wrap(x, y, (X, Y) => { glowRaw(g, X, Y - 4, 16, k); g.fillStyle = k; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(X - 4 + j * 4, Y); g.lineTo(X - 2 + j * 4, Y - 10 - j * 3 % 5); g.lineTo(X + j * 4, Y); g.fill(); } }); }
    return c;
  }
  function glowRaw(g, x, y, r, col) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col + '66'); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }

  // ---------- Kai, the rooftop courier (side view, facing right; used by Rooftop Rush) ----------
  // state: 'run' | 'jump' | 'slide' | 'idle' | 'hurt'. (x, y) = middle of the body; r about 14.
  function runner(ctx, x, y, r, o = {}) {
    const st = o.state || 'run', f = st === 'run' ? q(o.ph || 0, 8) : 0;
    stamp(ctx, 'rn' + st + Math.round(r) + f, r * 4, r * 4.4, x, y, g => {
      const s = r / 14, a = f / 8 * TAU; g.scale(s, s);
      const hood = '#2b3f8c', hoodL = '#4060c8', pants = '#1d2233', skin = '#c98e6a', glowc = '#ff8a3d', orange = '#ff8a3d';
      g.lineCap = 'round'; g.lineJoin = 'round';
      if (st === 'slide') {
        limb(g, -4, 10, 18, 14, 7, pants); limb(g, -4, 10, 10, 18, 7, pants);
        g.fillStyle = '#e8edf5'; rr(g, 16, 10, 9, 6, 2); g.fill(); g.fillStyle = glowc; g.fillRect(16, 15, 9, 1.5);
        g.fillStyle = hood; rr(g, -14, -2, 22, 14, 6); g.fill();
        g.fillStyle = '#d8dde6'; rr(g, -18, -4, 11, 9, 2); g.fill(); g.strokeStyle = '#8a93a3'; g.lineWidth = 1; g.strokeRect(-18, -4, 11, 9);
        g.fillStyle = skin; g.beginPath(); g.arc(-12, -8, 6, 0, TAU); g.fill(); g.fillStyle = '#161a26'; g.beginPath(); g.arc(-12, -10, 6.2, Math.PI * 1.05, Math.PI * 2.05); g.fill();
        return;
      }
      const run = st === 'run', air = st === 'jump';
      const l1 = run ? Math.sin(a) : air ? 0.8 : 0.1, l2 = run ? Math.sin(a + Math.PI) : air ? -0.6 : -0.1;
      const leg = (k, col) => { const hx = 0, hy = 8, kx = hx + k * 8, ky = hy + 8 - Math.abs(k) * 2, fx = kx + (k > 0 ? 2 : -6) * Math.abs(k), fy = ky + 9 - (k > 0 ? k * 4 : 0); limb(g, hx, hy, kx, ky, 6.5, col); limb(g, kx, ky, fx, fy, 6, col); g.fillStyle = '#eef2f8'; rr(g, fx - 3, fy - 2, 9, 5, 2); g.fill(); g.fillStyle = glowc; g.fillRect(fx - 3, fy + 2, 9, 1.4); };
      leg(l2, '#141826');
      // back arm
      limb(g, -1, -6, -1 - l1 * 7, 4, 5.5, '#22347a');
      // body (hoodie) leaning forward
      g.save(); g.rotate(run ? 0.18 : air ? -0.05 : 0.05);
      const gr = g.createLinearGradient(-8, -14, 8, 10); gr.addColorStop(0, hoodL); gr.addColorStop(1, hood);
      g.fillStyle = gr; rr(g, -8, -14, 16, 24, 7); g.fill();
      g.fillStyle = orange; g.fillRect(-8, -2, 16, 2);
      // package under the far arm
      g.fillStyle = '#d8dde6'; rr(g, -14, -10, 11, 10, 2); g.fill(); g.strokeStyle = '#8a93a3'; g.lineWidth = 1; g.strokeRect(-14, -10, 11, 10); g.fillStyle = glowc; g.fillRect(-13, -6, 9, 1.2);
      // head: hood back, hair, headphones
      g.fillStyle = hood; g.beginPath(); g.arc(-1, -18, 8.5, 0, TAU); g.fill();
      g.fillStyle = skin; g.beginPath(); g.arc(1.5, -19, 6.5, 0, TAU); g.fill();
      g.fillStyle = '#161a26'; g.beginPath(); g.moveTo(-5, -20); g.quadraticCurveTo(0, -30, 8, -23); g.quadraticCurveTo(4, -24, 2, -21); g.closePath(); g.fill();
      g.fillStyle = '#2b2f3a'; g.beginPath(); g.arc(-2, -18, 3, 0, TAU); g.fill(); g.strokeStyle = '#2b2f3a'; g.lineWidth = 1.6; g.beginPath(); g.arc(1, -19, 7.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.fillStyle = '#161a26'; g.fillRect(5, -20, 1.6, 1.6);
      g.restore();
      leg(l1, pants);
      // front arm swinging
      limb(g, 2, -6, 4 + l2 * 7, 3, 5.5, hoodL); g.fillStyle = skin; g.beginPath(); g.arc(4 + l2 * 7.5, 4, 2.4, 0, TAU); g.fill();
      if (st === 'hurt') { g.fillStyle = 'rgba(255,90,90,.35)'; g.beginPath(); g.arc(0, -4, 22, 0, TAU); g.fill(); }
    }, { rot: o.rot, sx: o.sx, sy: o.sy });
  }

  // ---------- Zip with jet boots (front view; used by Sky Climb) ----------
  function jetter(ctx, x, y, r, o = {}) {
    const rising = !!o.rising, fl = Math.floor(((o.t || 0) * 12) % 3);
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
    const s = r / 16; ctx.scale(s, s);
    // boot flames (not cached, they flicker)
    if (rising) { for (const sd of [-1, 1]) { const len = 14 + fl * 4; const gr = ctx.createLinearGradient(0, 18, 0, 18 + len); gr.addColorStop(0, 'rgba(255,240,180,.95)'); gr.addColorStop(0.4, 'rgba(255,140,60,.8)'); gr.addColorStop(1, 'rgba(255,60,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(sd * 6 - 4, 18); ctx.quadraticCurveTo(sd * 6, 18 + len * 1.2, sd * 6 + 4, 18); ctx.fill(); } }
    ctx.restore();
    stamp(ctx, 'jt' + Math.round(r) + (rising ? 1 : 0), r * 3, r * 3.4, x, y, g => {
      g.scale(s, s); g.lineCap = 'round';
      const suit = '#2a3a5c', suitL = '#3e5684', metal = '#9fb0c8', glowc = '#4cc9f0', skin = '#e2b08c';
      // legs and boots
      limb(g, -5, 6, -6, rising ? 13 : 15, 6, suit); limb(g, 5, 6, 6, rising ? 13 : 15, 6, suit);
      for (const sd of [-1, 1]) { g.fillStyle = metal; rr(g, sd * 6 - 5, 12, 10, 8, 3); g.fill(); g.fillStyle = glowc; g.fillRect(sd * 6 - 4, 18, 8, 2); }
      // body
      const gr = g.createLinearGradient(0, -12, 0, 8); gr.addColorStop(0, suitL); gr.addColorStop(1, suit);
      g.fillStyle = gr; rr(g, -10, -12, 20, 20, 7); g.fill();
      g.fillStyle = glowc; g.fillRect(-1, -10, 2, 14); g.fillStyle = '#ff8a3d'; g.fillRect(-10, 0, 20, 2);
      // arms out for balance
      limb(g, -9, -8, -16, rising ? -14 : -2, 5, suitL); limb(g, 9, -8, 16, rising ? -14 : -2, 5, suitL);
      // head with helmet and goggles
      g.fillStyle = skin; g.beginPath(); g.arc(0, -19, 7.5, 0, TAU); g.fill();
      g.fillStyle = '#334466'; g.beginPath(); g.arc(0, -21, 8.5, Math.PI, TAU); g.fill();
      const vg = g.createLinearGradient(-7, -22, 7, -16); vg.addColorStop(0, '#9af0ff'); vg.addColorStop(1, '#2a7fc0');
      g.fillStyle = vg; rr(g, -7.5, -22, 15, 6, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-5, -21, 4, 1.5);
      g.fillStyle = '#5a3a2a'; g.fillRect(-3, -13, 6, 1.4);
    }, { flip: o.flip, sx: o.sx, sy: o.sy });
  }

  // a hovering security drone (replaces bats in Sky Climb)
  function drone(ctx, x, y, r, o = {}) {
    const f = q(o.ph || 0, 4), dead = o.dead ? 1 : 0;
    stamp(ctx, 'dr' + Math.round(r) + f + dead, r * 3, r * 2.6, x, y, g => {
      const s = r / 15; g.scale(s, s);
      g.strokeStyle = '#3a4560'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -6); g.lineTo(18, -6); g.stroke();
      g.fillStyle = 'rgba(200,220,255,.5)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 18, -8, 9 - f * 1.5, 2, 0, 0, TAU); g.fill(); }
      const gr = g.createLinearGradient(0, -8, 0, 10); gr.addColorStop(0, dead ? '#666' : '#5a6a8a'); gr.addColorStop(1, dead ? '#333' : '#232a3d');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 2, 12, 9, 0, 0, TAU); g.fill();
      g.fillStyle = dead ? '#555' : '#ff3d5a'; g.shadowColor = '#ff3d5a'; g.shadowBlur = dead ? 0 : 8; g.beginPath(); g.arc(0, 3, 3.6, 0, TAU); g.fill(); g.shadowBlur = 0;
      if (dead) { g.strokeStyle = '#ffd23c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -2); g.lineTo(-2, 2); g.moveTo(2, -2); g.lineTo(6, 2); g.stroke(); }
    }, { rot: o.rot });
  }

  return { stamp, ranger, alien, planetTile, runner, jetter, drone, rr, glow: glowRaw };
})();
