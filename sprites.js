// Pocket Arcade character kit.
// One shared style for every hero and creature: soft shaded bodies, a thick
// outline, glossy eyes that blink and change mood, squash and stretch.
// Everything is drawn in code and cached as small images, so hundreds of
// creatures on screen stay smooth on a phone.
(function () {
const Art = {};
const INK = '#1e1533';
Art.INK = INK;

// ---------- colour helpers ----------
function parse(c) {
  if (c[0] === '#') {
    let h = c.slice(1); if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  const m = c.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
}
const MIXC = new Map();
Art.mix = (a, b, t) => {
  const k = a + b + t; let v = MIXC.get(k); if (v) return v;
  const A = parse(a), B = parse(b);
  v = 'rgb(' + A.map((x, i) => Math.round(x + (B[i] - x) * t)).join(',') + ')';
  MIXC.set(k, v); return v;
};
Art.light = (c, t) => Art.mix(c, '#ffffff', t);
Art.dark = (c, t) => Art.mix(c, INK, t);

// ---------- drawing helpers (all sizes relative to r, the body radius) ----------
let R = 20; // current radius while drawing a sprite
function shadeFill(ctx, col, cx, cy, rad) {
  const g = ctx.createRadialGradient(cx - rad * 0.38, cy - rad * 0.48, rad * 0.08, cx, cy, rad * 1.3);
  g.addColorStop(0, Art.light(col, 0.38)); g.addColorStop(0.5, col); g.addColorStop(1, Art.dark(col, 0.32));
  ctx.fillStyle = g;
}
// A body part with an outline outside its edge (stroke first, fill over it).
function part(ctx, path, col, o) {
  o = o || {};
  ctx.beginPath(); path();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineWidth = (o.lw || 0.17) * R; ctx.strokeStyle = o.ink || Art.dark(col, 0.72); ctx.stroke();
  if (o.flat) ctx.fillStyle = col; else shadeFill(ctx, col, o.cx || 0, o.cy || 0, o.rad || R);
  ctx.fill();
}
function gloss(ctx, x, y, w, h, rot, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || -0.5);
  ctx.fillStyle = 'rgba(255,255,255,' + (a == null ? 0.55 : a) + ')';
  ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 1.25, h * 1.6, h * 0.45, 0, 7); ctx.fill();
  ctx.restore();
}
function blush(ctx, x, y, gap, s, col) {
  ctx.fillStyle = col || 'rgba(255,105,150,.42)';
  ctx.beginPath(); ctx.ellipse(x - gap, y, s * 1.25, s * 0.75, 0, 0, 7); ctx.ellipse(x + gap, y, s * 1.25, s * 0.75, 0, 0, 7); ctx.fill();
}
// Eyes: mood is normal, angry, happy, blink, hurt, sad, sleepy, wow
function eyes(ctx, x, y, gap, s, mood, lx, ly, ink) {
  ink = ink || INK; lx = lx || 0; ly = ly || 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const one = (ex, side) => {
    if (mood === 'happy') { ctx.strokeStyle = ink; ctx.lineWidth = s * 0.5; ctx.beginPath(); ctx.arc(ex, y + s * 0.35, s * 0.75, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); return; }
    if (mood === 'blink' || mood === 'sleepy') { ctx.strokeStyle = ink; ctx.lineWidth = s * 0.42; ctx.beginPath(); ctx.arc(ex, y - s * 0.3, s * 0.75, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); return; }
    if (mood === 'hurt') { ctx.strokeStyle = ink; ctx.lineWidth = s * 0.42; ctx.beginPath(); ctx.moveTo(ex - side * s * 0.7, y - s * 0.6); ctx.lineTo(ex + side * s * 0.45, y); ctx.lineTo(ex - side * s * 0.7, y + s * 0.6); ctx.stroke(); return; }
    const big = mood === 'wow' ? 1.25 : 1;
    const g = ctx.createLinearGradient(0, y - s, 0, y + s);
    g.addColorStop(0, ink); g.addColorStop(1, Art.mix(ink, '#5b6bd6', 0.55));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ex + lx * s * 0.25, y + ly * s * 0.25, s * 0.82 * big, s * 1.08 * big, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex + lx * s * 0.25 - s * 0.3, y + ly * s * 0.25 - s * 0.42, s * 0.36 * big, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + lx * s * 0.25 + s * 0.3, y + ly * s * 0.25 + s * 0.42, s * 0.16 * big, 0, 7); ctx.fill();
    if (mood === 'angry') {
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.5;
      ctx.beginPath(); ctx.moveTo(ex - side * s * 1.05, y - s * 1.65); ctx.lineTo(ex + side * s * 0.75, y - s * 1.05); ctx.stroke();
    }
    if (mood === 'sad') {
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.4;
      ctx.beginPath(); ctx.moveTo(ex - side * s * 0.9, y - s * 1.15); ctx.lineTo(ex + side * s * 0.6, y - s * 1.6); ctx.stroke();
    }
  };
  one(x - gap, -1); one(x + gap, 1);
}
// Mouth: smile, open, grin, fang, frown, o, tiny, teeth, wavy
function mouth(ctx, x, y, w, kind, ink) {
  ink = ink || INK;
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, w * 0.32);
  if (kind === 'smile' || kind === 'tiny') { const k = kind === 'tiny' ? 0.6 : 1; ctx.beginPath(); ctx.arc(x, y - w * 0.35 * k, w * 0.7 * k, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); return; }
  if (kind === 'frown') { ctx.beginPath(); ctx.arc(x, y + w * 0.55, w * 0.6, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); return; }
  if (kind === 'wavy') { ctx.beginPath(); ctx.moveTo(x - w * 0.8, y); ctx.quadraticCurveTo(x - w * 0.4, y - w * 0.4, x, y); ctx.quadraticCurveTo(x + w * 0.4, y + w * 0.4, x + w * 0.8, y); ctx.stroke(); return; }
  if (kind === 'o') { ctx.beginPath(); ctx.ellipse(x, y, w * 0.38, w * 0.5, 0, 0, 7); ctx.fill(); return; }
  if (kind === 'open' || kind === 'grin') {
    ctx.beginPath(); ctx.moveTo(x - w * 0.8, y - w * 0.15); ctx.quadraticCurveTo(x, y - w * 0.3, x + w * 0.8, y - w * 0.15); ctx.quadraticCurveTo(x + w * 0.6, y + w * (kind === 'grin' ? 0.8 : 1), x, y + w * (kind === 'grin' ? 0.85 : 1.05)); ctx.quadraticCurveTo(x - w * 0.6, y + w * (kind === 'grin' ? 0.8 : 1), x - w * 0.8, y - w * 0.15); ctx.fill();
    ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.ellipse(x, y + w * 0.62, w * 0.42, w * 0.25, 0, 0, 7); ctx.fill();
    if (kind === 'grin') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y - w * 0.12); ctx.lineTo(x + w * 0.55, y - w * 0.12); ctx.lineTo(x + w * 0.45, y + w * 0.12); ctx.lineTo(x - w * 0.45, y + w * 0.12); ctx.fill(); }
    return;
  }
  if (kind === 'fang' || kind === 'teeth') {
    ctx.beginPath(); ctx.moveTo(x - w * 0.75, y - w * 0.1); ctx.quadraticCurveTo(x, y + w * 0.55, x + w * 0.75, y - w * 0.1); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = ink; ctx.lineWidth = w * 0.14;
    const fang = fx => { ctx.beginPath(); ctx.moveTo(fx - w * 0.18, y + w * 0.08); ctx.lineTo(fx, y + w * 0.48); ctx.lineTo(fx + w * 0.18, y + w * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke(); };
    if (kind === 'fang') fang(x + w * 0.35); else { fang(x - w * 0.32); fang(x + w * 0.32); }
  }
}

