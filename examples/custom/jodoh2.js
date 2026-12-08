// "Jodoh Dijemput atau Nggak Akan Ke Mana?" Part 2 — paper pop-up book, drawn per video (same hand-made world as Part 1, jodoh1.js).
// Kit cut-paper vocabulary (demo/art.js + paper.js, MIT), textured pages, boards on strings, real page turns between stages,
// big faceless figures acting every VO beat. Maryam is not drawn (her mihrab stands for her); the Prophet ﷺ is never drawn
// (his words appear on boards, with light); the Creator is never pictured (text medallion only).
// Scene field "part": p2hook | maryam | nawawi | pasangan | penutup.
import * as A from '../demo/art.js';
import { paperFill, cv, INK, GRAIN, finishCut, sh, crescent } from '../demo/paper.js';
import { mulberry } from '../demo/lib.js';

let K;
const TAU = Math.PI * 2, W = 1080;
const BK = { x0: 34, x1: 1046, top: 140, gut: 1190, front: 1640, fx0: -40, fx1: 1120 };
const BROWN = '#3a2a24', CREAM = '#fff7ea', RED = '#e2412f', GREEN = '#2f9a55', GOLD = '#f2b632', SKIN = '#f6d4b0', SKIN_S = '#e8b98d';
const F = 3100 / A.PPM;
const depthK = y => K.lerp(.62, 1, (y - BK.gut) / (BK.front - BK.gut));
const spring = (t, k = 6, z = .45) => { t = Math.max(0, t); return 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t * 1.6); };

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
const pop = (lt, t0, dur = .5) => t0 < 0 ? 1 : Math.min(1.2, K.back(K.seg(lt, t0, t0 + dur), 1.9));
const out = (lt, t0, dur = .4) => 1 - K.ss(K.seg(lt, t0, t0 + dur));
const vis = (lt, a, b, fi = .45, fo = .4) => Math.min(pop(lt, a, fi), b == null ? 1 : out(lt, b, fo));
const env = (lt, a, b, fi = .3, fo = .3) => Math.min(K.ss(K.seg(lt, a, a + fi)), 1 - K.ss(K.seg(lt, b - fo, b)));

// ---------------------------------------------------------------- text (all through K.block so the 9:16 checker sees it)
const TITLE = { family: 'Lilita', weight: 400, lh: 1.04, color: '#5a3417' };
const BODY = { family: 'Fredoka', weight: 600, lh: 1.2, color: BROWN };
let HANG_A = 1;
function blk(g, id, t, b, o = {}) { const a = (o.alpha ?? 1) * HANG_A; if (a <= .01) return null; g.save(); g.globalAlpha *= a; const r = K.block(g, id, t, b, { ...o, alpha: a }); g.restore(); return r; }
const kwPaint = (kws, base, hi) => (g, ln, x, y) => {
  const sp = g.measureText(' ').width; let xx = x;
  for (const p of ln.split(' ')) { const hit = kws.find(k => k.words.includes(p.replace(/[^A-Z0-9=-]/gi, '').toUpperCase())); g.fillStyle = hit ? hit.col : base; g.fillText(p, xx, y); xx += g.measureText(p).width + sp; }
};

// ---------------------------------------------------------------- sticker-art factory (screen px, drawn at 2x, white cut border)
const ART = new Map();
function art(key, w, h, draw, o = {}) {
  if (ART.has(key)) return ART.get(key);
  const S = 2, pad = o.pad ?? 18, c = cv((w + pad * 2) * S, (h + pad * 2) * S), x = c.getContext('2d');
  x.scale(S, S); x.translate(pad, pad); x.lineJoin = 'round'; x.lineCap = 'round';
  draw(x, w, h);
  const outc = o.raw ? c : finishCut(c, o.border ?? 15, o);
  const r = { c: outc, w: w + pad * 2, h: h + pad * 2, ax: (pad + (o.ax ?? .5) * w) / (w + pad * 2), ay: (pad + (o.ay ?? 1) * h) / (h + pad * 2) };
  ART.set(key, r); return r;
}
function put(g, it, x, y, s = 1, o = {}) {
  const u = o.u ?? 1; if (u <= .01 || s <= .001) return; const w = it.w * s, h = it.h * s;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(o.flip ? -1 : 1, u); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) { g.shadowColor = `rgba(40,24,10,${o.sa ?? .3})`; g.shadowBlur = o.blur ?? 10; g.shadowOffsetX = o.sx ?? 6; g.shadowOffsetY = o.sy ?? 8; }
  g.drawImage(it.c, -it.ax * w, -it.ay * h, w, h); g.restore();
}
const AM = new Map(); const am = (k, f) => { if (!AM.has(k)) AM.set(k, f()); return AM.get(k); };
function putA(g, it, x, y, s = 1, o = {}) {   // a kit (demo/art.js) cut-out at screen scale s
  if (s <= .001) return; const k = F * s, w = it.c.width * k, h = it.c.height * k; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) { g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 10; g.shadowOffsetX = 6; g.shadowOffsetY = 8; } g.drawImage(it.c, -it.ax * w, -it.ay * h, w, h); g.restore();
}
const P2 = (x, fn) => { x.beginPath(); fn(); };
function shade(x, path, col, sc, dx = 20, dy = 0, lw = 5) { crescent(x, path, sc, dx, dy, col); path(); x.lineWidth = lw; x.strokeStyle = INK; x.stroke(); }

// ---------------------------------------------------------------- the room top (hides the kit's own hanging strings) and the spread
let ROOM;
function roomTop(g) {
  if (!ROOM) { ROOM = cv(W, BK.top + 4); const x = ROOM.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, '#3a2a20'); gr.addColorStop(.6, '#6b4a33'); gr.addColorStop(1, '#8a6040'); x.fillStyle = gr; x.fillRect(0, 0, W, BK.top + 4);
    const r = mulberry(2); for (let i = 0; i < 18; i++) { const px = r() * W, py = r() * 700, rr = 40 + r() * 90, b = x.createRadialGradient(px, py, 0, px, py, rr); b.addColorStop(0, `rgba(255,214,150,${.18 + r() * .2})`); b.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = b; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } }
  g.drawImage(ROOM, 0, 0);
}
const PAL = {
  dusk: { sky: ['#3b3877', '#86609c', '#f2a178'], ground: '#8aa86a', hill: ['#a3bf86', '#7f9c66'], hill2: ['#86ad62', '#65894a'], tree: ['#4f9a4a', '#357035'], flower: ['#ff8a7a', '#ffd23f', '#d9a0ff'], stars: 60 },
  cosmos: { sky: ['#11173a', '#1f2a62', '#2e3f86'], ground: '#33497c', stars: 120 },
  dawn: { sky: ['#f7c9a0', '#fbe2c4', '#cfe9f2'], ground: '#a9d585', hill: ['#b9e29e', '#95c97d'], hill2: ['#8fd16a', '#6cb04f'], tree: ['#62c24c', '#3e9a34'], flower: ['#ff7a7a', '#ffd23f', '#c86ad8'] },
  meadow: { sky: ['#9fd6ef', '#bfe6f7', '#e2f4f8'], ground: '#9fd57a', hill: ['#b5e39a', '#93cc78'], hill2: ['#8fd16a', '#6cb04f'], tree: ['#62c24c', '#3e9a34'], flower: ['#ff7a7a', '#ffd23f', '#c86ad8'] },
  parch: { sky: ['#e9d9b6', '#f1e6cb', '#f6eedc'], ground: '#e1cfa6', hill: ['#e7d8b6', '#cdbb93'], hill2: ['#dccaa2', '#c2ae84'], tree: ['#c7b68f', '#a9976f'], flower: ['#d9a46c', '#c98a5a', '#e6c58a'] },
  river: { sky: ['#a9d9ee', '#cdebf5', '#f3ecd6'], ground: '#a6d886', hill: ['#b9e2a0', '#97c97f'], hill2: ['#8fd16a', '#6cb04f'], tree: ['#62c24c', '#3e9a34'], flower: ['#ff8fb1', '#ffffff', '#ffd23f'] },
  night: { sky: ['#1c2350', '#2f3c7c', '#5a4f8c'], ground: '#4d6a8c', hill: ['#5d7aa8', '#43608c'], hill2: ['#4a6f8f', '#345575'], tree: ['#2f8a6a', '#226650'], flower: ['#ffe35a', '#ffffff', '#9fd0ff'], stars: 80 },
};
const PAGES = {};
function pages(name) {
  if (PAGES[name]) return PAGES[name]; const P = PAL[name], w = BK.x1 - BK.x0, h = BK.gut - BK.top;
  const sky = cv(w, h), x = sky.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, P.sky[0]); gr.addColorStop(.55, P.sky[1]); gr.addColorStop(1, P.sky[2]); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  const R = mulberry(name.length * 7 + 3);
  for (let i = 0; i < 70; i++) { const px = R() * w, py = R() * h, r = 40 + R() * 220, b = x.createRadialGradient(px, py, 0, px, py, r), dark = R() < .5; b.addColorStop(0, dark ? `rgba(120,90,60,${.06 * R()})` : `rgba(255,255,255,${.08 * R()})`); b.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = b; x.fillRect(px - r, py - r, r * 2, r * 2); }
  if (P.stars) { for (let i = 0; i < P.stars; i++) { x.fillStyle = `rgba(255,240,190,${.35 + R() * .5})`; x.beginPath(); x.arc(R() * w, R() * h * .8, 1.2 + R() * 2.4, 0, TAU); x.fill(); } }
  x.save(); x.globalAlpha = .9; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, w, h); x.restore();
  const gp = cv(BK.fx1 - BK.fx0, BK.front - BK.gut); paperFill(gp.getContext('2d'), gp.width, gp.height, P.ground, 5);
  return PAGES[name] = { sky, gp };
}
function bookPath(g) { g.beginPath(); g.rect(BK.x0, BK.top, BK.x1 - BK.x0, BK.gut - BK.top); g.moveTo(BK.x0, BK.gut); g.lineTo(BK.x1, BK.gut); g.lineTo(BK.fx1, BK.front); g.lineTo(BK.fx0, BK.front); g.closePath(); }
function spread(g, name) {
  const { sky, gp } = pages(name);
  g.drawImage(sky, BK.x0, BK.top);
  g.save(); g.beginPath(); g.moveTo(BK.x0, BK.gut); g.lineTo(BK.x1, BK.gut); g.lineTo(BK.fx1, BK.front); g.lineTo(BK.fx0, BK.front); g.closePath(); g.clip();
  g.drawImage(gp, BK.fx0, BK.gut); const s2 = g.createLinearGradient(0, BK.gut, 0, BK.gut + 90); s2.addColorStop(0, 'rgba(40,24,10,.34)'); s2.addColorStop(1, 'rgba(40,24,10,0)'); g.fillStyle = s2; g.fillRect(0, BK.gut, W, 90); g.restore();
  g.strokeStyle = 'rgba(58,42,36,.35)'; g.lineWidth = 3; g.strokeRect(BK.x0, BK.top, BK.x1 - BK.x0, BK.gut - BK.top);
}
// kit-style ground card: depth scale, stand-up u, cut shadow on the page
const SHADOW = new Map();
function shadowOf(c) { if (SHADOW.has(c)) return SHADOW.get(c); const s = cv(c.width / 2, c.height / 2), x = s.getContext('2d'); x.filter = 'blur(6px)'; x.drawImage(c, 0, 0, s.width, s.height); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = 'rgba(40,24,10,.38)'; x.fillRect(0, 0, s.width, s.height); SHADOW.set(c, s); return s; }
function card(g, it, x, y, u = 1, sc = 1, sway = 0) {
  if (u <= .01) return; const k = depthK(y) * F * sc, w = it.c.width * k, h = it.c.height * k, ax = it.ax * w, ay = it.ay * h;
  g.save(); g.translate(x, y); g.rotate(sway);
  const s = shadowOf(it.c); g.save(); g.transform(1, 0, -.35, 1, 0, 0); g.scale(1, .32 * u); g.drawImage(s, -ax + 14, -ay, w, h); g.restore();
  g.scale(1, u); g.drawImage(it.c, -ax, -ay, w, h); g.restore();
}
const DEC = {};
function decor(name) {
  if (DEC[name]) return DEC[name]; const P = PAL[name]; if (!P.hill) return DEC[name] = { back: [], front: [] };
  const back = [[BK.gut + 6, 230, A.hill(.26, .11, P.hill[0], P.hill[1], 11, { bumps: 3 })], [BK.gut + 6, 840, A.hill(.26, .12, P.hill[0], P.hill[1], 12, { bumps: 2 })],
    [BK.gut + 60, 120, A.lolliTree(.13, P.tree[0], P.tree[1], 5)], [BK.gut + 70, 960, A.pine(.14, P.tree[0], P.tree[1], 7)]];
  const front = [[BK.gut + 190, 540, A.hill(.24, .05, P.hill2[0], P.hill2[1], 21, { bumps: 3, dots: P.flower })],
    [BK.gut + 330, 90, A.bush(.06, .04, P.tree[0], P.tree[1], 8, P.flower[0])], [BK.gut + 350, 990, A.bush(.065, .042, P.tree[0], P.tree[1], 9, P.flower[1])],
    [BK.gut + 410, 300, A.flower(.045, P.flower[0], 30)], [BK.gut + 425, 560, A.flower(.05, P.flower[1], 31)], [BK.gut + 405, 800, A.flower(.044, P.flower[2], 32)]];
  return DEC[name] = { back, front };
}
function decorBack(g, name, lt, t0 = -1, o = {}) { decor(name).back.forEach(([y, x, it], k) => { if (o.skip && o.skip.includes(k)) return; card(g, it, x, y, pop(lt, t0 < 0 ? -1 : t0 + k * .07, .5), 1, Math.sin(lt * 1.2 + k) * .01); }); }
function decorFront(g, name, lt, t0 = -1, o = {}) { decor(name).front.forEach(([y, x, it], k) => (o.skip && o.skip.includes(k)) ? 0 : card(g, it, x, y, pop(lt, t0 < 0 ? -1 : t0 + .2 + k * .06, .5), 1, Math.sin(lt * 1.3 + k * 2) * .015)); }

