// "Doa yang Dibuat Khusus untuk Jam Pagimu" — per-video custom scenes for the paper-popup kit, mixed with the Memphis Diorama
// language: the pop-up book (desk, page block, page turns, cardboard signs on strings, pieces standing up from the gutter and folding
// down) carries Memphis pieces (flat colour in three tones, deep-indigo outline, hard violet shadows with halftone, squiggles/dots/
// triangles, isometric model-maker view). Every motion is keyed to the voice-over words (K.WORDS). Faceless figures only.
// Scene field "part": hook | doa | kafilah | pasar | kortisol | penutup.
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
  for (const sx of [x + w * .18, x + w * .82]) { g.beginPath(); g.moveTo(sx, BK.top); g.lineTo(sx + ang * 160, yy + 6); g.stroke(); }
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
  if (!s) return; const u = pop(lt, .15, .5), cx = 890, cy = 246;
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

// ---------------------------------------------------------------- the bedroom diorama (hook + ending): a cut-away room in iso
// st: {sun 0..1 (dawn light), wake 0 sleeping → 1 sitting → 2 standing, open 0..1 curtains, ring 0..1 alarm, t}
function room(g, ox, oy, tw, st) {
  setIso(ox, oy, tw, tw * .43); const H = 2.8, t = st.t;
  // the model's base slab
  poly(g, [iso(0, 4), iso(4, 4), iso(4, 4, -.3), iso(0, 4, -.3)], '#c9a27a'); poly(g, [iso(4, 0), iso(4, 4), iso(4, 4, -.3), iso(4, 0, -.3)], '#a8815c');
  // floor planks + a Memphis rug
  poly(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)], '#ffc9a0');
  g.save(); path(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)]); g.clip(); g.strokeStyle = '#f0ad80'; g.lineWidth = 2.5; for (let k = 1; k < 8; k++) { const a = iso(k / 2, 0), b = iso(k / 2, 4); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
  const rc = iso(2.5, 2.6); g.fillStyle = M.mint; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(rc[0], rc[1], tw * .75, tw * .33, 0, 0, TAU); g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = M.pink; for (let k = -3; k <= 3; k++) { g.beginPath(); g.arc(rc[0] + k * tw * .22, rc[1] + (k % 2) * 8, 6, 0, TAU); g.fill(); } g.restore();
  // back walls (lilac with squiggles), wall caps
  const WR = [iso(0, 0, 0), iso(4, 0, 0), iso(4, 0, H), iso(0, 0, H)], WL = [iso(0, 0, 0), iso(0, 4, 0), iso(0, 4, H), iso(0, 0, H)];
  poly(g, WL, '#9f86e8'); poly(g, WR, M.lilac);
  for (const [Wp, col] of [[WL, '#8c74d8'], [WR, '#a88ff0']]) { g.save(); path(g, Wp); g.clip(); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round'; const R = K.mulberry(Wp === WL ? 3 : 4);
    for (let i = 0; i < 9; i++) { const xx = Math.min(Wp[0][0], Wp[1][0]) + R() * Math.abs(Wp[1][0] - Wp[0][0]), yy = Math.min(Wp[2][1], Wp[3][1]) + 20 + R() * tw * 1.3; g.beginPath(); for (let j = 0; j < 4; j++) g.lineTo(xx + j * 12, yy + (j % 2 ? -8 : 8)); g.stroke(); } g.restore(); }
  poly(g, [iso(0, 0, H), iso(4, 0, H), iso(4, -.15, H), iso(-.15, -.15, H), iso(-.15, 4, H), iso(0, 4, H)], '#fff1d6', 2.4);
  // window on the right wall: dawn outside, sun rising, curtains
  const wx0 = 1.7, wx1 = 3.1, wz0 = 1.05, wz1 = 2.3, WIN = [iso(wx0, 0, wz0), iso(wx1, 0, wz0), iso(wx1, 0, wz1), iso(wx0, 0, wz1)];
  g.save(); path(g, WIN); g.clip(); const a = iso(wx0, 0, wz1), b = iso(wx1, 0, wz0), sky = g.createLinearGradient(0, a[1] - 40, 0, b[1]);
  sky.addColorStop(0, K.mix('#2a2470', '#8fd6fb', st.sun)); sky.addColorStop(1, K.mix('#ff8f6b', '#fff0bf', st.sun)); g.fillStyle = sky; g.fillRect(a[0] - 10, a[1] - 60, b[0] - a[0] + 20, b[1] - a[1] + 120);
  const sc = iso((wx0 + wx1) / 2 + .1, 0, K.lerp(wz0 - .1, wz0 + .8, st.sun)); sun(g, sc[0], sc[1], tw * .2, t, false); g.restore();
  poly(g, WIN, null, 4); { const m0 = iso((wx0 + wx1) / 2, 0, wz0), m1 = iso((wx0 + wx1) / 2, 0, wz1); g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(...m0); g.lineTo(...m1); g.stroke(); }
  const op = K.clamp(st.open), cw = (wx1 - wx0) / 2 * (1 - op * .8);
  for (const side of [0, 1]) { const x0 = side ? wx1 - cw : wx0 - .05, x1 = side ? wx1 + .05 : wx0 + cw, C = [iso(x0, -.02, wz0 - .15), iso(x1, -.02, wz0 - .15), iso(x1, -.02, wz1 + .12), iso(x0, -.02, wz1 + .12)];
    poly(g, C, M.coral, 2.4); g.save(); path(g, C); g.clip(); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const p = iso(x0 + (i + .5) * (x1 - x0) / 5, -.02, wz0 + (j + .3) * .38); g.beginPath(); g.arc(p[0], p[1], 3, 0, TAU); g.fill(); } g.restore(); }
  // light pouring in on the floor (grows with the sun and the open curtains)
  const lu = st.sun * (.25 + .75 * op); if (lu > .02) { g.save(); g.globalAlpha = .55 * lu; g.fillStyle = '#fff3a0'; path(g, [iso(wx0, 0, wz1), iso(wx1, 0, wz1), iso(wx1 + .2, 2.4 * lu + .6, 0), iso(wx0 + .2, 2.4 * lu + .6, 0)]); g.fill(); g.restore(); }
  // bedside table + alarm clock (shakes when ringing)
  box(g, .15, .2, .7, .7, .62, M.mint, { dots: true });
  { const ring = st.ring, jx = ring > 0 && ring < 1 ? Math.sin(t * 70) * 4 : 0, p = iso(.5, .55, .62), r = tw * .14; g.save(); g.translate(p[0] + jx, p[1] - r * .9);
    for (const k of [-1, 1]) { g.fillStyle = M.yellow; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(k * r * .7, -r * .8, r * .38, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = M.coral; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(0, 0, r * .72, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * .5); g.moveTo(0, 0); g.lineTo(r * .4, r * .15); g.stroke();
    if (ring > 0 && ring < 1) { g.strokeStyle = M.coral; g.lineWidth = 4; for (const k of [-1, 1]) for (let i = 1; i <= 2; i++) { g.beginPath(); g.arc(0, 0, r * (1.2 + i * .35), k > 0 ? -.6 : Math.PI - .6 + 0, k > 0 ? .6 : Math.PI + .6); g.stroke(); } }
    g.restore(); }
  // bed along the left wall: frame, headboard, pillow, blanket, the sleeper (faceless)
  box(g, .1, 1.05, 1.55, 2.6, .42, M.cobalt, { stripes: false });
  box(g, .05, .9, 1.65, .16, 1.15, M.yellow, { shadow: false });
  const wake = K.clamp(st.wake, 0, 2), sit = K.clamp(wake), up = K.clamp(wake - 1);
  const pl = [iso(.3, 1.15, .45), iso(1.35, 1.15, .45), iso(1.35, 1.65, .45), iso(.3, 1.65, .45)]; poly(g, pl.map(([x, y]) => [x, y - 8]), '#fffdf7', 2.4);
  if (up < .5) {   // the person in bed: head on the pillow, sitting up as they wake
    const hz = K.lerp(.62, 1.35, sit), hy = K.lerp(1.42, 1.7, sit), hp = iso(.82, hy, hz), r = tw * .13;
    if (sit > .05) { const bp = iso(.82, 1.85, .45); g.fillStyle = M.pink; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.roundRect(bp[0] - r * .9, hp[1] + r * .6, r * 1.8, bp[1] - hp[1] - r * .4, r * .7); g.fill(); g.stroke(); }
    g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(hp[0], hp[1], r, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#3b2f6e'; g.beginPath(); g.arc(hp[0], hp[1] - 2, r * 1.02, Math.PI * 1.02, TAU * .98); g.closePath(); g.fill();
  }
  // blanket: a Memphis quilt with a lump, sliding down as they sit up
  const by0 = K.lerp(1.55, 2.25, sit) + up * .6, Q = [iso(.12, by0, .5), iso(1.62, by0, .5), iso(1.62, 3.62, .5), iso(.12, 3.62, .5)];
  if (by0 < 3.4) { const lump = (1 - sit) * .22; poly(g, Q.map(([x, y], k) => [x, y - (k < 2 ? lump * 40 : lump * 20)]), M.peach, 2.6);
    g.save(); path(g, Q); g.clip(); g.strokeStyle = M.yellow; g.lineWidth = 7; for (let k = 0; k < 7; k++) { const a = iso(.12, by0 + k * .35, .5), b = iso(1.62, by0 + k * .35, .5); g.beginPath(); g.moveTo(a[0], a[1] - 4); g.lineTo(b[0], b[1] - 4); g.stroke(); } g.restore(); }
  if (up >= .5) { const fp = iso(2.35, 1.0); person(g, fp[0], fp[1], tw / 95, M.pink, { arms: st.stretch ? 'up' : 'side', cap: '#3b2f6e' }); }
}

// ---------------------------------------------------------------- 1 · HOOK (frame 0 = the thumbnail)
function hook(g, c) {
  const { lt } = c, s = c.s, ring = K.seg(lt, wt(c, 'kebanyakan') + 1.2, wt(c, 'melewatkannya') + .6);
  drawStage(g, 'hook');
  // big Memphis sun rising slowly behind the room (already half up at frame 0)
  sun(g, 540, K.lerp(905, 860, K.ss(K.seg(lt, 0, c.d))), 230, c.t);
  cloud(g, 175 + Math.sin(lt * .6) * 8, 700, 1.05, '#fbe3ee'); cloud(g, 905 - Math.sin(lt * .5) * 8, 760, .85, '#fbe3ee');
  room(g, 540, 845, 150, { sun: K.lerp(.12, .35, K.seg(lt, 0, c.d)), wake: 0, open: 0, ring, t: c.t });
  // Zzz from the sleeper
  const hp = iso(.82, 1.42, .62);
  for (let k = 0; k < 3; k++) { const ph = (lt * .45 + k / 3) % 1, x = hp[0] + 18 + ph * 90 + k * 6, y = hp[1] - 30 - ph * 120;
    const za = K.clamp(Math.sin(ph * Math.PI) * 1.6); if (za < .08) continue;
    g.save(); g.globalAlpha = za; K.text(g, 'z' + k, 'z', x, y, { family: 'Lilita', size: 30 + ph * 26, color: '#fffdf7', stroke: INK, strokeW: 6, align: 'center', alpha: za }); g.restore(); }
  if (ring > 0 && ring < 1) pill(g, 'kring', 'KRING!', 360, 700, pop(lt, wt(c, 'kebanyakan') + 1.2, .3) * out(lt, wt(c, 'melewatkannya') + .5), { fill: M.coral, color: '#fffdf7', size: 34 });
  // the sign (already hanging at frame 0) and the sub tag
  hang(g, lt, -1, 250, 566, 580, 70, yy => {
    board(g, 250, yy, 580, 70, M.yellow, 35);
    K.block(g, 'sub', s.sub, { x: 280, y: yy + 12, w: 520, h: 48 }, { ...BODY, weight: 500, size: 34, min: 24, align: 'center', valign: 'middle', color: INK });
  });
  hang(g, lt, -1, 80, 222, 920, 330, yy => {
    board(g, 80, yy, 920, 330); trim(g, 120, yy + 318, 840, [M.yellow, M.mint, M.pink, M.sky]);
    K.block(g, 'h1', s.headline, { x: 120, y: yy + 26, w: 840, h: 140 }, { ...TITLE, size: 128, min: 60, align: 'center', valign: 'bottom', paint: kwPaint(['KHUSUS']) });
    K.block(g, 'h2', s.headline2, { x: 120, y: yy + 166, w: 840, h: 134 }, { ...TITLE, size: 128, min: 60, align: 'center', valign: 'top', paint: kwPaint(['PAGIMU']) });
  });
  pageDecor(g, lt + 1, [M.yellow, M.pink, M.mint, M.sky], 5);
}

// ---------------------------------------------------------------- 2 · THE DU'A (scroll) + 24-hour wheel with the morning slice
function mosque(g, lt) {
  setIso(540, 860, 110, 50);
  poly(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)], '#ffe2b8'); g.save(); path(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)]); g.clip();
  const R = K.mulberry(8); for (let k = 0; k < 18; k++) { const p = iso(R() * 4, R() * 4); g.fillStyle = [M.pink, M.sky, M.mint][k % 3]; g.beginPath(); g.ellipse(p[0], p[1], 5, 3, 0, 0, TAU); g.fill(); } g.restore();
  box(g, .8, .9, 2.4, 2.2, 1.2, '#fff1d6', { stripes: true });
  const c0 = iso(2, 2, 1.2); g.fillStyle = M.mint; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.ellipse(c0[0], c0[1] - 22, 82, 78, 0, Math.PI, TAU); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = tone(M.mint, .8); g.beginPath(); g.arc(c0[0] + 46, c0[1] - 6, 78, 0, TAU); g.fill(); g.restore(); g.beginPath(); g.ellipse(c0[0], c0[1] - 22, 82, 78, 0, Math.PI, TAU); g.closePath(); g.stroke();
  g.strokeStyle = M.yellow; g.lineWidth = 5; g.beginPath(); g.moveTo(c0[0], c0[1] - 100); g.lineTo(c0[0], c0[1] - 124); g.stroke();
  box(g, 3.3, .5, .4, .4, 3, '#fff1d6'); const mt = iso(3.5, .7, 3); g.fillStyle = M.mint; g.beginPath(); g.moveTo(mt[0] - 16, mt[1]); g.lineTo(mt[0], mt[1] - 46); g.lineTo(mt[0] + 16, mt[1]); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
  for (let k = 0; k < 4; k++) poly(g, [iso(1 + k * .55, 3.1, .3), iso(1.3 + k * .55, 3.1, .3), iso(1.3 + k * .55, 3.1, .85), iso(1 + k * .55, 3.1, .85)], '#FFD36E', 1.6);
  for (const [x, y, col, ph] of [[.4, 3.5, M.cobalt, 0], [3.7, 3.2, M.coral, 2]]) { const p = iso(x, y); person(g, p[0], p[1], .8, col, { ph: lt * 5 + ph, walk: 0 }); }
}
function wheel(g, c, lt, u, glow) {
  const cx = 540, cy = 1018, r = 168, kp = wt(c, 'pagi', 1, 9.8);
  zoom(g, cx, cy, u, () => {
    g.fillStyle = 'rgba(92,70,170,.4)'; g.beginPath(); g.arc(cx + 10, cy + 10, r + 14, 0, TAU); g.fill();
    g.fillStyle = '#fffdf7'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r + 14, 0, TAU); g.fill(); g.stroke();
    for (let h = 0; h < 24; h++) {
      const a0 = (h / 24) * TAU - Math.PI / 2, a1 = ((h + 1) / 24) * TAU - Math.PI / 2, morning = h >= 4 && h < 7;
      const night = h < 4 || h >= 19, col = morning ? M.yellow : night ? (h % 2 ? '#3b2f6e' : '#4a3f8a') : (h % 2 ? M.sky : '#8fd6fb');
      const lift = morning ? glow * 26 : 0, mid = (a0 + a1) / 2, dx = Math.cos(mid) * lift, dy = Math.sin(mid) * lift;
      const on = K.seg(lt, wt(c, 'dari') + h * .05, wt(c, 'dari') + h * .05 + .3); if (on <= 0) continue;
      g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + dx, cy + dy); g.arc(cx + dx, cy + dy, r * (morning ? 1 + glow * .08 : 1) * K.eo(on), a0, a1); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = M.coral; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 16, 0, TAU); g.fill(); g.stroke();
    const ha = (K.lerp(0, 5.5, K.eo(K.seg(lt, wt(c, 'dari'), kp))) / 24) * TAU - Math.PI / 2;
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * r * .78, cy + Math.sin(ha) * r * .78); g.stroke();
  });
  const lab = [['00', 0], ['06', 6], ['12', 12], ['18', 18]];
  if (u > .9) for (const [s, h] of lab) { const a = (h / 24) * TAU - Math.PI / 2, x = cx + Math.cos(a) * (r + 46), y = cy + Math.sin(a) * (r + 46) + 12;
    K.text(g, 'h' + h, s, x, y, { family: 'Lilita', size: 30, color: INK, align: 'center', alpha: u > .9 ? 1 : 0 }); }
  if (glow > 0) pill(g, 'pagi', 'PAGI', 800, 880, glow, { fill: M.yellow, size: 40 });
}
function doa(g, c) {
  const { lt } = c, s = c.s, tYa = wt(c, 'ya', 0, 1.7), tBer = wt(c, 'berkahilah', 0, 2.8), tDari = wt(c, 'dari', 0, 5.5), tPagi = wt(c, 'pagi', 1, 9.8);
  drawStage(g, 'doa');
  sun(g, 860, K.lerp(700, 560, K.ss(K.seg(lt, 0, c.d))), 70, c.t);
  // Madinah at dawn (folds when the wheel arrives)
  stand(g, 1110, pop(lt, .1, .6) * out(lt, tDari - .5, .4), () => mosque(g, lt));
  wheel(g, c, lt, pop(lt, tDari - .1, .55), K.eo(K.seg(lt, tPagi - .4, tPagi + .1)));
  hang(g, lt, tBer - .2, 150, 590, 780, 175, yy => {
    board(g, 150, yy, 780, 175, '#ffffff'); trim(g, 190, yy + 163, 700, [M.pink, M.yellow, M.sky]);
    K.block(g, 'tr', '“' + s.translation + '”', { x: 190, y: yy + 18, w: 700, h: 96 }, { ...BODY, weight: 700, size: 42, min: 26, color: INK, align: 'center', valign: 'middle' });
    K.block(g, 'ref', s.ref, { x: 190, y: yy + 118, w: 700, h: 36 }, { family: 'Fredoka', weight: 700, size: 26, min: 18, ls: .05, color: '#8a5a31', align: 'center', valign: 'middle' });
  });
  // the scroll unrolls with the du'a; the meaning on a tag below
  const su = K.ss(K.seg(lt, tYa - .4, tYa + .5)), w = 860 * su + 60, x0 = 540 - w / 2, y0 = 300, h = 250;
  if (lt > tYa - .4) {
    board(g, x0, y0, w, h, '#fbf3df', 22);
    for (const sx of [x0, x0 + w]) { g.fillStyle = '#e9d9b4'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(sx - 26, y0 - 16, 52, h + 32, 24); g.fill(); g.stroke(); g.fillStyle = M.coral; g.beginPath(); g.arc(sx, y0 - 16, 12, 0, TAU); g.arc(sx, y0 + h + 16, 12, 0, TAU); g.fill(); }
    if (su > .92) K.block(g, 'ar', s.arabic, { x: 130, y: y0 + 28, w: 820, h: h - 56 }, { family: 'Amiri', weight: 700, size: 84, min: 40, lh: 1.5, color: '#5a2f12', align: 'center', valign: 'middle',
      reveal: () => ({ a: K.eo(K.seg(lt, tYa + .3, tYa + .9)) }) });
  }
  badge(g, s.chapter, lt);
  pageDecor(g, lt, [M.pink, M.sky, M.mint, M.yellow], 9);
}