// ---------- Sleek look (Dec 3): no blush, sharp glowing eyes, small stern mouths, deeper colors ----------
// The cozy games (Cozy Acres, Bake Shop, Critter Quest, Veggie Heroes) don't use this kit, so this only
// changes the action and puzzle games. Set Art.SLEEK = false before drawing to get the old cute look.
Art.SLEEK = true;
const cuteEyes = eyes, cuteMouth = mouth, cuteBlush = blush, cuteGloss = gloss;
blush = function () { if (!Art.SLEEK) cuteBlush.apply(null, arguments); };
gloss = function (ctx, x, y, w, h, rot, a) { cuteGloss(ctx, x, y, w, h, rot, Art.SLEEK ? (a == null ? 0.55 : a) * 0.45 : a); };
eyes = function (ctx, x, y, gap, s, mood, lx, ly, ink) {
  if (!Art.SLEEK || mood === 'hurt') return cuteEyes(ctx, x, y, gap, s, mood, lx, ly, ink);
  ink = ink || INK; lx = lx || 0; ly = ly || 0;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const glowCol = Art.SLEEK_EYE || '#8ff3ff';
  const one = (ex, side) => {
    if (mood === 'blink' || mood === 'sleepy') { ctx.strokeStyle = ink; ctx.lineWidth = s * 0.4; ctx.beginPath(); ctx.moveTo(ex - s * 0.8, y); ctx.lineTo(ex + s * 0.8, y); ctx.stroke(); return; }
    const slant = mood === 'angry' ? 0.42 : mood === 'sad' ? -0.32 : 0.2;
    const h = mood === 'happy' ? 0.38 : mood === 'wow' ? 0.95 : 0.62;
    const cx = ex + lx * s * 0.2, cy = y + ly * s * 0.2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-side * slant);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 0, s * 1.0, s * h + s * 0.16, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, -s * h, 0, s * h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, glowCol);
    ctx.shadowColor = glowCol; ctx.shadowBlur = s * 1.2;
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.78, s * h * 0.78, 0, 0, 7); ctx.fill();
    ctx.restore();
    if (mood === 'angry' || mood === 'normal' || !mood) { ctx.strokeStyle = ink; ctx.lineWidth = s * (mood === 'angry' ? 0.55 : 0.42); ctx.beginPath(); ctx.moveTo(ex + side * s * 1.1, y - s * (mood === 'angry' ? 1.45 : 1.3)); ctx.lineTo(ex - side * s * 0.7, y - s * (mood === 'angry' ? 0.72 : 1.0)); ctx.stroke(); }
  };
  one(x - gap, -1); one(x + gap, 1);
};
mouth = function (ctx, x, y, w, kind, ink) {
  if (!Art.SLEEK || kind === 'fang' || kind === 'teeth') return cuteMouth(ctx, x, y, w, kind, ink);
  ink = ink || INK; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(1, w * 0.3);
  const k = kind === 'tiny' ? 0.35 : kind === 'open' || kind === 'grin' || kind === 'o' ? 0.55 : 0.45;
  ctx.beginPath(); ctx.moveTo(x - w * k, y); ctx.lineTo(x + w * k, y); ctx.stroke();
};
const cutePart = part;
const deepCol = col => (typeof col === 'string' && col[0] === '#' && col.length === 7) ? Art.mix(Art.mix(col, '#6b7184', 0.18), '#10131f', 0.14) : col;
part = function (ctx, path, col, o) { return cutePart(ctx, path, Art.SLEEK ? deepCol(col) : col, o); };
Art.deep = deepCol;
Art.eyes = eyes; Art.mouth = mouth; Art.blush = blush; Art.gloss = gloss;

// A leaf shape pointing along +x from the origin
function leafPath(ctx, len, wid) { ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.45, -wid, len, 0); ctx.quadraticCurveTo(len * 0.45, wid, 0, 0); }
function leaf(ctx, x, y, ang, len, wid, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  part(ctx, () => leafPath(ctx, len, wid), col, { cx: len * 0.5, cy: 0, rad: len * 0.6, lw: 0.13 });
  ctx.strokeStyle = Art.dark(col, 0.35); ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(len * 0.1, 0); ctx.quadraticCurveTo(len * 0.5, -wid * 0.1, len * 0.85, 0); ctx.stroke();
  ctx.restore();
}
function crown(ctx, x, y, w, col) {
  col = col || '#ffc93c';
  ctx.save(); ctx.translate(x, y);
  part(ctx, () => { ctx.moveTo(-w, 0); ctx.lineTo(-w * 1.05, -w * 0.95); ctx.lineTo(-w * 0.5, -w * 0.45); ctx.lineTo(0, -w * 1.2); ctx.lineTo(w * 0.5, -w * 0.45); ctx.lineTo(w * 1.05, -w * 0.95); ctx.lineTo(w, 0); ctx.closePath(); }, col, { cx: 0, cy: -w * 0.5, rad: w, lw: 0.12 });
  ctx.fillStyle = '#ff6b8b'; ctx.beginPath(); ctx.arc(0, -w * 0.38, w * 0.17, 0, 7); ctx.fill();
  ctx.fillStyle = '#7ee0ff'; ctx.beginPath(); ctx.arc(-w * 0.58, -w * 0.25, w * 0.12, 0, 7); ctx.arc(w * 0.58, -w * 0.25, w * 0.12, 0, 7); ctx.fill();
  ctx.restore();
}
function feet(ctx, y, gap, s, col, ph) {
  const k = Math.sin((ph || 0) * Math.PI * 2);
  part(ctx, () => { ctx.ellipse(-gap, y - Math.max(0, k) * s * 0.6, s, s * 0.62, 0, 0, 7); }, col, { cx: -gap, cy: y, rad: s * 1.4, lw: 0.13 });
  part(ctx, () => { ctx.ellipse(gap, y - Math.max(0, -k) * s * 0.6, s, s * 0.62, 0, 0, 7); }, col, { cx: gap, cy: y, rad: s * 1.4, lw: 0.13 });
}
Art.leaf = leaf; Art.crown = crown;
Art.crownAt = (ctx, x, y, w, col) => { R = w * 2.6; crown(ctx, x, y, w, col); };

// ---------- the cast ----------
// Each draws centred on (0,0) at body radius r. o: { col, mood, ph (0..1 animation phase), lx, ly (look), plus extras }
const C = {};

// Sprout, the arcade's mascot
C.sprout = (ctx, r, o) => {
  const col = o.col || '#4fdc8f', ph = o.ph || 0, bounce = o.walk ? Math.abs(Math.sin(ph * Math.PI * 2)) * r * 0.06 : 0;
  if (o.cape) { part(ctx, () => { ctx.moveTo(-r * 0.7, -r * 0.2); ctx.quadraticCurveTo(-r * 1.25, r * 0.6, -r * 0.95 - Math.sin(ph * 6.28) * r * 0.12, r * 1.02); ctx.lineTo(r * 0.95, r * 1.02); ctx.quadraticCurveTo(r * 1.25, r * 0.6, r * 0.7, -r * 0.2); ctx.closePath(); }, o.cape, { lw: 0.14 }); }
  feet(ctx, r * 0.86, r * 0.42, r * 0.27, Art.dark(col, 0.25), o.walk ? ph : 0);
  ctx.save(); ctx.translate(0, -bounce);
  // stem and leaves
  const sway = Math.sin(ph * Math.PI * 2) * 0.12;
  ctx.strokeStyle = Art.dark('#2fae66', 0.6); ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -r * 0.82); ctx.quadraticCurveTo(r * 0.05, -r * 1.12, r * 0.02 + sway * r, -r * 1.28); ctx.stroke();
  ctx.strokeStyle = '#2fae66'; ctx.lineWidth = r * 0.09;
  ctx.beginPath(); ctx.moveTo(0, -r * 0.82); ctx.quadraticCurveTo(r * 0.05, -r * 1.12, r * 0.02 + sway * r, -r * 1.28); ctx.stroke();
  leaf(ctx, r * 0.02 + sway * r, -r * 1.26, -0.45 + sway, r * 1.15, r * 0.48, '#36c46f');
  leaf(ctx, r * 0.02 + sway * r, -r * 1.24, Math.PI + 0.4 + sway, r * 0.9, r * 0.4, '#5ad98d');
  // body
  part(ctx, () => ctx.ellipse(0, 0, r * 1.02, r * 0.94, 0, 0, 7), col);
  ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(0, r * 0.38, r * 0.55, r * 0.38, 0, 0, 7); ctx.fill();
  gloss(ctx, -r * 0.45, -r * 0.5, r * 0.22, r * 0.12);
  const lx = o.lx || 0, ly = o.ly || 0;
  eyes(ctx, lx * r * 0.12, -r * 0.08 + ly * r * 0.08, r * 0.34, r * 0.17, o.mood || 'normal', lx, ly);
  blush(ctx, lx * r * 0.1, r * 0.2, r * 0.58, r * 0.11);
  mouth(ctx, lx * r * 0.12, r * 0.26 + ly * r * 0.05, r * 0.2, o.mouth || (o.mood === 'hurt' ? 'o' : 'smile'));
  ctx.restore();
  if (o.sword) {
    ctx.save(); ctx.translate(r * 0.92, r * 0.25); ctx.rotate(-0.7 + (o.swing || 0));
    part(ctx, () => { ctx.moveTo(-r * 0.08, 0); ctx.lineTo(-r * 0.08, -r * 1.0); ctx.lineTo(0, -r * 1.18); ctx.lineTo(r * 0.08, -r * 1.0); ctx.lineTo(r * 0.08, 0); ctx.closePath(); }, '#e8f2ff', { lw: 0.1, cx: 0, cy: -r * 0.6, rad: r * 0.8 });
    part(ctx, () => ctx.rect(-r * 0.28, -r * 0.04, r * 0.56, r * 0.13), '#ffc93c', { lw: 0.1 });
    part(ctx, () => ctx.rect(-r * 0.07, r * 0.08, r * 0.14, r * 0.3), '#a0623a', { lw: 0.1 });
    ctx.restore();
  }
  if (o.shield) {
    ctx.save(); ctx.translate(-r * 0.95, r * 0.3);
    part(ctx, () => { ctx.moveTo(-r * 0.32, -r * 0.35); ctx.lineTo(r * 0.32, -r * 0.35); ctx.lineTo(r * 0.3, r * 0.08); ctx.quadraticCurveTo(0, r * 0.45, -r * 0.3, r * 0.08); ctx.closePath(); }, '#4cc9f0', { lw: 0.12 });
    ctx.restore();
  }
  if (o.crown) crown(ctx, 0, -r * 0.86, r * 0.34);
};