// mood: desaturate + tint the book (rain, sadness), leaving the desk and the captions untouched
function mood(g, sat, dark, col = '#7d8aa0') {
  if (sat <= .005 && dark <= .005) return; g.save(); bookPath(g); g.clip();
  if (sat > 0) { g.globalCompositeOperation = 'saturation'; g.globalAlpha = Math.min(1, sat); g.fillStyle = '#808080'; g.fillRect(0, 0, W, 1920); }
  if (dark > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, dark); g.fillStyle = col; g.fillRect(0, 0, W, 1920); }
  g.restore();
}
function rain(g, t, amt, ar = { x0: BK.x0, x1: BK.x1, y0: BK.top, y1: 1560 }, n = 110) {
  if (amt <= .01) return; g.save(); g.beginPath(); g.rect(ar.x0, ar.y0, ar.x1 - ar.x0, ar.y1 - ar.y0); g.clip();
  g.strokeStyle = `rgba(236,242,252,${.6 * amt})`; g.lineWidth = 3; g.lineCap = 'round';
  const span = ar.y1 - ar.y0 + 60;
  for (let i = 0; i < n; i++) { const y = ar.y0 - 40 + ((K.hash(i * 3.1 + .3) * span + t * 1150) % span), x = ar.x0 + K.hash(i * 1.7) * (ar.x1 - ar.x0 + 60) - (y - ar.y0) * .1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + 34); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- boards on strings (titles), tags, bubbles
function board(g, x, y, w, h, fill = CREAM, r = 22) {
  const p = new Path2D(); p.roundRect(x, y, w, h, r);
  g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.fillStyle = '#b9ad9c'; g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 24; g.stroke(p); g.fillStyle = fill; g.fill(p);
  g.clip(p); g.fillStyle = '#d9c3a0'; g.globalAlpha = .5; g.fillRect(x, y + h - 22, w, 22); g.globalAlpha = .5; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(x, y, w, h); g.restore();
  g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p);
}
// hang(lt, t0 (<0 = already there), x, y, w, h, fn(yy)) — drops on a spring, swings, optional exit (flies back up)
function hang(g, lt, t0, x, y, w, h, fn, o = {}) {
  if (lt < t0) return false; const e = t0 < 0 ? 1 : spring(lt - t0, 6, .45), ex = o.exit != null ? K.eio(K.seg(lt, o.exit, o.exit + .55)) : 0;
  if (ex >= 1) return false;
  let yy = K.lerp(Math.max(-h - 220, y - 460), y, e); if (yy < y && lt - t0 > .25) yy = y + (yy - y) * .15; yy -= ex * (y + h + 260);
  const fa = t0 < 0 && ex === 0 ? 1 : K.clamp((yy - (y - 200)) / 110);
  const ang = (t0 < 0 ? Math.sin(lt * 1.5) * .006 : Math.sin((lt - t0) * 3) * .05 * Math.exp(-(lt - t0) * 1.2)) * (o.dir || 1);
  g.save(); g.strokeStyle = 'rgba(58,42,36,.8)'; g.lineWidth = 3;
  for (const sx of [x + w * .2, x + w * .8]) { g.beginPath(); g.moveTo(sx, o.top ?? 0); g.lineTo(sx + ang * 160, yy + 8); g.stroke(); }
  g.translate(x + w / 2, yy); g.rotate(ang); g.translate(-x - w / 2, -yy); const ha = HANG_A; HANG_A *= fa; fn(yy); HANG_A = ha; g.restore();
  return true;
}
function titleBoard(g, lt, t0, id, l1, l2, kws, o = {}) {   // big two-line title board
  const x = o.x ?? 80, w = o.w ?? 920, y = o.y ?? 214, h = o.h ?? (l2 ? 290 : 170);
  return hang(g, lt, t0, x, y, w, h, yy => {
    board(g, x, yy, w, h, o.fill);
    if (l2) { blk(g, id + 'a', l1, { x: x + 40, y: yy + 22, w: w - 80, h: h * .42 }, { ...TITLE, size: o.size || 104, min: 44, align: 'center', valign: 'bottom', paint: kwPaint(kws, '#4a2c16', RED) });
      blk(g, id + 'b', l2, { x: x + 40, y: yy + 28 + h * .42, w: w - 80, h: h * .42 }, { ...TITLE, size: o.size || 104, min: 44, align: 'center', valign: 'top', paint: kwPaint(kws, '#4a2c16', RED) }); }
    else blk(g, id, l1, { x: x + 40, y: yy + 18, w: w - 80, h: h - 40 }, { ...TITLE, size: o.size || 84, min: 38, align: 'center', valign: 'middle', paint: kwPaint(kws, '#4a2c16', RED) });
    if (o.after) o.after(yy);
  }, o);
}
function tag(g, lt, t0, id, txt, cx, y, o = {}) {   // small hanging tag with a punched hole
  const size = o.size || 34; K.font(g, size, { family: 'Fredoka', weight: 700 }); const tw = g.measureText(txt).width, w = Math.min(o.maxW || 880, tw + 70), h = o.h || size * 1.7, x = cx - w / 2;
  return hang(g, lt, t0, x, y, w, h, yy => {
    board(g, x, yy, w, h, o.fill || '#fffaf0', 16);
    g.fillStyle = '#b9ad9c'; g.beginPath(); g.arc(x + 22, yy + h / 2, 7, 0, TAU); g.fill(); g.strokeStyle = BROWN; g.lineWidth = 3; g.stroke();
    blk(g, id, txt, { x: x + 36, y: yy + 6, w: w - 50, h: h - 14 }, { family: 'Fredoka', weight: 700, size, min: 20, color: o.color || BROWN, align: 'center', valign: 'middle', paint: o.paint });
  }, { top: o.top, exit: o.exit, dir: o.dir });
}
function bubble(g, id, txt, x, y, w, h, tail, u, o = {}) {   // white paper speech bubble (tail to the speaker)
  if (u <= .01) return; g.save(); g.translate(tail[0], tail[1]); g.scale(u, u); g.translate(-tail[0], -tail[1]);
  const p = new Path2D(); p.roundRect(x, y, w, h, 38); p.moveTo(x + w * (o.tx ?? .36), y + h - 4); p.lineTo(tail[0], tail[1]); p.lineTo(x + w * ((o.tx ?? .36) + .14), y + h - 4);
  g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 22; g.stroke(p); g.restore();
  g.fillStyle = o.fill || '#ffffff'; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(p);
  if (o.dots) { for (let k = 0; k < 3; k++) { g.fillStyle = BROWN; g.beginPath(); g.arc(x + w / 2 + (k - 1) * 34, y + h / 2, 9 + 3 * Math.max(0, Math.sin(o.t * 6 - k)), 0, TAU); g.fill(); } }
  else blk(g, id, txt, { x: x + 24, y: y + 12, w: w - 48, h: h - 24 }, { ...BODY, size: o.size || 40, min: 22, align: 'center', valign: 'middle', alpha: u > .7 ? 1 : 0, paint: o.paint, color: o.color || BROWN });
  g.restore();
}
function stamp(g, x, y, u, ok = true, r = 34) {   // round ✓ / ✗ sticker
  if (u <= .01) return; g.save(); g.translate(x, y); g.scale(u, u); g.rotate(-.12);
  g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 5; g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(0, 0, r + 8, 0, TAU); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = ok ? GREEN : RED; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke();
  g.strokeStyle = '#fffdf7'; g.lineWidth = r * .26; g.lineCap = 'round'; g.beginPath();
  if (ok) { g.moveTo(-r * .45, 0); g.lineTo(-r * .1, r * .35); g.lineTo(r * .48, -r * .35); } else { g.moveTo(-r * .38, -r * .38); g.lineTo(r * .38, r * .38); g.moveTo(r * .38, -r * .38); g.lineTo(-r * .38, r * .38); }
  g.stroke(); g.restore();
}
function rays(g, x, y, r, a, t, col = '255,226,140') {   // soft light rays + glow
  if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(t * .06);
  for (let k = 0; k < 14; k++) { g.rotate(TAU / 14); g.fillStyle = `rgba(${col},.22)`; g.beginPath(); g.moveTo(r * .35, -16); g.lineTo(r, 0); g.lineTo(r * .35, 16); g.fill(); }
  g.rotate(-t * .06); const b = g.createRadialGradient(0, 0, 10, 0, 0, r * .7); b.addColorStop(0, `rgba(${col},.55)`); b.addColorStop(1, `rgba(${col},0)`); g.fillStyle = b; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
}
function thread(g, pts, u = 1, w = 7) {   // red thread through points (catmull-rom), drawn up to u, with a dark outline
  if (u <= 0 || pts.length < 2) return; const n = 40, P = []; const cr = (a, b, c, d, t) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; P.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); } }
  P.push(pts[pts.length - 1]); const m = Math.max(2, Math.floor(P.length * Math.min(1, u)));
  const line = () => { g.beginPath(); P.slice(0, m).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(3, 5); line(); g.strokeStyle = 'rgba(40,24,10,.25)'; g.lineWidth = w + 6; g.stroke(); g.translate(-3, -5);
  line(); g.strokeStyle = '#fffdf7'; g.lineWidth = w + 7; g.stroke(); line(); g.strokeStyle = '#7a1d16'; g.lineWidth = w + 3; g.stroke(); line(); g.strokeStyle = '#e0392b'; g.lineWidth = w; g.stroke(); g.restore();
}

// ---------------------------------------------------------------- faceless figures: robe body + two arms on shoulder pivots
const FCOL = { blue: ['#3f82c9', '#2c609c', '#5d9fe0'], red: ['#d4443a', '#a3302a', '#e8665a'], mustard: ['#d99a2b', '#ab7618', '#e9b445'], green: ['#3a9a68', '#2a744e', '#57b886'],
  sepiaB: ['#7f8fa6', '#5f6d82', '#9aa9bd'], sepiaR: ['#b7766a', '#8f564c', '#cd968a'],
  purple: ['#8b62c4', '#69469c', '#a682d8'], teal: ['#2f9aa0', '#20767b', '#4fb9bf'], grey: ['#8d939e', '#6c727c', '#a8aeb8'] };
function figure(kind, colName) {
  const key = 'fig:' + kind + ':' + colName; if (ART.has(key)) return ART.get(key);
  const [col, sc, lite] = FCOL[colName], woman = kind === 'w';
  const body = art(key + ':b', 180, 352, (x, w, h) => {
    const cx = w / 2;
    if (woman) {
      const robe = () => P2(x, () => { x.moveTo(cx - 82, h); x.quadraticCurveTo(cx - 74, h - 130, cx - 46, h - 230); x.quadraticCurveTo(cx, h - 256, cx + 46, h - 230); x.quadraticCurveTo(cx + 74, h - 130, cx + 82, h); x.quadraticCurveTo(cx, h + 8, cx - 82, h); x.closePath(); });
      shade(x, robe, col, sc, 24, 0);
      x.strokeStyle = sc; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 70, h - 34); x.quadraticCurveTo(cx, h - 24, cx + 70, h - 34); x.stroke();
      const hy = h - 296;
      const cape = () => P2(x, () => { x.moveTo(cx - 68, h - 192); x.bezierCurveTo(cx - 72, h - 248, cx - 54, hy + 18, cx - 38, hy + 26); x.lineTo(cx + 38, hy + 26); x.bezierCurveTo(cx + 54, hy + 18, cx + 72, h - 248, cx + 68, h - 192); x.quadraticCurveTo(cx, h - 172, cx - 68, h - 192); x.closePath(); });
      shade(x, cape, lite, col, 18, 0);
      const hood = () => P2(x, () => x.ellipse(cx, hy, 47, 52, 0, 0, TAU));
      shade(x, hood, lite, col, 16, 6);
      x.beginPath(); x.ellipse(cx, hy + 6, 26, 31, 0, 0, TAU); sh(x, SKIN, 3.5);
      x.beginPath(); x.ellipse(cx + 8, hy + 12, 12, 16, 0, 0, TAU); x.fillStyle = 'rgba(232,185,141,.45)'; x.fill();
    } else {
      const robe = () => P2(x, () => { x.moveTo(cx - 66, h); x.lineTo(cx - 56, h - 226); x.quadraticCurveTo(cx, h - 250, cx + 56, h - 226); x.lineTo(cx + 66, h); x.quadraticCurveTo(cx, h + 8, cx - 66, h); x.closePath(); });
      shade(x, robe, col, sc, 24, 0);
      x.strokeStyle = sc; x.lineWidth = 3.5; x.beginPath(); x.moveTo(cx, h - 238); x.lineTo(cx, h - 140); x.stroke();
      x.beginPath(); x.roundRect(cx - 13, h - 262, 26, 30, 6); sh(x, SKIN, 3.5);
      const head = () => P2(x, () => x.arc(cx, h - 284, 38, 0, TAU));
      shade(x, head, SKIN, SKIN_S, 14, 4, 4.5);
      const cap = () => P2(x, () => { x.moveTo(cx - 38, h - 290); x.quadraticCurveTo(cx - 37, h - 332, cx, h - 334); x.quadraticCurveTo(cx + 37, h - 332, cx + 38, h - 290); x.quadraticCurveTo(cx, h - 300, cx - 38, h - 290); x.closePath(); });
      shade(x, cap, '#fffaf0', '#e6dcc8', 12, 0, 4.5);
    }
  });
  const arm = art(key + ':a', 36, 142, (x, w) => {
    const cx = w / 2, sl = () => P2(x, () => x.roundRect(cx - 15, 0, 30, 120, 15));
    shade(x, sl, woman ? lite : col, woman ? col : sc, 10, 0, 4.5);
    x.beginPath(); x.arc(cx, 126, 14, 0, TAU); sh(x, SKIN, 4);
  }, { ay: 0, border: 11 });
  const r = { body, arm, sh: woman ? [42, -226] : [50, -222], len: 126 };
  ART.set(key, r); return r;
}
// pose: aL/aR = raise (0 down, π/2 sideways, ~2.7 up; negative crosses in front), lean, bob, u (stand-up), alpha, flip
function fig(g, Fg, x, y, s, p = {}) {
  if ((p.u ?? 1) <= .01) return;
  g.save(); g.translate(x, y - (p.bob || 0)); if (p.lean) g.rotate(p.lean); g.scale(s * (p.flip ? -1 : 1), s * (p.u ?? 1)); if (p.alpha != null) g.globalAlpha *= p.alpha;
  if (p.under) p.under(g);
  put(g, Fg.body, 0, 0, 1);
  for (const side of [-1, 1]) { const a = side < 0 ? (p.aL ?? .1) : (p.aR ?? .1); g.save(); g.translate(side * Fg.sh[0], Fg.sh[1]); g.rotate(-side * a); put(g, Fg.arm, 0, 0, 1, { blur: 6, sx: 3, sy: 4 }); g.restore(); }
  if (p.hold) p.hold(g);
  g.restore();
}
const handAt = (Fg, x, y, s, side, a) => [x + (side * Fg.sh[0] + side * Math.sin(a) * Fg.len) * s, y + (Fg.sh[1] + Math.cos(a) * Fg.len) * s];
const walk = (ph, amp = 1) => ({ bob: Math.abs(Math.sin(ph)) * 8 * amp, lean: Math.sin(ph) * .035 * amp, aL: .18 + Math.sin(ph) * .28 * amp, aR: .18 - Math.sin(ph) * .28 * amp });

