// "Jodoh Dijemput atau Nggak Akan Ke Mana?" (Part 1 & 2) — per-video custom scenes for the paper-popup kit.
// Helpers (stage, boards on strings, Memphis pills, iso boxes, faceless capsule people) reused from examples/custom/pagi.js.
// Every motion is keyed to the voice-over words (K.WORDS). Faceless figures only; the Prophet is never drawn.
// Scene field "part": hook | tulis | cerai | p1end | p2hook | maryam | nawawi | pasangan | penutup.
import { paperFill, GRAIN, cv } from '../demo/paper.js';

const INK = '#25214A', CREAM = '#fff7ea', SKIN = '#ffe0c2';
const M = { yellow: '#FFD234', pink: '#FF7EB3', sky: '#5CC8FF', mint: '#5EDFB0', lilac: '#B9A0FF', peach: '#FF9C6B', cobalt: '#2F5BFF',
  coral: '#FF5A5F', green: '#2FCB7A', orange: '#FF8A3D', white: '#ffffff', wood: '#C98B5A', sand: '#F3D59A' };
const BK = { x0: 34, x1: 1046, top: 140, gut: 1190, front: 1640, fx0: -40, fx1: 1120 };
const TAU = Math.PI * 2;
let K;
const tone = (c, k) => K.mix(c, k > 1 ? '#ffffff' : '#000000', k > 1 ? k - 1 : 1 - k);
const spring = (t, k = 7, z = .4) => { t = Math.max(0, t); return 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t * 1.6); };

// ---------------------------------------------------------------- word timing (scene-local seconds of the n-th word starting with key)
const WT = new Map();
function wt(c, key, n = 0, def = 0) {
  const id = c.s.i + ':' + key + ':' + n; if (WT.has(id)) return WT.get(id);
  let k = 0, r = def;
  for (const w of K.WORDS) {
    if (w.t0 < c.s.t0 - .05 || w.t0 >= c.s.t1) continue;
    const tx = w.text.toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (tx.startsWith(key) && k++ === n) { r = w.t0 - c.s.t0; break; }
  }
  WT.set(id, r); return r;
}
const pop = (lt, t0, dur = .5) => Math.min(1.25, K.back(K.seg(lt, t0, t0 + dur), 1.9));
const out = (lt, t0, dur = .4) => 1 - K.ss(K.seg(lt, t0, t0 + dur));
function stand(g, base, u, fn, x = 540) { if (u <= .01) return; g.save(); g.translate(x, base); g.scale(1, u); g.translate(-x, -base); fn(); g.restore(); }
function zoom(g, cx, cy, u, fn) { if (u <= .01) return; g.save(); g.translate(cx, cy); g.scale(u, u); g.translate(-cx, -cy); fn(); g.restore(); }

// ---------------------------------------------------------------- the spread: Memphis paper sky board + ground page (drawn over the kit's)
const PAL = {
  hook: { sky: ['#1d1b52', '#4a3a8c', '#ff9c6b'], floor: '#b9a0ff', conf: [M.yellow, M.pink, M.mint] },
  doa: { sky: ['#fff3da', '#ffe4c4', '#ffc79c'], floor: '#f3e3c8', conf: [M.pink, M.sky, M.mint] },
  kafilah: { sky: ['#ffe6b8', '#ffc98f', '#ff9c6b'], floor: '#ecc277', conf: [M.coral, M.mint, M.cobalt] },
  pasar: { sky: ['#fbe3ee', '#fde9c9', '#ffe08a'], floor: '#d9c6ef', conf: [M.mint, M.coral, M.cobalt] },
  kortisol: { sky: ['#c8ecfb', '#e6f6f2', '#fff1c4'], floor: '#9be07a', conf: [M.pink, M.yellow, M.cobalt] },
  day: { sky: ['#8fd6fb', '#d2f0ff', '#fff0bf'], floor: '#9be07a', conf: [M.pink, M.yellow, M.coral] },
};
const STAGE = {};
function confetti(x, w, h, cols, seed) {
  const R = K.mulberry(seed); x.lineCap = 'round'; x.lineJoin = 'round';
  for (let i = 0; i < 26; i++) {
    const px = 30 + R() * (w - 60), py = 30 + R() * h * .78, col = cols[i % cols.length], k = i % 5, s = 14 + R() * 16;
    x.save(); x.translate(px, py); x.rotate(R() * TAU); x.globalAlpha = .42;
    if (k === 0) { x.strokeStyle = col; x.lineWidth = 6; x.beginPath(); for (let j = 0; j <= 4; j++) x.lineTo(j * s * .6 - s * 1.2, j % 2 ? -s * .4 : s * .4); x.stroke(); }
    else if (k === 1) { x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * .9, s * .6); x.lineTo(-s * .9, s * .6); x.closePath(); x.stroke(); }
    else if (k === 2) { x.fillStyle = col; x.beginPath(); x.arc(0, 0, s * .35, 0, TAU); x.fill(); }
    else if (k === 3) { x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, s * .6, 0, TAU); x.stroke(); }
    else { x.fillStyle = col; x.fillRect(-s * .5, -4, s, 8); x.fillRect(-4, -s * .5, 8, s); }
    x.restore();
  }
}
function stage(name) {
  if (STAGE[name]) return STAGE[name]; const P = PAL[name];
  const w = BK.x1 - BK.x0, h = BK.gut - BK.top, sky = cv(w, h), x = sky.getContext('2d');
  paperFill(x, w, h, P.sky[1], 3, .05);
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, P.sky[0]); gr.addColorStop(.55, P.sky[1]); gr.addColorStop(1, P.sky[2]);
  x.globalAlpha = .88; x.fillStyle = gr; x.fillRect(0, 0, w, h); x.globalAlpha = .4; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, w, h); x.globalAlpha = 1;
  confetti(x, w, h, P.conf, name.length * 17 + 3);
  const fl = cv(BK.fx1 - BK.fx0, BK.front - BK.gut), y = fl.getContext('2d'); paperFill(y, fl.width, fl.height, P.floor, 5, .06);
  y.fillStyle = 'rgba(255,255,255,.32)'; for (let r = 0; r < 12; r++) for (let q = 0; q < 30; q++) { y.beginPath(); y.arc(q * 42 + (r % 2) * 21, 24 + r * 38, 3.2, 0, TAU); y.fill(); }
  return STAGE[name] = { sky, fl };
}
function drawStage(g, name, a = 1) {
  if (a <= 0) return; const S = stage(name); g.save(); g.globalAlpha *= a;
  g.drawImage(S.sky, BK.x0, BK.top);
  g.save(); g.beginPath(); g.moveTo(BK.x0, BK.gut); g.lineTo(BK.x1, BK.gut); g.lineTo(BK.fx1, BK.front); g.lineTo(BK.fx0, BK.front); g.closePath(); g.clip();
  g.drawImage(S.fl, BK.fx0, BK.gut);
  const sh = g.createLinearGradient(0, BK.gut, 0, BK.gut + 90); sh.addColorStop(0, 'rgba(40,24,10,.32)'); sh.addColorStop(1, 'rgba(40,24,10,0)'); g.fillStyle = sh; g.fillRect(0, BK.gut, 1080, 90); g.restore();
  g.strokeStyle = 'rgba(58,42,36,.35)'; g.lineWidth = 3; g.strokeRect(BK.x0, BK.top, BK.x1 - BK.x0, BK.gut - BK.top);
  g.restore();
}
// little Memphis pop-ups along the front edge of the page (below the subtitles)
function pageDecor(g, lt, cols, seed) {
  const R = K.mulberry(seed);
  for (let k = 0; k < 7; k++) {
    const x = 70 + k * 150 + R() * 40, y = 1622, u = pop(lt, .2 + k * .06, .45), col = cols[k % cols.length], s = 22 + R() * 14;
    stand(g, y, u, () => {
      g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath();
      if (k % 3 === 0) { g.moveTo(x - s, y); g.lineTo(x, y - s * 1.7); g.lineTo(x + s, y); }
      else if (k % 3 === 1) g.arc(x, y, s, Math.PI, TAU);
      else g.roundRect(x - s * .7, y - s * 1.6, s * 1.4, s * 1.6, 6);
      g.closePath(); g.fill(); g.stroke();
    }, x);
  }
}