// Gloom slime: wobbling drop of goo
C.slime = (ctx, r, o) => {
  const col = o.col || '#9b5de5', w = Math.sin((o.ph || 0) * Math.PI * 2) * 0.07;
  ctx.save(); ctx.scale(1 + w, 1 - w); ctx.translate(0, r * w * 0.9);
  part(ctx, () => {
    ctx.moveTo(0, -r * 1.12);
    ctx.bezierCurveTo(r * 0.45, -r * 1.0, r * 1.12, -r * 0.2, r * 1.08, r * 0.55);
    ctx.quadraticCurveTo(r * 1.05, r * 0.9, r * 0.7, r * 0.9);
    ctx.quadraticCurveTo(r * 0.45, r * 1.05, r * 0.2, r * 0.9);
    ctx.quadraticCurveTo(-r * 0.15, r * 1.02, -r * 0.45, r * 0.9);
    ctx.quadraticCurveTo(-r * 1.05, r * 0.95, -r * 1.08, r * 0.55);
    ctx.bezierCurveTo(-r * 1.12, -r * 0.2, -r * 0.45, -r * 1.0, 0, -r * 1.12);
  }, col, { cy: r * 0.1 });
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(r * 0.55, r * 0.35, r * 0.12, 0, 7); ctx.arc(-r * 0.62, r * 0.1, r * 0.08, 0, 7); ctx.fill();
  gloss(ctx, -r * 0.42, -r * 0.45, r * 0.24, r * 0.13);
  eyes(ctx, (o.lx || 0) * r * 0.12, r * 0.02, r * 0.36, r * 0.17, o.mood || 'angry', o.lx, o.ly);
  blush(ctx, 0, r * 0.32, r * 0.62, r * 0.1, 'rgba(255,120,200,.35)');
  mouth(ctx, (o.lx || 0) * r * 0.12, r * 0.4, r * 0.22, o.mouth || 'fang');
  if (o.crown) crown(ctx, 0, -r * 0.95, r * 0.42);
  ctx.restore();
};

// Cave bat
C.bat = (ctx, r, o) => {
  const col = o.col || '#f15bb5', f = Math.sin((o.ph || 0) * Math.PI * 2);
  const wing = s => {
    ctx.save(); ctx.scale(s, 1); ctx.rotate(-0.25 - f * 0.45);
    part(ctx, () => {
      ctx.moveTo(r * 0.5, -r * 0.2);
      ctx.quadraticCurveTo(r * 1.3, -r * 1.0, r * 2.05, -r * 0.55);
      ctx.quadraticCurveTo(r * 1.85, -r * 0.1, r * 1.95, r * 0.25);
      ctx.quadraticCurveTo(r * 1.6, r * 0.05, r * 1.45, r * 0.45);
      ctx.quadraticCurveTo(r * 1.15, r * 0.15, r * 0.95, r * 0.5);
      ctx.quadraticCurveTo(r * 0.75, r * 0.2, r * 0.5, r * 0.3);
      ctx.closePath();
    }, Art.dark(col, 0.28), { cx: r * 1.2, cy: -r * 0.2, rad: r * 1.1, lw: 0.13 });
    ctx.restore();
  };
  wing(1); wing(-1);
  // ears
  part(ctx, () => { ctx.moveTo(-r * 0.7, -r * 0.45); ctx.lineTo(-r * 0.62, -r * 1.25); ctx.lineTo(-r * 0.15, -r * 0.8); ctx.closePath(); }, col, { lw: 0.15 });
  part(ctx, () => { ctx.moveTo(r * 0.7, -r * 0.45); ctx.lineTo(r * 0.62, -r * 1.25); ctx.lineTo(r * 0.15, -r * 0.8); ctx.closePath(); }, col, { lw: 0.15 });
  ctx.fillStyle = Art.light(col, 0.35); ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.62); ctx.lineTo(-r * 0.55, -r * 1.0); ctx.lineTo(-r * 0.3, -r * 0.78); ctx.fill(); ctx.beginPath(); ctx.moveTo(r * 0.55, -r * 0.62); ctx.lineTo(r * 0.55, -r * 1.0); ctx.lineTo(r * 0.3, -r * 0.78); ctx.fill();
  part(ctx, () => ctx.ellipse(0, 0, r * 0.95, r * 0.88, 0, 0, 7), col);
  gloss(ctx, -r * 0.4, -r * 0.45, r * 0.2, r * 0.11);
  eyes(ctx, (o.lx || 0) * r * 0.1, -r * 0.05, r * 0.34, r * 0.16, o.mood || 'angry', o.lx, o.ly);
  mouth(ctx, (o.lx || 0) * r * 0.1, r * 0.32, r * 0.22, 'teeth');
};

// Thorn beetle
C.beetle = (ctx, r, o) => {
  const col = o.col || '#3ddc97', ph = (o.ph || 0) * Math.PI * 2;
  ctx.strokeStyle = INK; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  for (let k = -1; k <= 1; k++) {
    const wig = Math.sin(ph + k) * r * 0.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.2 + k * r * 0.32); ctx.lineTo(-r * 1.2, r * 0.1 + k * r * 0.45 + wig); ctx.lineTo(-r * 1.35, r * 0.4 + k * r * 0.45 + wig); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.6, r * 0.2 + k * r * 0.32); ctx.lineTo(r * 1.2, r * 0.1 + k * r * 0.45 - wig); ctx.lineTo(r * 1.35, r * 0.4 + k * r * 0.45 - wig); ctx.stroke();
  }
  // horn
  part(ctx, () => { ctx.moveTo(-r * 0.2, -r * 0.7); ctx.quadraticCurveTo(-r * 0.1, -r * 1.35, r * 0.25, -r * 1.45); ctx.quadraticCurveTo(r * 0.05, -r * 1.1, r * 0.22, -r * 0.72); ctx.closePath(); }, '#ffe1a8', { lw: 0.13 });
  part(ctx, () => ctx.ellipse(0, 0, r * 1.0, r * 0.92, 0, 0, 7), col);
  ctx.strokeStyle = Art.dark(col, 0.6); ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, -r * 0.2); ctx.stroke();
  ctx.fillStyle = Art.dark(col, 0.25); ctx.beginPath(); ctx.arc(-r * 0.5, -r * 0.45, r * 0.12, 0, 7); ctx.arc(r * 0.5, -r * 0.45, r * 0.12, 0, 7); ctx.arc(-r * 0.25, -r * 0.7, r * 0.08, 0, 7); ctx.arc(r * 0.25, -r * 0.7, r * 0.08, 0, 7); ctx.fill();
  // face plate
  part(ctx, () => ctx.ellipse(0, r * 0.3, r * 0.7, r * 0.5, 0, 0, 7), Art.light(col, 0.55), { lw: 0.1, cy: r * 0.3, rad: r * 0.7 });
  gloss(ctx, -r * 0.5, -r * 0.55, r * 0.22, r * 0.1);
  eyes(ctx, 0, r * 0.22, r * 0.28, r * 0.14, o.mood || 'angry', o.lx, o.ly);
  mouth(ctx, 0, r * 0.52, r * 0.16, 'frown');
};