// ---------------------------------------------------------------- props (sticker cut-outs)
const ARTS = {
  post: () => art('post', 26, 560, (x, w, h) => { const p = () => P2(x, () => x.roundRect(0, 0, w, h, 8)); shade(x, p, '#a8733f', '#7c5129', 8, 0); }),
  arrow: (dir, col) => art('arrow' + dir + col, 300, 86, (x, w, h) => { const d = dir; const p = () => P2(x, () => { if (d > 0) { x.moveTo(0, 8); x.lineTo(w - 50, 8); x.lineTo(w, h / 2); x.lineTo(w - 50, h - 8); x.lineTo(0, h - 8); } else { x.moveTo(w, 8); x.lineTo(50, 8); x.lineTo(0, h / 2); x.lineTo(50, h - 8); x.lineTo(w, h - 8); } x.closePath(); });
    shade(x, p, col, K.mix(col, '#000000', .25), 0, 14); }, { ay: .5 }),
  cloud: (seed, col) => am('cl' + seed + col, () => A.cloud(.07, seed, col)),
  heartHalf: side => art('heart' + side, 90, 150, (x, w, h) => {   // half of a torn paper heart (zigzag edge)
    const cx = side < 0 ? w : 0, zig = [];
    for (let k = 0; k <= 8; k++) zig.push([cx + (k % 2 ? -10 : 10) * (side < 0 ? 1 : -1) * .9, 10 + k * (h - 20) / 8]);
    const p = () => P2(x, () => { x.moveTo(cx, 26); if (side < 0) x.bezierCurveTo(cx - 40, -16, cx - 100, 10, cx - 84, 64); else x.bezierCurveTo(cx + 40, -16, cx + 100, 10, cx + 84, 64);
      x.lineTo(cx, h - 6); for (let k = zig.length - 1; k >= 0; k--) x.lineTo(zig[k][0], zig[k][1]); x.closePath(); });
    shade(x, p, '#ef5a5a', '#c43c3c', side * -10, 10);
  }, { ax: side < 0 ? 1 : 0, ay: .5 }),
  leaf: () => art('leaf', 50, 30, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(0, h / 2); x.quadraticCurveTo(w / 2, -6, w, h / 2); x.quadraticCurveTo(w / 2, h + 6, 0, h / 2); x.closePath(); }); shade(x, p, '#e8a13a', '#c07a20', 0, 6, 4); }, { ay: .5, border: 9 }),
  bigBook: () => art('bigbook', 600, 330, (x, w, h) => {
    const cov = () => P2(x, () => { x.moveTo(6, h - 44); x.lineTo(w / 2, h - 12); x.lineTo(w - 6, h - 44); x.lineTo(w - 6, h - 20); x.lineTo(w / 2, h); x.lineTo(6, h - 20); x.closePath(); });
    shade(x, cov, '#9a3d2e', '#74281e', 0, 8);
    for (const s of [-1, 1]) { const pg = () => P2(x, () => { x.moveTo(w / 2, 34); x.quadraticCurveTo(w / 2 + s * w * .22, 2, w / 2 + s * (w / 2 - 16), 16); x.lineTo(w / 2 + s * (w / 2 - 16), h - 48); x.quadraticCurveTo(w / 2 + s * w * .22, h - 66, w / 2, h - 26); x.closePath(); });
      shade(x, pg, '#fffaf0', '#efe1c4', -s * 16, 0); }
    x.strokeStyle = 'rgba(90,60,30,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, 34); x.lineTo(w / 2, h - 26); x.stroke();
    x.fillStyle = RED; x.beginPath(); x.moveTo(w / 2 - 9, h - 22); x.lineTo(w / 2 - 9, h + 26); x.lineTo(w / 2, h + 16); x.lineTo(w / 2 + 9, h + 26); x.lineTo(w / 2 + 9, h - 22); x.closePath(); x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
  }),
  quill: () => art('quill', 70, 190, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(w * .5, h); x.quadraticCurveTo(w * .1, h * .45, w * .55, 0); x.quadraticCurveTo(w * 1.05, h * .4, w * .5, h); x.closePath(); }); shade(x, p, '#fffaf0', '#d9cdb8', 10, 0, 4.5);
    x.strokeStyle = '#b9ab92'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * .5, h); x.quadraticCurveTo(w * .55, h * .5, w * .55, h * .08); x.stroke(); }, { ax: .5, ay: 1, border: 10 }),
  heart: col => art('heartf' + col, 70, 64, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(w / 2, h - 2); x.bezierCurveTo(-6, h * .45, w * .1, -6, w / 2, h * .26); x.bezierCurveTo(w * .9, -6, w + 6, h * .45, w / 2, h - 2); x.closePath(); }); shade(x, p, col, K.mix(col, '#000000', .2), 8, 8, 4.5); }, { ay: .5, border: 10 }),
  fish: () => art('fish', 90, 50, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(6, h / 2); x.quadraticCurveTo(w * .4, -8, w * .72, h / 2); x.quadraticCurveTo(w * .4, h + 8, 6, h / 2); x.moveTo(w * .7, h / 2); x.lineTo(w, 4); x.lineTo(w, h - 4); x.closePath(); }); shade(x, p, '#4fb3d9', '#2f8db3', 0, 8, 4.5); x.fillStyle = INK; x.beginPath(); x.arc(w * .22, h * .42, 3.5, 0, TAU); x.fill(); }, { ay: .5, border: 10 }),
  bird: () => art('bird', 84, 56, (x, w, h) => { const p = () => P2(x, () => { x.ellipse(w * .45, h * .6, w * .32, h * .3, 0, 0, TAU); }); shade(x, p, '#ffb53d', '#e08e1c', 6, 6, 4.5);
    const wg = () => P2(x, () => { x.moveTo(w * .4, h * .55); x.quadraticCurveTo(w * .5, -4, w * .75, h * .2); x.quadraticCurveTo(w * .62, h * .5, w * .4, h * .55); x.closePath(); }); shade(x, wg, '#ffd06b', '#e8a93a', 0, 4, 4);
    x.beginPath(); x.moveTo(w * .76, h * .52); x.lineTo(w, h * .6); x.lineTo(w * .76, h * .68); x.closePath(); sh(x, '#f07a3a', 3); }, { ay: .5, border: 10 }),
  house: (col = '#f5e3c0', roof = '#d4553f') => art('house' + col + roof, 200, 190, (x, w, h) => {
    const wall = () => P2(x, () => x.rect(24, 78, w - 48, h - 78)); shade(x, wall, col, K.mix(col, '#000000', .15), 18, 0);
    const rf = () => P2(x, () => { x.moveTo(6, 90); x.lineTo(w / 2, 4); x.lineTo(w - 6, 90); x.closePath(); }); shade(x, rf, roof, K.mix(roof, '#000000', .22), 0, 14);
    x.beginPath(); x.roundRect(w / 2 - 22, h - 70, 44, 70, [20, 20, 0, 0]); sh(x, '#a8683a', 4.5);
    x.beginPath(); x.rect(42, 104, 38, 34); sh(x, '#ffd766', 4); x.beginPath(); x.rect(w - 80, 104, 38, 34); sh(x, '#ffd766', 4);
  }),
  stone: k => art('stone' + k, 96, 34, (x, w, h) => { const p = () => P2(x, () => x.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, TAU)); shade(x, p, '#d6cbb5', '#b5a88e', 0, -6, 4.5); }, { ay: .5, border: 9 }),
  fog: k => art('fog' + k, 460, 200, (x, w, h) => { const R = mulberry(k + 3); x.filter = 'blur(14px)'; x.fillStyle = 'rgba(250,252,255,.92)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.ellipse(40 + i * (w - 80) / 6, h * .62 + R() * 20, 60 + R() * 30, 46 + R() * 20, 0, 0, TAU); x.fill(); } x.fillRect(20, h * .62, w - 40, h * .3); x.filter = 'none'; }, { raw: true, pad: 40 }),
  mat: () => art('mat', 270, 34, (x, w, h) => { const p = () => P2(x, () => x.roundRect(0, 4, w, h - 8, 10)); shade(x, p, '#f0c35a', '#d29a2c', 0, -6); x.strokeStyle = '#d29a2c'; x.lineWidth = 3; for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(i * w / 9, 8); x.lineTo(i * w / 9, h - 8); x.stroke(); } }),
  pillow: () => art('pillow', 80, 40, (x, w, h) => { const p = () => P2(x, () => x.roundRect(2, 2, w - 4, h - 4, 16)); shade(x, p, '#fffaf0', '#e6dccb', 0, -6, 4.5); }, { border: 9 }),
  phone: () => art('phone', 34, 58, (x, w, h) => { x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 7); sh(x, '#3b3f58', 4); x.beginPath(); x.roundRect(7, 8, w - 14, h - 18, 3); x.fillStyle = '#8fd0ff'; x.fill(); }, { ay: .5, border: 8 }),
  can: () => art('can', 110, 76, (x, w, h) => { const b = () => P2(x, () => x.roundRect(24, 16, 58, h - 18, 10)); shade(x, b, '#4fb3d9', '#2f8db3', 10, 0);
    x.beginPath(); x.moveTo(80, 34); x.lineTo(w - 4, 8); x.lineTo(w - 2, 18); x.lineTo(80, 50); x.closePath(); sh(x, '#4fb3d9', 4); x.beginPath(); x.arc(52, 16, 18, Math.PI, 0); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 5; x.strokeStyle = '#2f8db3'; x.stroke(); }, { ax: .4, ay: .5, border: 10 }),
  mound: () => art('mound', 150, 44, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(0, h); x.quadraticCurveTo(w / 2, -h * .6, w, h); x.closePath(); }); shade(x, p, '#9c6b45', '#7a5034', 0, -8); }),
  bench: () => art('bench', 220, 96, (x, w, h) => { for (const lx of [24, w - 34]) { x.beginPath(); x.rect(lx, 40, 12, h - 40); sh(x, '#8a5a32', 4); }
    const s = () => P2(x, () => x.roundRect(0, 34, w, 20, 6)); shade(x, s, '#c98b50', '#a26a35', 0, -6); const b = () => P2(x, () => x.roundRect(8, 0, w - 16, 18, 6)); shade(x, b, '#c98b50', '#a26a35', 0, -5); }),
  lantern: () => art('lantern', 56, 96, (x, w, h) => { x.beginPath(); x.arc(w / 2, 14, 12, Math.PI, 0); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.roundRect(8, 18, w - 16, 14, 4); sh(x, '#7a4a2a', 4);
    x.beginPath(); x.moveTo(12, 32); x.lineTo(w - 12, 32); x.lineTo(w - 6, h - 16); x.lineTo(6, h - 16); x.closePath(); sh(x, '#ffd766', 4.5); x.beginPath(); x.roundRect(4, h - 18, w - 8, 14, 4); sh(x, '#7a4a2a', 4); }, { ay: 0, border: 10 }),
  sun: () => art('sunR', 220, 220, (x, w, h) => { const cx = w / 2, cy = h / 2; x.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 78 : 104; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); sh(x, '#ffb52e', 5);
    const d = () => P2(x, () => x.arc(cx, cy, 66, 0, TAU)); shade(x, d, '#ffd84a', '#ffb02a', 16, 16); }, { ay: .5 }),
  dotted: () => art('dotted', 180, 352, (x, w, h) => { const cx = w / 2; x.setLineDash([12, 12]); x.lineWidth = 5; x.strokeStyle = 'rgba(255,250,240,.95)';
    x.beginPath(); x.moveTo(cx - 66, h); x.lineTo(cx - 56, h - 226); x.quadraticCurveTo(cx, h - 250, cx + 56, h - 226); x.lineTo(cx + 66, h); x.closePath(); x.stroke(); x.beginPath(); x.arc(cx, h - 284, 38, 0, TAU); x.stroke(); }, { border: 0, grain: false }),
};
function sunBob(g, x, y, s, t, a = 1) { if (a <= .01) return; rays(g, x, y, 190 * s, .8 * a, t); put(g, ARTS.sun(), x, y, s, { rot: t * .15, alpha: a }); }
function hangCloud(g, lt, t0, x, y, s, seed, col, dir = 1) {   // a cloud hanging on strings from the top of the frame
  const it = ARTS.cloud(seed, col), k = F * s, w = it.c.width * k, h = it.c.height * k;
  hang(g, lt, t0, x - w / 2, y, w, h, yy => { g.drawImage(it.c, x - w / 2, yy, w, h); }, { dir });
}

// ---------------------------------------------------------------- stages + page turns inside one scene
// stages: [{ t0, draw(g, c, lt) }]; a real page turn: old page left of the leaf, new page right of it, the curled leaf on top
function stages(g, c, list, turn = .7) {
  const lt = c.lt; let i = 0; while (i < list.length - 1 && lt >= list[i + 1].t0 - turn / 2) i++;
  const cur = list[i], nx = list[i + 1];
  const tIn = cur.t0, u = i > 0 ? K.seg(lt, tIn - turn / 2, tIn + turn / 2) : 1;
  if (u >= 1) { cur.draw(g, c, lt); return; }
  const prev = list[i - 1], e = K.eio(u), lx = K.lerp(BK.x1 + 80, BK.x0 - 380, e), wv = 230 * Math.sin(e * Math.PI);
  g.save(); g.beginPath(); g.rect(0, 0, lx, 1920); g.clip(); prev.draw(g, c, Math.min(lt, tIn - .01)); g.restore();
  g.save(); g.beginPath(); g.rect(lx, 0, 1080 - lx, 1920); g.clip(); cur.draw(g, c, Math.max(lt, tIn)); g.restore();
  g.save(); const gr = g.createLinearGradient(lx - wv, 0, lx + 140, 0); gr.addColorStop(0, 'rgba(255,250,236,.98)'); gr.addColorStop(.65, '#efe4cc'); gr.addColorStop(1, 'rgba(120,90,60,.35)');
  g.shadowColor = 'rgba(40,24,10,.35)'; g.shadowBlur = 24; g.fillStyle = gr; g.beginPath(); g.moveTo(lx, BK.top - 24); g.quadraticCurveTo(lx - wv, (BK.top + BK.front) / 2, lx, BK.front + 20); g.lineTo(lx + 150, BK.front + 20); g.lineTo(lx + 150, BK.top - 24); g.closePath(); g.fill(); g.restore();
}