// ---------------------------------------------------------------- 3 · SHAKHR'S CARAVAN leaves at first light; wealth piles up
function camel(g, x, y, s, ph, blanket, rider) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(92,70,170,.3)'; g.beginPath(); g.ellipse(14, 2, 62, 9, 0, 0, TAU); g.fill();
  const leg = (lx, k) => { const sw = Math.sin(ph + k) * 10; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(lx, -52); g.lineTo(lx + sw * .5, -26); g.lineTo(lx + sw, 0); g.stroke(); g.strokeStyle = '#d9a35e'; g.lineWidth = 5; g.stroke(); };
  leg(-30, Math.PI); leg(22, 0);
  g.fillStyle = '#e6b36a'; g.strokeStyle = INK; g.lineWidth = 3.5;
  g.beginPath(); g.ellipse(0, -62, 46, 22, 0, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-4, -80, 26, 22, 0, Math.PI, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(36, -70); g.quadraticCurveTo(60, -78, 62, -104); g.lineTo(74, -104); g.quadraticCurveTo(74, -72, 44, -56); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(74, -106, 17, 9, -.15, 0, TAU); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-46, -64); g.quadraticCurveTo(-58, -52, -52, -38); g.stroke();
  leg(-20, 0); leg(32, Math.PI);
  // Memphis saddle blanket
  g.fillStyle = blanket; g.beginPath(); g.moveTo(-30, -78); g.lineTo(22, -78); g.lineTo(18, -52); g.lineTo(-26, -52); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fffdf7'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-24 + k * 12, -52); g.lineTo(-18 + k * 12, -60); g.lineTo(-12 + k * 12, -52); g.closePath(); g.fill(); }
  if (rider) person(g, -4, -84, .75, rider, { arms: 'down', cap: '#fffdf7' });
  else { g.fillStyle = M.sand; g.beginPath(); g.ellipse(-4, -96, 20, 15, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, -110); g.lineTo(-4, -116); g.stroke(); }
  g.restore();
}
function sack(g, x, y, s, col) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(92,70,170,.3)'; g.beginPath(); g.ellipse(8, 2, 34, 8, 0, 0, TAU); g.fill();
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-14, -56); g.quadraticCurveTo(-40, -30, -30, 0); g.lineTo(30, 0); g.quadraticCurveTo(40, -30, 14, -56); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-16, -56); g.lineTo(0, -66); g.lineTo(16, -56); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-8, -26, 5, 0, TAU); g.arc(10, -14, 4, 0, TAU); g.fill();
  g.restore();
}
function coin(g, x, y, r) { g.fillStyle = '#d99a1e'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y + 5, r, r * .42, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = M.yellow; g.beginPath(); g.ellipse(x, y, r, r * .42, 0, 0, TAU); g.fill(); g.stroke(); }
function kafilah(g, c) {
  const { lt } = c, s = c.s, tBer = wt(c, 'memberangkatkan', 0, 5.9), tAwal = wt(c, 'awal', 0, 7.7), tHas = wt(c, 'hasilnya', 0, 8.9), tTam = wt(c, 'bertambah', 0, 10.7), tKaya = wt(c, 'kaya', 0, 12.5);
  drawStage(g, 'kafilah');
  // the sun comes up on "awal pagi"
  const su = K.eo(K.seg(lt, tAwal - .6, tAwal + 1.2)); sun(g, 820, K.lerp(1060, 700, su), 80, c.t, su > .2);
  // dunes cut from paper (two layers)
  stand(g, BK.gut, pop(lt, .1, .6), () => {
    for (const [y, col, amp, ph] of [[1000, '#f5cf8a', 50, 0], [1080, '#e9b765', 40, 2]]) { g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(BK.x0, BK.gut);
      for (let x = BK.x0; x <= BK.x1; x += 20) g.lineTo(x, y - Math.sin(x / 160 + ph) * amp - Math.sin(x / 70 + ph) * 8); g.lineTo(BK.x1, BK.gut); g.closePath(); g.fill(); g.stroke(); }
  });
  // the town and its gate (isometric Memphis blocks) on the left
  stand(g, 1060, pop(lt, .3, .6), () => {
    setIso(250, 820, 80, 46);
    const hs = [[0, 0, 1.2, 1, 1.6, M.pink], [1.4, -.2, 1, 1, 2.1, M.sky], [0, 1.4, 1.1, 1, 1.2, M.mint], [2.6, .2, .9, .9, 1.3, M.peach]];
    for (const [x, y, w, d, h, col] of hs) box(g, x, y, w, d, h, col, { stripes: true });
    box(g, 2.4, 1.6, .35, .35, 2.2, '#fff1d6'); box(g, 2.4, 2.75, .35, .35, 2.2, '#fff1d6');
    poly(g, [iso(2.4, 1.6, 2.2), iso(2.4, 3.1, 2.2), iso(2.4, 3.1, 2.6), iso(2.57, 2.35, 3.0), iso(2.4, 1.6, 2.6)], M.coral);
  });
  // the road from the gate toward the front right
  const A = [330, 960], B = [800, 1165];
  g.save(); g.globalAlpha = K.eo(K.seg(lt, .4, .9)); g.strokeStyle = '#fff1d6'; g.lineWidth = 46; g.lineCap = 'round'; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(560, 1010, ...B); g.stroke();
  g.setLineDash([16, 18]); g.strokeStyle = M.coral; g.lineWidth = 5; g.stroke(); g.setLineDash([]); g.restore();
  // the caravan sets out on "memberangkatkan"
  const at = u => { const q = 1 - u; return [q * q * A[0] + 2 * q * u * 560 + u * u * B[0], q * q * A[1] + 2 * q * u * 1010 + u * u * B[1]]; };
  for (let k = 2; k >= 0; k--) {
    const u = K.clamp(K.ss(K.seg(lt, tBer - .3 + k * .45, tHas + .2 + k * .45)) * .86 - k * .12 + .06);
    if (lt < tBer - .5 + k * .45) continue; const [x, y] = at(u), sc = K.lerp(.85, 1.25, (y - A[1]) / (B[1] - A[1]));
    camel(g, x, y, sc, lt * 6 + k, [M.coral, M.cobalt, M.mint][k], k === 0 ? M.cobalt : null);
  }
  // wealth: sacks pile up, coin stacks rise, sparkles on "kaya"
  const sk = [[870, 1150, M.sand], [930, 1130, '#f2c879'], [900, 1095, M.sand]];
  sk.forEach(([x, y, col], k) => stand(g, y, pop(lt, tHas + .2 + k * .25, .45), () => sack(g, x, y, 1.1, col), x));
  for (let k = 0; k < 4; k++) { const n = Math.round(K.lerp(0, 4 + k * 3, K.eo(K.seg(lt, tTam - .2 + k * .2, tTam + 1 + k * .2)))), x = 620 + k * 70, y = 900 - k * 18;
    for (let j = 0; j < n; j++) coin(g, x, y - j * 12, 26); }
  pill(g, 'awal', 'AWAL PAGI', 790, 600, pop(lt, tAwal, .4) * out(lt, tHas - .2), { fill: M.yellow });
  pill(g, 'harta', 'HARTA BERTAMBAH', 700, 600, pop(lt, tTam, .4), { fill: M.mint });
  if (lt > tKaya) { for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, e = K.eo(K.seg(lt, tKaya, tKaya + .8)), r = 60 + e * 120, x = 760 + Math.cos(a) * r, y = 820 + Math.sin(a) * r * .6;
    g.save(); g.globalAlpha = 1 - K.seg(lt, tKaya + .6, tKaya + 1.2); g.fillStyle = [M.yellow, M.pink, M.mint][k % 3]; g.translate(x, y); g.rotate(a); g.fillRect(-10, -3, 20, 6); g.fillRect(-3, -10, 6, 20); g.restore(); } }
  hang(g, lt, wt(c, 'shakhr', 0, 1.5) - .4, 130, 226, 640, 230, yy => {
    board(g, 130, yy, 640, 230); trim(g, 170, yy + 218, 560, [M.coral, M.yellow, M.mint]);
    K.block(g, 'name', s.headline, { x: 160, y: yy + 22, w: 580, h: 110 }, { ...TITLE, size: 82, min: 40, align: 'center', valign: 'middle', paint: kwPaint(['AL-GHAMIDI'], INK, M.coral) });
    K.block(g, 'sub', s.sub, { x: 160, y: yy + 136, w: 580, h: 60 }, { ...BODY, size: 40, min: 26, align: 'center', valign: 'middle' });
  });
  badge(g, s.chapter, lt);
  pageDecor(g, lt, [M.coral, M.mint, M.cobalt, M.yellow], 13);
}