// Ember imp: a little flame with horns
C.imp = (ctx, r, o) => {
  const col = o.col || '#ff9f43', fl = Math.sin((o.ph || 0) * Math.PI * 2);
  const flame = (sc, c2, lw) => part(ctx, () => {
    ctx.moveTo(0, -r * 1.55 * sc - fl * r * 0.12);
    ctx.quadraticCurveTo(r * 0.35 * sc, -r * 1.0 * sc, r * 0.55 * sc, -r * 1.15 * sc + fl * r * 0.08);
    ctx.quadraticCurveTo(r * 1.15 * sc, -r * 0.3 * sc, r * 0.95 * sc, r * 0.45 * sc);
    ctx.quadraticCurveTo(r * 0.75 * sc, r * 0.98 * sc, 0, r * 0.98 * sc);
    ctx.quadraticCurveTo(-r * 0.75 * sc, r * 0.98 * sc, -r * 0.95 * sc, r * 0.45 * sc);
    ctx.quadraticCurveTo(-r * 1.15 * sc, -r * 0.3 * sc, -r * 0.55 * sc, -r * 1.15 * sc - fl * r * 0.08);
    ctx.quadraticCurveTo(-r * 0.35 * sc, -r * 1.0 * sc, 0, -r * 1.55 * sc - fl * r * 0.12);
  }, c2, { lw, cy: r * 0.1 });
  flame(1, col, 0.17);
  ctx.save(); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(0, r * 0.25, r * 0.62, r * 0.55, 0, 0, 7); ctx.fillStyle = Art.light('#ffd166', 0.3); ctx.fill(); ctx.restore();
  // horns
  part(ctx, () => { ctx.moveTo(-r * 0.62, -r * 0.42); ctx.quadraticCurveTo(-r * 1.05, -r * 0.85, -r * 0.82, -r * 1.12); ctx.quadraticCurveTo(-r * 0.72, -r * 0.75, -r * 0.35, -r * 0.62); ctx.closePath(); }, '#7a3b2a', { lw: 0.1, flat: 1 });
  part(ctx, () => { ctx.moveTo(r * 0.62, -r * 0.42); ctx.quadraticCurveTo(r * 1.05, -r * 0.85, r * 0.82, -r * 1.12); ctx.quadraticCurveTo(r * 0.72, -r * 0.75, r * 0.35, -r * 0.62); ctx.closePath(); }, '#7a3b2a', { lw: 0.1, flat: 1 });
  eyes(ctx, 0, r * 0.05, r * 0.32, r * 0.16, o.mood || 'angry', o.lx, o.ly);
  mouth(ctx, 0, r * 0.4, r * 0.24, o.mouth || 'grin');
};

// Stone brute / rock golem
C.rock = (ctx, r, o) => {
  const col = o.col || '#a9b8bb';
  feet(ctx, r * 0.9, r * 0.5, r * 0.32, Art.dark(col, 0.3), o.walk ? o.ph : 0);
  // arms
  part(ctx, () => ctx.ellipse(-r * 1.05, r * 0.25, r * 0.34, r * 0.42, 0.3, 0, 7), Art.dark(col, 0.1), { cx: -r, cy: r * 0.2, rad: r * 0.5 });
  part(ctx, () => ctx.ellipse(r * 1.05, r * 0.25, r * 0.34, r * 0.42, -0.3, 0, 7), Art.dark(col, 0.1), { cx: r, cy: r * 0.2, rad: r * 0.5 });
  part(ctx, () => {
    ctx.moveTo(-r * 0.95, r * 0.55); ctx.lineTo(-r * 1.0, -r * 0.35); ctx.lineTo(-r * 0.55, -r * 0.95); ctx.lineTo(r * 0.25, -r * 1.02);
    ctx.lineTo(r * 0.92, -r * 0.62); ctx.lineTo(r * 1.02, r * 0.4); ctx.lineTo(r * 0.6, r * 0.92); ctx.lineTo(-r * 0.55, r * 0.92); ctx.closePath();
  }, col, { lw: 0.17 });
  ctx.strokeStyle = Art.dark(col, 0.4); ctx.lineWidth = r * 0.06;
  ctx.beginPath(); ctx.moveTo(r * 0.55, -r * 0.75); ctx.lineTo(r * 0.38, -r * 0.45); ctx.lineTo(r * 0.55, -r * 0.3); ctx.moveTo(-r * 0.75, r * 0.45); ctx.lineTo(-r * 0.5, r * 0.62); ctx.stroke();
  // moss
  part(ctx, () => { ctx.moveTo(-r * 0.62, -r * 0.88); ctx.quadraticCurveTo(-r * 0.3, -r * 1.25, r * 0.1, -r * 1.0); ctx.quadraticCurveTo(r * 0.35, -r * 1.2, r * 0.6, -r * 0.82); ctx.quadraticCurveTo(0, -r * 0.7, -r * 0.62, -r * 0.88); }, '#6bcf63', { lw: 0.1 });
  gloss(ctx, -r * 0.55, -r * 0.4, r * 0.16, r * 0.09, -0.6, 0.4);
  eyes(ctx, 0, -r * 0.08, r * 0.34, r * 0.15, o.mood || 'angry', o.lx, o.ly);
  mouth(ctx, 0, r * 0.38, r * 0.24, o.mouth || 'frown');
};

// Frost wisp: a chilly little ghost
C.wisp = (ctx, r, o) => {
  const col = o.col || '#7fd8f7', ph = (o.ph || 0) * Math.PI * 2;
  { const g = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.5); g.addColorStop(0, 'rgba(190,240,255,.5)'); g.addColorStop(1, 'rgba(190,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, 7); ctx.fill(); }
  part(ctx, () => {
    ctx.moveTo(-r * 0.95, 0); ctx.arc(0, 0, r * 0.95, Math.PI, 0);
    ctx.lineTo(r * 0.95, r * 0.6);
    for (let i = 0; i < 4; i++) { const x0 = r * 0.95 - i * r * 0.475, x1 = x0 - r * 0.475; ctx.quadraticCurveTo((x0 + x1) / 2, r * (1.25 + Math.sin(ph + i) * 0.12), x1, r * 0.75); }
    ctx.closePath();
  }, col, { cy: -r * 0.1 });
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = r * 0.06; ctx.globalAlpha = 0.8;
  for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; ctx.beginPath(); ctx.moveTo(r * 0.55 + Math.cos(a) * r * 0.16, -r * 0.55 + Math.sin(a) * r * 0.16); ctx.lineTo(r * 0.55 - Math.cos(a) * r * 0.16, -r * 0.55 - Math.sin(a) * r * 0.16); ctx.stroke(); }
  ctx.globalAlpha = 1;
  gloss(ctx, -r * 0.45, -r * 0.5, r * 0.2, r * 0.1);
  eyes(ctx, 0, -r * 0.05, r * 0.32, r * 0.16, o.mood || 'sad', o.lx, o.ly);
  mouth(ctx, 0, r * 0.35, r * 0.18, o.mouth || 'o');
  blush(ctx, 0, r * 0.2, r * 0.55, r * 0.1, 'rgba(120,170,255,.45)');
};

// Big horned boss (survivor giant, idle boss)
C.giant = (ctx, r, o) => {
  const col = o.col || '#ff8c42';
  part(ctx, () => { ctx.moveTo(-r * 0.75, -r * 0.55); ctx.quadraticCurveTo(-r * 1.4, -r * 1.0, -r * 1.2, -r * 1.55); ctx.quadraticCurveTo(-r * 0.95, -r * 1.05, -r * 0.35, -r * 0.88); ctx.closePath(); }, '#fff1c9', { lw: 0.12 });
  part(ctx, () => { ctx.moveTo(r * 0.75, -r * 0.55); ctx.quadraticCurveTo(r * 1.4, -r * 1.0, r * 1.2, -r * 1.55); ctx.quadraticCurveTo(r * 0.95, -r * 1.05, r * 0.35, -r * 0.88); ctx.closePath(); }, '#fff1c9', { lw: 0.12 });
  feet(ctx, r * 0.9, r * 0.5, r * 0.3, Art.dark(col, 0.3), o.walk ? o.ph : 0);
  part(ctx, () => ctx.ellipse(-r * 1.0, r * 0.25, r * 0.3, r * 0.38, 0.4, 0, 7), Art.dark(col, 0.1));
  part(ctx, () => ctx.ellipse(r * 1.0, r * 0.25, r * 0.3, r * 0.38, -0.4, 0, 7), Art.dark(col, 0.1));
  part(ctx, () => ctx.ellipse(0, 0, r * 1.0, r * 0.95, 0, 0, 7), col);
  ctx.fillStyle = Art.light(col, 0.4); ctx.beginPath(); ctx.ellipse(0, r * 0.42, r * 0.55, r * 0.4, 0, 0, 7); ctx.fill();
  gloss(ctx, -r * 0.45, -r * 0.5, r * 0.2, r * 0.1);
  eyes(ctx, 0, -r * 0.12, r * 0.36, r * 0.17, o.mood || 'angry', o.lx, o.ly);
  mouth(ctx, 0, r * 0.32, r * 0.3, 'teeth');
  if (o.crown !== false) crown(ctx, 0, -r * 0.82, r * 0.38);
};