// ---------------------------------------------------------------- isometric Memphis kit (projection, tones, hard halftone shadows)
let HALF, GRP;
const half = g => HALF || (HALF = (() => { const c = cv(10, 10), x = c.getContext('2d'); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.arc(5, 5, 1.7, 0, TAU); x.fill(); return g.createPattern(c, 'repeat'); })());
const grain = g => GRP || (GRP = g.createPattern(GRAIN, 'repeat'));
let OX = 540, OY = 800, TW = 120, TH = 60, ZH = 64;
const setIso = (ox, oy, tw = 120, zh = 64) => { OX = ox; OY = oy; TW = tw; TH = tw / 2; ZH = zh; };
const iso = (x, y, z = 0) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - z * ZH];
function path(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
function poly(g, pts, fill, lw = 2.6) { path(g, pts); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
function hshadow(g, pts, a = .3) { g.save(); path(g, pts); g.fillStyle = `rgba(92,70,170,${a})`; g.fill(); g.clip(); g.fillStyle = half(g); g.fillRect(0, 0, 1080, 1920); g.restore(); }
const SUNV = [.6, .25];
function box(g, x, y, w, d, h, col, o = {}) {
  if (o.shadow !== false) hshadow(g, [iso(x + w, y), iso(x + w + h * SUNV[0], y + h * SUNV[1]), iso(x + w + h * SUNV[0], y + d + h * SUNV[1]), iso(x + h * SUNV[0], y + d + h * SUNV[1]), iso(x, y + d)]);
  const L = [iso(x, y + d, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x, y + d, h)], R = [iso(x + w, y, 0), iso(x + w, y + d, 0), iso(x + w, y + d, h), iso(x + w, y, h)];
  poly(g, L, col); poly(g, R, tone(col, .78)); poly(g, [iso(x, y, h), iso(x + w, y, h), iso(x + w, y + d, h), iso(x, y + d, h)], tone(col, 1.2));
  if (o.stripes) { g.save(); path(g, L); g.clip(); g.strokeStyle = tone(col, .86); g.lineWidth = 3; for (let k = 1; k < 7; k++) { const a = iso(x, y + d, h * k / 7), b = iso(x + w, y + d, h * k / 7); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore(); }
  if (o.dots) { g.save(); path(g, R); g.clip(); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const p = iso(x + w, y + (i + .5) * d / 6, (j + .5) * h / 4); g.beginPath(); g.arc(p[0], p[1], 3, 0, TAU); g.fill(); } g.restore(); }
}
// a faceless capsule person standing at (x, y) = feet. o: {ph: walk phase, arms: 'down'|'up'|'side', bob, col, dir}
function person(g, x, y, s, col, o = {}) {
  const ph = o.ph ?? 0, walk = o.walk ?? 0, bob = Math.abs(Math.sin(ph)) * 3 * walk;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(92,70,170,.3)'; g.beginPath(); g.ellipse(8, 2, 16, 5, 0, 0, TAU); g.fill();
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 6;
  for (const k of [-1, 1]) { const sw = Math.sin(ph + (k > 0 ? Math.PI : 0)) * 8 * walk; g.beginPath(); g.moveTo(k * 5, -26 - bob); g.lineTo(k * 5 + sw, 0); g.stroke(); }
  const arm = o.arms || 'down', ay = -52 - bob;
  for (const k of [-1, 1]) {
    g.beginPath(); g.moveTo(k * 9, ay);
    if (arm === 'up') g.lineTo(k * 20, ay - 34); else if (arm === 'side') g.lineTo(k * 28, ay - 6); else g.lineTo(k * 13 + Math.sin(ph + (k > 0 ? 0 : Math.PI)) * 6 * walk, ay + 26);
    g.stroke();
  }
  g.fillStyle = col; g.lineWidth = 3; g.beginPath(); g.roundRect(-12, -64 - bob, 24, 42, 12); g.fill(); g.stroke();
  g.fillStyle = SKIN; g.beginPath(); g.arc(0, -78 - bob, 12, 0, TAU); g.fill(); g.stroke();
  if (o.cap) { g.fillStyle = o.cap; g.beginPath(); g.arc(0, -80 - bob, 12.5, Math.PI * 1.05, TAU * .99); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- paper pieces: cardboard boards, hanging signs, Memphis pills, badges
function board(g, x, y, w, h, fill = CREAM, r = 26) {
  const p = new Path2D(); p.roundRect(x, y, w, h, r);
  g.save(); g.shadowColor = 'rgba(40,24,10,.32)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.fillStyle = '#b9ad9c'; g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 24; g.stroke(p); g.fillStyle = fill; g.fill(p); g.clip(p);
  g.globalAlpha = .45; g.fillStyle = grain(g); g.fillRect(x, y, w, h); g.restore();
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke(p);
}
function trim(g, x, y, w, cols) {   // a Memphis zigzag/triangle strip printed along a board edge
  const n = Math.floor(w / 34); for (let k = 0; k < n; k++) { g.fillStyle = cols[k % cols.length]; g.beginPath(); g.moveTo(x + k * 34, y); g.lineTo(x + k * 34 + 17, y - 16); g.lineTo(x + k * 34 + 34, y); g.closePath(); g.fill(); }
}
// a board hanging on two strings from the top edge of the backdrop; drops in on a spring at t0 (t0 < 0: already hanging)
function hang(g, lt, t0, x, y, w, h, fn, o = {}) {
  if (lt < t0) return false; const e = t0 < 0 ? 1 : spring(lt - t0, 6, .45), yy = K.lerp(-h - 160, y, e);
  const ang = (t0 < 0 ? Math.sin(lt * 1.6) * .006 : Math.sin((lt - t0) * 3) * .05 * Math.exp(-(lt - t0) * 1.2)) * (o.dir || 1);
  g.save(); g.strokeStyle = 'rgba(58,42,36,.8)'; g.lineWidth = 3;
  for (const sx of [x + w * .18, x + w * .82]) { g.beginPath(); g.moveTo(sx, o.top ?? BK.top); g.lineTo(sx + ang * 160, yy + 6); g.stroke(); }
  g.translate(x + w / 2, yy); g.rotate(ang); g.translate(-x - w / 2, -yy); fn(yy); g.restore();
  return true;
}
function pill(g, id, s, cx, cy, u, o = {}) {
  if (u <= .01) return; const size = o.size || 38;
  K.font(g, size, { family: 'Fredoka', weight: 700, ls: .04 }); const tw = g.measureText(s).width, w = tw + 56, h = size * 1.5;
  g.save(); g.translate(cx, cy); g.scale(u, u); g.translate(-cx, -cy);
  g.fillStyle = 'rgba(92,70,170,.45)'; g.beginPath(); g.roundRect(cx - w / 2 + 7, cy - h / 2 + 7, w, h, h / 2); g.fill();
  g.fillStyle = o.fill || M.yellow; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); g.fill(); g.stroke();
  K.text(g, id, s, cx, cy + size * .36, { family: 'Fredoka', weight: 700, size, ls: .04, color: o.color || INK, align: 'center', alpha: u > .6 ? 1 : 0 });
  g.restore();
}
function badge(g, s, lt) {   // chapter marker "1/3" stuck at the top right like a Memphis sticker
  if (!s) return; const u = pop(lt, .15, .5) * out(lt, 2.6, .3), cx = 890, cy = 246; if (u <= .01) return;
  zoom(g, cx, cy, u, () => { g.fillStyle = 'rgba(92,70,170,.45)'; g.beginPath(); g.arc(cx + 6, cy + 6, 42, 0, TAU); g.fill(); g.fillStyle = M.coral; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 42, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = M.yellow; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 33, -.4, 1.2); g.stroke();
    K.text(g, 'badge', s, cx, cy + 12, { family: 'Lilita', size: 34, color: '#fffdf7', align: 'center', alpha: u > .6 ? 1 : 0 }); });
}
const kwPaint = (kws, base = INK, hi = M.coral) => (g, ln, x, y) => {
  const sp = g.measureText(' ').width; let xx = x;
  for (const p of ln.split(' ')) { g.fillStyle = kws.includes(p.replace(/[^A-Z0-9]/gi, '').toUpperCase()) ? hi : base; g.fillText(p, xx, y); xx += g.measureText(p).width + sp; }
};
const TITLE = { family: 'Lilita', weight: 400, lh: 1.02, color: INK };
const BODY = { family: 'Fredoka', weight: 500, lh: 1.22, color: '#4a3f6b' };

// ---------------------------------------------------------------- the sun (Memphis: disc in three tones + striped rays) and clouds
function sun(g, x, y, r, t, rays = true) {
  if (rays) { g.save(); g.translate(x, y); g.rotate(t * .08); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14); g.fillStyle = k % 2 ? 'rgba(255,210,52,.55)' : 'rgba(255,138,61,.4)'; g.beginPath(); g.moveTo(r * 1.08, -r * .14); g.lineTo(r * 1.9, 0); g.lineTo(r * 1.08, r * .14); g.closePath(); g.fill(); } g.restore(); }
  g.fillStyle = M.yellow; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.save(); g.clip(); g.fillStyle = M.orange; g.beginPath(); g.arc(x + r * .5, y + r * .55, r, 0, TAU); g.fill(); g.fillStyle = '#fff2a8'; g.beginPath(); g.arc(x - r * .45, y - r * .45, r * .42, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}
function cloud(g, x, y, s, col = '#ffffff') {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath(); g.arc(-40, 0, 30, Math.PI * .5, Math.PI * 1.5); g.arc(-5, -22, 36, Math.PI, TAU); g.arc(38, -4, 26, Math.PI * 1.3, Math.PI * .5); g.closePath(); g.fill(); g.stroke(); g.restore();
}

// ================================================================= this video
Object.assign(PAL, {
  tulis: { sky: ['#fff3da', '#ffe9cc', '#ffd2a8'], floor: '#f3e3c8', conf: [M.pink, M.sky, M.mint] },
  cerai: { sky: ['#bfe6f7', '#dff3fb', '#fff1c4'], floor: '#8fd0e8', conf: [M.coral, M.yellow, M.cobalt] },
  maryam: { sky: ['#141a46', '#2e2d72', '#6b4f9c'], floor: '#5a4a9a', conf: [M.yellow, M.lilac, M.sky] },
  garden: { sky: ['#bff0d8', '#e6fbef', '#fff3c4'], floor: '#8fdc8a', conf: [M.pink, M.yellow, M.mint] },
  nawawi: { sky: ['#2a2150', '#5a3a6e', '#c97a5a'], floor: '#d9a46a', conf: [M.yellow, M.peach, M.lilac] },
  pasangan: { sky: ['#0f1238', '#25215a', '#4a3a8c'], floor: '#3b2f6e', conf: [M.yellow, M.lilac, M.sky] },
  penutup: { sky: ['#bfe6f7', '#e8f7ff', '#fff3c4'], floor: '#9be07a', conf: [M.pink, M.yellow, M.mint] },
});
function blk(g, id, t, b, o = {}) { const a = o.alpha ?? 1; if (a <= .01) return null; g.save(); g.globalAlpha *= a; const r = K.block(g, id, t, b, o); g.restore(); return r; }
const RED = '#e8413a', GOLD = '#ffc531';
const vis = (lt, a, b, fi = .45, fo = .4) => Math.min(pop(lt, a, fi), b == null ? 1 : out(lt, b, fo));

// ---------------------------------------------------------------- figures (faceless)
function veiled(g, x, y, s, col, o = {}) {   // a woman in a long veil, praying (hands raised) or standing; never a face
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = 'rgba(92,70,170,.3)'; g.beginPath(); g.ellipse(6, 2, 34, 7, 0, 0, TAU); g.fill();
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3.2;
  g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-26, -60, -16, -92); g.lineTo(16, -92); g.quadraticCurveTo(26, -60, 30, 0); g.closePath(); g.fill(); g.stroke();
  if (o.pray) { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 12, -80); g.lineTo(k * 22, -100); g.stroke(); } }
  g.fillStyle = tone(col, .85); g.beginPath(); g.ellipse(0, -100, 21, 24, 0, 0, TAU); g.fill(); g.stroke();   // veil (head fully covered, no face)
  g.beginPath(); g.moveTo(-20, -96); g.quadraticCurveTo(-30, -70, -24, -56); g.lineTo(24, -56); g.quadraticCurveTo(30, -70, 20, -96); g.fill(); g.stroke();
  g.restore();
}
function scholar(g, x, y, s, o = {}) {   // seated scholar with turban, writing; faceless
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(40,20,10,.3)'; g.beginPath(); g.ellipse(0, 4, 70, 10, 0, 0, TAU); g.fill();
  g.fillStyle = '#f4ead6'; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath(); g.moveTo(-62, 0); g.quadraticCurveTo(-58, -40, -26, -58); g.lineTo(-20, -118); g.quadraticCurveTo(0, -128, 20, -118); g.lineTo(28, -58); g.quadraticCurveTo(58, -40, 62, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#b07a4a'; g.beginPath(); g.moveTo(-20, -118); g.quadraticCurveTo(0, -112, 20, -118); g.lineTo(26, -70); g.quadraticCurveTo(0, -64, -24, -70); g.closePath(); g.fill(); g.stroke();   // cloak
  const w = o.write ? Math.sin(o.t * 9) * 4 : 0;
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(14, -96); g.lineTo(44 + w, -62); g.stroke();
  g.fillStyle = SKIN; g.lineWidth = 3; g.beginPath(); g.arc(0, -140, 17, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#fffdf7'; g.beginPath(); g.ellipse(0, -154, 23, 14, 0, 0, TAU); g.fill(); g.stroke();   // turban
  g.beginPath(); g.ellipse(0, -160, 15, 9, 0, 0, TAU); g.fill(); g.stroke();
  if (o.write) { g.strokeStyle = '#5a2f12'; g.lineWidth = 3; g.beginPath(); g.moveTo(44 + w, -62); g.lineTo(56 + w, -80); g.stroke(); }
  g.restore();
}
function mark(g, x, y, u, ok) {   // a ✓ / ✗ sticker
  zoom(g, x, y, u, () => { g.fillStyle = 'rgba(92,70,170,.4)'; g.beginPath(); g.arc(x + 5, y + 5, 34, 0, TAU); g.fill();
    g.fillStyle = ok ? M.green : RED; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#fffdf7'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
    if (ok) { g.moveTo(x - 15, y + 1); g.lineTo(x - 4, y + 13); g.lineTo(x + 16, y - 12); } else { g.moveTo(x - 13, y - 13); g.lineTo(x + 13, y + 13); g.moveTo(x + 13, y - 13); g.lineTo(x - 13, y + 13); }
    g.stroke(); });
}
function speech(g, id, txt, x, y, w, h, tail, u, o = {}) {   // paper speech bubble with text (all through K.block)
  if (u <= .01) return; zoom(g, tail[0], tail[1], u, () => {
    const p = new Path2D(); p.roundRect(x, y, w, h, 30); p.moveTo(x + w * .35, y + h - 3); p.lineTo(tail[0], tail[1]); p.lineTo(x + w * .52, y + h - 3);
    g.save(); g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.fillStyle = o.fill || '#ffffff'; g.fill(p); g.restore();
    g.fillStyle = o.fill || '#ffffff'; g.fill(p); g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(p);
    const rh = o.ref ? 40 : 0;
    blk(g, id, txt, { x: x + 22, y: y + 12, w: w - 44, h: h - 24 - rh }, { ...BODY, weight: 700, size: o.size || 34, min: 20, color: INK, align: 'center', valign: 'middle', paint: o.paint, alpha: u > .6 ? 1 : 0 });
    if (o.ref) blk(g, id + 'r', o.ref, { x: x + 22, y: y + h - 14 - rh, w: w - 44, h: rh - 4 }, { family: 'Fredoka', weight: 700, size: 26, min: 18, color: '#9a6a3a', align: 'center', valign: 'middle', alpha: u > .6 ? 1 : 0 });
  });
}
function kitab(g, cx, cy, w, glow, t) {   // the open, glowing book of decree
  const h = w * .56;
  if (glow > 0) { g.save(); g.translate(cx, cy); g.rotate(t * .1); for (let k = 0; k < 16; k++) { g.rotate(TAU / 16); g.fillStyle = `rgba(255,214,90,${.28 * glow})`; g.beginPath(); g.moveTo(w * .3, -10); g.lineTo(w * .95, 0); g.lineTo(w * .3, 10); g.closePath(); g.fill(); } g.restore();
    const b = g.createRadialGradient(cx, cy, 10, cx, cy, w * .8); b.addColorStop(0, `rgba(255,236,160,${.55 * glow})`); b.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = b; g.fillRect(cx - w, cy - w, w * 2, w * 2); }
  g.lineJoin = 'round';
  for (const k of [-1, 1]) { g.fillStyle = k < 0 ? '#fff6df' : '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - h / 2 + 10); g.quadraticCurveTo(cx + k * w * .25, cy - h / 2 - 14, cx + k * w / 2, cy - h / 2); g.lineTo(cx + k * w / 2, cy + h / 2); g.quadraticCurveTo(cx + k * w * .25, cy + h / 2 - 14, cx, cy + h / 2 + 8); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,47,18,.45)'; g.lineWidth = 3; for (let j = 0; j < 5; j++) { const yy = cy - h / 2 + 30 + j * (h - 60) / 4; g.beginPath(); g.moveTo(cx + k * 22, yy); g.lineTo(cx + k * (w / 2 - 22), yy); g.stroke(); } }
  g.fillStyle = M.coral; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 8, cy + h / 2); g.lineTo(cx - 8, cy + h / 2 + 40); g.lineTo(cx, cy + h / 2 + 30); g.lineTo(cx + 8, cy + h / 2 + 40); g.lineTo(cx + 8, cy + h / 2); g.closePath(); g.fill(); g.stroke();
}
function thread(g, pts, u = 1, col = RED, w = 7) {   // red thread through points (catmull-rom), drawn up to u
  if (u <= 0) return; const n = 60, P = []; const cr = (a, b, c, d, t) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const t = j / n; P.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); } }
  P.push(pts[pts.length - 1]); const m = Math.max(2, Math.floor(P.length * u));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(40,24,10,.25)'; g.lineWidth = w + 3; g.beginPath(); P.slice(0, m).forEach(([x, y], i) => i ? g.lineTo(x + 3, y + 4) : g.moveTo(x + 3, y + 4)); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.slice(0, m).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function bridge(g, x0, x1, y, u, col, lab) {   // a paper arch bridge standing up from the page
  stand(g, y, u, () => { const h = (x1 - x0) * .28; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x0 - 20, y); g.quadraticCurveTo((x0 + x1) / 2, y - h * 2, x1 + 20, y); g.lineTo(x1 - 10, y); g.quadraticCurveTo((x0 + x1) / 2, y - h * 1.1, x0 + 10, y); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = tone(col, .75); g.lineWidth = 3; for (let k = 1; k < 8; k++) { const xx = x0 + (x1 - x0) * k / 8, yy = y - h * 2 * (1 - Math.pow((xx - (x0 + x1) / 2) / ((x1 - x0) / 2 + 20), 2)) * .5; g.beginPath(); g.moveTo(xx, yy - 30); g.lineTo(xx, yy + 8); g.stroke(); } }, (x0 + x1) / 2);
}
const bridgeY = (x0, x1, y, x) => { const h = (x1 - x0) * .28, m = (x0 + x1) / 2, q = (x - m) / ((x1 - x0) / 2 + 20); return y - h * (1 - q * q) - 6; };
function waves(g, y, t, col = '#7fc3e0') { for (let r = 0; r < 3; r++) { g.fillStyle = r % 2 ? tone(col, .9) : col; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(BK.x0, BK.gut);
  for (let x = BK.x0; x <= BK.x1; x += 16) g.lineTo(x, y + r * 34 + Math.sin(x / 50 + t * 2 + r) * 8); g.lineTo(BK.x1, BK.gut); g.closePath(); g.fill(); g.stroke(); } }