// ================================================================ PART 2 — extra palettes, props and figures
Object.assign(PAL, {
  mihrab: { sky: ['#231d45', '#3d2f63', '#6b4f7c'], ground: '#b7865a', stars: 50 },
  study: { sky: ['#2a2038', '#3e2d48', '#5a3e4c'], ground: '#9a6a44' },
  garden: { sky: ['#ffe2a8', '#fff1d2', '#e6f6dc'], ground: '#a6db7e', hill: ['#c2e7a0', '#9fd07f'], hill2: ['#98d872', '#74b555'], tree: ['#7cc85a', '#4f9e3c'], flower: ['#ffd23f', '#ffffff', '#ff8fb1'] },
  day: { sky: ['#8fd0f0', '#b9e4f6', '#e4f5f9'], ground: '#9fd57a', hill: ['#b5e39a', '#93cc78'], hill2: ['#8fd16a', '#6cb04f'], tree: ['#62c24c', '#3e9a34'], flower: ['#ff7a7a', '#ffd23f', '#c86ad8'] },
});
FCOL.olive = ['#7d8f3a', '#5e6d27', '#9aae52'];
FCOL.slate = ['#6b7486', '#4f5768', '#8a93a6'];
// a scholar: robe + white turban (wider than the cap)
function scholar(colName) {
  const key = 'fig:t:' + colName; if (ART.has(key)) return ART.get(key);
  const base = figure('m', colName), [col, sc] = FCOL[colName];
  const body = art(key + ':b', 180, 352, (x, w, h) => {
    const cx = w / 2;
    const robe = () => P2(x, () => { x.moveTo(cx - 70, h); x.lineTo(cx - 58, h - 226); x.quadraticCurveTo(cx, h - 250, cx + 58, h - 226); x.lineTo(cx + 70, h); x.quadraticCurveTo(cx, h + 8, cx - 70, h); x.closePath(); });
    shade(x, robe, col, sc, 24, 0);
    const cloak = () => P2(x, () => { x.moveTo(cx - 60, h - 222); x.lineTo(cx - 30, h); x.lineTo(cx - 52, h); x.lineTo(cx - 74, h - 150); x.closePath(); x.moveTo(cx + 60, h - 222); x.lineTo(cx + 30, h); x.lineTo(cx + 52, h); x.lineTo(cx + 74, h - 150); x.closePath(); });
    shade(x, cloak, '#efe4cc', '#d9c9a8', 6, 0, 4);
    x.beginPath(); x.roundRect(cx - 13, h - 262, 26, 30, 6); sh(x, SKIN, 3.5);
    const head = () => P2(x, () => x.arc(cx, h - 284, 38, 0, TAU)); shade(x, head, SKIN, SKIN_S, 14, 4, 4.5);
    const tur = () => P2(x, () => { x.ellipse(cx, h - 316, 50, 30, 0, 0, TAU); }); shade(x, tur, '#fffaf0', '#e2d6bf', 12, 6, 4.5);
    x.strokeStyle = '#d9cbb0'; x.lineWidth = 3; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(cx, h - 316 + k * 6 - 6, 44 - k * 4, 18, 0, .2, Math.PI - .2); x.stroke(); }
  });
  const r = { body, arm: base.arm, sh: [52, -222], len: 126 }; ART.set(key, r); return r;
}
Object.assign(ARTS, {
  mihrab: () => art('mihrab', 440, 640, (x, w, h) => {
    const arch = (i) => P2(x, () => { x.moveTo(i, h); x.lineTo(i, 300); x.bezierCurveTo(i, 140 + i, w / 2 - 40, 40 + i, w / 2, i * 1.4); x.bezierCurveTo(w / 2 + 40, 40 + i, w - i, 140 + i, w - i, 300); x.lineTo(w - i, h); x.closePath(); });
    shade(x, () => arch(0), '#e6cf9c', '#c9ad74', 0, 18);
    const g2 = x.createLinearGradient(0, 60, 0, h); g2.addColorStop(0, '#24305e'); g2.addColorStop(1, '#3d4f86'); arch(46); x.fillStyle = g2; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    x.strokeStyle = '#c9ad74'; x.lineWidth = 4; arch(22); x.stroke();
    for (let k = 0; k < 9; k++) { const yy = 330 + k * 34; x.fillStyle = '#c9ad74'; x.beginPath(); x.moveTo(23, yy); x.lineTo(30, yy + 10); x.lineTo(23, yy + 20); x.lineTo(16, yy + 10); x.closePath(); x.fill(); x.beginPath(); x.moveTo(w - 23, yy); x.lineTo(w - 16, yy + 10); x.lineTo(w - 23, yy + 20); x.lineTo(w - 30, yy + 10); x.closePath(); x.fill(); }
  }),
  kandil: () => art('kandil', 80, 120, (x, w, h) => { x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, 22); x.stroke();
    const b = () => P2(x, () => { x.moveTo(w / 2 - 16, 22); x.lineTo(w / 2 + 16, 22); x.quadraticCurveTo(w + 4, 60, w / 2 + 8, h - 18); x.lineTo(w / 2 - 8, h - 18); x.quadraticCurveTo(-4, 60, w / 2 - 16, 22); x.closePath(); }); shade(x, b, '#ffd766', '#f2b632', 10, 0, 4.5);
    x.beginPath(); x.roundRect(w / 2 - 12, h - 20, 24, 16, 4); sh(x, '#b8862e', 4); }, { ay: 0, border: 9 }),
  desk: () => art('desk', 340, 150, (x, w, h) => { for (const lx of [30, w - 52]) { x.beginPath(); x.rect(lx, 40, 22, h - 40); sh(x, '#7a4a2a', 4); }
    const top = () => P2(x, () => x.roundRect(0, 18, w, 34, 8)); shade(x, top, '#b8794a', '#8f5a33', 0, -8);
    const fr = () => P2(x, () => x.rect(18, 52, w - 36, 46)); shade(x, fr, '#a8693e', '#84502c', 0, -6); }),
  bookFlat: col => art('bf' + col, 150, 32, (x, w, h) => { const p = () => P2(x, () => x.roundRect(0, 2, w, h - 4, 5)); shade(x, p, col, K.mix(col, '#000000', .25), 0, -6, 4);
    x.fillStyle = '#fffaf0'; x.fillRect(8, h - 11, w - 16, 5); x.fillStyle = 'rgba(255,230,150,.9)'; x.fillRect(w * .42, 6, 12, h - 12); }, { border: 8 }),
  bookOpen: () => art('bookOpen', 150, 70, (x, w, h) => { for (const s of [-1, 1]) { const pg = () => P2(x, () => { x.moveTo(w / 2, 14); x.quadraticCurveTo(w / 2 + s * w * .25, 0, w / 2 + s * (w / 2 - 4), 8); x.lineTo(w / 2 + s * (w / 2 - 4), h - 10); x.quadraticCurveTo(w / 2 + s * w * .25, h - 20, w / 2, h - 4); x.closePath(); }); shade(x, pg, '#fffaf0', '#e8d9bb', -s * 8, 0, 4); }
    x.strokeStyle = 'rgba(90,60,30,.45)'; x.lineWidth = 2.5; for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * 14, 26 + k * 12); x.lineTo(w / 2 + s * 58, 22 + k * 12); x.stroke(); } }, { ay: .5, border: 9 }),
  mosque: (col = '#f3e2bf', dome = '#3fa37a') => art('mosque' + col + dome, 240, 230, (x, w, h) => {
    const min = () => P2(x, () => { x.rect(w - 44, 40, 26, h - 40); }); shade(x, min, col, K.mix(col, '#000000', .15), 8, 0, 4);
    x.beginPath(); x.moveTo(w - 50, 44); x.lineTo(w - 31, 4); x.lineTo(w - 12, 44); x.closePath(); sh(x, dome, 4);
    const base = () => P2(x, () => x.rect(14, 120, w - 70, h - 120)); shade(x, base, col, K.mix(col, '#000000', .15), 16, 0);
    const dm = () => P2(x, () => { x.moveTo(40, 124); x.bezierCurveTo(40, 40, w / 2 - 28, 36, (w - 56) / 2 + 14, 30); x.bezierCurveTo(w - 60 - 30, 36, w - 82, 40, w - 82, 124); x.closePath(); }); shade(x, dm, dome, K.mix(dome, '#000000', .2), 14, 0);
    x.beginPath(); x.roundRect((w - 56) / 2 - 8, h - 70, 44, 70, [22, 22, 0, 0]); sh(x, '#8a5a32', 4);
    for (const wx of [34, w - 104]) { x.beginPath(); x.roundRect(wx, 146, 30, 40, [15, 15, 0, 0]); sh(x, '#ffd766', 3.5); } }),
  stanchion: () => art('stan', 30, 190, (x, w, h) => { const p = () => P2(x, () => x.roundRect(w / 2 - 6, 20, 12, h - 34, 4)); shade(x, p, '#d6a93a', '#a97f22', 4, 0, 4);
    x.beginPath(); x.arc(w / 2, 16, 13, 0, TAU); sh(x, '#e9c055', 4); x.beginPath(); x.ellipse(w / 2, h - 10, 15, 8, 0, 0, TAU); sh(x, '#a97f22', 4); }, { border: 8 }),
  hourglass: () => art('hg', 96, 140, (x, w, h) => { for (const y of [0, h - 16]) { x.beginPath(); x.roundRect(0, y, w, 16, 5); sh(x, '#9a6236', 4); }
    const gl = () => P2(x, () => { x.moveTo(12, 16); x.lineTo(w - 12, 16); x.quadraticCurveTo(w - 14, h / 2 - 10, w / 2 + 6, h / 2); x.quadraticCurveTo(w - 14, h / 2 + 10, w - 12, h - 16); x.lineTo(12, h - 16); x.quadraticCurveTo(14, h / 2 + 10, w / 2 - 6, h / 2); x.quadraticCurveTo(14, h / 2 - 10, 12, 16); x.closePath(); }); shade(x, gl, '#e8f6fb', '#c4e2ee', 8, 0, 4);
    x.fillStyle = '#f2c35a'; x.beginPath(); x.moveTo(24, 30); x.lineTo(w - 24, 30); x.lineTo(w / 2, h / 2 - 4); x.closePath(); x.fill(); x.beginPath(); x.moveTo(w / 2, h - 46); x.lineTo(w - 22, h - 18); x.lineTo(22, h - 18); x.closePath(); x.fill(); }, { ay: .5, border: 10 }),
  clock: () => art('clock', 120, 120, (x, w, h) => { x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, TAU); sh(x, '#e2553f', 5); x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 16, 0, TAU); sh(x, '#fffaf0', 4);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; x.fillStyle = INK; x.beginPath(); x.arc(w / 2 + Math.cos(a) * 34, h / 2 + Math.sin(a) * 34, 3, 0, TAU); x.fill(); } }, { ay: .5, border: 10 }),
  chest: () => art('chest', 170, 140, (x, w, h) => { const b = () => P2(x, () => x.roundRect(8, 54, w - 16, h - 54, 10)); shade(x, b, '#f07a8a', '#c9546a', 14, 0);
    const lid = () => P2(x, () => x.roundRect(0, 30, w, 34, 10)); shade(x, lid, '#ff95a3', '#d8687a', 0, -8);
    x.beginPath(); x.rect(w / 2 - 12, 30, 24, h - 30); sh(x, '#ffd23f', 4);
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 26, 22, 26, 14, s * .5, 0, TAU); sh(x, '#ffd23f', 4); } }, { border: 12 }),
  sprout: () => art('sprout', 80, 90, (x, w, h) => { x.strokeStyle = '#3e9a34'; x.lineWidth = 8; x.beginPath(); x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 - 6, h / 2, w / 2, 26); x.stroke(); x.lineWidth = 4; x.strokeStyle = INK;
    for (const s of [-1, 1]) { const lf = () => P2(x, () => { x.moveTo(w / 2, 34); x.quadraticCurveTo(w / 2 + s * 40, 0, w / 2 + s * 38, 30); x.quadraticCurveTo(w / 2 + s * 20, 46, w / 2, 34); x.closePath(); }); shade(x, lf, '#7cd15a', '#4fa83c', 0, 6, 4); } }, { border: 9 }),
  ring: () => art('ring', 80, 90, (x, w, h) => { x.lineWidth = 16; x.strokeStyle = INK; x.beginPath(); x.arc(w / 2, h - 34, 28, 0, TAU); x.stroke(); x.lineWidth = 10; x.strokeStyle = GOLD; x.stroke();
    x.beginPath(); x.moveTo(w / 2 - 16, h - 62); x.lineTo(w / 2, h - 88); x.lineTo(w / 2 + 16, h - 62); x.closePath(); sh(x, '#8fd0ff', 4); }, { ay: .5, border: 10 }),
  plate: () => art('plate', 130, 40, (x, w, h) => { const p = () => P2(x, () => x.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 4, 0, 0, TAU)); shade(x, p, '#fffaf0', '#e2d6bf', 0, -6, 4); x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 - 22, h / 2 - 10, 0, 0, TAU); x.strokeStyle = '#d9cbb0'; x.lineWidth = 3; x.stroke(); }, { ay: .5, border: 9 }),
  window: () => art('window', 360, 460, (x, w, h) => { const fr = () => P2(x, () => { x.moveTo(0, h); x.lineTo(0, w / 2); x.arc(w / 2, w / 2, w / 2, Math.PI, 0); x.lineTo(w, h); x.closePath(); }); shade(x, fr, '#8a5a3a', '#6a4028', 0, 12);
    const gl = x.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, '#152048'); gl.addColorStop(1, '#2f3f7a'); x.beginPath(); x.moveTo(24, h - 20); x.lineTo(24, w / 2); x.arc(w / 2, w / 2, w / 2 - 24, Math.PI, 0); x.lineTo(w - 24, h - 20); x.closePath(); x.fillStyle = gl; x.fill();
    const R = mulberry(9); for (let k = 0; k < 26; k++) { x.fillStyle = `rgba(255,240,190,${.4 + R() * .5})`; x.beginPath(); x.arc(30 + R() * (w - 60), 40 + R() * (h - 90), 1.5 + R() * 2.2, 0, TAU); x.fill(); }
    x.beginPath(); x.arc(w * .68, 150, 38, 0, TAU); x.fillStyle = '#fff1b8'; x.fill(); x.beginPath(); x.arc(w * .68 + 16, 140, 34, 0, TAU); x.fillStyle = '#1b2754'; x.fill();
    x.strokeStyle = '#6a4028'; x.lineWidth = 12; x.beginPath(); x.moveTo(w / 2, 26); x.lineTo(w / 2, h - 20); x.moveTo(24, h * .55); x.lineTo(w - 24, h * .55); x.stroke(); }),
});
function holdBook(Fg, a = 1.0) { return gg => { const hx = -Fg.sh[0] - Math.sin(a) * Fg.len, hy = Fg.sh[1] + Math.cos(a) * Fg.len; put(gg, ARTS.bookOpen(), hx + 30, hy - 10, 1.0, { rot: -.15, shadow: false }); }; }
function bookStack(g, x, y, n, u, seed = 0) {   // a growing pile of books (each pops in)
  const C = ['#c94f3d', '#3f82c9', '#3a9a68', '#d99a2b', '#8b62c4', '#2f9aa0'];
  for (let k = 0; k < n; k++) { const ku = K.clamp(u * n - k); if (ku <= 0) break; put(g, ARTS.bookFlat(C[(k + seed) % 6]), x + Math.sin(k * 2.3 + seed) * 10, y - k * 28 - (1 - K.back(ku, 2)) * 60, .9, { alpha: Math.min(1, ku * 3), blur: 4, sy: 3 }); }
}
// lantern carried in hand k (side) at arm angle a
function lanternAt(g, Fg, x, y, s, side, a, t, flip = false) {
  const hx = x + (flip ? -1 : 1) * (side * Fg.sh[0] + side * Math.sin(a) * Fg.len) * s, hy = y + (Fg.sh[1] + Math.cos(a) * Fg.len) * s;
  rays(g, hx, hy + 60, 150, .9 + .1 * Math.sin(t * 6), t, '255,214,110'); put(g, ARTS.lantern(), hx, hy - 8, 1, { rot: Math.sin(t * 2) * .08 });
}
function sparkle(g, x, y, r, a, t, n = 6) {   // little gold sparkles around a point
  if (a <= .01) return; for (let k = 0; k < n; k++) { const ph = (t * .8 + k / n) % 1, an = k / n * TAU + t * .5; putA(g, am('star1', () => A.star(.012, '#ffe35a')), x + Math.cos(an) * r * (.6 + ph * .5), y + Math.sin(an) * r * .7 * (.6 + ph * .5), .45 * Math.sin(ph * Math.PI) * a, { shadow: false }); }
}
function cross(g, x, y, s, u) { stamp(g, x, y, u, false, 34 * s); }
const REFS = { family: 'Fredoka', weight: 700, size: 28, min: 18, color: '#9a6a3a', align: 'center', valign: 'middle' };
// a hanging quote board: quote (+ keyword colours) + ref line
function quote(g, lt, t0, id, q, ref, x, y, w, h, kws, o = {}) {
  return hang(g, lt, t0, x, y, w, h, yy => { board(g, x, yy, w, h, o.fill || '#fffaf0');
    if (o.head) blk(g, id + 'h', o.head, { x: x + 40, y: yy + 14, w: w - 80, h: 44 }, { ...BODY, weight: 700, size: 32, min: 20, color: '#9a6a3a', align: 'center', valign: 'middle' });
    const top = o.head ? 56 : 16;
    if (q) blk(g, id, q, { x: x + 40, y: yy + top, w: w - 80, h: h - top - (ref ? 62 : 20) }, { ...BODY, size: o.size || 44, min: 24, align: 'center', valign: 'middle', paint: kws ? kwPaint(kws, BROWN, RED) : undefined });
    if (ref) blk(g, id + 'r', ref, { x: x + 40, y: yy + h - 56, w: w - 80, h: 40 }, REFS);
    if (o.after) o.after(yy);
  }, o);
}

// ================================================================ PART 2 — scene 1: hook / thumbnail
function p2hook(g, c) {
  const { lt, t } = c, s = c.s, w = k => wt(c, ...k);
  const T = { y1: w(['yang', 1, 3.2]), mem: w(['memilih', 0, 3.5]), cal: w(['calon', 0, 5.6]), jom: w(['jomblo', 1, 6.7]), dan: w(['dan', 0, 7.8]), sem: w(['semua', 0, 9.1]), ber: w(['berpasang-pasangan', 0, 10.4]), ini: w(['ini', 0, 12.0]), jaw: w(['jawab', 0, 13.2]), dal: w(['dalil', 0, 13.7]) };
  spread(g, 'night'); roomTop(g);
  hang(g, lt, -1, 860, 640, 120, 120, yy => { const m = am('moon', () => A.moon(.03)); g.drawImage(m.c, 860, yy, 120, 120); }, { dir: -1 });
  decorBack(g, 'night', lt, -1, { skip: [3] });
  // the light where her thread disappears (frame 0): the thread from her hand runs right and fades into the glow
  const glow = out(lt, T.y1 - .2, .6);
  if (glow > .01) { rays(g, 870, 1010, 330, glow, t, '255,236,170'); const Wg = figure('w', 'purple'), hx = handAt(Wg, 300, 1290, 1.05, 1, 1.5);
    g.save(); g.globalAlpha *= glow; thread(g, [hx, [480, hx[1] + 60 + Math.sin(t * 2) * 8], [650, hx[1] - 10], [800, hx[1] + 30 + Math.sin(t * 2 + 1) * 8]], 1); g.restore();
    const b = g.createRadialGradient(840, hx[1] + 30, 0, 840, hx[1] + 30, 140); b.addColorStop(0, `rgba(255,246,214,${.95 * glow})`); b.addColorStop(1, 'rgba(255,246,214,0)'); g.fillStyle = b; g.fillRect(700, hx[1] - 110, 280, 280);
    sparkle(g, 860, hx[1] + 20, 120, glow, t); }
  // she stands with a lantern (left hand), the other hand holding the thread → then lowered
  const Wg = figure('w', 'purple'), aR = K.lerp(1.5, .2, K.ss(K.seg(lt, T.y1 - .2, T.y1 + .4)));
  fig(g, Wg, 300, 1290, 1.05, { aL: 1.05, aR, bob: Math.sin(t * 2.2) * 2 }); lanternAt(g, Wg, 300, 1290 - Math.sin(t * 2.2) * 2, 1.05, -1, 1.05, t);
  // the man alone on a bench, with an empty dotted "calon" next to him
  const bu = pop(lt, T.mem - .4, .5);
  if (lt > T.mem - .4) { fig(g, figure('m', 'teal'), 700, 1300, .95, { u: bu, bob: Math.sin(t * 2) * 1.5, aL: .25, aR: .3 }); put(g, ARTS.bench(), 760, 1296, 1, { u: bu }); }
  const du = pop(lt, T.cal - .2, .5); if (du > .01) { g.save(); g.globalAlpha *= .9 * du * out(lt, T.dan - .2, .4); put(g, ARTS.dotted(), 900, 1290, .9, { shadow: false }); g.restore(); }
  bubble(g, 'qj', '?', 820, 760, 110, 110, [890, 930], pop(lt, T.jom - .1, .4) * out(lt, T.dan - .2, .3), { size: 72 });
  // "semua diciptakan berpasang-pasangan?" — pairs pop: sun & moon, two birds, two fish
  const pr = env(lt, T.dan - .1, T.ini, .3, .4);
  if (pr > .01) { sunBob(g, 250, 640, .55 * pr, t, pr);
    for (let k = 0; k < 2; k++) { const ph = (lt - T.sem) * .25 + k * .12; put(g, ARTS.bird(), K.lerp(160, 920, (ph % 1 + 1) % 1), 760 + k * 50 + Math.sin(t * 4 + k) * 10, 1.1 * pr, { flip: false }); }
    for (let k = 0; k < 2; k++) put(g, ARTS.heart(k ? '#ff8fb1' : '#e8413a'), 500 + k * 80, 980 + Math.sin(t * 3 + k) * 8, .7 * pop(lt, T.ber - .2 + k * .15, .4) * pr); }
  decorFront(g, 'night', lt);
  // thumbnail title (frame 0) + sub board → exits; three question tags drop
  titleBoard(g, lt, -1, 'h', s.headline, s.headline2, [{ words: ['WAFAT'], col: RED }, { words: ['JODOH'], col: '#2f8f5a' }], { exit: T.y1 - .4,
    after: yy => hang(g, lt, -1, 140, yy + 318, 800, 76, y2 => { board(g, 140, y2, 800, 76, '#ffd84a', 34); blk(g, 'sub', s.sub, { x: 168, y: y2 + 12, w: 744, h: 52 }, { ...BODY, weight: 700, size: 34, min: 22, align: 'center', valign: 'middle' }); }, { top: yy + 290 }) });
  const Q = [['1', 'WAFAT SEBELUM MENIKAH?', T.y1 - .2], ['2', 'JOMBLO SEUMUR HIDUP?', T.mem + .2], ['3', 'PASTI BERPASANGAN?', T.dan]];
  Q.forEach(([n, q, t0], k) => { const y = 236 + k * 88, hl = K.ss(K.seg(lt, T.ini + k * .12, T.ini + .4 + k * .12));
    tag(g, lt, t0, 'q' + k, n + '. ' + q, 540, y, { size: 42, maxW: 860, top: k ? y - 12 : 0, fill: K.mix('#fffaf0', '#ffe9a8', hl), dir: k % 2 ? 1 : -1,
      paint: kwPaint([{ words: [n], col: RED }], BROWN, RED) }); });
  // "Ini part dua, kita jawab pakai dalil" → PART 2 stamp + the book of dalil opens between them
  const pu = pop(lt, T.ini - .1, .5);
  if (pu > .01) { g.save(); g.translate(540, 570); g.rotate(-.06); g.scale(pu, pu); g.translate(-540, -570); board(g, 380, 512, 320, 116, RED, 26);
    blk(g, 'p2', 'PART 2', { x: 400, y: 522, w: 280, h: 96 }, { ...TITLE, size: 84, min: 40, align: 'center', valign: 'middle', color: '#fffaf0' }); g.restore(); }
  const bk = pop(lt, T.jaw - .2, .6); if (bk > .01) { rays(g, 520, 900, 360, bk, t); put(g, ARTS.bigBook(), 520, 980, .5 * bk, { sa: .35 }); const du = pop(lt, T.dal - .3, .45); if (du > .01) { g.save(); g.translate(520, 720); g.rotate(.05); g.scale(du, du); g.translate(-520, -720); board(g, 420, 684, 200, 72, '#fff3d6', 18);
    blk(g, 'dl', 'DALIL', { x: 430, y: 690, w: 180, h: 60 }, { ...TITLE, size: 48, min: 24, align: 'center', valign: 'middle', color: '#7a3f1a', alpha: du > .8 ? 1 : 0 }); g.restore(); } }
}