// ---------------------------------------------------------------- 4 · THE MARKET at dawn vs at noon, then the verse + the first hour
function stall(g, x, y, col, goods) {
  box(g, x, y, 1.3, .9, .7, '#fff1d6', { dots: true }); const z = 1.45, aw = [iso(x - .15, y - .15, z), iso(x + 1.45, y - .15, z), iso(x + 1.45, y + 1.05, z - .35), iso(x - .15, y + 1.05, z - .35)];
  for (const px of [x, x + 1.3]) { const a = iso(px, y + .9, .7), b = iso(px, y + .9, z - .35); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
  poly(g, aw, col); g.save(); path(g, aw); g.clip(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; for (let k = 0; k < 8; k++) { const a = iso(x - .15 + k * .22, y - .15, z), b = iso(x - .15 + k * .22, y + 1.05, z - .35); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.restore();
  for (let k = 0; k < goods; k++) { const p = iso(x + .2 + (k % 4) * .28, y + .25 + Math.floor(k / 4) * .3, .7); g.fillStyle = [M.coral, M.yellow, M.green, M.orange][k % 4]; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1] - 8, 9, 0, TAU); g.fill(); g.stroke(); }
}
function plinth(g, ox, oy, col) { setIso(ox, oy, 90, 52); poly(g, [iso(0, 4), iso(4, 4), iso(4, 4, -.4), iso(0, 4, -.4)], tone(col, .8)); poly(g, [iso(4, 0), iso(4, 4), iso(4, 4, -.4), iso(4, 0, -.4)], tone(col, .65)); poly(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)], col);
  g.save(); path(g, [iso(0, 0), iso(4, 0), iso(4, 4), iso(0, 4)]); g.clip(); const R = K.mulberry(ox); for (let k = 0; k < 14; k++) { const p = iso(R() * 4, R() * 4); g.fillStyle = [M.pink, M.sky, M.yellow][k % 3]; g.beginPath(); g.ellipse(p[0], p[1], 5, 3, R() * 3, 0, TAU); g.fill(); } g.restore(); }