// Pink bird (Sprout Dash)
C.bird = (ctx, r, o) => {
  const col = o.col || '#f15bb5', f = Math.sin((o.ph || 0) * Math.PI * 2);
  part(ctx, () => { ctx.moveTo(r * 0.85, -r * 0.05); ctx.lineTo(r * 1.55, -r * 0.35); ctx.lineTo(r * 1.45, r * 0.15); ctx.closePath(); }, Art.dark(col, 0.2), { lw: 0.12 });
  part(ctx, () => { ctx.moveTo(-r * 0.2, -r * 0.9); ctx.quadraticCurveTo(-r * 0.1, -r * 1.35, r * 0.25, -r * 1.25); ctx.quadraticCurveTo(r * 0.05, -r * 1.0, r * 0.2, -r * 0.85); ctx.closePath(); }, Art.dark(col, 0.15), { lw: 0.12 });
  part(ctx, () => ctx.ellipse(0, 0, r * 1.0, r * 0.88, 0, 0, 7), col);
  ctx.fillStyle = Art.light(col, 0.5); ctx.beginPath(); ctx.ellipse(-r * 0.15, r * 0.35, r * 0.5, r * 0.38, 0, 0, 7); ctx.fill();
  // beak points left (the way it flies)
  part(ctx, () => { ctx.moveTo(-r * 0.85, -r * 0.15); ctx.lineTo(-r * 1.45, r * 0.05); ctx.lineTo(-r * 0.85, r * 0.25); ctx.closePath(); }, '#ffc93c', { lw: 0.12 });
  ctx.save(); ctx.translate(r * 0.15, -r * 0.05); ctx.rotate(-0.3 - f * 0.7);
  part(ctx, () => { ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.5, -r * 0.9, r * 1.05, -r * 0.6); ctx.quadraticCurveTo(r * 0.7, r * 0.05, 0, r * 0.15); ctx.closePath(); }, Art.light(col, 0.15), { lw: 0.12, cx: r * 0.4, cy: -r * 0.3, rad: r * 0.6 });
  ctx.restore();
  gloss(ctx, -r * 0.4, -r * 0.5, r * 0.18, r * 0.09);
  eyes(ctx, -r * 0.42, -r * 0.2, r * 0.0, r * 0.16, o.mood || 'angry');
};

// ---------- Sprout Squad heroes (four forms each) ----------
function aura(ctx, r, col, f) {
  if (f < 2) return;
  const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.7);
  g.addColorStop(0, Art.mix(col, '#ffffff', 0.3).replace('rgb', 'rgba').replace(')', ',.45)')); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.7, 0, 7); ctx.fill();
}
C.pebble = (ctx, r, o) => {
  const f = o.form || 0, col = ['#b7c4c6', '#a3aeb3', '#8f9aa8', '#9aa3c2'][f];
  aura(ctx, r, '#c9d6ff', f);
  if (f >= 1) { part(ctx, () => ctx.ellipse(-r * 1.0, r * 0.3, r * 0.3, r * 0.38, 0.4, 0, 7), Art.dark(col, 0.1)); part(ctx, () => ctx.ellipse(r * 1.0, r * 0.3, r * 0.3, r * 0.38, -0.4, 0, 7), Art.dark(col, 0.1)); }
  part(ctx, () => { ctx.moveTo(-r * 0.95, r * 0.6); ctx.quadraticCurveTo(-r * 1.1, -r * 0.5, -r * 0.4, -r * 0.92); ctx.quadraticCurveTo(r * 0.4, -r * 1.12, r * 0.92, -r * 0.45); ctx.quadraticCurveTo(r * 1.15, r * 0.5, r * 0.75, r * 0.9); ctx.quadraticCurveTo(0, r * 1.05, -r * 0.95, r * 0.6); }, col);
  if (f >= 2) { ctx.fillStyle = '#7ee0ff'; ctx.strokeStyle = INK; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(r * 0.45, -r * 0.75); ctx.lineTo(r * 0.65, -r * 1.15); ctx.lineTo(r * 0.8, -r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-r * 0.75, -r * 0.4); ctx.lineTo(-r * 1.05, -r * 0.75); ctx.lineTo(-r * 0.6, -r * 0.65); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  part(ctx, () => { ctx.moveTo(-r * 0.4, -r * 0.88); ctx.quadraticCurveTo(-r * 0.1, -r * 1.2, r * 0.3, -r * 0.95); ctx.quadraticCurveTo(0, -r * 0.82, -r * 0.4, -r * 0.88); }, '#6bcf63', { lw: 0.1 });
  gloss(ctx, -r * 0.5, -r * 0.4, r * 0.18, r * 0.09, -0.6, 0.45);
  eyes(ctx, r * 0.05, -r * 0.05, r * 0.32, r * 0.15, o.mood || 'normal');
  blush(ctx, r * 0.05, r * 0.22, r * 0.55, r * 0.1);
  mouth(ctx, r * 0.05, r * 0.32, r * 0.18, o.mouth || 'smile');
  if (f >= 3) crown(ctx, 0, -r * 0.92, r * 0.34);
};
C.ember = (ctx, r, o) => {
  const f = o.form || 0, col = ['#ff9f43', '#ff7b39', '#ff5d3a', '#ffcf3c'][f];
  aura(ctx, r, '#ffb15c', f);
  C.imp(ctx, r, { col, ph: o.ph, mood: o.mood || 'normal', mouth: o.mouth || 'smile' });
  if (f >= 1) { ctx.fillStyle = 'rgba(255,240,170,.9)'; for (let k = 0; k < 2 + f; k++) { const a = (o.ph || 0) * 6.28 + k * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.6 - r * 0.2, r * 0.1, 0, 7); ctx.fill(); } }
  if (f >= 3) crown(ctx, 0, -r * 1.05, r * 0.3);
};
C.drop = (ctx, r, o) => {
  const f = o.form || 0, col = ['#4cc9f0', '#36b3f0', '#2d8fe8', '#5f7cff'][f], w = Math.sin((o.ph || 0) * 6.28) * 0.05;
  aura(ctx, r, '#9fe6ff', f);
  ctx.save(); ctx.scale(1 + w, 1 - w);
  part(ctx, () => { ctx.moveTo(0, -r * 1.45); ctx.bezierCurveTo(r * 0.5, -r * 0.8, r * 1.05, -r * 0.2, r * 0.98, r * 0.35); ctx.bezierCurveTo(r * 0.9, r * 0.95, -r * 0.9, r * 0.95, -r * 0.98, r * 0.35); ctx.bezierCurveTo(-r * 1.05, -r * 0.2, -r * 0.5, -r * 0.8, 0, -r * 1.45); }, col, { cy: r * 0.2 });
  if (f >= 1) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.62); ctx.quadraticCurveTo(-r * 0.3, r * 0.45, 0, r * 0.62); ctx.quadraticCurveTo(r * 0.3, r * 0.79, r * 0.6, r * 0.62); ctx.stroke(); }
  gloss(ctx, -r * 0.42, -r * 0.25, r * 0.2, r * 0.12);
  eyes(ctx, 0, r * 0.02, r * 0.32, r * 0.15, o.mood || 'normal');
  blush(ctx, 0, r * 0.28, r * 0.55, r * 0.1);
  mouth(ctx, 0, r * 0.38, r * 0.18, o.mouth || 'smile');
  if (f >= 3) crown(ctx, 0, -r * 0.95, r * 0.3);
  ctx.restore();
};
C.spark = (ctx, r, o) => {
  const f = o.form || 0, col = ['#ffd23c', '#ffc21a', '#ffe14d', '#fff07a'][f], ph = (o.ph || 0) * 6.28;
  aura(ctx, r, '#fff3a0', Math.max(2, f));
  ctx.strokeStyle = INK; ctx.lineWidth = r * 0.22; ctx.lineJoin = 'round';
  const bolts = 4 + f * 2;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass ? '#fff6b0' : INK; ctx.lineWidth = r * (pass ? 0.09 : 0.2);
    for (let k = 0; k < bolts; k++) { const a = k / bolts * 6.28 + ph * 0.25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); ctx.lineTo(Math.cos(a + 0.2) * r * 1.25, Math.sin(a + 0.2) * r * 1.25); ctx.lineTo(Math.cos(a - 0.05) * r * 1.4, Math.sin(a - 0.05) * r * 1.4); ctx.stroke(); }
  }
  part(ctx, () => ctx.arc(0, 0, r * 0.98, 0, 7), col);
  gloss(ctx, -r * 0.4, -r * 0.45, r * 0.2, r * 0.11);
  eyes(ctx, 0, -r * 0.05, r * 0.32, r * 0.16, o.mood || 'normal');
  blush(ctx, 0, r * 0.22, r * 0.55, r * 0.1, 'rgba(255,130,80,.5)');
  mouth(ctx, 0, r * 0.32, r * 0.2, o.mouth || 'grin');
  if (f >= 3) crown(ctx, 0, -r * 0.92, r * 0.3, '#ffffff');
};
C.sproutHero = (ctx, r, o) => {
  const f = o.form || 0, cols = ['#4fdc8f', '#3fcf7f', '#2fb86c', '#3aa860'];
  aura(ctx, r, '#9cffc8', f);
  C.sprout(ctx, r, { col: cols[f], ph: o.ph, mood: o.mood, mouth: o.mouth, crown: f >= 3, cape: f >= 2 ? '#ff6b6b' : null });
  if (f >= 1) leaf(ctx, -r * 0.7, -r * 0.6, Math.PI + 0.9, r * 0.5, r * 0.2, '#7fe3a8');
};