// ================================================================ scene 2: Maryam — mihrab → "hidupmu tidak kurang" → taman
function maryam(g, c) {
  const w = k => wt(c, ...k);
  const T = { ibu: w(['ibunda', 0, 1.0]), tid: w(['tidak', 0, 2.5]), alq: w(['al-quran', 0, 4.5]), dip: w(['dipilih', 0, 6.0]), sel: w(['seluruh', 0, 7.8]), tm: w(['tidak', 1, 9.6]), kur: w(['kurang', 0, 12.0]),
    tak: w(['takdirmu', 0, 12.9]), len: w(['lengkap', 0, 13.7]), ras: w(['rasulullah', 0, 14.8]), sur: w(['surga', 0, 18.5]), mbj: w(['membujang', 0, 19.3]), par: w(['para', 0, 20.4]), ter: w(['termasuk', 0, 22.1]), waf: w(['wafat', 0, 23.1]),
    kal: w(['kalau', 0, 25.2]), all: w(['allah', 1, 27.5]), lup: w(['lupa', 0, 28.1]), dis: w(['disimpan', 0, 29.3]), bai: w(['baik', 0, 31.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => maryamMihrab(g, c, lt, T) },
    { t0: T.tm - .2, draw: (g, c, lt) => maryamWhole(g, c, lt, T) },
    { t0: T.ras - .2, draw: (g, c, lt) => maryamGarden(g, c, lt, T) },
  ]);
}
function maryamMihrab(g, c, lt, T) {
  const t = c.t, s = c.s, lit = K.ss(K.seg(lt, T.dip - .4, T.dip + .8));
  spread(g, 'mihrab'); roomTop(g);
  // a carpet floor band, the mihrab niche standing up, a hanging kandil glowing inside
  rays(g, 540, 900, 520, .35 + .65 * lit, t, '255,226,140');
  put(g, ARTS.mihrab(), 540, 1262, 1, { u: pop(lt, -1), sa: .35 });
  const ky = 760 + Math.sin(t * 1.6) * 6; g.save(); g.strokeStyle = 'rgba(58,42,36,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(540, 650); g.lineTo(540, ky); g.stroke(); g.restore();
  rays(g, 540, ky + 70, 170, .8, t, '255,214,110'); put(g, ARTS.kandil(), 540, ky, 1.1, { rot: Math.sin(t * 1.6) * .05 });
  put(g, ARTS.mat(), 540, 1252, .9, { sy: 3 });
  // "seluruh alam": stars pop all around the niche
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + .3, u = pop(lt, T.sel - .3 + k * .05, .4); if (u > .01) putA(g, am('star' + (k % 2), () => A.star(.012, k % 2 ? '#ffe35a' : '#fff3b0')), 540 + Math.cos(a) * 400, 940 + Math.sin(a) * 300, .8 * u * (1 + .15 * Math.sin(t * 3 + k)), { shadow: false }); }
  // tags: MARYAM · ibunda Nabi Isa → tidak pernah menikah (no figure of Maryam is drawn: her niche stands for her)
  tag(g, lt, .05, 'my', 'MARYAM, ibunda Nabi Isa', 540, 236, { size: 40, fill: '#fff3d6', color: '#5a2f12', exit: T.alq - .5 });
  tag(g, lt, T.tid - .2, 'tp', 'tidak pernah menikah', 540, 340, { size: 36, fill: '#efe6ff', top: 300, exit: T.alq - .5, dir: -1 });
  // the ayah board: QS. Ali 'Imran: 42
  hang(g, lt, T.alq - .2, 90, 214, 900, 380, yy => { board(g, 90, yy, 900, 380, '#fffaf0');
    blk(g, 'ar', s.arabic, { x: 130, y: yy + 18, w: 820, h: 140 }, { family: 'Amiri', weight: 700, size: 58, min: 30, lh: 1.5, color: '#5a2f12', align: 'center', valign: 'middle' });
    blk(g, 'tr', '“' + s.translation + '.”', { x: 130, y: yy + 166, w: 820, h: 140 }, { ...BODY, size: 46, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['SELURUH', 'ALAM'], col: '#7a3fc4' }], BROWN, RED) });
    blk(g, 'trr', s.ref, { x: 130, y: yy + 316, w: 820, h: 44 }, REFS); }, { dir: -1 });
  decorFront(g, 'mihrab', lt);
}
function maryamWhole(g, c, lt, T) {
  const t = c.t;
  spread(g, 'day'); roomTop(g);
  hangCloud(g, lt, -1, 190, 560, .7, 3, '#ffffff', 1);
  decorBack(g, 'day', lt, -1, { skip: [2] });
  // the circle of a life: four paper wedges fly in (ilmu, ibadah, kebaikan, keluarga & sahabat); the last snaps in on "lengkap"
  const cx = 660, cy = 880, R = 190, IC = [ARTS.bookFlat('#3f82c9'), ARTS.heart('#e8413a'), am('fl31', () => A.flower(.04, '#ffd23f', 31)), ARTS.house()];
  const COL = ['#8fd0ff', '#ffb3a8', '#ffe28a', '#b9e29e'], tin = [T.tm + .2, T.tm + .7, T.kur - .2, T.len - .3];
  const full = pop(lt, T.len - .1, .5);
  if (full > .01) { rays(g, cx, cy, 330, Math.min(1, full), t); }
  for (let k = 0; k < 4; k++) { const u = K.eo(K.seg(lt, tin[k], tin[k] + .6)); if (u <= 0) continue; const a0 = -Math.PI / 2 + k * Math.PI / 2, am2 = a0 + Math.PI / 4, off = (1 - u) * 420 + (k === 3 && lt < T.len - .3 ? 30 : 0);
    const ox = cx + Math.cos(am2) * off, oy = cy + Math.sin(am2) * off;
    g.save(); g.translate(ox, oy); g.rotate((1 - u) * (k % 2 ? 1 : -1)); g.translate(-cx, -cy);
    const p = new Path2D(); p.moveTo(cx, cy); p.arc(cx, cy, R, a0 + .02, a0 + Math.PI / 2 - .02); p.closePath();
    g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 8; g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 18; g.stroke(p); g.restore();
    g.fillStyle = COL[k]; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 4.5; g.stroke(p);
    const it = IC[k], ix = cx + Math.cos(am2) * R * .55, iy = cy + Math.sin(am2) * R * .55; if (it.w > 5) put(g, it, ix, iy + 18, k === 3 ? .38 : .75, { shadow: false }); else putA(g, it, ix, iy + 30, 1.2, { shadow: false });
    g.restore(); }
  stamp(g, cx + 170, cy - 160, full, true, 40);
  // she points at it; on "kurang" she hesitates (hand to chest), on "lengkap" both hands up
  const Wg = figure('w', 'green'), pt = env(lt, T.tm + .1, T.kur - .2, .4, .3), hes = env(lt, T.kur - .2, T.len - .1, .3, .3), joy = K.ss(K.seg(lt, T.len - .1, T.len + .4));
  fig(g, Wg, 260, 1290, 1.02, { aR: K.lerp(K.lerp(.15, 1.75, pt), -.6, hes), aL: K.lerp(.12, 2.5, joy), bob: Math.sin(t * 2.2) * 2 + joy * Math.abs(Math.sin(t * 6)) * 6 });
  if (joy > .01) sparkle(g, 260, 880, 130, joy, t);
  decorFront(g, 'day', lt, -1, { skip: [0] });
  titleBoard(g, lt, T.tm - .2, 'tk', 'BUKAN BERARTI HIDUPMU KURANG', null, [{ words: ['KURANG'], col: RED }], { y: 214, h: 140, w: 900, x: 90, size: 60 });
  tag(g, lt, T.tak - .2, 'ln', 'takdirmu tidak kurang lengkap', 540, 390, { size: 34, fill: '#eefbe8', top: 354, dir: -1 });
}
function maryamGarden(g, c, lt, T) {
  const t = c.t, grow = K.eo(K.seg(lt, T.sur - .4, T.mbj + .8));
  spread(g, 'garden'); roomTop(g);
  rays(g, 540, 300, 700, .6 + .4 * grow, t, '255,236,170');
  hangCloud(g, lt, -1, 200, 560, .75, 3, '#ffffff', 1); hangCloud(g, lt, -1, 880, 520, .65, 5, '#ffffff', -1);
  decorBack(g, 'garden', lt, -1, { skip: [2, 3] });
  // the gate of the garden, light pouring out of it
  rays(g, 540, 920, 520, .7 + .3 * grow, t, '255,236,170');
  put(g, am('gate', () => art('gate', 440, 640, (x, w, h) => { const arch = i => P2(x, () => { x.moveTo(i, h); x.lineTo(i, 260); x.arc(w / 2, 260, w / 2 - i, Math.PI, 0); x.lineTo(w - i, h); x.closePath(); });
    shade(x, () => arch(0), '#9fd07f', '#6cb04f', 0, 18); const gl = x.createRadialGradient(w / 2, h * .55, 10, w / 2, h * .55, h * .6); gl.addColorStop(0, '#fffbe6'); gl.addColorStop(1, '#ffe08a'); arch(48); x.fillStyle = gl; x.fill(); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    for (let k = 0; k < 14; k++) { const a = Math.PI + k / 13 * Math.PI, r = w / 2 - 24; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, 260 + Math.sin(a) * r, 13, 0, TAU); sh(x, ['#ff8fb1', '#ffd23f', '#ffffff'][k % 3], 3.5); } })), 540, 1250, .78 * pop(lt, -1), { sa: .3 });
  // the river of the garden + golden-fruit trees rising on "surga"
  card(g, am('wvg', () => A.waveStrip(.56, .05, '#9fd9ef', '#5fb3d8', 5)), 540, BK.gut + 70, 1, 1, Math.sin(t * 1.5) * .006);
  for (let k = 0; k < 4; k++) { const x = [140, 300, 780, 940][k], tu = K.eo(K.seg(lt, T.sur - .3 + k * .15, T.sur + .9 + k * .15)); if (tu > .01) { card(g, am('gt' + k, () => A.lolliTree(.15 + (k % 2) * .03, '#7cc85a', '#4f9e3c', 20 + k)), x, BK.gut + 20, 1, tu);
    for (let j = 0; j < 3; j++) { const fu = pop(lt, T.mbj + k * .1 + j * .12, .4); if (fu > .01) put(g, ARTS.heart('#ffd23f'), x - 40 + j * 40, BK.gut - 250 - (j % 2) * 40 + (k % 2) * 10, .5 * fu); } } }
  // she walks in with her lantern (wafat sebelum menikah) toward the light; then a gift chest appears: "disimpan"
  const wu = K.seg(lt, T.ter - .6, T.lup), wx = K.lerp(120, 470, K.ss(wu)), walking = wu > 0 && wu < 1, up = K.ss(K.seg(lt, T.lup, T.lup + .5));
  if (lt > T.ter - .8) { const Wg = figure('w', 'purple'), wk = walking ? walk((lt - T.ter) * 6, .8) : { bob: Math.sin(t * 2) * 2 }, aL = K.lerp(1.05, 2.4, up);
    fig(g, Wg, wx, 1292, 1.0, { ...wk, aL, aR: K.lerp(walking ? wk.aR : .2, 2.4, up), alpha: K.ss(K.seg(lt, T.ter - .8, T.ter - .3)) }); if (up < .5) lanternAt(g, Wg, wx, 1292 - (wk.bob || 0), 1.0, -1, aL, t); }
  const ch = pop(lt, T.dis - .2, .5); if (ch > .01) { rays(g, 800, 1180, 280, ch, t); put(g, ARTS.chest(), 800, 1290, 1.1 * ch); for (let k = 0; k < 3; k++) put(g, ARTS.heart('#e8413a'), 760 + k * 40, 1120 - k % 2 * 20 - Math.abs(Math.sin(t * 2 + k)) * 20, .45 * ch); sparkle(g, 800, 1170, 140, ch, t); }
  decorFront(g, 'garden', lt, -1, { skip: [0] });
  // boards: the hadith, the scholars' note, then "Allah tidak lupa"
  quote(g, lt, T.ras - .1, 'hd', '“Tidak ada di surga orang yang membujang.”', 'HR. Muslim 2834', 90, 214, 900, 210, [{ words: ['MEMBUJANG'], col: RED }], { exit: T.kal - .5, size: 48 });
  tag(g, lt, T.ter - .2, 'ul', 'termasuk yang wafat sebelum menikah', 540, 460, { size: 34, fill: '#fff9e0', top: 424, exit: T.kal - .5, dir: -1 });
  titleBoard(g, lt, T.kal, 'tl', 'JODOHMU TIDAK DATANG DI DUNIA?', null, [{ words: ['DUNIA?', 'DUNIA'], col: '#7a3fc4' }], { y: 214, h: 140, w: 900, x: 90, size: 56, exit: T.all - .5 });
  titleBoard(g, lt, T.all - .3, 'al', 'ALLAH TIDAK LUPA', null, [{ words: ['LUPA'], col: '#2f8f5a' }], { y: 214, h: 140, w: 820, x: 130, size: 80 });
  tag(g, lt, T.dis - .2, 'ds', 'disimpan di tempat yang jauh lebih baik', 540, 390, { size: 34, fill: '#fff3d6', top: 354, dir: -1 });
}