function pasar(g, c) {
  const { lt } = c, s = c.s, tPem = wt(c, 'pembeli', 0, 4.8), tTem = wt(c, 'tempat', 0, 5.9), tHar = wt(c, 'harga', 0, 7.2), tSiang = wt(c, 'siang', 0, 8.9), tSisa = wt(c, 'sisa', 0, 10), tAllah = wt(c, 'allah', 0, 10.8), tJam = wt(c, 'jam', 0, 15.6), tDoa = wt(c, 'didoakan', 0, 16.9);
  const A = out(lt, tAllah - .5, .45);
  drawStage(g, 'pasar');
  // ---- part A: two market tables
  if (A > 0) {
    stand(g, BK.gut, A, () => {
      // left: dawn — low sun, crowd; right: noon — sun high, empty
      sun(g, 170, 610, 60, c.t, true);
      stand(g, 980, pop(lt, .2, .6), () => { plinth(g, 300, 790, '#ffe2b8'); stall(g, 1.3, 1.2, M.coral, 8); }, 300);
      const crowd = K.seg(lt, tPem - .6, tHar);
      for (let k = 0; k < 6; k++) { const on = K.seg(lt, tPem - .6 + k * .35, tPem - .1 + k * .35); if (on <= 0) continue; setIso(300, 790, 90, 52);
        const tx = [2.9, 3.3, 3.6, 3.0, 2.4, 3.7][k], ty = [2.2, 2.6, 2.0, 3.1, 3.3, 3.0][k], p = iso(K.lerp(tx + 1.8, tx, K.eo(on)), K.lerp(ty + .4, ty, K.eo(on)));
        person(g, p[0], p[1], .9, [M.cobalt, M.pink, M.green, M.orange, M.sky, M.lilac][k], { ph: lt * 7 + k, walk: on < 1 ? 1 : .15, cap: k % 2 ? '#fffdf7' : null }); }
      if (crowd > 0) for (let k = 0; k < 3; k++) { const e = K.seg(lt, tPem + k * .9, tPem + .7 + k * .9), y = 860 - e * 90; if (e > 0 && e < 1) coin(g, 300 + (k - 1) * 40, y, 14); }
      const R2 = out(lt, tAllah - .5);
      stand(g, 980, pop(lt, tSiang - .3, .55), () => { plinth(g, 760, 790, '#e7dcf5'); stall(g, 1.3, 1.2, M.cobalt, 1); }, 760);
      if (lt > tSiang - .3) { sun(g, 760, K.lerp(820, 560, K.eo(K.seg(lt, tSiang - .3, tSiang + .5))), 46, c.t, false); }
    });
    pill(g, 'p1', 'pembeli pertama', 300, 1040, pop(lt, tPem, .35) * A, { fill: M.yellow, size: 30 });
    pill(g, 'p2', 'tempat terbaik', 300, 1105, pop(lt, tTem, .35) * A, { fill: M.mint, size: 30 });
    pill(g, 'p3', 'harga terbaik', 300, 1170, pop(lt, tHar, .35) * A, { fill: M.pink, size: 30 });
    pill(g, 'pagiL', 'PAGI', 300, 640, pop(lt, .5, .4) * A, { fill: M.yellow, size: 36 });
    pill(g, 'siangL', 'SIANG', 760, 640, pop(lt, tSiang - .2, .4) * A, { fill: M.sky, size: 36 });
    pill(g, 'sisa', 'kebagian sisa', 760, 1040, pop(lt, tSisa, .35) * A, { fill: '#e7dcf5', size: 30 });
    g.save(); g.globalAlpha = A; hang(g, lt, .1, 110, 226, 860, 200, yy => {
      board(g, 110, yy, 860, 200); trim(g, 150, yy + 188, 780, [M.mint, M.coral, M.yellow]);
      K.block(g, 'hd', s.headline, { x: 150, y: yy + 24, w: 780, h: 152 }, { ...TITLE, size: 84, min: 44, align: 'center', valign: 'middle', paint: kwPaint(['SUBUH']) });
    }); g.restore();
  }
  // ---- part B: the verse card + the hours of the day, the first one marked "didoakan"
  if (lt > tAllah - .3) {
    const u = pop(lt, tAllah - .3, .55);
    stand(g, 860, u, () => {
      board(g, 110, 300, 860, 560, '#fffdf7'); trim(g, 150, 848, 780, [M.yellow, M.pink, M.sky, M.mint]);
      K.block(g, 'ar', s.arabic, { x: 150, y: 330, w: 780, h: 200 }, { family: 'Amiri', weight: 700, size: 96, min: 44, lh: 1.5, color: '#5a2f12', align: 'center', valign: 'middle' });
      K.block(g, 'tr', '“' + s.translation + '”', { x: 150, y: 560, w: 780, h: 180 }, { ...BODY, weight: 700, size: 50, min: 28, color: INK, align: 'center', valign: 'middle' });
      K.block(g, 'ref', s.ref, { x: 150, y: 760, w: 780, h: 50 }, { family: 'Fredoka', weight: 700, size: 32, min: 20, ls: .06, color: '#8a5a31', align: 'center', valign: 'middle' });
    });
    // twelve hour-blocks of the day pop up from the page; the first rises gold on "jam pertamanya"
    for (let k = 0; k < 12; k++) {
      const x = 130 + k * 70, base = 1150, on = pop(lt, tAllah + .6 + k * .06, .4), first = k === 0 ? K.eo(K.seg(lt, tJam - .2, tJam + .5)) : 0, h = 70 + first * 90;
      stand(g, base, on, () => { g.fillStyle = 'rgba(92,70,170,.35)'; g.fillRect(x + 8, base - h + 8, 56, h); g.fillStyle = k === 0 ? K.mix('#B9A0FF', M.yellow, first) : [M.sky, M.mint, M.pink, M.lilac][k % 4]; g.strokeStyle = INK; g.lineWidth = 3;
        g.beginPath(); g.roundRect(x, base - h, 56, h, 10); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x + 28, base - h + 22, 8, 0, TAU); g.fill(); }, x + 28);
    }
    if (lt > tJam) { const r = K.eo(K.seg(lt, tJam, tJam + .6)); g.save(); g.globalAlpha = .5 * r; g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(158, 1060, 60 * r, 0, TAU); g.fill(); g.restore(); }
    pill(g, 'doa', 'DIDOAKAN', 290, 925, pop(lt, tDoa, .35), { fill: M.yellow, size: 34 });
    pill(g, 'jam1', 'jam pertama', 650, 925, pop(lt, tJam, .35), { fill: '#fffdf7', size: 30 });
  }
  pageDecor(g, lt, [M.mint, M.coral, M.cobalt, M.yellow], 17);
}