// ---------- Tide Pool sea creatures (face right, +x) ----------
C.cell = (ctx, r, o) => {
  const col = o.col || '#3ddc97', ph = (o.ph || 0) * 6.28;
  ctx.strokeStyle = Art.dark(col, 0.4); ctx.lineWidth = r * 0.08; ctx.lineCap = 'round';
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.28, w = Math.sin(ph * 2 + k) * 0.25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); ctx.lineTo(Math.cos(a + w) * r * 1.32, Math.sin(a + w) * r * 1.32); ctx.stroke(); }
  part(ctx, () => ctx.arc(0, 0, r, 0, 7), col);
  ctx.fillStyle = Art.dark(col, 0.2); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(-r * 0.35, r * 0.3, r * 0.25, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  gloss(ctx, -r * 0.35, -r * 0.5, r * 0.22, r * 0.12);
  const lx = o.lx || 0, ly = o.ly || 0;
  eyes(ctx, lx * r * 0.2, -r * 0.08 + ly * r * 0.15, r * 0.32, r * 0.17, o.mood || 'normal', lx, ly);
  mouth(ctx, lx * r * 0.2, r * 0.3 + ly * r * 0.1, r * 0.15, o.bite ? 'open' : 'tiny');
};
function fishBody(ctx, r, col, o, st) {
  const ph = (o.ph || 0) * 6.28, wag = Math.sin(ph) * 0.35;
  // tail
  ctx.save(); ctx.translate(-r * 0.85, 0); ctx.rotate(wag);
  if (st === 1) {
    const w2 = Math.sin(ph + 1.6) * r * 0.35;
    part(ctx, () => { ctx.moveTo(r * 0.3, -r * 0.3); ctx.bezierCurveTo(-r * 0.4, -r * 0.35, -r * 0.7, -r * 0.05 - w2, -r * 1.25, w2 * 1.1); ctx.bezierCurveTo(-r * 0.7, r * 0.12 - w2, -r * 0.4, r * 0.35, r * 0.3, r * 0.3); ctx.closePath(); }, Art.dark(col, 0.12), { lw: 0.13, cx: -r * 0.4, cy: 0, rad: r * 0.8 });
  }
  else part(ctx, () => { ctx.moveTo(r * 0.25, 0); ctx.quadraticCurveTo(-r * 0.5, -r * 0.4, -r * (st >= 4 ? 1.25 : 0.95), -r * (st >= 4 ? 0.95 : 0.72)); ctx.quadraticCurveTo(-r * 0.6, 0, -r * (st >= 4 ? 1.25 : 0.95), r * (st >= 4 ? 0.95 : 0.72)); ctx.quadraticCurveTo(-r * 0.5, r * 0.4, r * 0.25, 0); }, Art.dark(col, 0.1), { lw: 0.13, cx: -r * 0.5, cy: 0, rad: r * 0.8 });
  ctx.restore();
  if (st >= 2) {
    // dorsal fin and belly fin
    part(ctx, () => { ctx.moveTo(-r * 0.45, -r * 0.72); ctx.quadraticCurveTo(-r * 0.2, -r * (st >= 4 ? 1.55 : 1.25), r * 0.35, -r * 0.8); ctx.closePath(); }, Art.dark(col, 0.1), { lw: 0.12 });
    part(ctx, () => { ctx.moveTo(-r * 0.3, r * 0.75); ctx.quadraticCurveTo(-r * 0.15, r * 1.2, r * 0.25, r * 0.78); ctx.closePath(); }, Art.dark(col, 0.1), { lw: 0.12 });
  }
  part(ctx, () => ctx.ellipse(0, 0, r * 1.08, r * 0.86, 0, 0, 7), col);
  ctx.fillStyle = Art.light(col, 0.45); ctx.beginPath(); ctx.ellipse(r * 0.05, r * 0.38, r * 0.75, r * 0.38, 0, 0, 7); ctx.fill();
  if (st >= 2) { ctx.strokeStyle = Art.dark(col, 0.25); ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.arc(-r * 0.15, 0, r * 0.45, -1.1, 1.1); ctx.stroke(); }
  if (o.shell) { ctx.fillStyle = Art.light('#d9a066', 0.1); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.08; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(-r * 0.35 + k * r * 0.05, k * r * 0.35, r * 0.3, r * 0.2, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
  gloss(ctx, -r * 0.2, -r * 0.5, r * 0.25, r * 0.1, -0.2);
  // side pectoral fin
  if (st >= 2) { ctx.save(); ctx.translate(r * 0.1, r * 0.25); ctx.rotate(0.5 + wag * 0.5); part(ctx, () => ctx.ellipse(-r * 0.2, 0, r * 0.3, r * 0.14, 0, 0, 7), Art.light(col, 0.2), { lw: 0.1 }); ctx.restore(); }
  // face
  const ex = r * 0.48;
  if (st >= 3) {
    const open = o.bite ? 0.55 : 0.22;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(r * 1.08, 0); ctx.lineTo(r * 0.55, r * 0.1); ctx.arc(r * 0.55, r * 0.1, r * 0.55, 0.1 - open, 0.1 + open); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(r * (0.7 + k * 0.12), r * (0.1 - open * 0.5)); ctx.lineTo(r * (0.76 + k * 0.12), r * (0.1 - open * 0.5 + 0.16)); ctx.lineTo(r * (0.82 + k * 0.12), r * (0.1 - open * 0.5)); ctx.fill(); }
  } else { mouth(ctx, r * 0.85, r * 0.2, r * 0.16, o.mood === 'happy' ? 'smile' : 'tiny'); }
  ctx.save(); ctx.translate(ex, -r * 0.2);
  eyes(ctx, 0, 0, r * 0.0, r * 0.2, o.mood || 'normal', 0.6, 0);
  ctx.restore();
  blush(ctx, r * 0.55, r * 0.12, 0, r * 0.1);
  if (o.spikes) { ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = r * 0.06; for (let k = 0; k < 7; k++) { const a = -2.4 + k * 0.8; ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.15) * r * 0.95, Math.sin(a - 0.15) * r * 0.8); ctx.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.2); ctx.lineTo(Math.cos(a + 0.15) * r * 0.95, Math.sin(a + 0.15) * r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  if (st >= 4) { ctx.save(); ctx.rotate(0.15); crown(ctx, 0, -r * 0.78, r * 0.32); ctx.restore(); }
}
C.fish = (ctx, r, o) => { const st = o.st || 0; if (st === 0) return C.cell(ctx, r, o); fishBody(ctx, r, o.col || '#3ddc97', o, st); };

// ---------- Garden Defense towers (plants in clay pots) ----------
function pot(ctx, r) {
  part(ctx, () => { ctx.moveTo(-r * 0.62, r * 0.35); ctx.lineTo(r * 0.62, r * 0.35); ctx.lineTo(r * 0.48, r * 1.02); ctx.lineTo(-r * 0.48, r * 1.02); ctx.closePath(); }, '#c8693c', { lw: 0.13, cy: r * 0.6 });
  part(ctx, () => { ctx.rect(-r * 0.75, r * 0.22, r * 1.5, r * 0.26); }, '#e08452', { lw: 0.13, cy: r * 0.3 });
}
C.tSeed = (ctx, r, o) => {
  pot(ctx, r);
  ctx.save(); ctx.translate(0, -r * 0.15);
  leaf(ctx, -r * 0.2, r * 0.25, Math.PI + 0.6, r * 0.6, r * 0.22, '#3cc878');
  leaf(ctx, r * 0.2, r * 0.25, -0.6, r * 0.6, r * 0.22, '#3cc878');
  part(ctx, () => ctx.ellipse(0, -r * 0.15, r * 0.62, r * 0.58, 0, 0, 7), '#57d98c', { cy: -r * 0.15, rad: r * 0.6 });
  // acorn cap
  part(ctx, () => { ctx.moveTo(-r * 0.66, -r * 0.3); ctx.quadraticCurveTo(-r * 0.6, -r * 0.95, 0, -r * 0.95); ctx.quadraticCurveTo(r * 0.6, -r * 0.95, r * 0.66, -r * 0.3); ctx.quadraticCurveTo(0, -r * 0.45, -r * 0.66, -r * 0.3); }, '#a0623a', { lw: 0.12, cy: -r * 0.6, rad: r * 0.6 });
  ctx.strokeStyle = Art.dark('#a0623a', 0.4); ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.55); ctx.lineTo(-r * 0.1, -r * 0.82); ctx.moveTo(r * 0.0, -r * 0.5); ctx.lineTo(r * 0.3, -r * 0.82); ctx.stroke();
  eyes(ctx, 0, -r * 0.12, r * 0.24, r * 0.11, o.mood || 'angry');
  mouth(ctx, 0, r * 0.13, r * 0.14, o.shoot ? 'o' : 'smile');
  ctx.restore();
};
C.tFrost = (ctx, r, o) => {
  pot(ctx, r);
  ctx.save(); ctx.translate(0, -r * 0.1);
  for (let k = 0; k < 6; k++) leaf(ctx, 0, -r * 0.1, -Math.PI / 2 + (k - 2.5) * 0.48, r * 0.95, r * 0.22, k % 2 ? '#7fd8f7' : '#a8e8ff');
  part(ctx, () => ctx.arc(0, -r * 0.05, r * 0.42, 0, 7), '#d9f6ff', { cy: -r * 0.05, rad: r * 0.42 });
  eyes(ctx, 0, -r * 0.08, r * 0.17, r * 0.08, o.mood || 'normal', 0, 0, '#2a3f8f');
  mouth(ctx, 0, r * 0.12, r * 0.1, 'o', '#2a3f8f');
  blush(ctx, 0, r * 0.05, r * 0.28, r * 0.06, 'rgba(120,170,255,.6)');
  ctx.restore();
};
C.tPumpkin = (ctx, r, o) => {
  pot(ctx, r);
  ctx.save(); ctx.translate(0, -r * 0.2);
  const pc = '#ff9f43';
  part(ctx, () => ctx.ellipse(-r * 0.4, 0, r * 0.42, r * 0.5, 0, 0, 7), Art.dark(pc, 0.12), { cx: -r * 0.4, rad: r * 0.5 });
  part(ctx, () => ctx.ellipse(r * 0.4, 0, r * 0.42, r * 0.5, 0, 0, 7), Art.dark(pc, 0.12), { cx: r * 0.4, rad: r * 0.5 });
  part(ctx, () => ctx.ellipse(0, 0, r * 0.48, r * 0.55, 0, 0, 7), pc, { rad: r * 0.55 });
  part(ctx, () => { ctx.rect(-r * 0.07, -r * 0.78, r * 0.14, r * 0.26); }, '#5a8a3c', { lw: 0.1 });
  leaf(ctx, r * 0.05, -r * 0.62, -0.3, r * 0.42, r * 0.16, '#3cc878');
  eyes(ctx, 0, -r * 0.05, r * 0.22, r * 0.1, o.mood || 'angry');
  mouth(ctx, 0, r * 0.2, r * 0.18, o.shoot ? 'open' : 'grin');
  ctx.restore();
};
C.tSpark = (ctx, r, o) => {
  pot(ctx, r);
  ctx.save(); ctx.translate(0, -r * 0.2);
  const ph = (o.ph || 0) * 6.28;
  ctx.strokeStyle = '#2fae66'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(0, r * 0.45); ctx.lineTo(0, 0); ctx.stroke();
  for (let k = 0; k < 10; k++) { ctx.save(); ctx.rotate(k / 10 * 6.28 + ph * 0.15); part(ctx, () => ctx.ellipse(0, -r * 0.55, r * 0.15, r * 0.27, 0, 0, 7), k % 2 ? '#ffd23c' : '#ffe36e', { lw: 0.09, cy: -r * 0.55, rad: r * 0.3 }); ctx.restore(); }
  part(ctx, () => ctx.arc(0, 0, r * 0.38, 0, 7), '#b5703a', { rad: r * 0.38 });
  eyes(ctx, 0, -r * 0.04, r * 0.15, r * 0.075, o.mood || 'happy');
  mouth(ctx, 0, r * 0.13, r * 0.1, 'smile');
  ctx.restore();
};