// ================================================================ scene 3: Imam Nawawi — study → queue → hadith → three men → meaning → legacy
function nawawi(g, c) {
  const w = k => wt(c, ...k);
  const T = { kit: w(['kitab', 0, 1.1]), riy: w(['riyadhus', 0, 3.3]), pen: w(['penulisnya', 0, 4.8]), waf: w(['wafat', 0, 7.0]), emp: w(['empat', 0, 8.7]), tid: w(['tidak', 0, 10.7]), hid: w(['hidupnya', 0, 12.1]), ilm: w(['ilmu', 0, 13.1]),
    lal: w(['lalu', 0, 14.0]), ses: w(['seseorang', 0, 15.1]), jom: w(['jomblo', 0, 16.8]), mng: w(['menunggunya', 0, 17.5]), tdk: w(['tidak', 1, 18.5]), tak: w(['takdir', 0, 19.4]), ant: w(['antrean', 0, 20.9]), dih: w(['dihukum', 0, 22.8]), pil: w(['pilihan', 0, 24.3]),
    allah: w(['allah', 0, 25.4]), sia: w(['siapa', 0, 26.3]), sia2: w(['siapa', 1, 27.9]), sia3: w(['siapa', 2, 29.1]), tapi: w(['tapi', 0, 30.1]), nik: w(['nikah', 0, 33.6]), had: w(['hadis', 0, 38.4]), ada: w(['ada', 3, 39.2]), lih: w(['lihat', 0, 40.3]), buk: w(['bukhari', 0, 41.9]),
    ada3: w(['ada', 4, 43.7]), tiga: w(['tiga', 0, 43.9]), sal: w(['salah', 0, 46.6]), bsp: w(['bersumpah', 0, 47.3]), lal2: w(['lalu', 1, 48.9]), mbc: w(['membenci', 0, 51.1]), kat: w(['kata', 0, 54.5]), mbc2: w(['membenci', 1, 55.5]),
    ima2: w(['imam', 1, 56.9]), dim: w(['dimaksud', 0, 59.5]), mer: w(['meremehkan', 0, 61.0]), sep: w(['seperti', 1, 63.0]), nga: w(['ngapain', 0, 64.7]), ket: w(['ketinggalan', 0, 66.6]), car: w(['caraku', 0, 67.7]), itu: w(['itu', 1, 69.3]), dia: w(['diancam', 0, 69.6]),
    b2: w(['bukan', 3, 70.6]), bel: w(['belum', 0, 71.3]), b3: w(['bukan', 4, 72.6]), als: w(['alasan', 0, 74.9]), ima3: w(['imam', 2, 76.3]), dal: w(['dalam', 1, 78.8]), mnl: w(['menulis', 0, 80.3]), dnj: w(['dianjurkan', 0, 82.0]), bagi2: w(['bagi', 1, 85.5]), ibd: w(['ibadah', 0, 88.3]),
    lbh: w(['lebih', 3, 90.1]), tuj: w(['tujuh', 0, 90.6]), kk: w(['kitab-kitabnya', 0, 92.3]), dib: w(['dibaca', 0, 93.9]), mas: w(['masjid', 0, 95.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => nwStudy(g, c, lt, T, false) },
    { t0: T.lal - .2, draw: (g, c, lt) => nwQueue(g, c, lt, T) },
    { t0: T.tapi - .2, draw: (g, c, lt) => nwHadith(g, c, lt, T) },
    { t0: T.ada3 - .2, draw: (g, c, lt) => nwThree(g, c, lt, T) },
    { t0: T.ima2 - .3, draw: (g, c, lt) => nwMeaning(g, c, lt, T) },
    { t0: T.ima3 - .3, draw: (g, c, lt) => nwStudy(g, c, lt, T, true) },
    { t0: T.lbh - .3, draw: (g, c, lt) => nwLegacy(g, c, lt, T) },
  ]);
}
// the scholar's room at night: window with the moon, desk, oil lamp, piles of books; he writes
function nwStudy(g, c, lt, T, late) {
  const t = c.t;
  spread(g, 'study'); roomTop(g);
  put(g, ARTS.window(), 760, 1060, 1, { sa: .35 });
  // shelves of books on the left wall
  for (let r = 0; r < 3; r++) { g.save(); g.fillStyle = '#7a4a2a'; g.fillRect(90, 700 + r * 150, 300, 16); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(90, 700 + r * 150, 300, 16); g.restore();
    for (let k = 0; k < 7; k++) { const col = ['#c94f3d', '#3f82c9', '#3a9a68', '#d99a2b', '#8b62c4', '#2f9aa0', '#9a3d2e'][(k + r * 3) % 7], bh = 90 + K.hash(k + r * 9) * 34; g.fillStyle = col; g.fillRect(104 + k * 40, 700 + r * 150 - bh, 32, bh); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(104 + k * 40, 700 + r * 150 - bh, 32, bh); g.fillStyle = 'rgba(255,230,150,.85)'; g.fillRect(108 + k * 40, 700 + r * 150 - bh + 16, 24, 6); } }
  const fx = late ? 560 : 560, fy = 1286, write = Math.sin(t * 9);
  const Sg = scholar('olive'), on = late ? 1 : pop(lt, T.pen - .3, .5);
  if (on > .01) fig(g, Sg, fx, fy, 1.05, { u: on, aR: .95 + write * .08, aL: .6, lean: .06, bob: Math.sin(t * 1.6) * 1.5 });
  put(g, ARTS.desk(), fx, 1300, 1.05, { sa: .35 });
  put(g, ARTS.bookOpen(), fx + 30, 1170, 1.05, { shadow: false });
  if (on > .01) put(g, ARTS.quill(), handAt(Sg, fx, fy, 1.05, 1, .95)[0] - 10, 1172 + write * 3, .55, { rot: .5 });
  rays(g, fx - 130, 1110, 220, .9, t, '255,214,110'); put(g, ARTS.lantern(), fx - 130, 1100, 1, { rot: 0 });
  // books pile up on both sides on "hidupnya habis untuk ilmu" (late: already piled)
  const pile = late ? 1 : K.seg(lt, T.hid - .3, T.ilm + .8);
  bookStack(g, fx - 290, 1300, 9, pile, 1); bookStack(g, fx + 300, 1300, 11, pile, 3);
  if (!late) {
    // the two famous books (covers hang first)
    for (let k = 0; k < 2; k++) { const bx = [110, 560][k], t0 = [T.kit - .3, T.riy - .3][k], ttl = ["ARBA'IN NAWAWI", 'RIYADHUS SHALIHIN'][k], col = ['#2f7f5a', '#9a3d2e'][k];
      hang(g, lt, t0, bx, 280, 410, 230, yy => { board(g, bx, yy, 410, 230, col, 18); g.save(); g.strokeStyle = 'rgba(255,214,110,.9)'; g.lineWidth = 4; g.strokeRect(bx + 20, yy + 18, 370, 194); g.restore();
        blk(g, 'bk' + k, ttl, { x: bx + 40, y: yy + 30, w: 330, h: 170 }, { ...TITLE, size: 58, min: 28, align: 'center', valign: 'middle', color: '#ffe9b0' }); }, { exit: T.pen - .4, dir: k ? 1 : -1 }); }
    hang(g, lt, T.pen - .2, 230, 214, 620, 170, yy => { board(g, 230, yy, 620, 170);
      blk(g, 'nm', 'IMAM NAWAWI', { x: 260, y: yy + 14, w: 560, h: 92 }, { ...TITLE, size: 78, min: 40, align: 'center', valign: 'middle', color: '#5a3417' });
      blk(g, 'nmy', '631–676 H', { x: 260, y: yy + 106, w: 560, h: 44 }, { ...BODY, weight: 700, size: 34, min: 20, align: 'center', valign: 'middle', color: '#9a6a3a' }); });
    hang(g, lt, T.waf - .2, 320, 420, 440, 130, yy => { board(g, 320, yy, 440, 130, '#fff3d6');
      const n = Math.round(45 * K.eo(K.seg(lt, T.waf, T.emp + .6)));
      blk(g, 'ag', 'wafat ± ' + n + ' tahun', { x: 340, y: yy + 14, w: 400, h: 100 }, { ...TITLE, size: 56, min: 30, align: 'center', valign: 'middle', color: RED }); }, { top: 384, exit: T.hid - .3 });
    tag(g, lt, T.tid - .2, 'tn', 'tidak pernah menikah', 540, 590, { size: 36, fill: '#efe6ff', top: 550, exit: T.hid - .3, dir: -1 });
    tag(g, lt, T.hid - .1, 'hi', 'hidupnya habis untuk ilmu', 540, 420, { size: 38, fill: '#eefbe8', top: 384 });
  } else {
    tag(g, lt, T.ima3, 'ts', 'beliau tidak meremehkan sunnah', 540, 236, { size: 38, fill: '#eefbe8', exit: T.dal - .4 });
    quote(g, lt, T.dal - .2, 'mh', '', 'Minhaj ath-Thalibin · Kitab an-Nikah', 90, 214, 900, 420, null, { head: 'Imam Nawawi menulis:', after: yy => {
      blk(g, 'm1', 'Menikah dianjurkan bagi yang membutuhkannya dan mampu.', { x: 130, y: yy + 70, w: 820, h: 140 }, { ...BODY, size: 42, min: 24, align: 'center', valign: 'middle', alpha: K.ss(K.seg(lt, T.dnj - .6, T.dnj - .2)), paint: kwPaint([{ words: ['DIANJURKAN'], col: GREEN }], BROWN, GREEN) });
      blk(g, 'm2', 'Yang tidak membutuhkan: menyibukkan diri dengan ibadah lebih utama.', { x: 130, y: yy + 214, w: 820, h: 140 }, { ...BODY, size: 42, min: 24, align: 'center', valign: 'middle', alpha: K.ss(K.seg(lt, T.bagi2 - .4, T.bagi2)), paint: kwPaint([{ words: ['IBADAH'], col: '#7a3fc4' }], BROWN, RED) }); } });
  }
  decorFront(g, 'study', lt);
}
// "apakah ada yang ikut jomblo karena menunggunya?" — a queue that snaps
function nwQueue(g, c, lt, T) {
  const t = c.t;
  spread(g, 'day'); roomTop(g);
  hangCloud(g, lt, -1, 180, 520, .7, 3, '#ffffff', 1); hangCloud(g, lt, -1, 900, 470, .6, 5, '#ffffff', -1);
  decorBack(g, 'day', lt, -1, { skip: [2, 3] });
  // the decree book above (on "Allah sudah tahu")
  const bk = pop(lt, T.allah - .2, .6); if (bk > .01) { rays(g, 540, 560, 340, bk, t); put(g, ARTS.bigBook(), 540, 640, .42 * bk, { sa: .3 }); }
  // stanchions + red rope; snap on "takdir"
  const snap = lt > T.tak + .1, fall = K.eo(K.seg(lt, T.tak + .1, T.tak + .9)), gone = out(lt, T.dih, .5), PX = [160, 420, 680, 940];
  if (gone > .01) { g.save(); g.globalAlpha *= gone;
    PX.forEach((x, k) => put(g, ARTS.stanchion(), x, 1300, 1, { rot: (k % 2 ? 1 : -1) * fall * 1.2, sy: 3 }));
    for (let k = 0; k < 3; k++) { const a = [PX[k], 1130], b = [PX[k + 1], 1130]; if (!snap) thread(g, [a, [(a[0] + b[0]) / 2, 1180 + Math.sin(t * 2 + k) * 4], b], 1, 8);
      else { thread(g, [a, [a[0] + 50, 1150 + fall * 110]], 1, 8); thread(g, [b, [b[0] - 50, 1150 + fall * 110]], 1, 8); } }
    g.restore(); }
  // the absent one (dotted) at the front; she waits behind, checking a clock → freed, walks to her own story
  const dot = 1 - K.ss(K.seg(lt, T.sia3 - .2, T.sia3 + .4));
  if (dot > .01) { g.save(); g.globalAlpha *= .9 * dot; put(g, ARTS.dotted(), 300, 1292, .95, { shadow: false }); g.restore(); }
  const Sg = scholar('olive'), su = 1 - dot; if (su > .01) { fig(g, Sg, 300, 1292, .95, { alpha: su, aL: 1.0, aR: .2, bob: Math.sin(t * 2) * 2, hold: holdBook(scholar('olive')) }); stamp(g, 390, 900, pop(lt, T.sia3 + .1, .35), true, 30); }
  const free = K.ss(K.seg(lt, T.dih - .2, T.pil + .4)), wx = K.lerp(620, 760, free), wk = free > 0 && free < 1 ? walk((lt - T.dih) * 7) : { bob: Math.sin(t * 2) * 2 };
  const worry = env(lt, T.ses - .3, T.tdk + .2, .3, .3);
  fig(g, figure('w', 'red'), wx, 1292, 1.0, { ...wk, aR: worry > .01 ? K.lerp(.15, 2.0, worry) : wk.aR, aL: wk.aL });
  if (worry > .01) { put(g, ARTS.clock(), handAt(figure('w', 'red'), wx, 1292, 1, 1, 2.0)[0] + 10, handAt(figure('w', 'red'), wx, 1292, 1, 1, 2.0)[1] - 40, .7 * worry); }
  bubble(g, 'qq', '?', 700, 760, 110, 110, [690, 930], pop(lt, T.ses, .4) * out(lt, T.tdk, .3), { size: 72 });
  stamp(g, 470, 1010, pop(lt, T.tdk - .05, .35) * out(lt, T.dih, .4), false, 46);
  // a man walks in for her; a new thread ties on "dengan siapa"
  const n = K.ss(K.seg(lt, T.sia - .4, T.sia2)), nx = K.lerp(1160, 900, n);
  if (n > 0) { const Ng = figure('m', 'blue'); fig(g, Ng, nx, 1296, 1.0, n < 1 ? walk((lt - T.sia) * 7) : { bob: Math.sin(t * 2 + 2) * 2, aL: .9 });
    const tu = K.seg(lt, T.sia2 - .3, T.sia2 + .5); if (tu > 0) { const a = handAt(figure('w', 'red'), wx, 1292, 1, 1, .9), b = handAt(Ng, nx, 1296, 1, -1, .9); thread(g, [a, [(a[0] + b[0]) / 2, a[1] + 40], b], tu); } }
  decorFront(g, 'day', lt, -1, { skip: [0] });
  tag(g, lt, T.lal - .1, 'iq', 'ada yang ikut jomblo karena menunggunya?', 540, 236, { size: 34, fill: '#fff3f3', exit: T.tak - .5 });
  titleBoard(g, lt, T.tak - .3, 'ta', 'TAKDIR BUKAN ANTREAN', null, [{ words: ['ANTREAN'], col: RED }], { y: 214, h: 140, w: 860, x: 110, size: 74 });
  tag(g, lt, T.dih - .3, 'dh', 'tak ada yang dihukum menunggu pilihan orang lain', 540, 390, { size: 30, fill: '#eef0f4', top: 354, exit: T.allah - .4, dir: -1 });
  tag(g, lt, T.allah - .1, 'at', 'Allah tahu siapa dengan siapa, dan siapa yang tidak', 540, 390, { size: 30, fill: '#fff3d6', top: 354, dir: -1 });
}
// "nikah adalah sunnahku…" (Ibnu Majah) — she worries; "lihat kisah lengkapnya" (Bukhari & Muslim)
function nwHadith(g, c, lt, T) {
  const t = c.t;
  spread(g, 'parch'); roomTop(g);
  decorBack(g, 'parch', lt, -1, { skip: [2, 3] });
  const worry = env(lt, T.nik - .2, T.lih + .3, .4, .5), look = K.ss(K.seg(lt, T.lih, T.lih + .6));
  const Wg = figure('w', 'red'), fx = 250;
  fig(g, Wg, fx, 1292, 1.0, { aL: K.lerp(K.lerp(.12, 2.75, worry), .2, look), aR: K.lerp(K.lerp(.12, 2.75, worry), 1.6, look), lean: Math.sin(t * 3) * .03 * worry, bob: Math.sin(t * 2.2) * 2 });
  for (let k = 0; k < 3; k++) { const d = (t * 1.4 + k / 3) % 1; if (worry > .01) { g.fillStyle = `rgba(143,208,255,${worry * (1 - d)})`; g.beginPath(); g.ellipse(fx + (k - 1) * 50, 900 + d * 60, 7, 11, 0, 0, TAU); g.fill(); } }
  // the full story: a big book opens (riwayat Bukhari & Muslim)
  const bu = pop(lt, T.lih - .1, .6); if (bu > .01) { rays(g, 700, 1050, 380, bu, t); put(g, ARTS.bigBook(), 700, 1180, .55 * bu, { sa: .35 }); }
  tag(g, lt, T.buk - .4, 'bm', 'HR. Bukhari 5063 · Muslim 1401', 700, 780, { size: 32, fill: '#fff3d6', top: 660 });
  decorFront(g, 'parch', lt);
  titleBoard(g, lt, T.tapi, 'tb', 'TAPI, BUKANKAH ADA HADIS INI?', null, [{ words: ['HADIS'], col: '#7a3f1a' }], { y: 214, h: 130, w: 900, x: 90, size: 58 });
  quote(g, lt, T.nik - .5, 'ib', '“Nikah adalah sunnahku. Siapa yang tidak mengamalkan sunnahku, bukan golonganku.”', 'HR. Ibnu Majah 1846 · hasan', 90, 380, 900, 280, [{ words: ['SUNNAHKU.', 'SUNNAHKU', 'SUNNAHKU,'], col: '#7a3f1a' }], { top: 344, size: 42, dir: -1,
    after: yy => stamp(g, 930, yy + 40, pop(lt, T.ada - .1, .35), true, 34) });
}
// the three men (Bukhari 5063): pray all night · fast every day · never marry → "siapa yang MEMBENCI sunnahku"
function nwThree(g, c, lt, T) {
  const t = c.t;
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [2, 3] });
  const X = [210, 540, 870], fy = 1292, s = .9, foc = K.ss(K.seg(lt, T.sal - .3, T.sal + .3)), lit = K.ss(K.seg(lt, T.lal2 - .3, T.lal2 + .6));
  rays(g, 540, 160, 900, lit, t, '255,236,170');
  const dimK = k => k < 2 ? .4 * foc * (1 - lit) : 0, bow = lit * .1;
  // 1) prays all night: on a mat, hands raised
  { const u = pop(lt, T.tiga - .1, .5); g.save(); g.globalAlpha *= 1 - dimK(0); put(g, ARTS.mat(), X[0], fy - 4, .6, { u, sy: 3 }); fig(g, figure('m', 'blue'), X[0], fy, s, { u, aL: K.lerp(2.3, .3, lit), aR: K.lerp(2.3, .3, lit), lean: bow, bob: Math.sin(t * 2) * 2 });
    putA(g, am('moon', () => A.moon(.03)), X[0] + 80, 760, .9 * u); tag(g, lt, T.tiga, 't1', 'shalat malam terus', X[0], 900, { size: 30, top: 860, maxW: 310, fill: '#e9eef6' }); g.restore(); }
  // 2) fasts every day: an empty plate, sun and moon passing
  { const u = pop(lt, T.tiga + .15, .5); g.save(); g.globalAlpha *= 1 - dimK(1); fig(g, figure('m', 'green'), X[1], fy, s, { u, aL: .9, aR: .9, lean: bow, bob: Math.sin(t * 2 + 1) * 2, hold: gg => put(gg, ARTS.plate(), 0, -130, 1, { shadow: false }) });
    const ph = (t * .4) % 1; if (u > .5) put(g, ARTS.sun(), X[1] - 120 + ph * 240, 760 - Math.sin(ph * Math.PI) * 40, .3); tag(g, lt, T.tiga + .2, 't2', 'puasa terus', X[1], 900, { size: 30, top: 860, maxW: 310, fill: '#e9f6ee' }); g.restore(); }
  // 3) swears never to marry: right hand raised (oath), a ring crossed out
  { const u = pop(lt, T.tiga + .3, .5), oath = K.ss(K.seg(lt, T.bsp - .3, T.bsp + .2)); fig(g, figure('m', 'purple'), X[2], fy, s, { u, aR: K.lerp(.15, 2.7, oath * (1 - lit)), aL: .15, lean: bow, bob: Math.sin(t * 2 + 2) * 2 });
    const ru = pop(lt, T.bsp, .4); if (ru > .01) { put(g, ARTS.ring(), X[2] - 10, 720, .9 * ru); stamp(g, X[2] + 30, 760, pop(lt, T.bsp + .4, .35), false, 26); }
    tag(g, lt, T.tiga + .4, 't3', 'tidak mau menikah', X[2], 900, { size: 30, top: 860, maxW: 310, fill: '#f1e9fb' }); }
  decorFront(g, 'dusk', lt);
  titleBoard(g, lt, T.ada3, 'tg', 'INGIN LEBIH SALEH DARI NABI', null, [{ words: ['SALEH'], col: '#2f8f5a' }], { y: 214, h: 130, w: 900, x: 90, size: 64, exit: T.lal2 - .3 });
  quote(g, lt, T.lal2 + .1, 'mb', '“Siapa yang membenci sunnahku, bukan golonganku.”', 'HR. Bukhari 5063 · Muslim 1401', 90, 214, 900, 230, [{ words: ['MEMBENCI'], col: RED }], { head: 'Nabi bersabda:', size: 46 });
  tag(g, lt, T.kat - .1, 'kk', 'KATA KUNCI: MEMBENCI', 540, 560, { size: 46, fill: '#ffe4dc', color: RED, top: 444, dir: -1 });
}
// what "membenci" means (Nawawi): belittling the Prophet's way — not the single, not those with a right reason
function nwMeaning(g, c, lt, T) {
  const t = c.t;
  spread(g, 'parch'); roomTop(g);
  decorBack(g, 'parch', lt, -1, { skip: [2, 3] });
  const X = [220, 560, 860], fy = 1292, s = .92;
  // 1) the one who looks down on the Sunnah: arms crossed, nose up; a storm on "diancam"
  const st = pop(lt, T.dia - .3, .5);
  if (st > .01) { putA(g, ARTS.cloud(9, '#7d8496'), X[0], 760, .8 * st); rain(g, t, st, { x0: X[0] - 120, x1: X[0] + 130, y0: 850, y1: fy - 20 }, 26); }
  fig(g, figure('m', 'slate'), X[0], fy, s, { u: pop(lt, T.sep - .4, .5), aL: -.55, aR: -.55, lean: -.08, bob: Math.sin(t * 2) * 1.5 });
  bubble(g, 'ng', 'Ngapain ikut cara Nabi? Ketinggalan zaman. Caraku lebih baik!', 100, 560, 520, 200, [X[0] + 10, 930], pop(lt, T.nga - .2, .4) * out(lt, T.dia + .4, .3), { size: 36, fill: '#f2f2f2' });
  tag(g, lt, T.itu - .1, 'dc', 'INI YANG DIANCAM', X[0], 900, { size: 30, top: 860, maxW: 300, fill: '#ffe4dc', color: RED });
  stamp(g, X[0] + 110, 1060, pop(lt, T.dia + .2, .35), false, 30);
  // 2) still waiting for a spouse ✓  3) unmarried for a right reason (ilmu) ✓
  const u2 = pop(lt, T.b2 - .2, .5); if (u2 > .01) { fig(g, figure('w', 'red'), X[1], fy, s, { u: u2, aL: .3, aR: .3, bob: Math.sin(t * 2 + 1) * 2 }); put(g, ARTS.clock(), X[1] + 90, 860, .55 * u2); tag(g, lt, T.b2, 'bj', 'BELUM KETEMU JODOH', X[1], 900, { size: 30, top: 860, maxW: 300, fill: '#eefbe8' }); stamp(g, X[1] + 100, 1060, pop(lt, T.bel + .3, .35), true, 30); }
  const u3 = pop(lt, T.b3 - .2, .5); if (u3 > .01) { fig(g, scholar('olive'), X[2], fy, s, { u: u3, aL: 1.0, aR: .2, bob: Math.sin(t * 2 + 2) * 2, hold: holdBook(scholar('olive')) });
    tag(g, lt, T.b3, 'ab', 'ALASAN BENAR', X[2], 900, { size: 30, top: 860, maxW: 240, fill: '#eefbe8' }); stamp(g, X[2] + 90, 1060, pop(lt, T.als + .3, .35), true, 30); }
  decorFront(g, 'parch', lt);
  quote(g, lt, T.ima2 - .1, 'ex', 'MEMBENCI = MEREMEHKAN CARA HIDUP NABI', 'Imam Nawawi, Syarah Shahih Muslim 9/176', 90, 214, 900, 270, [{ words: ['MEREMEHKAN'], col: RED }], { head: 'Imam Nawawi menjelaskan:', size: 50, fill: '#fff6e0' });
}
// legacy: 700+ years later his books are read in mosques everywhere
function nwLegacy(g, c, lt, T) {
  const t = c.t;
  spread(g, 'night'); roomTop(g);
  hang(g, lt, -1, 860, 560, 110, 110, yy => { const m = am('moon', () => A.moon(.03)); g.drawImage(m.c, 860, yy, 110, 110); }, { dir: -1 });
  const MQ = [[170, BK.gut + 30, 1.05, '#3fa37a'], [430, BK.gut + 10, .95, '#3f82c9'], [690, BK.gut + 20, 1.0, '#d99a2b'], [920, BK.gut + 40, .95, '#8b62c4'], [300, BK.gut + 170, 1.15, '#2f9aa0'], [790, BK.gut + 170, 1.15, '#c94f3d']];
  MQ.forEach(([x, y, sc, dc], k) => { const u = pop(lt, T.kk - .6 + k * .14, .5); if (u <= .01) return; rays(g, x, y - 90, 160, .5 * u, t, '255,214,110'); put(g, ARTS.mosque('#f3e2bf', dc), x, y, sc, { u });
    const by = y - 260 * sc - 30 + Math.sin(t * 2 + k) * 8; put(g, ARTS.bookOpen(), x, by, .6 * pop(lt, T.dib - .2 + k * .1, .4), { shadow: false }); });
  // little readers in front, each holding a book
  for (let k = 0; k < 3; k++) { const u = pop(lt, T.dib + .1 + k * .15, .5); if (u > .01) fig(g, figure(k === 1 ? 'w' : 'm', ['teal', 'mustard', 'blue'][k]), [150, 540, 930][k], 1330, .62, { u, aL: 1.0, aR: 1.0, bob: Math.sin(t * 2 + k) * 2, hold: gg => put(gg, ARTS.bookOpen(), 0, -150, .9, { shadow: false }) }); }
  hang(g, lt, T.lbh - .2, 220, 214, 640, 150, yy => { board(g, 220, yy, 640, 150, '#fff3d6'); const n = Math.round(700 * K.eo(K.seg(lt, T.tuj - .2, T.tuj + 1)));
    blk(g, 'yr', n + '+ TAHUN KEMUDIAN', { x: 250, y: yy + 20, w: 580, h: 110 }, { ...TITLE, size: 64, min: 32, align: 'center', valign: 'middle', color: '#7a3f1a' }); });
  tag(g, lt, T.kk - .2, 'kb', 'kitabnya masih dibaca di hampir setiap masjid', 540, 420, { size: 32, fill: '#eefbe8', top: 364, dir: -1 });
}