// ---------------------------------------------------------------- 5 · CORTISOL curve, drawn by a little sun; the sleeper gets up
const cort = m => m <= 37.5 ? .35 + .65 * Math.pow(Math.sin(Math.PI / 2 * m / 37.5), 1.3) : .35 + .65 * Math.exp(-Math.pow((m - 37.5) / 55, 2));
function kortisol(g, c) {
  const { lt } = c, s = c.s, tTiga = wt(c, 'tiga', 0, 2.2), tSet = wt(c, 'setelah', 0, 4.3), tHor = wt(c, 'hormon', 0, 5.6), tPun = wt(c, 'puncaknya', 0, 7.1), tFok = wt(c, 'fokus', 0, 8.5), tTen = wt(c, 'tenaga', 0, 9.3);
  drawStage(g, 'kortisol');
  cloud(g, 170 + Math.sin(lt * .5) * 10, 520, .9); cloud(g, 820 - Math.sin(lt * .4) * 10, 600, .7);
  // the graph board pops up
  const X0 = 170, X1 = 740, Y0 = 1040, SY = 360, mx = m => X0 + m / 90 * (X1 - X0), my = v => Y0 - v * SY;
  stand(g, 1110, pop(lt, .35, .6), () => {
    board(g, 110, 560, 690, 550, '#fffdf7'); trim(g, 150, 1098, 610, [M.sky, M.yellow, M.pink]);
    // the 30–45 min band
    const bu = K.eo(K.seg(lt, tSet - .3, tSet + .4)); g.fillStyle = 'rgba(94,223,176,.35)'; g.fillRect(mx(30), my(1.08), (mx(45) - mx(30)) * bu, Y0 - my(1.08));
    g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0, my(1.1)); g.lineTo(X0, Y0); g.lineTo(X1 + 20, Y0); g.stroke();
    g.setLineDash([8, 10]); g.lineWidth = 2.5; for (const m of [30, 45]) { g.beginPath(); g.moveTo(mx(m), Y0); g.lineTo(mx(m), my(1.08)); g.stroke(); } g.setLineDash([]);
    // the curve, drawn from "tiga puluh" to "puncaknya" and on to the end
    const pu = K.clamp(K.seg(lt, tTiga, tPun + .2) * .55 + K.seg(lt, tPun + .2, tFok + .6) * .45), mEnd = pu * 90;
    if (pu > 0) { g.strokeStyle = M.coral; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); for (let m = 0; m <= mEnd; m += 1) { const p = [mx(m), my(cort(m))]; m ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
      sun(g, mx(mEnd), my(cort(mEnd)), 24, c.t, false); }
  });
  const gl = pop(lt, .35, .6) > .9 ? 1 : 0;
  if (gl) {
  K.text(g, 'x0', 'bangun', X0, Y0 + 44, { family: 'Fredoka', weight: 700, size: 28, color: INK, align: 'center', alpha: gl });
  K.text(g, 'x30', '30', mx(30), Y0 + 44, { family: 'Fredoka', weight: 700, size: 28, color: INK, align: 'center', alpha: gl });
  K.text(g, 'x45', '45', mx(45), Y0 + 44, { family: 'Fredoka', weight: 700, size: 28, color: INK, align: 'center', alpha: gl });
  K.text(g, 'x90', '90 menit', X1 - 30, Y0 + 44, { family: 'Fredoka', weight: 700, size: 28, color: INK, align: 'center', alpha: gl });
  K.block(g, 'ref', s.ref, { x: 130, y: 1136, w: 650, h: 40 }, { family: 'Fredoka', weight: 700, size: 24, min: 18, ls: .04, color: '#5a4a3e', align: 'center', valign: 'middle' }); }
  pill(g, 'lab', s.label, 455, 610, pop(lt, tHor, .4), { fill: M.yellow, size: 32 });
  // the sign
  hang(g, lt, .05, 110, 226, 730, 230, yy => {
    board(g, 110, yy, 730, 230); trim(g, 150, yy + 218, 650, [M.pink, M.yellow, M.cobalt]);
    K.block(g, 'hd', s.headline, { x: 150, y: yy + 22, w: 650, h: 186 }, { ...TITLE, size: 86, min: 44, align: 'center', valign: 'middle', paint: kwPaint(['30–45', 'MENIT']) });
  });
  // the person: lying in bed at first ("tubuhmu"), stands up, stretches on "fokus", battery fills on "tenaga"
  const px = 880, py = 1180, upu = K.eo(K.seg(lt, .4, 1.6));
  g.fillStyle = M.cobalt; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(812, py - 40, 136, 40, 10); g.fill(); g.stroke(); g.fillStyle = M.peach; g.beginPath(); g.roundRect(830, py - 54, 106, 20, 8); g.fill(); g.stroke();
  if (upu < .5) { g.fillStyle = SKIN; g.beginPath(); g.arc(832, py - 62, 13, 0, TAU); g.fill(); g.stroke(); }
  else person(g, px, py - 40, .95, M.pink, { arms: lt > tFok ? 'up' : 'side', cap: '#3b2f6e' });
  if (lt > tTen - .4) { const bu = K.eo(K.seg(lt, tTen - .1, tTen + 1)), bx = px - 30, by = 920; g.fillStyle = '#fffdf7'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(bx, by, 60, 110, 10); g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(bx + 20, by - 12, 20, 12);
    for (let k = 0; k < 4; k++) if (bu > k / 4) { g.fillStyle = M.green; g.fillRect(bx + 8, by + 84 - k * 25, 44, 20); } }
  badge(g, s.chapter, lt);
  pageDecor(g, lt, [M.pink, M.yellow, M.cobalt, M.mint], 21);
}