function bed(g, x, y) { g.fillStyle = M.cobalt; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 80, y - 36, 160, 36, 8); g.fill(); g.stroke(); g.fillStyle = M.yellow; g.beginPath(); g.roundRect(x - 90, y - 76, 20, 76, 6); g.fill(); g.stroke(); g.fillStyle = '#fffdf7'; g.beginPath(); g.roundRect(x - 68, y - 52, 40, 18, 8); g.fill(); g.stroke(); }
function ringIcon(g, x, y, r) { g.strokeStyle = INK; g.lineWidth = r * .5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = r * .32; g.stroke(); g.fillStyle = M.sky; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - r * .4, y - r); g.lineTo(x, y - r * 1.5); g.lineTo(x + r * .4, y - r); g.closePath(); g.fill(); g.stroke(); }
function title2(g, lt, t0, s, kw1, kw2, o = {}) {   // the big two-line sign on strings (thumbnail look)
  const y = o.y ?? 222, h = o.h ?? 330, hi = o.hi || RED;
  hang(g, lt, t0, 80, y, 920, h, yy => {
    board(g, 80, yy, 920, h); trim(g, 120, yy + h - 12, 840, [M.yellow, M.mint, M.pink, M.sky]);
    blk(g, 'h1', s.headline, { x: 120, y: yy + 24, w: 840, h: h * .42 }, { ...TITLE, size: o.size || 112, min: 50, align: 'center', valign: 'bottom', paint: kwPaint(kw1, INK, hi) });
    blk(g, 'h2', s.headline2, { x: 120, y: yy + 30 + h * .42, w: 840, h: h * .42 }, { ...TITLE, size: o.size || 112, min: 50, align: 'center', valign: 'top', paint: kwPaint(kw2, INK, hi) });
  });
}
function sign(g, lt, t0, id, txt, kws, o = {}) {   // one-line sign on strings
  const x = o.x ?? 110, w = o.w ?? 860, y = o.y ?? 226, h = o.h ?? 160;
  return hang(g, lt, t0, x, y, w, h, yy => { board(g, x, yy, w, h, o.fill || CREAM); trim(g, x + 40, yy + h - 12, w - 80, o.trim || [M.coral, M.yellow, M.mint]);
    blk(g, id, txt, { x: x + 36, y: yy + 16, w: w - 72, h: h - (o.ref ? 74 : 34) }, { ...TITLE, size: o.size || 84, min: 36, align: 'center', valign: 'middle', paint: kwPaint(kws || [], INK, o.hi || RED) });
    if (o.ref) blk(g, id + 'r', o.ref, { x: x + 36, y: yy + h - 66, w: w - 72, h: 40 }, { family: 'Fredoka', weight: 700, size: 28, min: 18, ls: .05, color: '#8a5a31', align: 'center', valign: 'middle' });
  });
}
function card(g, id, x, y, w, h, u, o) {   // a card standing up from the page: arabic? / text / ref
  stand(g, y + h, u, () => {
    board(g, x, y, w, h, o.fill || '#fffdf7'); trim(g, x + 40, y + h - 12, w - 80, o.trim || [M.yellow, M.pink, M.sky]);
    let yy = y + 20;
    if (o.arabic) { blk(g, id + 'a', o.arabic, { x: x + 30, y: yy, w: w - 60, h: o.ah || 120 }, { family: 'Amiri', weight: 700, size: o.as || 64, min: 30, lh: 1.5, color: '#5a2f12', align: 'center', valign: 'middle' }); yy += (o.ah || 120) + 6; }
    const th = h - (yy - y) - (o.ref ? 60 : 24);
    blk(g, id + 't', o.text, { x: x + 34, y: yy, w: w - 68, h: th }, { ...BODY, weight: 700, size: o.size || 44, min: 24, color: INK, align: 'center', valign: 'middle', paint: o.paint });
    if (o.ref) blk(g, id + 'r', o.ref, { x: x + 34, y: y + h - 58, w: w - 68, h: 36 }, { family: 'Fredoka', weight: 700, size: 27, min: 18, ls: .05, color: '#8a5a31', align: 'center', valign: 'middle' });
  }, x + w / 2);
}
function stars(g, t, n = 50, seed = 7) { const R = K.mulberry(seed); for (let i = 0; i < n; i++) { const x = BK.x0 + R() * (BK.x1 - BK.x0), y = BK.top + R() * 700, a = .5 + .5 * Math.sin(t * 2 + i); g.fillStyle = `rgba(255,240,180,${.35 + .5 * a})`; g.beginPath(); g.arc(x, y, 2 + R() * 2.5, 0, TAU); g.fill(); } }
function moon(g, x, y, r) { g.fillStyle = '#fff1b8'; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.save(); g.clip(); g.fillStyle = PAL.maryam.sky[1]; g.beginPath(); g.arc(x + r * .45, y - r * .25, r * .9, 0, TAU); g.fill(); g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
function glowAt(g, x, y, r, a, col = '255,236,160') { if (a <= 0) return; const b = g.createRadialGradient(x, y, 0, x, y, r); b.addColorStop(0, `rgba(${col},${.7 * a})`); b.addColorStop(1, `rgba(${col},0)`); g.fillStyle = b; g.fillRect(x - r, y - r, r * 2, r * 2); }
function openBook(g, cx, y, w, col = '#fffaf0') {   // a big pop-up book lying open on the page (stage for the two figures)
  g.fillStyle = '#7a2e2a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w / 2 - 14, y + 16); g.lineTo(cx + w / 2 + 14, y + 16); g.lineTo(cx + w / 2 - 30, y - 92); g.lineTo(cx - w / 2 + 30, y - 92); g.closePath(); g.fill(); g.stroke();
  for (const k of [-1, 1]) { g.fillStyle = k < 0 ? col : tone(col, .97); g.beginPath(); g.moveTo(cx, y - 84); g.quadraticCurveTo(cx + k * w * .25, y - 104, cx + k * (w / 2 - 30), y - 90); g.lineTo(cx + k * w / 2, y); g.quadraticCurveTo(cx + k * w * .25, y - 16, cx, y + 4); g.closePath(); g.fill(); g.stroke(); }
}

// ---------------------------------------------------------------- P1 · 1 · HOOK (frame 0 = thumbnail)
function hook(g, c) {
  const { lt } = c, s = c.s, tCer = wt(c, 'cerai', 0, 5.9), tMen = wt(c, 'meninggal', 0, 8.4), tEmp = wt(c, 'empat', 0, 10.8), tDua = wt(c, 'dua', 0, 12.1);
  drawStage(g, 'hook'); stars(g, c.t, 40, 3);
  title2(g, lt, -1, s, ['ATAU'], ['NGGAK', 'AKAN', 'KE', 'MANA'], { hi: '#d9480f' });
  hang(g, lt, -1, 200, 566, 680, 72, yy => { board(g, 200, yy, 680, 72, M.yellow, 36); blk(g, 'sub', s.sub, { x: 230, y: yy + 12, w: 620, h: 48 }, { ...BODY, weight: 700, size: 34, min: 22, align: 'center', valign: 'middle', color: INK }); }, { top: 540 });
  // the open book with two faceless figures and the red thread tangled into "?"
  openBook(g, 540, 1150, 820);
  const sw = Math.sin(lt * 1.4) * 6;
  person(g, 260, 1110, 2.1, M.pink, { arms: 'side', cap: '#3b2f6e' }); person(g, 820, 1110, 2.1, M.cobalt, { arms: 'side', cap: '#3b2f6e' });
  const cut = K.seg(lt, tCer, tCer + .35);
  const q = [[318, 1000], [400, 990 + sw], [450, 860], [540, 790], [630, 840], [620, 920], [548, 950], [540, 1010], [660, 1000 - sw], [762, 1000]];
  if (cut <= 0 || lt > tMen) thread(g, q, 1, RED, 10); else { thread(g, q.slice(0, 7), 1, RED, 10); thread(g, q.slice(7), 1, RED, 10); }
  g.fillStyle = RED; g.beginPath(); g.arc(540, 1050, 11, 0, TAU); g.fill();   // the dot of the "?"
  glowAt(g, 540, 900, 180, .35 + .15 * Math.sin(lt * 2));
  pill(g, 'q1', 'CERAI?', 230, 700, vis(lt, tCer, tMen - .1, .35), { fill: M.coral, color: '#fffdf7', size: 36 });
  pill(g, 'q2', 'WAFAT SEBELUM MENIKAH?', 600, 700, vis(lt, tMen, tEmp - .1, .35), { fill: M.lilac, size: 34 });
  // four numbered stickers; the first two glow on "dua kita jawab sekarang"
  for (let k = 0; k < 4; k++) { const u = pop(lt, tEmp + k * .15, .35), x = 270 + k * 180, y = 700, now = k < 2 ? K.seg(lt, tDua, tDua + .4) : 0;
    zoom(g, x, y, u, () => { g.fillStyle = now > 0 ? K.mix('#fffdf7', GOLD, now) : '#fffdf7'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 40, 0, TAU); g.fill(); g.stroke();
      K.text(g, 'n' + k, String(k + 1), x, y + 15, { family: 'Lilita', size: 44, color: k < 2 && now > 0 ? INK : '#8a7aa8', align: 'center', alpha: u > .6 ? 1 : 0 }); }); }
  pill(g, 'part', s.label || 'PART 1', 540, 1166, 1, { fill: M.mint, size: 30 });
}
// ---------------------------------------------------------------- P1 · 2 · 1/4 tertulis vs dijemput
function tulis(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k);
  const tLima = w(['lima', 0, 5.6]), tJod = w(['jodoh', 0, 10.6]), tTapi = w(['tapi', 0, 15.9]), tTan = w(['tanganmu', 0, 19.1]), tJal = w(['jalannya', 0, 22.3]), tPem = w(['pemuda', 0, 27.8]), tPil = w(['memilih', 0, 30.8]),
    tDua = w(['dua-duanya', 0, 32.4]), tReb = w(['rebahan', 0, 38.4]), tYang2 = w(['yang', 5, 40.4]), tCem = w(['cemas', 0, 42.9]), tBen = w(['benar', 2, 45.9]), tTen = w(['tenang', 0, 48.8]);
  drawStage(g, 'tulis');
  // ---- part A (0 → dua-duanya): the book of decree, then the path that appears step by step
  const A = out(lt, tDua - .5, .45);
  if (A > 0) stand(g, BK.gut, A, () => {
    const bu = pop(lt, .15, .6), by = K.lerp(600, 470, K.eo(K.seg(lt, tTapi, tTapi + 1)));
    zoom(g, 540, by, bu, () => kitab(g, 540, by, K.lerp(720, 480, K.eo(K.seg(lt, tTapi, tTapi + 1))), .6 + .4 * Math.sin(lt * 1.5), c.t));
    pill(g, 'tertulis', s.book, 540, by - 225, pop(lt, .6, .4), { fill: GOLD, size: 40 });
    pill(g, 'lima', '50.000 TAHUN', 820, by + 190, vis(lt, tLima, tTapi - .2), { fill: M.coral, color: '#fffdf7', size: 32 });
    // "jodoh" flies into the book
    if (lt > tJod - .1 && lt < tTapi) { const u = K.eio(K.seg(lt, tJod, tJod + 1.2)); pill(g, 'jod', 'JODOH', K.lerp(240, 540, u), K.lerp(980, by, u), (1 - u * .8) * pop(lt, tJod - .1, .3), { fill: M.pink, size: 34 }); }
    pill(g, 'sisi', 'di sisi Allah', 540, by + 200, vis(lt, tTapi + .5, tPem - .3), { fill: '#fffdf7', size: 32 });
    // the person below: empty hands on "bukan di tanganmu", then walks while stones appear under each step
    const walk = K.seg(lt, tJal, tPem + 1.5), px = K.lerp(170, 860, walk), py = 1150;
    for (let k = 0; k < 7; k++) { const sx = 200 + k * 110, su = pop(lt, tJal + (k - 1) * .55, .35) * (sx < px + 120 ? 1 : 0); stand(g, py + 8, su, () => { g.fillStyle = [M.mint, M.yellow, M.pink, M.sky][k % 4]; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, py, 48, 16, 0, 0, TAU); g.fill(); g.stroke(); }, sx); }
    if (lt > tTan - .3) person(g, px, py - 4, 1.75, M.cobalt, { ph: lt * 7, walk: walk > 0 && walk < 1 ? 1 : 0, arms: lt < tJal && lt > tTan ? 'side' : 'down', cap: '#3b2f6e' });
    if (lt > tTan && lt < tJal) K.text(g, 'qm', '?', px + 60, py - 180, { family: 'Lilita', size: 70, color: RED, align: 'center' });
    pill(g, 'p1', 'yang mampu: menikah', 300, 900, vis(lt, tPem, tDua - .5), { fill: M.mint, size: 30 });
    pill(g, 'p2', 'pilih karena agama', 760, 980, vis(lt, tPil, tDua - .5), { fill: M.yellow, size: 30 });
  });
  // ---- part B: the sign + three people
  if (lt > tDua - .3) {
    sign(g, lt, tDua - .2, 'dua', s.headline, ['BENAR'], { y: 226, h: 150, size: 88, hi: M.green });
    const base = 1130; g.save(); g.translate(540, base); g.scale(1.3, 1.3); g.translate(-540, -base);
    stand(g, base, pop(lt, tDua + .4, .5), () => { bed(g, 210, base); g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(160, base - 58, 16, 0, TAU); g.fill(); g.stroke(); g.fillStyle = M.peach; g.beginPath(); g.roundRect(150, base - 50, 140, 22, 8); g.fill(); g.stroke(); }, 210);
    const bx = 540 + Math.sin(lt * 3.2) * 70 * K.seg(lt, tYang2, tYang2 + .3);
    stand(g, base, pop(lt, tDua + .6, .5), () => person(g, bx, base, 1.25, M.coral, { ph: lt * 9, walk: lt > tYang2 ? 1 : 0, arms: lt > tCem ? 'up' : 'down', cap: '#3b2f6e' }), 540);
    const cx = K.lerp(790, 850, K.seg(lt, tBen, c.d)); for (let k = 0; k < 3; k++) { g.fillStyle = [M.mint, M.yellow, M.pink][k]; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(740 + k * 60, base + 4, 30, 10, 0, 0, TAU); g.fill(); g.stroke(); }
    stand(g, base, pop(lt, tDua + .8, .5), () => person(g, cx, base, 1.25, M.cobalt, { ph: lt * 6, walk: lt > tBen ? 1 : 0, cap: '#3b2f6e' }), 860); g.restore();
    speech(g, 'sA', 'nanti juga datang sendiri…', 90, 720, 330, 130, [170, 975], pop(lt, w(['yang', 4, 35.6]) + .6, .4), { size: 30 });
    speech(g, 'sB', 'pokoknya harus kukejar sendiri!', 375, 540, 330, 130, [540, 900], pop(lt, tYang2 + .6, .4), { size: 30, fill: '#ffe9e4' });
    speech(g, 'sC', 'usaha terbaik, lalu tenang', 640, 720, 310, 130, [860, 960], pop(lt, tBen - .1, .4), { size: 30, fill: '#e6fbef' });
    mark(g, 380, 860, pop(lt, tReb, .35), false); mark(g, 700, 700, pop(lt, tCem, .35), false); mark(g, 990 - 30, 870, pop(lt, tBen + .2, .35), true);
    pill(g, 'rb', 'REBAHAN', 170, 1185, pop(lt, tReb, .35), { fill: '#e7dcf5', size: 26 }); pill(g, 'cm', 'CEMAS', 540, 1185, pop(lt, tCem, .35), { fill: '#ffd7d0', size: 26 }); pill(g, 'tn', 'TENANG', 900, 1185, pop(lt, tTen, .35), { fill: M.mint, size: 26 });
  }
  blk(g, 'ref', s.ref, { x: 160, y: 1196, w: 760, h: 32 }, { family: 'Fredoka', weight: 700, size: 24, min: 16, ls: .04, color: '#8a5a31', align: 'center', valign: 'middle', alpha: lt < tDua - .5 ? 1 : 0 });
  badge(g, s.chapter, lt);
}
// ---------------------------------------------------------------- P1 · 3 · 2/4 cerai
function cerai(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k);
  const tSel = w(['selama', 0, 3.1]), tPer = w(['perceraiannya', 0, 6]), tLagi = w(['lagi', 0, 9]), tBer = w(['berikutnya', 0, 10]), tNama = w(['nama', 0, 13.2]), tAlq = w(['al-quran', 0, 14.9]), tZai = w(['zainab', 1, 21.4]), tCer = w(['cerai', 0, 26.1]), tJan = w(['berjanji', 0, 32]), tMen = w(['mencukupi', 0, 35.6]);
  drawStage(g, 'cerai');
  waves(g, 1080, c.t);
  // bridge 1 (bab 1) folds on "perceraiannya", bridge 2 (bab 2) stands up on "menikah lagi"
  const b1 = pop(lt, .2, .6) * out(lt, tPer + .9, .6), b2 = pop(lt, tLagi - .4, .6);
  bridge(g, 120, 500, 1090, b1, M.peach); bridge(g, 600, 960, 1090, b2, M.mint);
  // the walkers: A (pink) + B (cobalt) cross bridge 1 together; they part on "perceraiannya"; B crosses bridge 2 with C (yellow)
  const wa = K.seg(lt, .2, tPer), part = K.seg(lt, tPer, tPer + 1.2);
  let ax = K.lerp(150, 290, wa) - part * 210, bx2 = K.lerp(190, 330, wa) + part * 190;
  const cross = K.seg(lt, tLagi, tNama + .8); if (cross > 0) bx2 = K.lerp(520, 760, cross);
  const yOn = (x, onB1) => onB1 && b1 > .5 ? bridgeY(120, 500, 1090, x) : (x > 590 && b2 > .5 ? bridgeY(600, 960, 1090, x) : 1100);
  const onB1 = part < .6;
  person(g, ax, part > .5 ? 1150 : yOn(ax, onB1), 1.5, M.pink, { ph: lt * 7, walk: (wa > 0 && wa < 1) || (part > 0 && part < 1) ? 1 : 0, cap: '#3b2f6e' });
  person(g, bx2, cross > 0 ? yOn(bx2, false) : (part > .5 ? 1150 : yOn(bx2, onB1)), 1.5, M.cobalt, { ph: lt * 7 + 1, walk: (wa > 0 && wa < 1) || (part > 0 && part < 1) || (cross > 0 && cross < 1) ? 1 : 0, cap: '#3b2f6e' });
  if (lt > tLagi) { const cx = K.lerp(980, 800, K.seg(lt, tLagi, tNama + .8)); person(g, cx, yOn(cx, false), 1.5, M.yellow, { ph: lt * 7 + 2, walk: cross < 1 ? 1 : 0, cap: '#3b2f6e' }); }
  // thread between the walkers: whole on bab 1, cut on "perceraiannya"
  if (lt < tPer) { const y1 = yOn(ax, true) - 60, y2 = yOn(bx2, true) - 60; thread(g, [[ax + 12, y1], [(ax + bx2) / 2, y1 + 18], [bx2 - 12, y2]], K.seg(lt, tSel - .2, tSel + .4), RED, 5); }
  pill(g, 'b1', 'JODOH · bab 1', 310, 880, vis(lt, tSel, tPer + .6), { fill: M.peach, size: 30 });
  pill(g, 'tk', 'takdir juga', 300, 960, vis(lt, tPer + .5, tAlq - .3), { fill: '#fffdf7', size: 28 });
  pill(g, 'b2', 'JODOH · bab 2', 780, 880, pop(lt, tBer, .4), { fill: M.mint, size: 30 });
  pill(g, 'nm', 'bukan selalu 1 nama', 540, 700, vis(lt, tNama - .4, tAlq - .3), { fill: M.yellow, size: 32 });
  // signs: the question, then the Qur'anic story, then the promise
  sign(g, lt, 2.7, 'hd', s.headline, ['CERAI'], { y: 226, h: 150, size: 86 });
  if (lt > tAlq - .2 && lt < tCer + .3) card(g, 'zz', 130, 440, 820, 260, pop(lt, tAlq - .2, .5) * out(lt, tCer - .2, .4), { text: 'Zaid bin Haritsah bercerai dengan Zainab binti Jahsy, lalu Zainab menjadi istri Rasulullah', ref: 'QS. Al-Ahzab: 37', size: 40, paint: kwPaint(['ZAID', 'ZAINAB'], INK, M.cobalt) });
  if (lt > tCer - .2) card(g, 'cu', 130, 440, 820, 260, pop(lt, tCer - .1, .5), { text: lt > tJan ? 'Jika keduanya berpisah, Allah mencukupi masing-masing dari karunia-Nya' : 'Cerai tidak disukai, tapi Allah mengaturnya', ref: lt > tJan ? 'QS. An-Nisa: 130' : '', size: 40, paint: kwPaint(['MENCUKUPI', 'MASING-MASING'], INK, M.green) });
  if (lt > tMen - .3) { const a = K.eo(K.seg(lt, tMen - .3, tMen + .6)); for (const x of [ax, bx2]) { g.save(); g.globalAlpha = .5 * a; g.fillStyle = '#fff3a0'; g.beginPath(); g.moveTo(x - 20, 720); g.lineTo(x + 20, 720); g.lineTo(x + 70, 1150); g.lineTo(x - 70, 1150); g.closePath(); g.fill(); g.restore(); glowAt(g, x, 1060, 110, a); } }
  badge(g, s.chapter, lt);
}
// ---------------------------------------------------------------- P1 · 4 · pancingan part 2
function p1end(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k), tWaf = w(['wafat', 0, 1.4]), tMem = w(['memilih', 0, 4.9]), tPart = w(['part', 0, 10.4]), tTul = w(['tulis', 0, 11.7]);
  drawStage(g, 'cerai'); waves(g, 1080, c.t);
  bridge(g, 120, 440, 1090, pop(lt, .1, .5), M.peach); bridge(g, 640, 960, 1090, pop(lt, .2, .5), M.mint);
  person(g, 280, bridgeY(120, 440, 1090, 280), 1.5, M.pink, { cap: '#3b2f6e' }); person(g, 760, bridgeY(640, 960, 1090, 760), 1.5, M.cobalt, { cap: '#3b2f6e' }); person(g, 850, bridgeY(640, 960, 1090, 850), 1.5, M.yellow, { cap: '#3b2f6e' });
  // the next page peeks: two question cards
  const peek = K.eo(K.seg(lt, tWaf - .6, tWaf));
  if (peek > 0) { g.save(); g.fillStyle = '#efe4cc'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(BK.x1, BK.top); g.lineTo(BK.x1 - 260 * peek, BK.top + 40); g.lineTo(BK.x1 - 200 * peek, BK.gut - 300); g.lineTo(BK.x1, BK.gut - 260); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  card(g, 'qa', 120, 250, 840, 180, pop(lt, tWaf, .5), { text: s.q1, size: 58, fill: '#fff1d6', paint: kwPaint(['WAFAT'], INK, RED) });
  card(g, 'qb', 120, 470, 840, 180, pop(lt, tMem, .5), { text: s.q2, size: 54, fill: '#e8f6ff', paint: kwPaint(['JOMBLO'], INK, RED) });
  const pu = pop(lt, tPart, .45); zoom(g, 540, 770, pu, () => { g.save(); g.translate(540, 770); g.rotate(-.06); g.fillStyle = 'rgba(92,70,170,.45)'; g.beginPath(); g.roundRect(-196, -66, 400, 140, 30); g.fill(); g.fillStyle = M.coral; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-200, -70, 400, 140, 30); g.fill(); g.stroke(); g.restore();
    K.text(g, 'part', s.label || 'PART 2', 540, 798, { family: 'Lilita', size: 92, color: '#fffdf7', align: 'center', alpha: pu > .6 ? 1 : 0 }); });
  speech(g, 'kom', 'Tulis di komentar: pertanyaan mana?', 210, 860, 660, 110, [520, 1000], pop(lt, tTul, .4), { size: 34, fill: '#fffdf7' });
}