// ================================================================ scene 4: berpasang-pasangan — ayah → pairs (day | night) → only One
function pasangan(g, c) {
  const w = k => wt(c, ...k);
  const T = { kam: w(['kami', 0, 1.2]), ber: w(['berpasang-pasangan', 0, 2.8]), muf: w(['mufassir', 0, 4.6]), ibn: w(['ibnu', 0, 5.6]), qur: w(['al-qurthubi', 0, 6.6]), lan: w(['langit', 0, 8.7]), bum: w(['bumi', 0, 9.3]), sia: w(['siang', 0, 10.0]), mal: w(['malam', 0, 10.6]),
    mat: w(['matahari', 0, 11.6]), bul: w(['bulan', 0, 12.4]), lak: w(['laki-laki', 0, 13.2]), per: w(['perempuan', 0, 14.5]), lnj: w(['lanjutan', 0, 15.4]), aga: w(['agar', 0, 16.7]), sup: w(['supaya', 0, 18.2]), pen: w(['penciptanya', 0, 19.5]), sat: w(['satu', 0, 20.4]),
    sem: w(['semua', 0, 21.2]), all: w(['allah', 0, 23.7]), mem: w(['membutuhkan', 0, 24.7]), aya: w(['ayat', 2, 26.0]), kee: w(['keesaan-nya', 0, 26.8]), buk: w(['bukan', 0, 28.5]), pas: w(['pasti', 0, 30.4]), dun: w(['dunia', 0, 31.4]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => psAyah(g, c, lt, T) },
    { t0: T.lan - .2, draw: (g, c, lt) => psPairs(g, c, lt, T) },
    { t0: T.sem - .3, draw: (g, c, lt) => psOne(g, c, lt, T) },
  ]);
}
function psAyah(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'night'); roomTop(g);
  decorBack(g, 'night', lt, -1);
  fig(g, figure('m', 'teal'), 380, 1292, 1, { aL: .3, aR: K.lerp(.2, 1.9, K.ss(K.seg(lt, T.kam, T.kam + .5))), bob: Math.sin(t * 2) * 2 });
  fig(g, figure('w', 'purple'), 700, 1292, 1, { aL: K.lerp(.2, 1.9, K.ss(K.seg(lt, T.kam + .2, T.kam + .7))), aR: .3, bob: Math.sin(t * 2 + 1) * 2 });
  decorFront(g, 'night', lt);
  hang(g, lt, .1, 90, 214, 900, 400, yy => { board(g, 90, yy, 900, 400, '#fffaf0');
    blk(g, 'ar', s.arabic, { x: 130, y: yy + 18, w: 820, h: 140 }, { family: 'Amiri', weight: 700, size: 58, min: 30, lh: 1.5, color: '#5a2f12', align: 'center', valign: 'middle' });
    blk(g, 'tr', '“' + s.translation + '.”', { x: 130, y: yy + 166, w: 820, h: 160 }, { ...BODY, size: 44, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['BERPASANG-PASANGAN,'], col: '#7a3fc4' }, { words: ['MENGINGAT'], col: '#2f8f5a' }], BROWN, RED) });
    blk(g, 'trr', 'QS. Adz-Dzariyat: 49', { x: 130, y: yy + 336, w: 820, h: 44 }, REFS); });
  for (let k = 0; k < 2; k++) { const nm = ['Tafsir Ibnu Katsir', 'Tafsir Al-Qurthubi'][k], cx = [300, 780][k], t0 = [T.ibn - .3, T.qur - .3][k];
    tag(g, lt, t0, 'tf' + k, nm, cx, 690, { size: 32, fill: '#fff3d6', top: 614, color: '#5a2f12', dir: k ? 1 : -1 }); }
}
function psPairs(g, c, lt, T) {
  const t = c.t;
  // langit & bumi: day sky + hills rise; siang & malam: the right half turns to night; then sun & moon, man & woman
  const split = K.eio(K.seg(lt, T.sia - .1, T.mal + .4));
  spread(g, 'day'); if (split > 0) { const sx = K.lerp(BK.x1, 540, split); g.save(); g.beginPath(); g.rect(sx, 0, 1080 - sx, 1920); g.clip(); spread(g, 'night'); g.restore();
    g.save(); g.strokeStyle = 'rgba(255,250,236,.9)'; g.lineWidth = 6; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(sx, BK.top); g.lineTo(sx, BK.gut); g.stroke(); g.restore(); }
  roomTop(g);
  decorBack(g, 'day', lt, T.bum - .2, { skip: [2, 3] });
  hangCloud(g, lt, T.lan - .1, 240, 560, .7, 3, '#ffffff', 1);
  if (split > .5) for (let k = 0; k < 10; k++) putA(g, am('star' + (k % 2), () => A.star(.012, k % 2 ? '#ffe35a' : '#fff3b0')), 600 + K.hash(k) * 380, 470 + K.hash(k + 9) * 500, .6 * pop(lt, T.mal + k * .05, .4) * (1 + .15 * Math.sin(t * 3 + k)), { shadow: false });
  const sm = pop(lt, T.mat - .2, .5), mo = pop(lt, T.bul - .2, .5);
  if (sm > .01) sunBob(g, 300, 720, .6 * sm, t, sm);
  if (mo > .01) hang(g, lt, T.bul - .3, 740, 640, 140, 140, yy => { const m = am('moon', () => A.moon(.03)); g.drawImage(m.c, 740, yy, 140, 140); }, { dir: -1 });
  const mu = pop(lt, T.lak - .2, .5), wu = pop(lt, T.per - .2, .5);
  if (mu > .01) fig(g, figure('m', 'blue'), 330, 1292, 1, { u: mu, aR: 1.2, aL: .2, bob: Math.sin(t * 2) * 2 });
  if (wu > .01) fig(g, figure('w', 'red'), 750, 1292, 1, { u: wu, aL: 1.2, aR: .2, bob: Math.sin(t * 2 + 1) * 2 });
  decorFront(g, 'day', lt, T.bum - .1, { skip: [0] });
  const P = [['LANGIT & BUMI', T.lan - .1, 300, 236], ['SIANG & MALAM', T.sia - .1, 750, 236], ['MATAHARI & BULAN', T.mat - .1, 300, 340], ['LAKI-LAKI & PEREMPUAN', T.lak - .1, 740, 340]];
  P.forEach(([txt, t0, cx, y], k) => tag(g, lt, t0, 'pp' + k, txt, cx, y, { size: 36, maxW: 420, fill: ['#e6f4fb', '#eef0f8', '#fff3d6', '#fbeae6'][k], top: y > 300 ? 298 : 0, exit: T.lnj - .3, dir: k % 2 ? 1 : -1 }));
  titleBoard(g, lt, T.aga - .3, 'ag', '…AGAR KALIAN MENGINGAT', null, [{ words: ['MENGINGAT'], col: '#2f8f5a' }], { y: 214, h: 140, w: 900, x: 90, size: 66, exit: T.pen - .4 });
  titleBoard(g, lt, T.pen - .2, 'ps', 'PENCIPTANYA HANYA SATU', null, [{ words: ['SATU'], col: '#d08a10' }], { y: 214, h: 140, w: 900, x: 90, size: 70 });
}
function psOne(g, c, lt, T) {
  const t = c.t;
  spread(g, 'cosmos'); roomTop(g);
  // every pair orbits around the medallion "Yang Maha Esa"
  const cx = 540, cy = 820, ou = K.eo(K.seg(lt, T.sem - .2, T.sem + 1.2));
  rays(g, cx, cy, 380, ou, t);
  const PR = [[ARTS.sun(), .26, ARTS.sun(), .26], [ARTS.bird(), .8, ARTS.bird(), .8], [ARTS.fish(), .8, ARTS.fish(), .8], [ARTS.heart('#e8413a'), .6, ARTS.heart('#ff8fb1'), .6], [am('fl30', () => A.flower(.04, '#ff7a7a', 30)), 1.1, am('fl31', () => A.flower(.04, '#ffd23f', 31)), 1.1]];
  PR.forEach((p, k) => { const a = t * .35 + k / PR.length * TAU, r = 340 * ou, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * .5;
    for (let j = 0; j < 2; j++) { const it = p[j * 2], sc = p[j * 2 + 1], ox = (j ? 1 : -1) * 34; if (it.w > 5) put(g, it, x + ox, y, sc * ou); else putA(g, it, x + ox, y + 20, sc * ou); } });
  // the medallion (text only — the Creator is never pictured)
  const mu = pop(lt, T.all - .3, .6); if (mu > .01) { g.save(); g.translate(cx, cy); g.scale(mu, mu); g.shadowColor = 'rgba(40,24,10,.35)'; g.shadowBlur = 20; g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(0, 0, 150, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(0, 0, 136, 0, TAU); g.fill(); g.strokeStyle = '#c9a24a'; g.lineWidth = 6; g.stroke(); g.strokeStyle = BROWN; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 120, 0, TAU); g.stroke(); g.restore();
    blk(g, 'me', 'YANG MAHA ESA', { x: cx - 110, y: cy - 60, w: 220, h: 120 }, { ...TITLE, size: 46, min: 24, align: 'center', valign: 'middle', color: '#7a3f1a', alpha: mu > .7 ? 1 : 0 }); }
  fig(g, figure('m', 'teal'), 260, 1292, .9, { aL: K.lerp(.2, 2.3, K.ss(K.seg(lt, T.kee - .3, T.kee + .3))), aR: K.lerp(.2, 2.3, K.ss(K.seg(lt, T.kee - .3, T.kee + .3))), bob: Math.sin(t * 2) * 2 });
  fig(g, figure('w', 'purple'), 820, 1292, .9, { aL: K.lerp(.2, 2.3, K.ss(K.seg(lt, T.kee - .2, T.kee + .4))), aR: K.lerp(.2, 2.3, K.ss(K.seg(lt, T.kee - .2, T.kee + .4))), bob: Math.sin(t * 2 + 1) * 2 });
  titleBoard(g, lt, T.sem - .1, 'sb', 'SEMUA CIPTAAN BERPASANGAN', null, [{ words: ['BERPASANGAN'], col: '#7a3fc4' }], { y: 214, h: 130, w: 900, x: 90, size: 60, exit: T.all - .5 });
  titleBoard(g, lt, T.all - .3, 'hn', 'HANYA ALLAH YANG TIDAK', 'MEMBUTUHKAN PASANGAN', [{ words: ['ALLAH'], col: '#d08a10' }], { y: 214, h: 200, w: 900, x: 90, size: 56, exit: T.buk - .5 });
  tag(g, lt, T.kee - .3, 'ke', 'TANDA KEESAAN-NYA', 540, 450, { size: 40, fill: '#fff3d6', top: 414, color: '#7a3f1a', exit: T.buk - .5 });
  titleBoard(g, lt, T.buk - .3, 'bj', 'BUKAN JANJI SEMUA ORANG', 'PASTI MENIKAH DI DUNIA', [{ words: ['BUKAN'], col: RED }], { y: 214, h: 200, w: 900, x: 90, size: 56,
    after: yy => stamp(g, 910, yy + 190, pop(lt, T.pas, .35), false, 36) });
}