// ---------------------------------------------------------------- 6 · CLOSING: the quote, then the same room wakes up, then "send it"
function penutup(g, c) {
  const { lt } = c, s = c.s, tTid = wt(c, 'tidur', 0, 2.2), tDar = wt(c, 'darurat', 0, 6.8), tJadi = wt(c, 'jadi', 0, 8), tJan = wt(c, 'jangan', 0, 11), tHab = wt(c, 'habiskan', 0, 11.6),
    tKir = wt(c, 'kirim', 0, 13.3), tOr = wt(c, 'orang', 0, 14.4), tBan = wt(c, 'bangun', 0, 15.6);
  const day = K.ss(K.seg(lt, tHab, tHab + 1.2));
  drawStage(g, 'hook'); drawStage(g, 'day', day);
  sun(g, 540, K.lerp(905, 560, K.eo(K.seg(lt, tHab - .2, tHab + 1.6))), 230, c.t);
  // the room: small under the quote, then large (hook framing), then moved left for the hand-off
  const big = K.eio(K.seg(lt, tJadi - .2, tJadi + .7)), left = K.eio(K.seg(lt, tKir - .2, tKir + .6));
  const tw = K.lerp(K.lerp(92, 150, big), 118, left), ox = K.lerp(540, 430, left), oy = K.lerp(K.lerp(960, 845, big), 905, left);
  const wake = K.clamp(K.seg(lt, tJan - .2, tJan + .5) + K.seg(lt, tHab, tHab + .4), 0, 2);
  room(g, ox, oy, tw, { sun: K.lerp(.15, 1, day), wake, open: K.eo(K.seg(lt, tHab + .1, tHab + .8)), ring: 0, t: c.t, stretch: lt > tHab + .8 });
  // the quote card (Ibnul Qayyim), typed on with the voice; folds on "jadi"
  const qa = pop(lt, .1, .5) * out(lt, tJadi - .45, .4);
  if (qa > .01) stand(g, 880, qa, () => {
    board(g, 110, 250, 860, 600, '#fffdf7'); trim(g, 150, 838, 780, [M.coral, M.yellow, M.mint, M.sky]);
    pill(g, 'who', 'IBNUL QAYYIM', 540, 300, 1, { fill: M.coral, color: '#fffdf7', size: 34 });
    const full = '“' + s.quote + '”', words = full.split(' '), n = Math.round(K.lerp(0, words.length, K.seg(lt, tTid - .1, tDar + .3)));
    const f = K.fit(g, full, 760, 360, { ...TITLE, size: 66, min: 34, lh: 1.12 });
    K.block(g, 'q', words.slice(0, Math.max(1, n)).join(' '), { x: 160, y: 370, w: 760, h: 360 }, { ...TITLE, size: f.size, min: f.size, lh: 1.12, align: 'center', valign: 'middle', paint: kwPaint(['MENGHALANGI', 'REZEKI,']) });
    K.block(g, 'ref', s.ref, { x: 160, y: 760, w: 760, h: 50 }, { family: 'Fredoka', weight: 700, size: 30, min: 20, ls: .06, color: '#8a5a31', align: 'center', valign: 'middle' });
  });
  // the sign drops on "jadi"
  hang(g, lt, tJadi + .1, 80, 222, 920, 320, yy => {
    board(g, 80, yy, 920, 320); trim(g, 120, yy + 308, 840, [M.yellow, M.mint, M.pink, M.sky]);
    K.block(g, 'h1', s.headline, { x: 120, y: yy + 24, w: 840, h: 130 }, { ...TITLE, size: 120, min: 56, align: 'center', valign: 'bottom', paint: kwPaint(['TIDUR']) });
    K.block(g, 'h2', s.headline2, { x: 120, y: yy + 160, w: 840, h: 124 }, { ...TITLE, size: 110, min: 50, align: 'center', valign: 'top', paint: kwPaint(['DIDOAKAN']) });
  });
  // "kirim": a paper plane leaves the window and flies to a friend's house; its window lights on "bangun"
  const hx = 850, hy = 1120;
  stand(g, hy + 10, pop(lt, tOr - .3, .5), () => { setIso(hx, hy - 120, 70, 44); box(g, 0, 0, 1.4, 1.2, 1.5, M.mint, { stripes: true });
    const lit = K.seg(lt, tBan, tBan + .3); poly(g, [iso(.4, 1.2, .6), iso(1, 1.2, .6), iso(1, 1.2, 1.1), iso(.4, 1.2, 1.1)], K.mix('#3b2f6e', '#FFD36E', lit), 2);
    poly(g, [iso(-.1, -.1, 1.5), iso(1.5, -.1, 1.5), iso(1.5, .6, 2.1), iso(-.1, .6, 2.1)], tone(M.coral, 1.15)); poly(g, [iso(-.1, .6, 2.1), iso(1.5, .6, 2.1), iso(1.5, 1.3, 1.5), iso(-.1, 1.3, 1.5)], M.coral); }, hx);
  if (lt > tKir - .1) {
    const u = K.eio(K.seg(lt, tKir, tBan)), P0 = [ox + tw * .9, oy - tw * .5], P1 = [700, 560], P2 = [hx - 10, hy - 70], q = 1 - u;
    const x = q * q * P0[0] + 2 * q * u * P1[0] + u * u * P2[0], y = q * q * P0[1] + 2 * q * u * P1[1] + u * u * P2[1], dx = 2 * q * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]), dy = 2 * q * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1]);
    if (u < 1) { g.save(); g.setLineDash([10, 12]); g.strokeStyle = 'rgba(37,33,74,.5)'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 20; k++) { const v = u * k / 20, w = 1 - v; const px = w * w * P0[0] + 2 * w * v * P1[0] + v * v * P2[0], py = w * w * P0[1] + 2 * w * v * P1[1] + v * v * P2[1]; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore();
      g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.fillStyle = '#fffdf7'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 0); g.lineTo(-24, -18); g.lineTo(-12, 0); g.lineTo(-24, 16); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = M.pink; g.beginPath(); g.moveTo(30, 0); g.lineTo(-12, 0); g.lineTo(-24, 16); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  }
  pill(g, 'nyala', 'BANGUN!', hx - 20, 870, pop(lt, tBan + .1, .35), { fill: M.yellow, size: 34 });
  pageDecor(g, lt, [M.yellow, M.pink, M.mint, M.sky], 25);
}

// ---------------------------------------------------------------- entry
const PARTS = { hook, doa, kafilah, pasar, kortisol, penutup };
export function prep(c) { K = c.K; }
export default function (g, c) {
  K = c.K; const f = PARTS[c.s.part]; if (!f) throw new Error('pagi.js: unknown part ' + c.s.part);
  // everything folds down to the gutter just before the page turns (not on the last spread)
  const fold = c.s.part === 'penutup' ? 1 : 1 - K.ss(K.seg(c.lt, c.d - .55, c.d - .12));
  g.save(); g.globalAlpha = 1;
  if (fold < 1) { drawStage(g, PAL[c.s.part] ? c.s.part : 'hook'); stand(g, BK.gut, fold, () => f(g, c)); } else f(g, c);
  g.restore();
}