// ---------------------------------------------------------------- P2 · 1 · HOOK (frame 0 = thumbnail)
function p2hook(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k), tMem = w(['memilih', 0, 3.5]), tKat = w(['katanya', 0, 8.3]), tBer = w(['berpasang-pasangan', 0, 10.4]);
  drawStage(g, 'maryam'); stars(g, c.t, 60, 9);
  title2(g, lt, -1, s, ['WAFAT'], ['NGGAK', 'PUNYA', 'JODOH'], { hi: '#d9480f', size: 104 });
  hang(g, lt, -1, 150, 566, 780, 72, yy => { board(g, 150, yy, 780, 72, M.yellow, 36); blk(g, 'sub', s.sub, { x: 180, y: yy + 12, w: 720, h: 48 }, { ...BODY, weight: 700, size: 32, min: 20, align: 'center', valign: 'middle', color: INK }); }, { top: 540 });
  openBook(g, 540, 1150, 820, '#e9e4ff');
  const lx = 300, ly = 1110; person(g, lx, ly, 2.1, M.pink, { arms: 'side', cap: '#3b2f6e' });
  const lu = .8 + .2 * Math.sin(lt * 2), L = [820, 790]; glowAt(g, L[0], L[1], 170, lu); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(L[0], L[1], 30, 0, TAU); g.fill();
  thread(g, [[lx + 40, ly - 110], [450, 1010 + Math.sin(lt * 1.3) * 8], [600, 960], [700, 860], [L[0] - 30, L[1] + 10]], 1, RED, 8);
  // "jomblo seumur hidup": a dotted figure appears waiting on the other page, then is crossed out
  const wa = vis(lt, tMem, tKat - .2); if (wa > 0) { g.save(); g.globalAlpha = wa; g.setLineDash([8, 8]); g.strokeStyle = '#fffdf7'; g.lineWidth = 4; g.beginPath(); g.roundRect(700, 960, 50, 80, 20); g.arc(725, 935, 20, 0, TAU); g.stroke(); g.restore();
    pill(g, 'ik', 'ikut jomblo?', 725, 900, wa, { fill: M.lilac, size: 28 }); }
  // "berpasang-pasangan": sun & moon pair pops
  const pu = pop(lt, tBer, .45); zoom(g, 200, 780, pu, () => { sun(g, 170, 780, 40, c.t, false); moon(g, 250, 780, 34); });
  pill(g, 'bp', 'berpasang-pasangan?', 262, 870, pu, { fill: M.yellow, size: 28 });
  pill(g, 'part', s.label || 'PART 2', 540, 1166, 1, { fill: M.mint, size: 30 });
}
// ---------------------------------------------------------------- P2 · 2 · 3/4 Maryam + garden
function mihrab(g, cx, base, w, h) { g.fillStyle = '#3b2f6e'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - w / 2, base); g.lineTo(cx - w / 2, base - h + w / 2); g.quadraticCurveTo(cx - w / 2, base - h, cx, base - h - 40); g.quadraticCurveTo(cx + w / 2, base - h, cx + w / 2, base - h + w / 2); g.lineTo(cx + w / 2, base); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = GOLD; g.lineWidth = 6; g.stroke(); }
function garden(g, lt, u, t) {
  stand(g, BK.gut, u, () => {
    for (const [x, h, col] of [[150, 260, '#3fbf7a'], [300, 330, '#2fa86a'], [780, 320, '#2fa86a'], [930, 250, '#3fbf7a']]) { g.strokeStyle = INK; g.lineWidth = 4; g.fillStyle = '#9a6a42'; g.fillRect(x - 10, BK.gut - h * .45, 20, h * .45); g.strokeRect(x - 10, BK.gut - h * .45, 20, h * .45);
      g.fillStyle = col; g.beginPath(); g.arc(x, BK.gut - h * .62, h * .3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = M.pink; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x - 30 + k * 20, BK.gut - h * .6 + (k % 2) * 20, 7, 0, TAU); g.fill(); } }
    g.fillStyle = '#7fd0f0'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(400, BK.gut); g.quadraticCurveTo(540, BK.gut - 60, 690, BK.gut); g.closePath(); g.fill(); g.stroke();
    for (let k = 0; k < 3; k++) { const x = 440 + k * 100; g.fillStyle = '#fff1d6'; g.beginPath(); g.moveTo(x - 36, BK.gut - 90); g.lineTo(x - 36, BK.gut - 170); g.quadraticCurveTo(x, BK.gut - 230, x + 36, BK.gut - 170); g.lineTo(x + 36, BK.gut - 90); g.closePath(); g.fill(); g.stroke(); }
  }, 540);
  for (let k = 0; k < 14; k++) { const ph = (t * .12 + k / 14) % 1, x = 120 + (k * 67) % 840, y = 1100 - ph * 500; g.fillStyle = `rgba(255,236,140,${Math.sin(ph * Math.PI) * u})`; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
}
function maryam(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k), tTapi = w(['tapi', 0, 4.3]), tTid = w(['tidak', 1, 9.6]), tRas = w(['rasulullah', 0, 14.8]), tTid2 = w(['tidak', 3, 17.8]), tTer = w(['termasuk', 0, 22.1]), tKal = w(['kalau', 0, 25.2]), tDis = w(['disimpan', 0, 29.3]);
  const G = K.ss(K.seg(lt, tRas - .4, tRas + .8));
  drawStage(g, 'maryam'); drawStage(g, 'garden', G); if (G < 1) { g.save(); g.globalAlpha = 1 - G; stars(g, c.t, 60, 11); moon(g, 860, 300, 46); g.restore(); }
  // part A: Maryam in the mihrab, light falling, the verse card
  const A = out(lt, tRas - .5, .5);
  if (A > 0) stand(g, BK.gut, A, () => {
    stand(g, 1170, pop(lt, .1, .6), () => mihrab(g, 540, 1170, 300, 420), 540);
    g.save(); g.globalAlpha = .5; g.fillStyle = '#fff3a0'; g.beginPath(); g.moveTo(500, 720); g.lineTo(580, 720); g.lineTo(650, 1170); g.lineTo(430, 1170); g.closePath(); g.fill(); g.restore();
    glowAt(g, 540, 1040, 200, .6 + .2 * Math.sin(lt * 1.5));
    veiled(g, 540, 1160, 1.55, '#e9e4ff', { pray: true });
    card(g, 'ay', 110, 236, 860, 420, pop(lt, tTapi - .2, .55), { arabic: s.arabic, ah: 150, as: 62, text: '“' + s.translation + '”', ref: s.ref, size: 42, paint: kwPaint(['SELURUH', 'ALAM'], INK, '#7a3fc4') });
    pill(g, 'ku', 'hidupmu tidak kurang', 300, 760, pop(lt, tTid, .4), { fill: M.yellow, size: 30 });
    pill(g, 'lk', 'takdirmu tidak kurang lengkap', 740, 830, pop(lt, w(['takdirmu', 0, 12.9]), .4), { fill: '#fffdf7', size: 26 });
  });
  // part B: the garden, the hadith, the gift kept
  if (G > 0) {
    garden(g, lt, pop(lt, tRas - .1, .6), c.t);
    card(g, 'hd', 110, 236, 860, 260, pop(lt, tTid2 - .3, .5), { text: '“' + s.hadith + '”', ref: s.href, size: 50, fill: '#fffdf7', paint: kwPaint(['MEMBUJANG'], INK, RED) });
    pill(g, 'wf', 'termasuk yang wafat sebelum menikah', 540, 560, pop(lt, tTer, .4), { fill: M.mint, size: 28 });
    // the kept gift: a lantern box that opens and glows on "disimpan"
    const gx = 540, gy = 900, gu = pop(lt, tKal, .5), op = K.eo(K.seg(lt, tDis, tDis + .8));
    zoom(g, gx, gy, gu, () => { glowAt(g, gx, gy - 30, 180, op); g.fillStyle = M.coral; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(gx - 70, gy - 60, 140, 110, 12); g.fill(); g.stroke();
      g.fillStyle = GOLD; g.fillRect(gx - 12, gy - 60, 24, 110); g.strokeRect(gx - 12, gy - 60, 24, 110);
      g.save(); g.translate(gx - 80, gy - 60); g.rotate(-op * .7); g.fillStyle = tone(M.coral, 1.15); g.beginPath(); g.roundRect(0, -26, 160, 30, 10); g.fill(); g.stroke(); g.restore(); });
    pill(g, 'lb', 'Allah tidak lupa', 540, 1050, pop(lt, w(['lupa', 0, 28.1]), .4), { fill: M.yellow, size: 32 });
  }
  badge(g, s.chapter, lt);
}
// ---------------------------------------------------------------- P2 · 3 · 4/4 Imam Nawawi
function bookStack(g, x, base, n, cols, tags) { for (let k = 0; k < n; k++) { const y = base - k * 34, w = 150 - (k % 3) * 14; g.fillStyle = cols[k % cols.length]; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2 + (k % 2) * 8, y - 30, w, 30, 5); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - w / 2 + 14 + (k % 2) * 8, y - 20, w - 28, 4); } }
function lamp(g, x, y, t) { glowAt(g, x, y - 20, 220, .8 + .1 * Math.sin(t * 7)); g.fillStyle = '#c98b2a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 44, 16, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x + 40, y - 4); g.lineTo(x + 66, y - 14); g.lineTo(x + 40, y + 6); g.fill(); g.stroke();
  const f = 1 + Math.sin(t * 13) * .12; g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(x + 58, y - 14); g.quadraticCurveTo(x + 46, y - 40 * f, x + 62, y - 62 * f); g.quadraticCurveTo(x + 78, y - 38 * f, x + 66, y - 14); g.closePath(); g.fill(); g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(x + 62, y - 28, 7, 0, TAU); g.fill(); }