// ================================================================ scene 5: two areas → the hadith acted → the field of four + CTA
function penutup(g, c) {
  const w = k => wt(c, ...k);
  const T = { dua: w(['dua', 0, 2.0]), wil: w(['wilayahmu', 0, 3.3]), ber: w(['berdoa', 0, 4.4]), mem: w(['memperbaiki', 0, 5.4]), pil: w(['memilih', 0, 6.7]), mel: w(['melangkah', 0, 8.4]), wa: w(['wilayah', 2, 9.6]), sia: w(['siapa', 0, 10.8]), kap: w(['kapan', 0, 11.9]), bra: w(['berapa', 0, 13.2]),
    ras: w(['rasulullah', 0, 14.6]), bse: w(['bersemangatlah', 0, 18.7]), min: w(['mintalah', 0, 20.9]), jl: w(['jangan', 0, 23.2]), lem: w(['lemah', 0, 23.5]), kal: w(['kalau', 0, 24.4]), jb: w(['jangan', 1, 26.6]), sea: w(['seandainya', 0, 27.6]), kat: w(['katakan', 0, 29.0]), mnk: w(['menakdirkan', 0, 30.4]),
    meni: w(['menikah', 0, 31.6]), cer: w(['bercerai', 0, 32.5]), tun: w(['menunggu', 0, 33.5]), tm: w(['tidak', 1, 34.9]), sem: w(['semuanya', 0, 35.8]), lad: w(['ladang', 0, 36.4]), dun: w(['dunia', 0, 38.2]), prm: w(['permainan', 0, 39.8]), din: w(['dinilai', 0, 42.1]), bag: w(['bagaimana', 0, 43.9]), kam: w(['kamu', 2, 45.9]), pos: w(['posisi', 0, 46.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => ptAreas(g, c, lt, T) },
    { t0: T.ras - .2, draw: (g, c, lt) => ptHadith(g, c, lt, T) },
    { t0: T.meni - .3, draw: (g, c, lt) => ptField(g, c, lt, T) },
  ]);
}
function ptAreas(g, c, lt, T) {
  const t = c.t;
  // left: your area (green meadow), right: Allah's area (dawn sky, clouds, light) — a dashed paper seam between
  spread(g, 'day'); g.save(); g.beginPath(); g.rect(540, 0, 540, 1920); g.clip(); spread(g, 'dawn'); g.restore();
  roomTop(g);
  rays(g, 800, 700, 420, pop(lt, T.wa - .3, .6), t, '255,236,170');
  g.save(); g.strokeStyle = 'rgba(255,250,236,.95)'; g.lineWidth = 7; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(540, 540); g.lineTo(540, BK.front); g.stroke(); g.restore();
  decorBack(g, 'day', lt, -1, { skip: [1, 3] });
  hangCloud(g, lt, -1, 690, 700, .5, 5, '#ffffff', -1);
  // her actions: pray → mend (sparkles) → choose (✓/✗ cards) → step forward on stones
  const Wg = figure('w', 'green'), pray = env(lt, T.ber - .2, T.mem - .1, .3, .3), mend = env(lt, T.mem - .1, T.pil - .1, .3, .3), pick = env(lt, T.pil - .1, T.mel, .3, .3), st = K.ss(K.seg(lt, T.mel - .1, T.wa));
  const fx = K.lerp(240, 400, st), walking = st > 0 && st < 1, wk = walking ? walk((lt - T.mel) * 7) : { bob: Math.sin(t * 2) * 2 };
  for (let k = 0; k < 4; k++) put(g, ARTS.stone(k), 230 + k * 70, 1318 + (k % 2) * 10, pop(lt, T.mel - .2 + k * .1, .35), { sy: 4, blur: 4 });
  const brush = Math.sin(t * 10) * .4;
  fig(g, Wg, fx, 1292, 1, { ...wk, aL: pray > .01 ? K.lerp(.15, 2.4, pray) : mend > .01 ? K.lerp(.15, -.4 + brush, mend) : wk.aL, aR: pray > .01 ? K.lerp(.15, 2.4, pray) : pick > .01 ? K.lerp(.15, 1.7, pick) : mend > .01 ? K.lerp(.15, -.4 - brush, mend) : wk.aR });
  if (mend > .01) sparkle(g, fx, 1060, 140, mend, t, 8);
  if (pick > .01) { put(g, am('okc', () => art('okc', 96, 96, (x, w, h) => { x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 14); sh(x, '#eefbe8', 4); }, { ay: .5 })), 420, 880, .9 * pick, { rot: .06 }); stamp(g, 420, 880, pick, true, 28);
    put(g, am('noc', () => art('noc', 96, 96, (x, w, h) => { x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 14); sh(x, '#ffe4dc', 4); }, { ay: .5 })), 140, 880, .8 * pick, { rot: -.08, alpha: .7 }); stamp(g, 140, 880, pick * .8, false, 24); }
  // Allah's area: SIAPA (dotted figure), KAPAN (clock), BERAPA LAMA (hourglass)
  const s1 = pop(lt, T.sia - .2, .5); if (s1 > .01) { g.save(); g.globalAlpha *= .9 * s1; put(g, ARTS.dotted(), 700, 1292, .9, { shadow: false }); g.restore(); bubble(g, 'qs', '?', 650, 830, 100, 100, [700, 960], s1, { size: 64 }); }
  if (lt > T.kap - .3) hang(g, lt, T.kap - .3, 840, 760, 120, 120, yy => { put(g, ARTS.clock(), 900, yy + 60, 1); const a = t * 2; g.save(); g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(900, yy + 60); g.lineTo(900 + Math.cos(a) * 30, yy + 60 + Math.sin(a) * 30); g.moveTo(900, yy + 60); g.lineTo(900 + Math.cos(a / 12) * 20, yy + 60 + Math.sin(a / 12) * 20); g.stroke(); g.restore(); }, { top: 640 });
  const hu = pop(lt, T.bra - .2, .5); if (hu > .01) put(g, ARTS.hourglass(), 900, 1180, 1.0 * hu, { rot: Math.sin(t * 1.5) * .1 });
  decorFront(g, 'day', lt, -1, { skip: [0] });
  titleBoard(g, lt, .1, 'dw', 'HIDUP INI: DUA WILAYAH', null, [{ words: ['DUA', 'WILAYAH'], col: '#2f8f5a' }], { y: 214, h: 130, w: 900, x: 90, size: 64 });
  // checklists under each side
  const L = [['berdoa', T.ber], ['memperbaiki diri', T.mem], ['memilih dengan benar', T.pil], ['melangkah', T.mel]];
  tag(g, lt, T.wil - .2, 'wm', 'WILAYAHMU', 300, 380, { size: 36, fill: '#eefbe8', top: 344, color: '#2f6b3f' });
  L.forEach(([txt, t0], k) => tag(g, lt, t0 - .15, 'l' + k, txt, 300, 450 + k * 66, { size: 30, maxW: 400, top: k ? 450 + (k - 1) * 66 + 51 : 441, fill: '#fffaf0', dir: k % 2 ? 1 : -1 }));
  const R2 = [['siapa?', T.sia], ['kapan?', T.kap], ['berapa lama?', T.bra]];
  tag(g, lt, T.wa - .2, 'wa', 'WILAYAH ALLAH', 780, 380, { size: 36, fill: '#fff3d6', top: 344, color: '#7a3f1a' });
  R2.forEach(([txt, t0], k) => tag(g, lt, t0 - .15, 'r' + k, txt, 780, 450 + k * 66, { size: 30, maxW: 320, top: k ? 450 + (k - 1) * 66 + 51 : 441, fill: '#fffaf0', dir: k % 2 ? -1 : 1 }));
}
function ptHadith(g, c, lt, T) {
  const t = c.t, bad = env(lt, T.kal - .2, T.kat + .3, .4, .5);
  spread(g, 'day'); roomTop(g);
  decorBack(g, 'day', lt, -1, { skip: [2, 3] });
  // her plant: worked on (watering), prayed for; on "kalau hasilnya tidak…" it droops under rain; on "Allah sudah menakdirkan" the sun returns
  const Wg = figure('w', 'green'), fx = 290, work = env(lt, T.bse - .3, T.min - .1, .3, .3), dua = env(lt, T.min - .1, T.jl - .1, .3, .3), firm = env(lt, T.jl - .1, T.kal - .1, .3, .3), accept = K.ss(K.seg(lt, T.kat - .1, T.kat + .5));
  sunBob(g, 820, 680, .5, t, Math.max(.0, 1 - bad) * pop(lt, T.bse - .3, .5));
  putA(g, ARTS.cloud(9, '#8c93a3'), 640, 720, .9 * bad); rain(g, t, bad, { x0: 470, x1: 820, y0: 820, y1: 1290 }, 40);
  put(g, ARTS.mound(), 640, 1296, 1, { sy: 3 });
  const droop = bad * (1 - accept);
  g.save(); g.translate(640, 1286); g.rotate(droop * .5); put(g, ARTS.sprout(), 0, 0, 1.3 * pop(lt, T.ras + .3, .5), { sy: 3 }); g.restore();
  const tree = K.eo(K.seg(lt, T.mnk - .3, T.mnk + 1)); if (tree > .01) card(g, am('ltz', () => A.lolliTree(.1, '#62c24c', '#3e9a34', 12)), 640, 1300, 1, tree);
  fig(g, Wg, fx, 1292, 1, { lean: work * .2, aR: work > .01 ? K.lerp(.15, 1.2, work) : dua > .01 ? K.lerp(.15, 2.4, dua) : firm > .01 ? K.lerp(.15, 1.0, firm) : K.lerp(.15, 2.2, accept * out(lt, T.mnk + 1.2, .4)), aL: dua > .01 ? K.lerp(.15, 2.4, dua) : firm > .01 ? K.lerp(.15, 1.0, firm) : K.lerp(.15, 2.2, accept * out(lt, T.mnk + 1.2, .4)), bob: Math.sin(t * 2) * 2 + firm * 4 });
  if (work > .01) { put(g, ARTS.can(), fx + 100, 1140, .9, { rot: .35 * work, alpha: work }); for (let k = 0; k < 6; k++) { const d = (t * 2 + k / 6) % 1; g.fillStyle = `rgba(110,190,240,${work * (1 - d)})`; g.beginPath(); g.ellipse(fx + 160 + d * 30, 1150 + d * 120, 5, 8, 0, 0, TAU); g.fill(); } }
  if (dua > .01) sparkle(g, fx, 900, 110, dua, t);
  bubble(g, 'se', 'Seandainya aku dulu…', 470, 620, 420, 130, [fx + 40, 920], pop(lt, T.jb - .1, .4) * out(lt, T.kat - .2, .3), { size: 38, fill: '#f2f2f2' });
  stamp(g, 860, 630, pop(lt, T.sea + .2, .35) * out(lt, T.kat - .2, .3), false, 32);
  bubble(g, 'qd', 'Allah sudah menakdirkan.', 470, 620, 420, 130, [fx + 40, 920], pop(lt, T.kat, .4), { size: 40, fill: '#effbea' });
  stamp(g, 860, 630, pop(lt, T.mnk + .2, .35), true, 32);
  decorFront(g, 'day', lt, -1, { skip: [0] });
  // the hadith board: three lines appear as they are said
  hang(g, lt, T.ras - .1, 90, 214, 900, 360, yy => { board(g, 90, yy, 900, 360, '#fffaf0');
    blk(g, 'hh', 'Nasihat Rasulullah:', { x: 130, y: yy + 14, w: 820, h: 50 }, { ...BODY, weight: 700, size: 34, min: 20, color: '#9a6a3a', align: 'center', valign: 'middle' });
    const LN = [['Bersemangatlah pada yang bermanfaat', T.bse, 'BERSEMANGATLAH'], ['Mintalah pertolongan kepada Allah', T.min, 'MINTALAH'], ['Dan jangan lemah', T.jl, 'LEMAH']];
    LN.forEach(([txt, t0, kw], k) => blk(g, 'hl' + k, (k + 1) + '. ' + txt, { x: 130, y: yy + 70 + k * 74, w: 820, h: 70 }, { ...BODY, size: 42, min: 24, align: 'center', valign: 'middle', alpha: K.ss(K.seg(lt, t0 - .4, t0)), paint: kwPaint([{ words: [kw], col: GREEN }], BROWN, GREEN) }));
    blk(g, 'hr2', 'HR. Muslim 2664', { x: 130, y: yy + 300, w: 820, h: 40 }, REFS); });
}
function ptField(g, c, lt, T) {
  const t = c.t, X = [205, 425, 645, 860], fy = 1300, s = .68;
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 200, 600, .6, 3, '#ffffff', 1);
  decorBack(g, 'meadow', lt, -1, { skip: [2, 3] });
  // four plots: married · divorced · waiting · not marrying — each a field of worship (sprouts grow on "ladang")
  const grow = K.eo(K.seg(lt, T.lad - .2, T.lad + 1.4));
  X.forEach((x, k) => { put(g, ARTS.mound(), x, fy + 10, .9, { sy: 3 }); if (grow > .01) { g.save(); g.translate(x + 50, fy + 6); put(g, ARTS.sprout(), 0, 0, (.6 + .6 * grow), { sy: 3 }); g.restore(); }
    for (let j = 0; j < 2; j++) { const hu = pop(lt, T.din + .2 + k * .12 + j * .1, .4); if (hu > .01) put(g, ARTS.heart(['#e8413a', '#ffd23f'][j]), x - 40 + j * 70, 1010 - j * 16 + Math.sin(t * 2 + k) * 6, .5 * hu); } });
  const u0 = pop(lt, T.meni - .2, .5), u1 = pop(lt, T.cer - .2, .5), u2 = pop(lt, T.tun - .2, .5), u3 = pop(lt, T.tm - .2, .5);
  if (u0 > .01) { const Mg = figure('m', 'blue'), Wg = figure('w', 'red'); fig(g, Mg, X[0] - 42, fy, s, { u: u0, aR: .9 }); fig(g, Wg, X[0] + 42, fy, s, { u: u0, aL: .9 }); const a = handAt(Mg, X[0] - 42, fy, s, 1, .9), b = handAt(Wg, X[0] + 42, fy, s, -1, .9); thread(g, [a, [(a[0] + b[0]) / 2, a[1] + 26], b], u0, 6); }
  if (u1 > .01) { const Wg = figure('w', 'teal'); fig(g, Wg, X[1], fy, s, { u: u1, aL: .9, aR: .2 }); const a = handAt(Wg, X[1], fy, s, -1, .9); thread(g, [a, [a[0] - 40, a[1] + 40]], u1, 6); }
  if (u2 > .01) { put(g, ARTS.bench(), X[2] + 10, fy - 4, .62, { u: u2 }); const Wg = figure('w', 'purple'); fig(g, Wg, X[2], fy, s, { u: u2, aL: 1.05, aR: .2 }); if (u2 > .5) lanternAt(g, Wg, X[2], fy, s, -1, 1.05, t); }
  if (u3 > .01) fig(g, scholar('olive'), X[3], fy, s, { u: u3, aL: 1.0, aR: .2, hold: holdBook(scholar('olive')) });
  // hourglass on "dunia ini sebentar"
  const hg = pop(lt, T.dun - .2, .5) * out(lt, T.din - .3, .4); if (hg > .01) put(g, ARTS.hourglass(), 540, 640, 1.6 * hg, { rot: Math.sin(t * 1.4) * .15 });
  decorFront(g, 'meadow', lt, -1, { skip: [0] });
  // status tags (numbered for the CTA)
  const NM = ['MENIKAH', 'BERCERAI', 'MENUNGGU', 'TIDAK MENIKAH'], TT = [T.meni, T.cer, T.tun, T.tm];
  NM.forEach((nm, k) => tag(g, lt, TT[k] - .1, 'st' + k, (k + 1) + '. ' + nm, X[k] + (k === 3 ? -60 : 0), k % 2 ? 930 : 850, { size: 30, maxW: 320, top: k % 2 ? 800 : 720, fill: ['#e9eef6', '#e6f6f4', '#f1e9fb', '#eef5e0'][k], dir: k % 2 ? 1 : -1 }));
  titleBoard(g, lt, T.sem - .3, 'ld', 'SEMUANYA LADANG IBADAH & UJIAN', null, [{ words: ['IBADAH'], col: '#2f8f5a' }, { words: ['UJIAN'], col: RED }], { y: 214, h: 130, w: 900, x: 90, size: 56, exit: T.dun - .4 });
  quote(g, lt, T.dun - .2, 'dn', 'Dunia ini sebentar, seperti permainan.', 'QS. Al-Hadid: 20', 90, 214, 900, 190, [{ words: ['SEBENTAR,'], col: RED }, { words: ['PERMAINAN.'], col: '#7a3fc4' }], { exit: T.din - .4, size: 48 });
  titleBoard(g, lt, T.din - .2, 'dl', 'YANG DINILAI BUKAN STATUSMU,', 'TAPI CARA MENJALANINYA', [{ words: ['STATUSMU,'], col: RED }, { words: ['MENJALANINYA'], col: '#2f8f5a' }], { y: 214, h: 200, w: 900, x: 90, size: 54 });
  bubble(g, 'cta', 'Kamu di posisi mana sekarang? Tulis nomornya di komentar!', 140, 480, 800, 170, [540, 860], pop(lt, T.kam - .3, .5), { size: 40, tx: .44 });
}

// ---------------------------------------------------------------- entry
const PARTS = { p2hook, maryam, nawawi, pasangan, penutup };
export function prep(c) { K = c.K; }
export default function (g, c) {
  K = c.K; const f = PARTS[c.s.part]; if (!f) throw new Error('jodoh2.js: unknown part ' + c.s.part);
  g.save(); g.globalAlpha = 1; f(g, c); g.restore();
}