// Cozy kawaii planet (Cosmo Merge). o.tier picks the look, o.mood the face.
const PLAN = [
  { c: '#c9d3d1', d: '#9aa7a5', k: 'craters' }, { c: '#f2ead6', d: '#cfc3a6', k: 'craters' },
  { c: '#bfe9ff', d: '#ffffff', k: 'ice' }, { c: '#ff7b54', d: '#ffb36b', k: 'lava' },
  { c: '#4cc9f0', d: '#3ddc97', k: 'ocean' }, { c: '#ffc93c', d: '#e09a1f', k: 'bands' },
  { c: '#3ddc97', d: '#1f9e66', k: 'jungle' }, { c: '#f4a261', d: '#d9793a', k: 'bands', ring: '#ffd6a5' },
  { c: '#9b5de5', d: '#c79bff', k: 'swirl' }, { c: '#ff6b6b', d: '#ffb0b0', k: 'storm' },
  { c: '#fee440', d: '#ffb703', k: 'star' }
];
Art.PLANETS = PLAN;
C.planet = (ctx, r, o) => {
  const T = PLAN[o.tier || 0], ph = (o.ph || 0) * 6.28;
  if (T.k === 'star') {
    const g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.6); g.addColorStop(0, 'rgba(255,230,90,.55)'); g.addColorStop(1, 'rgba(255,230,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe36e'; ctx.strokeStyle = Art.dark('#ffb703', 0.5); ctx.lineWidth = r * 0.08;
    for (let k = 0; k < 10; k++) { ctx.save(); ctx.rotate(k / 10 * 6.28 + ph * 0.1); ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 0.88); ctx.lineTo(0, -r * 1.3); ctx.lineTo(r * 0.22, -r * 0.88); ctx.fill(); ctx.stroke(); ctx.restore(); }
  }
  if (T.ring) { ctx.save(); ctx.rotate(-0.3); part(ctx, () => { ctx.ellipse(0, 0, r * 1.55, r * 0.42, 0, Math.PI, Math.PI * 2); ctx.ellipse(0, 0, r * 1.2, r * 0.25, 0, Math.PI * 2, Math.PI, true); }, T.ring, { lw: 0.1, flat: 1 }); ctx.restore(); }
  part(ctx, () => ctx.arc(0, 0, r, 0, 7), T.c, { lw: 0.13 });
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r * 0.99, 0, 7); ctx.clip();
  ctx.fillStyle = T.d;
  if (T.k === 'craters') { ctx.globalAlpha = 0.75; [[-0.5, -0.55, 0.2], [0.55, -0.25, 0.14], [0.35, 0.6, 0.18], [-0.65, 0.45, 0.1]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x * r, y * r, s * r, 0, 7); ctx.fill(); }); }
  if (T.k === 'ice') { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(0, -r * 0.95, r * 0.9, r * 0.35, 0, 0, 7); ctx.ellipse(0, r * 0.98, r * 0.8, r * 0.3, 0, 0, 7); ctx.fill(); }
  if (T.k === 'lava') { ctx.globalAlpha = 0.8; ctx.strokeStyle = T.d; ctx.lineWidth = r * 0.09; ctx.beginPath(); ctx.moveTo(-r, -r * 0.4); ctx.quadraticCurveTo(-r * 0.3, -r * 0.6, r * 0.2, -r * 0.3); ctx.quadraticCurveTo(r * 0.6, -r * 0.1, r, -r * 0.5); ctx.moveTo(-r, r * 0.6); ctx.quadraticCurveTo(0, r * 0.4, r, r * 0.7); ctx.stroke(); }
  if (T.k === 'ocean') { ctx.globalAlpha = 0.95; [[-0.55, -0.45, 0.35, 0.22], [0.5, 0.5, 0.3, 0.25], [0.65, -0.55, 0.18, 0.12]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.ellipse(x * r, y * r, a * r, b * r, 0.4, 0, 7); ctx.fill(); }); }
  if (T.k === 'bands') { ctx.globalAlpha = 0.55; for (let k = -2; k <= 2; k++) ctx.fillRect(-r, k * r * 0.42 - r * 0.08, r * 2, r * 0.16); }
  if (T.k === 'jungle') { ctx.globalAlpha = 0.9; [[-0.6, -0.5, 0.35], [0.55, -0.6, 0.3], [0.6, 0.55, 0.32], [-0.5, 0.65, 0.28]].forEach(([x, y, s]) => { ctx.beginPath(); ctx.arc(x * r, y * r, s * r, 0, 7); ctx.arc(x * r + s * r * 0.6, y * r + s * r * 0.2, s * r * 0.7, 0, 7); ctx.fill(); }); }
  if (T.k === 'swirl') { ctx.globalAlpha = 0.6; ctx.strokeStyle = T.d; ctx.lineWidth = r * 0.14; ctx.beginPath(); ctx.arc(r * 0.45, r * 0.45, r * 0.35, 0, 4.5); ctx.stroke(); ctx.beginPath(); ctx.arc(-r * 0.6, -r * 0.55, r * 0.25, 1, 5.5); ctx.stroke(); }
  if (T.k === 'storm') { ctx.globalAlpha = 0.5; for (let k = -2; k <= 2; k++) ctx.fillRect(-r, k * r * 0.42 - r * 0.06, r * 2, r * 0.12); ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(r * 0.45, r * 0.55, r * 0.25, r * 0.15, 0, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
  gloss(ctx, -r * 0.42, -r * 0.48, r * 0.25, r * 0.13);
  if (T.ring) { ctx.save(); ctx.rotate(-0.3); part(ctx, () => { ctx.ellipse(0, 0, r * 1.55, r * 0.42, 0, 0, Math.PI); ctx.ellipse(0, 0, r * 1.2, r * 0.25, 0, Math.PI, 0, true); }, T.ring, { lw: 0.1, flat: 1 }); ctx.restore(); }
  if (r >= 6) {
    const ink = T.k === 'star' ? '#6b3a00' : INK;
    eyes(ctx, 0, -r * 0.02, r * 0.34, r * 0.15, o.mood || 'normal', o.lx || 0, o.ly || 0, ink);
    blush(ctx, 0, r * 0.25, r * 0.56, r * 0.11);
    mouth(ctx, 0, r * 0.33, r * 0.17, o.mouth || (o.mood === 'wow' ? 'o' : o.mood === 'sad' ? 'wavy' : 'smile'), ink);
  }
};

// ---------- generic block critter (bricks, stack blocks) ----------
C.block = (ctx, r, o) => {
  const col = o.col || '#ff6b6b', w = (o.w || 2) * r, h = r;
  part(ctx, () => { const x = -w / 2, y = -h / 2, rr = h * 0.35; ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); }, col, { lw: 0.16, cx: 0, cy: 0, rad: w * 0.6 });
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-w * 0.25, -h * 0.22, w * 0.18, h * 0.1, 0, 0, 7); ctx.fill();
  if (o.face !== false) { eyes(ctx, 0, -h * 0.02, h * 0.3, h * 0.13, o.mood || 'normal'); mouth(ctx, 0, h * 0.22, h * 0.14, o.mouth || 'tiny'); blush(ctx, 0, h * 0.16, h * 0.55, h * 0.08); }
};