function nawawi(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k);
  const tArb = w(['arbain', 0, 1.5]), tRiy = w(['riyadhus', 0, 3.3]), tPen = w(['penulisnya', 0, 4.8]), tHid = w(['hidupnya', 0, 12.1]), tSes = w(['seseorang', 0, 15.1]), tTdk = w(['tidak', 1, 18.5]), tAnt = w(['antrean', 0, 20.9]), tAll = w(['allah', 0, 25.4]),
    tBuk = w(['bukankah', 0, 30.7]), tNik = w(['nikah', 0, 33.6]), tHad = w(['hadis', 0, 38.4]), tLih = w(['lihat', 0, 40.3]), tTig = w(['tiga', 0, 43.9]), tSum = w(['bersumpah', 0, 47.3]), tSia = w(['siapa', 4, 50.4]), tKat = w(['kata', 0, 54.5]), tMbc = w(['membenci', 1, 55.5]),
    tIma = w(['imam', 1, 56.9]), tMer = w(['meremehkan', 0, 61]), tNga = w(['ngapain', 0, 64.7]), tDia = w(['diancam', 0, 69.6]), tBel = w(['belum', 0, 71.3]), tAla = w(['alasan', 0, 74.9]), tIma2 = w(['imam', 2, 76.3]), tDal = w(['dalam', 1, 78.8]), tDia2 = w(['dianjurkan', 0, 82]), tBag = w(['bagi', 1, 85.5]),
    tTuj = w(['tujuh', 0, 90.6]), tMas = w(['masjid', 0, 95.2]);
  drawStage(g, 'nawawi');
  const room = (u, write) => stand(g, BK.gut, u, () => {
    // arch window with the night sky of Damascus, the lamp, the scholar and the growing stacks
    g.fillStyle = '#1d1b52'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(660, 980); g.lineTo(660, 760); g.quadraticCurveTo(660, 680, 760, 660); g.quadraticCurveTo(860, 680, 860, 760); g.lineTo(860, 980); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); stars(g, c.t, 30, 21); moon(g, 800, 740, 26); g.restore();
    g.fillStyle = '#b5532f'; g.fillRect(BK.x0, 1120, BK.x1 - BK.x0, 70);   // carpet
    g.fillStyle = M.yellow; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo(60 + k * 70, 1120); g.lineTo(95 + k * 70, 1100); g.lineTo(130 + k * 70, 1120); g.fill(); }
    lamp(g, 240, 1010, c.t); g.fillStyle = '#8a5a31'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(180, 1018, 130, 20, 6); g.fill(); g.stroke();
    scholar(g, 470, 1130, 1.6, { write, t: c.t });
    g.fillStyle = '#c98b5a'; g.beginPath(); g.roundRect(530, 1020, 160, 26, 6); g.fill(); g.stroke();   // low desk
    const n1 = Math.round(K.lerp(3, 9, K.seg(lt, 0, tHid + 1))), n2 = Math.round(K.lerp(2, 7, K.seg(lt, 0, tHid + 1)));
    bookStack(g, 140, 1118, n2, [M.coral, M.cobalt, M.green, M.yellow]); bookStack(g, 900, 1118, n1, [M.cobalt, M.coral, M.yellow, M.mint]);
  }, 540);
  // A + F: the study (0 → bukankah; again from "imam" 2 → "tujuh")
  const A = Math.max(out(lt, tBuk - .5, .45), K.clamp(pop(lt, tIma2 - .2, .5) * out(lt, tTuj - .5, .45)));
  if (A > 0) room(A, lt > tIma2);
  if (lt < tBuk) {
    pill(g, 'k1', "Arba'in Nawawi", 300, 560, vis(lt, tArb, tSes - .3), { fill: M.coral, color: '#fffdf7', size: 32 });
    pill(g, 'k2', 'Riyadhus Shalihin', 760, 600, vis(lt, tRiy, tSes - .3), { fill: M.cobalt, color: '#fffdf7', size: 32 });
    pill(g, 'k3', 'hidupnya untuk ilmu', 300, 640, vis(lt, tHid, tSes - .3), { fill: M.yellow, size: 30 });
    hang(g, lt, tPen - .3, 160, 226, 760, 210, yy => { board(g, 160, yy, 760, 210); trim(g, 200, yy + 198, 680, [M.yellow, M.coral, M.lilac]);
      blk(g, 'nm', s.headline, { x: 200, y: yy + 18, w: 680, h: 110 }, { ...TITLE, size: 92, min: 44, align: 'center', valign: 'middle' });
      blk(g, 'th', s.sub, { x: 200, y: yy + 128, w: 680, h: 52 }, { ...BODY, weight: 700, size: 38, min: 24, align: 'center', valign: 'middle', color: '#8a5a31' }); });
    // B: the queue outside the window, struck out on "tidak" / "antrean"
    for (let k = 0; k < 5; k++) { const u = vis(lt, tSes + k * .12, tAll - .3), sc = K.seg(lt, tAnt, tAnt + .8), x = 250 + k * 130 + sc * (k - 2) * 60, y = 820 + sc * Math.sin(k * 2) * 40;
      zoom(g, x, y, u, () => { person(g, x, y, .85, [M.sky, M.peach, M.mint, M.pink, M.lilac][k], { cap: '#3b2f6e', ph: lt * 6 + k, walk: sc > 0 && sc < 1 ? 1 : 0 }); pill(g, 'qn' + k, String(k + 1), x, y + 26, 1, { fill: '#fffdf7', size: 22 }); }); }
    const st = K.eo(K.seg(lt, tTdk, tTdk + .4)) * out(lt, tAll - .3); if (st > 0) { g.strokeStyle = RED; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(190, 760); g.lineTo(190 + 700 * st, 700); g.stroke(); }
    pill(g, 'ant', 'TAKDIR BUKAN ANTREAN', 540, 960, vis(lt, tAnt, tBuk - .3), { fill: M.coral, color: '#fffdf7', size: 36 });
    if (lt > tAll - .2) { const u = vis(lt, tAll - .2, tBuk - .4); zoom(g, 540, 760, u, () => kitab(g, 540, 760, 300, .8, c.t)); pill(g, 'tahu', 'Allah sudah tahu', 540, 900, u, { fill: GOLD, size: 32 }); }
  }
  // C–E: the two hadith bubbles, the three men, the meaning
  if (lt > tBuk - .3 && lt < tIma2) {
    const u = pop(lt, tBuk - .3, .5) * out(lt, tIma2 - .4, .4);
    speech(g, 'h1', '“' + s.q1 + '”', 110, 236, 860, 250, [330, 540], pop(lt, tNik - .4, .45) * out(lt, tSia - .9, .4), { size: 38, ref: s.r1 });
    pill(g, 'ada', 'hadis ini memang ada', 760, 560, vis(lt, tHad, tSia - .3), { fill: M.mint, size: 28 });
    // the three men of the story (faceless), with their vows
    if (lt > tTig - .3 && lt < tIma - .2) { const vu = pop(lt, tTig - .3, .5) * out(lt, tIma - .4, .4);
      stand(g, 1130, vu, () => { const vw = ['puasa terus', 'shalat malam terus', 'tidak menikah'];
        for (let k = 0; k < 3; k++) { const x = 230 + k * 310, hi = k === 2 ? K.seg(lt, tSum, tSum + .4) : 0; if (hi > 0) glowAt(g, x, 1040, 120, hi * .8, '255,140,120');
          person(g, x, 1130, 1.2, [M.sky, M.lilac, M.peach][k], { cap: '#fffdf7', arms: hi > 0 ? 'up' : 'down' });
          pill(g, 'v' + k, vw[k], x, 1170, 1, { fill: k === 2 && hi > 0 ? '#ffd7d0' : '#fffdf7', size: 24 }); }
        ringIcon(g, 850, 940, 22); mark(g, 900, 920, pop(lt, tSum + .3, .35), false); }, 540); }
    pill(g, 'lk', 'kisah lengkap: Bukhari & Muslim', 540, 600, vis(lt, tLih, tSia - .3), { fill: M.yellow, size: 28 });
    // the authentic wording, MEMBENCI in gold
    if (lt > tSia - .4) { const bu = pop(lt, tSia - .4, .45) * out(lt, tIma2 - .4, .4); const pulse = K.seg(lt, tMbc, tMbc + .3) * (1 - K.seg(lt, tMbc + .6, tMbc + 1.2));
      speech(g, 'h2', '“' + s.q2 + '”', 110, 236, 860, 230, [440, 525], bu, { size: 44 + pulse * 4, fill: '#fffaf0', paint: kwPaint(['MEMBENCI'], INK, '#d18a00'), ref: s.r2 });
      pill(g, 'kk', 'kata kuncinya: MEMBENCI', 540, 565, vis(lt, tKat, tNga - .3), { fill: GOLD, size: 32 }); }
    // E: who is meant (✗) and who is not (✓)
    if (lt > tIma - .3) { const eu = pop(lt, tIma - .3, .5) * out(lt, tIma2 - .4, .4);
      stand(g, 1140, eu, () => {
        scholar(g, 180, 1140, 1.05, { write: true, t: c.t });
        const turn = K.eo(K.seg(lt, tNga - .3, tNga + .3)); g.save(); g.translate(470, 1140); g.scale(1 - 2 * turn, 1); person(g, 0, 0, 1.2, M.coral, { arms: turn > .5 ? 'side' : 'down', cap: '#3b2f6e' }); g.restore();
        ringIcon(g, 590, 1060, 20);
        person(g, 740, 1140, 1.15, M.mint, { cap: '#3b2f6e' }); person(g, 880, 1140, 1.15, M.sky, { cap: '#3b2f6e' });
      }, 540);
      pill(g, 'mr', 'yang MEREMEHKAN cara hidup Nabi', 540, 615, vis(lt, tMer, tNga - .2), { fill: '#fffdf7', size: 28 });
      speech(g, 'kz', 'Cara Nabi? Ketinggalan zaman! Caraku lebih baik.', 250, 640, 420, 170, [470, 990], pop(lt, tNga, .4), { size: 32, fill: '#ffe9e4' });
      mark(g, 470, 920, pop(lt, tDia, .35), false);
      pill(g, 'yb', 'belum ketemu jodoh', 760, 880, pop(lt, tBel, .4), { fill: M.mint, size: 24 }); mark(g, 740, 960, pop(lt, tBel + .3, .35), true);
      pill(g, 'ya', 'punya alasan yang benar', 790, 800, pop(lt, tAla, .4), { fill: M.sky, size: 24 }); mark(g, 880, 960, pop(lt, tAla + .3, .35), true);
    }
  }
  // F: his own fiqh, two tags
  if (lt > tIma2 - .2 && lt < tTuj) {
    pill(g, 'tm', 'tidak meremehkan sunnah', 540, 300, vis(lt, tIma2, tDal - .2), { fill: M.mint, size: 34 });
    card(g, 'f1', 110, 236, 860, 190, pop(lt, tDia2 - .5, .45) * out(lt, tTuj - .5, .4), { text: 'Butuh & mampu → menikah dianjurkan', size: 46, fill: '#e6fbef', paint: kwPaint(['DIANJURKAN'], INK, M.green) });
    card(g, 'f2', 110, 450, 860, 190, pop(lt, tBag - .3, .45) * out(lt, tTuj - .5, .4), { text: 'Tidak butuh → sibuk ibadah lebih utama', ref: 'Minhaj ath-Thalibin · Kitab an-Nikah', size: 44, fill: '#fff1d6', paint: kwPaint(['IBADAH'], INK, '#d18a00') });
  }
  // G: the books fly to a mosque shelf, 700+ years later
  if (lt > tTuj - .5) { const u = pop(lt, tTuj - .5, .55);
    stand(g, 1150, u, () => { setIso(560, 900, 100, 48); box(g, .6, .7, 2.6, 2.2, 1.3, '#fff1d6', { stripes: true }); const c0 = iso(1.9, 1.8, 1.3); g.fillStyle = M.mint; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.ellipse(c0[0], c0[1] - 22, 86, 80, 0, Math.PI, TAU); g.closePath(); g.fill(); g.stroke();
      box(g, 3.4, .3, .4, .4, 3.2, '#fff1d6'); }, 540);
    for (let k = 0; k < 6; k++) { const f = K.eio(K.seg(lt, tTuj + k * .25, tTuj + 1.2 + k * .25)), x = K.lerp(160 + k * 30, 380 + k * 70, f), y = K.lerp(700, 1080 - (k % 2) * 30, f) - Math.sin(f * Math.PI) * 160;
      if (f > 0) { g.save(); g.translate(x, y); g.rotate((1 - f) * 2); g.fillStyle = [M.coral, M.cobalt, M.green, M.yellow][k % 4]; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(-34, -14, 68, 28, 5); g.fill(); g.stroke(); g.restore(); } }
    for (let k = 0; k < 3; k++) person(g, 760 + k * 70, 1150, .95, [M.sky, M.pink, M.mint][k], { cap: '#fffdf7', arms: 'side' });
    sign(g, lt, tTuj - .3, 'th', '700+ TAHUN KEMUDIAN, MASIH DIBACA', ['700+'], { y: 236, h: 190, size: 74 });
  }
  badge(g, s.chapter, lt);
}
// ---------------------------------------------------------------- P2 · 4 · berpasang-pasangan → Allah Esa
function pasangan(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k), tLan = w(['langit', 0, 8.7]), tSia = w(['siang', 0, 10]), tMat = w(['matahari', 0, 11.6]), tLak = w(['laki-laki', 0, 13.2]), tLjt = w(['lanjutan', 0, 15.4]), tPen = w(['penciptanya', 0, 19.5]), tHan = w(['hanya', 1, 23.3]), tBuk = w(['bukan', 0, 28.5]);
  drawStage(g, 'pasangan'); stars(g, c.t, 80, 31);
  card(g, 'ay', 110, 236, 860, 400, pop(lt, .1, .55) * out(lt, tLan - .6, .45), { arabic: s.arabic, ah: 140, as: 60, text: '“' + s.translation + '”', ref: s.ref, size: 40, paint: kwPaint(['BERPASANG-PASANGAN,'], INK, '#7a3fc4') });
  const cx = 540, cy = 860, R = 250, spin = lt * .12;
  // the centre: one light, alone, no pair
  const cu = pop(lt, tPen - .3, .55); glowAt(g, cx, cy, 240, cu * (.8 + .2 * Math.sin(lt * 2)));
  zoom(g, cx, cy, cu, () => { g.fillStyle = '#fff6c8'; g.strokeStyle = GOLD; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 54, 0, TAU); g.fill(); g.stroke(); });
  pill(g, 'esa', 'ALLAH ESA', cx, cy + 100, cu, { fill: GOLD, size: 40 });
  if (lt > tLan - .3) { g.save(); g.setLineDash([10, 12]); g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, R + 20, (R + 20) * .62, 0, 0, TAU); g.stroke(); g.restore(); }
  const pairs = [[tLan, 'langit · bumi', (x, y) => { g.fillStyle = M.sky; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x - 26, y, 24, 0, TAU); g.fill(); g.stroke(); g.fillStyle = M.green; g.beginPath(); g.arc(x + 26, y, 24, 0, TAU); g.fill(); g.stroke(); g.fillStyle = M.sky; g.beginPath(); g.arc(x + 20, y - 6, 9, 0, TAU); g.fill(); }],
    [tSia, 'siang · malam', (x, y) => { g.fillStyle = '#ffe08a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 30, Math.PI / 2, Math.PI * 1.5); g.fill(); g.stroke(); g.fillStyle = '#2e2d72'; g.beginPath(); g.arc(x, y, 30, -Math.PI / 2, Math.PI / 2); g.fill(); g.stroke(); }],
    [tMat, 'matahari · bulan', (x, y) => { sun(g, x - 28, y, 22, c.t, false); moon(g, x + 30, y, 20); }],
    [tLak, 'laki-laki · perempuan', (x, y) => { person(g, x - 24, y + 40, .75, M.cobalt, { cap: '#3b2f6e' }); veiled(g, x + 26, y + 40, .7, M.pink); }]];
  pairs.forEach(([t0, lab, fn], k) => { const u = pop(lt, t0 - .1, .45); if (u <= .01) return; const a = spin + k * TAU / 4 - Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * .62;
    zoom(g, x, y, u, () => fn(x, y)); pill(g, 'pl' + k, lab, x, y + 62, u * (lt < tPen + 1 ? 1 : .0001), { fill: '#fffdf7', size: 24 }); });
  if (lt > tLjt - .3) sign(g, lt, tLjt - .3, 'ag', lt > tBuk - .2 ? 'TANDA KEESAAN-NYA, BUKAN JANJI PASTI MENIKAH' : '“AGAR KALIAN MENGINGAT”', lt > tBuk - .2 ? ['KEESAAN-NYA,'] : ['MENGINGAT”'], { y: 236, h: 170, size: 64, hi: '#7a3fc4' });
  pill(g, 'hn', 'hanya Allah tidak butuh pasangan', 540, 1170, pop(lt, tHan, .4), { fill: M.yellow, size: 28 });
}
// ---------------------------------------------------------------- P2 · 5 · closing: two domains
function penutup(g, c) {
  const { lt } = c, s = c.s, w = k => wt(c, ...k);
  const tWm = w(['wilayahmu', 0, 3.3]), it1 = [w(['berdoa', 0, 4.4]), w(['memperbaiki', 0, 5.4]), w(['memilih', 0, 6.7]), w(['melangkah', 0, 8.4])], tWa = w(['wilayah', 2, 9.6]), it2 = [w(['siapa', 0, 10.8]), w(['kapan', 0, 11.9]), w(['berapa', 0, 13.2])],
    tRas = w(['rasulullah', 0, 14.6]), h3 = [w(['bersemangatlah', 0, 18.7]), w(['mintalah', 0, 20.9]), w(['jangan', 0, 23.2])], tSea = w(['seandainya', 0, 27.6]), tKat = w(['katakan', 0, 29]), tMen = w(['menikah', 0, 31.6]), tLad = w(['ladang', 0, 36.4]), tDun = w(['dunia', 0, 38.2]), tYang = w(['yang', 2, 42]), tKam = w(['kamu', 2, 45.9]);
  drawStage(g, 'penutup'); cloud(g, 170 + Math.sin(lt * .5) * 10, 300, .8); cloud(g, 880 - Math.sin(lt * .4) * 10, 340, .65);
  // A: two pages: WILAYAHMU / WILAYAH ALLAH
  const A = out(lt, tRas - .5, .45);
  if (A > 0) stand(g, BK.gut, A, () => {
    const L = { x: 90, y: 380, w: 430, h: 700 }, R = { x: 560, y: 380, w: 430, h: 700 };
    stand(g, L.y + L.h, pop(lt, tWm - .5, .5), () => { board(g, L.x, L.y, L.w, L.h, '#e6fbef'); pill(g, 'wl', 'WILAYAHMU', L.x + L.w / 2, L.y + 50, 1, { fill: M.green, color: '#fffdf7', size: 34 }); }, L.x + L.w / 2);
    stand(g, R.y + R.h, pop(lt, tWa - .5, .5), () => { board(g, R.x, R.y, R.w, R.h, '#fff6d6'); pill(g, 'wr', 'WILAYAH ALLAH', R.x + R.w / 2, R.y + 50, 1, { fill: GOLD, size: 32 }); kitab(g, R.x + R.w / 2, R.y + 170, 170, .5, c.t); }, R.x + R.w / 2);
    ['berdoa', 'memperbaiki diri', 'memilih karena agama', 'melangkah'].forEach((tx, k) => pill(g, 'l' + k, tx, L.x + L.w / 2, L.y + 160 + k * 120, pop(lt, it1[k], .4), { fill: [M.mint, M.sky, M.pink, M.yellow][k], size: 28 }));
    ['siapa?', 'kapan?', 'berapa lama?'].forEach((tx, k) => pill(g, 'r' + k, tx, R.x + R.w / 2, R.y + 330 + k * 120, pop(lt, it2[k], .4), { fill: '#fffdf7', size: 30 }));
    sign(g, lt, .05, 'dw', 'DUA WILAYAH', ['DUA'], { y: 226, h: 130, size: 78, hi: M.green });
  });
  // B: the hadith in three lines; "seandainya" crossed out, "Allah sudah menakdirkan"
  if (lt > tRas - .3 && lt < tMen) {
    const u = pop(lt, tRas - .3, .5) * out(lt, tMen - .4, .4);
    stand(g, 1100, u, () => { board(g, 110, 236, 860, 864, '#fffdf7'); trim(g, 150, 1088, 780, [M.yellow, M.pink, M.sky, M.mint]);
      blk(g, 'nh', 'NASIHAT RASULULLAH', { x: 150, y: 266, w: 780, h: 70 }, { ...TITLE, size: 56, min: 30, align: 'center', valign: 'middle' });
      ['Bersemangatlah pada yang bermanfaat', 'Mintalah pertolongan kepada Allah', 'Jangan lemah'].forEach((tx, k) => { const a = K.eo(K.seg(lt, h3[k] - .2, h3[k] + .3));
        blk(g, 'h' + k, (k + 1) + '. ' + tx, { x: 160, y: 360 + k * 110, w: 760, h: 96 }, { ...BODY, weight: 700, size: 46, min: 26, color: INK, align: 'left', valign: 'middle', alpha: a }); });
      const sa = K.eo(K.seg(lt, tSea - .3, tSea + .2)); blk(g, 'sea', '“seandainya…”', { x: 160, y: 720, w: 760, h: 90 }, { ...TITLE, size: 64, min: 30, color: '#8a7aa8', align: 'center', valign: 'middle', alpha: sa });
      if (sa > 0) { const st = K.eo(K.seg(lt, tSea + .3, tSea + .7)); g.strokeStyle = RED; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(330, 768); g.lineTo(330 + 420 * st, 760); g.stroke(); }
      blk(g, 'kt', 'Allah sudah menakdirkan', { x: 160, y: 840, w: 760, h: 90 }, { ...TITLE, size: 66, min: 30, color: '#d18a00', align: 'center', valign: 'middle', alpha: K.eo(K.seg(lt, tKat, tKat + .5)) });
      blk(g, 'rf', s.ref, { x: 160, y: 960, w: 760, h: 40 }, { family: 'Fredoka', weight: 700, size: 28, min: 18, ls: .05, color: '#8a5a31', align: 'center', valign: 'middle' }); }, 540);
  }
  // C: every status → "ladang ibadah & ujian"; then the two figures, the thread straightens, the final sign
  if (lt > tMen - .3) {
    const gather = K.eio(K.seg(lt, tLad - .3, tLad + .8)), cu = out(lt, tYang - .3, .4);
    ['menikah', 'bercerai', 'menunggu', 'tidak menikah'].forEach((tx, k) => { const a = k * TAU / 4 - Math.PI / 4, x = K.lerp(540 + Math.cos(a) * 300, 540, gather), y = K.lerp(720 + Math.sin(a) * 220, 720, gather);
      pill(g, 'st' + k, tx, x, y, pop(lt, [tMen, w(['bercerai', 0, 32.5]), w(['menunggu', 0, 33.5]), w(['tidak', 1, 34.9])][k], .4) * (1 - gather * .9) * cu, { fill: [M.pink, M.sky, M.yellow, M.lilac][k], size: 32 }); });
    // four little life-vignettes standing on the page; at "ladang" a field of sprouts grows under all of them
    const tSt = [tMen, w(['bercerai', 0, 32.5]), w(['menunggu', 0, 33.5]), w(['tidak', 1, 34.9])];
    if (cu > .01) stand(g, 1140, cu, () => {
      const fu = K.eo(K.seg(lt, tLad - .2, tLad + 1.2));
      if (fu > 0) { g.fillStyle = '#8fbf5a'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(540 - 430 * fu, 1130, 860 * fu, 40, 18); g.fill(); g.stroke();
        for (let k = 0; k < 15; k++) { const x = 120 + k * 60, gu = K.eo(K.seg(lt, tLad + k * .05, tLad + k * .05 + .6)); if (gu <= 0) continue; const hh = 34 * gu;
          g.strokeStyle = '#3f7a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 1132); g.lineTo(x, 1132 - hh); g.stroke(); g.fillStyle = M.green; g.beginPath(); g.ellipse(x - 9, 1132 - hh, 10 * gu, 5 * gu, -.5, 0, TAU); g.ellipse(x + 9, 1132 - hh + 4, 10 * gu, 5 * gu, .5, 0, TAU); g.fill(); } }
      const X = [205, 420, 650, 870];
      for (let k = 0; k < 4; k++) { const u = pop(lt, tSt[k], .45); if (u <= .01) continue; const x = X[k];
        zoom(g, x, 1130, u, () => {
          if (k === 0) { person(g, x - 38, 1125, 1.05, M.pink, { arms: 'side', cap: '#3b2f6e' }); person(g, x + 38, 1125, 1.05, M.cobalt, { arms: 'side', cap: '#3b2f6e' }); ringIcon(g, x, 985, 16); }
          if (k === 1) { for (const d of [-1, 1]) { g.save(); g.translate(x + d * 52, 1125); g.scale(d, 1); person(g, 0, 0, 1.05, d < 0 ? M.pink : M.cobalt, { cap: '#3b2f6e' }); g.restore(); }
            g.strokeStyle = RED; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 30, 1040); g.quadraticCurveTo(x - 8, 1030, x - 6, 1050); g.moveTo(x + 30, 1040); g.quadraticCurveTo(x + 8, 1052, x + 6, 1034); g.stroke(); }
          if (k === 2) { person(g, x, 1125, 1.05, M.yellow, { cap: '#3b2f6e' }); const cx = x + 58, cy = 1000; g.fillStyle = '#fffdf7'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 24, 0, TAU); g.fill(); g.stroke();
            const a = c.t * 2; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16); g.moveTo(cx, cy); g.lineTo(cx, cy - 11); g.stroke(); }
          if (k === 3) { person(g, x - 20, 1125, 1.05, M.lilac, { cap: '#3b2f6e' }); kitab(g, x + 52, 1040, 70, .5, c.t); }
        }); }
    }, 540);
    pill(g, 'lad', 'LADANG IBADAH & UJIAN', 540, 720, pop(lt, tLad + .4, .45) * cu, { fill: M.green, color: '#fffdf7', size: 42 });
    pill(g, 'dun', 'dunia ini sebentar', 540, 830, vis(lt, tDun, tYang - .3), { fill: '#fffdf7', size: 32 });
    if (lt > tYang - .4) {
      const u = pop(lt, tYang - .4, .5), str = K.eio(K.seg(lt, tYang, tYang + 1.6));
      openBook(g, 540, 1150, 820);
      zoom(g, 540, 1100, u, () => { person(g, 300, 1080, 1.35, M.pink, { arms: 'side', cap: '#3b2f6e' }); person(g, 780, 1080, 1.35, M.cobalt, { arms: 'side', cap: '#3b2f6e' });
        const k = 1 - str, q = [[338, 1000], [420, 980 + 20 * k], [470, K.lerp(990, 880, k)], [540, K.lerp(990, 830, k)], [610, K.lerp(990, 870, k)], [600, K.lerp(990, 930, k)], [545, K.lerp(990, 960, k)], [640, 990], [742, 1000]];
        thread(g, q, 1, RED, 8); glowAt(g, 540, 990, 150, str * .8); });
      title2(g, lt, tYang - .2, s, ['IKHTIAR'], ['TAKDIR'], { hi: M.green, size: 96, h: 290 });
      speech(g, 'pos', 'Kamu di posisi mana sekarang?', 260, 620, 560, 120, [540, 900], pop(lt, tKam, .4), { size: 36, fill: '#fffdf7' });
    }
  }
}

// ---------------------------------------------------------------- entry
const PARTS = { hook, tulis, cerai, p1end, p2hook, maryam, nawawi, pasangan, penutup };
const LAST = new Set(['p1end', 'penutup']);
export function prep(c) { K = c.K; }
export default function (g, c) {
  K = c.K; const f = PARTS[c.s.part]; if (!f) throw new Error('jodoh.js: unknown part ' + c.s.part);
  const fold = LAST.has(c.s.part) ? 1 : 1 - K.ss(K.seg(c.lt, c.d - .55, c.d - .12));
  g.save(); g.globalAlpha = 1;
  if (fold < 1) { drawStage(g, PAL[c.s.part] ? c.s.part : 'hook'); stand(g, BK.gut, fold, () => f(g, c)); } else f(g, c);
  g.restore();
}