Art.cast = C;
Art.has = n => !!C[n];

// ---------- caching ----------
// Sprites are rendered once per size bucket, mood, frame and flash, then reused.
const cache = new Map();
let bytes = 0;
const BUDGET = 96 * 1024 * 1024; // keep cached sprites well under iPhone Safari's canvas memory limit
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const PAD = { bat: 2.25, fish: 2.25, bird: 1.75, giant: 1.75, wisp: 1.6, planet: 1.7, block: 1.75, rock: 1.6, beetle: 1.6, imp: 1.75, spark: 1.6, ember: 1.8, drop: 1.7, pebble: 1.7, sproutHero: 1.9, sprout: 1.9, slime: 1.55, cell: 1.5, tSeed: 1.3, tFrost: 1.4, tPumpkin: 1.3, tSpark: 1.3 };
const BUCKETS = [6, 8, 10, 12, 14, 16, 18, 20, 23, 26, 30, 34, 38, 44, 50, 58, 66, 76, 88, 100];
function bucket(r) { for (const b of BUCKETS) if (r <= b) return b; return BUCKETS[BUCKETS.length - 1]; }
function key(name, b, o) {
  let k = name + '|' + b;
  for (const p in o) { const v = o[p]; if (v != null && v !== false) k += '|' + p + '=' + v; }
  return k;
}
function render(name, b, o) {
  let pad = o.pad || PAD[name] || 2.0;
  if (name === 'block') pad = Math.max(pad, (o.w || 2) / 2 + 0.3);
  if (name === 'sprout' && (o.sword || o.cape)) pad = 2.0;
  const sz = Math.ceil(b * pad * 2 * dpr);
  const c = document.createElement('canvas'); c.width = c.height = sz;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(b * pad, b * pad);
  R = b; C[name](g, b, o);
  if (o.flash) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,' + (o.flash === 2 ? 0.55 : 0.85) + ')'; g.fillRect(0, 0, sz, sz); }
  if (o.tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.tint; g.fillRect(0, 0, sz, sz); }
  c.pad = pad; c.b = b; c.bytes = sz * sz * 4;
  return c;
}
Art.sprite = function (name, r, o) {
  o = o || {};
  const b = bucket(r * (o.hi ? 1.5 : 1)), k = key(name, b, o);
  let c = cache.get(k);
  if (c) { cache.delete(k); cache.set(k, c); return c; } // most recently used goes to the end
  c = render(name, b, o); cache.set(k, c); bytes += c.bytes;
  for (const [kk, cc] of cache) { if (bytes <= BUDGET) break; cache.delete(kk); bytes -= cc.bytes; cc.width = cc.height = 0; }
  return c;
};
Art.cacheInfo = () => ({ count: cache.size, mb: Math.round(bytes / 1048576) });
// Draw a cached sprite at x,y with body radius r. opts: flip, rot, sx, sy (squash), alpha
Art.draw = function (ctx, name, x, y, r, o, d) {
  const c = Art.sprite(name, r, o);
  const s = r / c.b, half = c.b * c.pad * s;
  ctx.save(); ctx.translate(x, y);
  if (d) { if (d.rot) ctx.rotate(d.rot); if (d.flip) ctx.scale(-1, 1); if (d.flipY) ctx.scale(1, -1); if (d.sx || d.sy) ctx.scale(d.sx || 1, d.sy || 1); if (d.alpha != null) ctx.globalAlpha *= d.alpha; }
  ctx.drawImage(c, -half, -half, half * 2, half * 2);
  ctx.restore();
};
// Draw without caching (for one-off big characters that change every frame)
Art.live = function (ctx, name, x, y, r, o) { ctx.save(); ctx.translate(x, y); R = r; C[name](ctx, r, o || {}); ctx.restore(); };
Art.frame = (t, n, speed) => Math.floor(((t * (speed || 1)) % 1 + 1) % 1 * n) / n;
// A blink every few seconds, different per creature seed
Art.blink = (t, seed) => ((t + (seed || 0) * 1.7) % 3.6) < 0.13;
// Soft ground shadow
Art.shadow = function (ctx, x, y, w, a) { ctx.fillStyle = 'rgba(0,0,0,' + (a == null ? 0.22 : a) + ')'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.3, 0, 0, 7); ctx.fill(); };
// Sprite as a data URL for HTML (cards, buttons)
Art.url = function (name, r, o) { return Art.sprite(name, r, Object.assign({ pad: 1.75 }, o)).toDataURL(); };

// ---------- shared juice: particles, rings, floating numbers ----------
Art.FX = function () {
  const list = [];
  return {
    list,
    burst(x, y, col, n, sp, opt) { opt = opt || {}; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (sp || 120) * (0.4 + Math.random() * 0.8); list.push({ k: opt.shape || 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (opt.up || 0), g: opt.g == null ? 240 : opt.g, t: 0, life: opt.life || 0.55, c: Array.isArray(col) ? col[i % col.length] : col, s: (opt.size || 4) * (0.6 + Math.random() * 0.8), rot: Math.random() * 6 }); } },
    ring(x, y, r, col, life, w) { list.push({ k: 'ring', x, y, r, c: col, t: 0, life: life || 0.4, w: w || 4 }); },
    text(x, y, txt, col, size) { list.push({ k: 'txt', x, y, txt, c: col || '#fff', t: 0, life: 0.8, s: size || 16, vy: -60 }); },
    step(dt) { for (const p of list) { p.t += dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; p.vx *= 1 - dt * 1.5; } if (p.k === 'txt') p.y += p.vy * dt; } for (let i = list.length - 1; i >= 0; i--) if (list[i].t >= list[i].life) list.splice(i, 1); },
    draw(ctx) {
      for (const p of list) {
        const a = 1 - p.t / p.life; ctx.globalAlpha = Math.max(0, a);
        if (p.k === 'dot') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
        else if (p.k === 'star') { ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 6); const s = p.s * 1.4; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rr = i % 2 ? s * 0.4 : s; ctx.lineTo(Math.cos(i * 0.785) * rr, Math.sin(i * 0.785) * rr); } ctx.fill(); ctx.restore(); }
        else if (p.k === 'ring') { ctx.strokeStyle = p.c; ctx.lineWidth = p.w * a + 0.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.35 + 0.65 * Math.sqrt(p.t / p.life)), 0, 7); ctx.stroke(); }
        else if (p.k === 'txt') { const sc = p.t < 0.12 ? 0.6 + p.t / 0.12 * 0.6 : 1.2 - Math.min(0.2, (p.t - 0.12)); ctx.font = '900 ' + Math.round(p.s * sc) + 'px ui-rounded,system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,10,40,.7)'; ctx.strokeText(p.txt, p.x, p.y); ctx.fillStyle = p.c; ctx.fillText(p.txt, p.x, p.y); }
      }
      ctx.globalAlpha = 1;
    }
  };
};
// Screen shake helper for canvas games: call kick(n), then apply offset() in draw
Art.Shake = function () { let s = 0; return { kick(n) { s = Math.max(s, n); }, step(dt) { s = Math.max(0, s - dt * 30); }, x() { return s ? (Math.random() - 0.5) * s : 0; }, y() { return s ? (Math.random() - 0.5) * s : 0; }, get v() { return s; } }; };

window.Art = Art;
})();
