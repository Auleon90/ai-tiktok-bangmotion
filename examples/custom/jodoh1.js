// "Jodoh Dijemput atau Nggak Akan Ke Mana?" Part 1 — paper pop-up book, drawn per video (not the kit template).
// Look: the kit's own cut-paper vocabulary (demo/art.js + paper.js, MIT): textured paper pages, white-bordered card cut-outs with
// crescent shading, cards that stand up from the page, boards hanging on strings, real page turns between stages. Every beat of the
// voice-over is ACTED by big faceless figures (veiled women / men in caps, arms on pivots), with weather and mood shifts.
// Faceless figures only; the Prophet ﷺ is never drawn; Zaid & Zainab appear only as name tags.
// Scene field "part": hook | tulis | cerai | p1end.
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

// ================================================================ PART 1 — scene 1: hook / thumbnail
function hook(g, c) {
  const { lt, t } = c, s = c.s, w = k => wt(c, ...k);
  const tDij = w(['dijemput', 0, 1.6]), tMan = w(['mana', 0, 4.5]), tCer = w(['cerai', 0, 5.9]), tMen = w(['meninggal', 0, 8.4]), tEmp = w(['empat', 0, 10.8]), tDua = w(['dua', 0, 12.1]), tDal = w(['dalil', 0, 13.9]);
  spread(g, 'dusk'); roomTop(g);
  // hanging moon + stars (dusk sky)
  hang(g, lt, -1, 850, 640, 130, 130, yy => { const m = am('moon', () => A.moon(.03)); g.drawImage(m.c, 850, yy, 130, 130); }, { dir: -1 });
  decorBack(g, 'dusk', lt);
  // the girl at the crossroads: hands on her head (dizzy) at frame 0, then points right on "dijemput", left on "nggak ke mana"
  const Wg = figure('w', 'mustard'), fx = 540, fy = 1262, fs = 1.12;
  const lookR = env(lt, tDij - 1.4, tDij + 1, .3, .4), lookL = env(lt, tMan - 1.8, tMan + .9, .3, .4), book = pop(lt, tDal - .5, .5);
  const dizzy = Math.max(out(lt, tDij - 1.6, .4), env(lt, tCer - .2, tEmp, .4, .5)) * (1 - K.ss(K.seg(lt, tDal - .6, tDal - .3)));
  const hd = 2.78 + Math.sin(t * 5) * .05;
  let aR = K.lerp(.15, 1.7, lookR), aL = K.lerp(.15, 1.7, lookL); aR = K.lerp(aR, hd, dizzy); aL = K.lerp(aL, hd, dizzy); if (book > .02) { aR = K.lerp(aR, 1.0, Math.min(1, book)); aL = K.lerp(aL, 1.0, Math.min(1, book)); }
  const lean = (lookR - lookL) * .06 + Math.sin(t * 3) * .03 * dizzy, bob = Math.sin(t * 2.2) * 2;
  // dizzy swirl + little stars circling her head
  if (dizzy > .01) { const hx = fx + Math.sin(t * 3) * 4, hy = fy - 372 * fs; g.save(); g.globalAlpha *= dizzy; g.lineCap = 'round';
    g.strokeStyle = '#fffdf7'; g.lineWidth = 15; const sp = () => { g.beginPath(); for (let a = 0; a < TAU * 2.2; a += .15) { const r = 6 + a * 7; g.lineTo(hx + Math.cos(a + t * 4) * r, hy - 30 + Math.sin(a + t * 4) * r * .55); } };
    sp(); g.stroke(); g.strokeStyle = '#7a5a3a'; g.lineWidth = 7; sp(); g.stroke();
    for (let k = 0; k < 3; k++) { const a = t * 3 + k * TAU / 3; putA(g, am('star1', () => A.star(.012, '#ffe35a')), hx + Math.cos(a) * 100, hy - 20 + Math.sin(a) * 30, .55, { rot: a }); }
    g.restore(); }
  // the signpost behind her: DIJEMPUT → / ← NGGAK KE MANA (each wiggles when spoken)
  const px = 540, pb = 1196;
  put(g, ARTS.post(), px, pb, 1);
  const wR = env(lt, tDij - 1.2, tDij + 1.2, .25, .4), wL = env(lt, tMan - 1.8, tMan + 1, .25, .4);
  const arw = (dir, y, wig, id, txt, col) => { const it = ARTS.arrow(dir, col), ax = px + dir * 140; g.save(); g.translate(px, y); g.rotate(Math.sin(t * 9) * .05 * wig + dir * -.03); g.translate(-px, -y);
    put(g, it, ax, y, 1, { sa: .35 }); blk(g, id, txt, { x: ax - 120 - dir * 12, y: y - 30, w: 240, h: 56 }, { family: 'Lilita', weight: 400, size: 40, min: 24, color: '#fffaf0', align: 'center', valign: 'middle' }); g.restore(); };
  arw(-1, 690, wL, 'arL', 'NGGAK KE MANA', '#3b8f6a'); arw(1, 782, wR, 'arR', 'DIJEMPUT', '#d9573e');
  fig(g, Wg, fx, fy, fs, { aL, aR, lean, bob, hold: book > .02 ? (gg => { gg.save(); gg.translate(0, -150); gg.scale(.28 * book, .28 * book); put(gg, ARTS.bigBook(), 0, 60, 1); gg.restore(); }) : null });
  // torn heart on "cerai"; falling leaf + deeper dusk on "meninggal"
  const hu = vis(lt, tCer - .2, tMen + 1.6), split = K.eo(K.seg(lt, tCer + .4, tCer + 1.4)) * 34;
  if (hu > .01) { put(g, ARTS.heartHalf(-1), 800 - split, 930, hu * 1.05, { rot: -split * .006 }); put(g, ARTS.heartHalf(1), 800 + split, 930 + split * .3, hu * 1.05, { rot: split * .008 }); }
  const lf = K.seg(lt, tMen - .2, tMen + 3.2); if (lf > 0 && lf < 1) put(g, ARTS.leaf(), 150 + lf * 260 + Math.sin(lf * 9) * 40, 900 + lf * 330, 1.3, { rot: Math.sin(lf * 9) * .8 });
  decorFront(g, 'dusk', lt);
  mood(g, 0, .35 * env(lt, tMen - .3, tEmp + .3, .6, .5), '#4a4a7a');
  // the thumbnail title (there from frame 0) → flies up on "empat pertanyaan"; four question tags drop; two get PART 1, two PART 2
  titleBoard(g, lt, -1, 'h', s.headline, s.headline2, [{ words: ['DIJEMPUT'], col: RED }, { words: ['NGGAK', 'AKAN', 'KE', 'MANA?', 'MANA'], col: '#2f8f5a' }], {
    exit: tEmp - .5, after: yy => hang(g, lt, -1, 200, yy + 318, 680, 76, y2 => { board(g, 200, y2, 680, 76, '#ffd84a', 34); blk(g, 'sub', s.sub, { x: 228, y: y2 + 12, w: 624, h: 52 }, { ...BODY, weight: 700, size: 36, min: 22, align: 'center', valign: 'middle' }); }, { top: yy + 290 }) });
  const Q = [['1', 'DIJEMPUT?'], ['2', 'CERAI?'], ['3', 'WAFAT?'], ['4', 'JOMBLO?']];
  Q.forEach(([n, q], k) => { const cx = 178 + k * 230, on = k < 2, hl = K.ss(K.seg(lt, tDua + .2 + k * .1, tDua + .6 + k * .1));
    hang(g, lt, tEmp - .2 + k * .14, cx - 105, 236, 210, 150, yy => { board(g, cx - 105, yy, 210, 150, on ? K.mix(CREAM, '#ffe9a8', hl) : K.mix(CREAM, '#d9d2c6', hl), 18);
      blk(g, 'qn' + k, n, { x: cx - 90, y: yy + 10, w: 180, h: 60 }, { ...TITLE, size: 56, min: 30, align: 'center', valign: 'middle', color: on ? RED : '#8a7a6a' });
      blk(g, 'qt' + k, q, { x: cx - 92, y: yy + 74, w: 184, h: 50 }, { ...BODY, weight: 700, size: 32, min: 18, align: 'center', valign: 'middle' });
      if (hl > 0) { g.save(); g.translate(cx, yy + 168); g.rotate(on ? -.08 : .06); g.scale(hl, hl); g.translate(-cx, -yy - 168); const lab = on ? 'PART 1' : 'PART 2'; board(g, cx - 70, yy + 144, 140, 48, on ? GREEN : '#8d939e', 14);
        blk(g, 'qp' + k, lab, { x: cx - 64, y: yy + 146, w: 128, h: 44 }, { family: 'Lilita', weight: 400, size: 30, min: 18, color: '#fffaf0', align: 'center', valign: 'middle' }); g.restore(); }
    }, { dir: k % 2 ? 1 : -1 }); });
}

// ================================================================ scene 2: "sudah tertulis" — cosmos → path → two hadith → three ways
function tulis(g, c) {
  const s = c.s, w = k => wt(c, ...k);
  const T = { all: w(['allah', 0, 3.0]), men: w(['menuliskan', 0, 3.6]), sel: w(['seluruh', 0, 4.7]), lim: w(['lima', 0, 5.6]), cip: w(['menciptakan', 0, 7.1]), lan: w(['langit', 0, 7.6]), sem: w(['semua', 0, 9.0]), jod: w(['jodoh', 0, 10.6]),
    jadi: w(['jadi', 0, 13.3]), mana: w(['mana', 0, 15.0]), tapi: w(['tapi', 0, 15.9]), sisi: w(['sisi', 0, 17.8]), buk: w(['bukan', 0, 18.7]), kamu: w(['kamu', 0, 20.3]), pet: w(['petanya', 0, 21.4]), jal: w(['jalannya', 0, 22.3]), mel: w(['melangkah', 0, 24.3]),
    kar: w(['karena', 0, 25.1]), pem: w(['pemuda', 0, 27.8]), nik: w(['menikah', 0, 29.0]), aj: w(['mengajarkan', 0, 30.1]), pil: w(['memilih', 0, 30.8]), dua: w(['jadi', 1, 32.0]), sal: w(['salahnya', 0, 33.5]),
    reb: w(['rebahan', 0, 38.4]), y2: w(['yang', 2, 40.4]), cem: w(['cemas', 0, 42.9]), ter: w(['tergantung', 0, 44.4]), y3: w(['yang', 3, 45.6]), ber: w(['berusaha', 1, 46.9]), ten: w(['tenang', 0, 48.8]), has: w(['hasilnya', 0, 49.9]), atur: w(['atur', 0, 51.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => tulisCosmos(g, c, lt, T) },
    { t0: T.tapi, draw: (g, c, lt) => tulisPath(g, c, lt, T) },
    { t0: T.dua, draw: (g, c, lt) => tulisThree(g, c, lt, T) },
  ]);
}
function tulisCosmos(g, c, lt, T) {
  const t = c.t, dawn = K.ss(K.seg(lt, T.lan - .2, T.lan + 1.6));
  spread(g, 'cosmos'); if (dawn > 0) { g.save(); g.globalAlpha = dawn; spread(g, 'dawn'); g.restore(); } roomTop(g);
  // the world is created AFTER the writing: hills, trees, sun rise on "langit dan bumi"
  if (dawn > 0) { decorBack(g, 'dawn', lt, T.lan - .1); sunBob(g, 880, K.lerp(1250, 980, K.eo(K.seg(lt, T.lan, T.lan + 1.5))), .9, t, K.seg(lt, T.lan, T.lan + .6)); }
  // stars pinned to the sky, twinkling (fade as the dawn comes)
  const SP = [[130, 300], [960, 420], [120, 560], [950, 660], [190, 820], [890, 880], [330, 1000], [760, 1040], [90, 1080]]; for (let k = 0; k < 9; k++) { const [x, y] = SP[k], sc = .7 + (k % 3) * .2; putA(g, am('star' + (k % 3 ? 1 : 0), () => A.star(.012, k % 3 ? '#ffe35a' : '#fff3b0')), x, y, sc * .9 * (1 + .12 * Math.sin(t * 3 + k)) * (1 - dawn * .7), { shadow: false }); }
  // the great book of decree: written line by line, makhluk fly into its pages
  const bu = pop(lt, T.all - .4, .6), bx = 540, by = 860, bs = 1;
  if (bu > .01) {
    rays(g, bx, by - 160, 520, bu, t);
    g.save(); g.translate(bx, by); g.scale(bu, bu); g.translate(-bx, -by); put(g, ARTS.bigBook(), bx, by, bs, { sa: .4 });
    const rows = 6; for (let k = 0; k < rows * 2; k++) { const side = k < rows ? -1 : 1, r = k % rows, ww = side < 0 ? (r === rows - 1 ? 150 : 210) : (r === rows - 1 ? 120 : 210);
      const u = K.seg(lt, T.men + k * .42, T.men + k * .42 + .4); if (u <= 0) continue; const x0 = side < 0 ? bx - 262 : bx + 42, yy = by - 270 + 64 + r * 34;
      g.strokeStyle = 'rgba(70,46,24,.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, yy); for (let j = 0; j <= 12 * u; j++) g.lineTo(x0 + j / 12 * ww, yy + Math.sin(j * 2.1 + k) * 3); g.stroke(); }
    // "jodoh" — a red heart sealed on the right page
    const hj = pop(lt, T.jod - .1, .5); if (hj > .01) { put(g, ARTS.heart('#e8413a'), bx + 150, by - 110, 1.1 * hj); }
    g.restore();
    // the quill that writes
    const k = Math.min(11, Math.floor(Math.max(0, lt - T.men) / .42)), side = k < 6 ? -1 : 1, r = k % 6, fu = K.seg(lt, T.men + k * .42, T.men + k * .42 + .4);
    const qx = (side < 0 ? bx - 262 : bx + 42) + fu * 200, qy = by - 270 + 64 + r * 34;
    if (lt < T.sem + .5) put(g, ARTS.quill(), qx, qy + 4, 1, { rot: .5 + Math.sin(t * 14) * .05, alpha: bu * out(lt, T.sem + .1, .4) });
  }
  // every creature flies into the book
  const IC = [ARTS.fish(), ARTS.bird(), ARTS.heart('#ff8fb1'), ARTS.house(), am('fl30', () => A.flower(.04, '#ff7a7a', 30)), ARTS.bird()];
  IC.forEach((it, k) => { const u = K.eio(K.seg(lt, T.sel + k * .22, T.sel + k * .22 + 1.1)); if (u <= 0 || u >= 1) return; const a = k / IC.length * TAU + 1, r0 = 470;
    const x = K.lerp(540 + Math.cos(a) * r0, 540 + (k % 2 ? 140 : -140), u), y = K.lerp(820 + Math.sin(a) * r0 * .7, 760, u), sc = (1 - u * .7);
    if (it.w > 5) put(g, it, x, y, sc); else putA(g, it, x, y, sc * 1.4); });
  // 50.000 TAHUN counter (pull-tab board), then "langit & bumi" tag
  const n = Math.round(50000 * K.eo(K.seg(lt, T.lim - .1, T.lim + 1.1)));
  hang(g, lt, T.lim - .4, 250, 214, 580, 150, yy => { board(g, 250, yy, 580, 150);
    blk(g, 'cnt', n.toLocaleString('id-ID') + ' TAHUN', { x: 280, y: yy + 14, w: 520, h: 88 }, { ...TITLE, size: 80, min: 40, align: 'center', valign: 'middle', color: RED });
    blk(g, 'cnt2', 'sebelum langit & bumi', { x: 280, y: yy + 96, w: 520, h: 40 }, { ...BODY, size: 32, min: 20, align: 'center', valign: 'middle', color: '#6a5444' }); }, { exit: T.jadi - .5 });
  tag(g, lt, T.all - .3, 'hr', 'HR. Muslim 2653', 900, 214, { size: 26, exit: T.lim - .6, fill: '#fff3d6' });
  // "jadi benar, jodoh nggak akan ke mana" ✓
  titleBoard(g, lt, T.jadi - .3, 'jb', 'JODOH NGGAK AKAN KE MANA', null, [{ words: ['KE', 'MANA'], col: '#2f8f5a' }], { y: 214, h: 150, w: 880, x: 100, size: 66,
    after: yy => stamp(g, 930, yy + 150, pop(lt, T.mana - .1, .4), true, 38) });
  if (dawn > 0) decorFront(g, 'dawn', lt, T.lan + .2);
}
function tulisPath(g, c, lt, T) {
  const t = c.t;
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 210, 300, .8, 3, '#ffffff', 1);
  // the book of decree, high up "di sisi Allah", behind clouds and light — out of her reach
  const up = K.eo(K.seg(lt, T.buk - .3, T.buk + 1.2)), gone = out(lt, T.kar - .2, .6);
  if (gone > .01) { g.save(); g.globalAlpha *= gone; rays(g, 640, 430 - up * 30, 380, 1, t);
    put(g, ARTS.bigBook(), 640, 520 - up * 40, .55, { sa: .3 });
    hangCloud(g, lt, -1, 520, 470 - up * 30, 1.0, 5, '#ffffff', -1); hangCloud(g, lt, -1, 800, 470 - up * 30, .9, 7, '#ffffff', 1); g.restore(); }
  tag(g, lt, T.sisi - .3, 'sisi', 'DI SISI ALLAH', 640, 226, { size: 34, fill: '#fff3d6', exit: T.kar - .4 });
  decorBack(g, 'meadow', lt, -1, { skip: [3] });
  // the stepping stones appear only where she steps; fog hides the rest of the road
  const wu = K.seg(lt, T.jal, T.mel + .9), fx = K.lerp(220, 640, K.ss(wu)), walking = wu > 0 && wu < 1;
  for (let k = 0; k < 7; k++) { const sx = 210 + k * 80, su = pop(lt, T.jal + (sx - 220) / 420 * (T.mel + .9 - T.jal) - .15, .35); if (sx <= fx + 50) put(g, ARTS.stone(k), sx, 1310 + (k % 2) * 14, su, { sy: 4, blur: 4 }); }
  const Wg = figure('w', 'blue'), reach = env(lt, T.buk - .4, T.kamu + .4, .4, .5), ph = walking ? (lt - T.jal) * 7 : 0, wk = walking ? walk(ph) : { bob: Math.sin(t * 2) * 2 };
  fig(g, Wg, fx, 1278, 1.05, { ...wk, aR: reach > .01 ? K.lerp(.2, 2.75, reach) : wk.aR, lean: (wk.lean || 0) + reach * .05 });
  if (reach > .2) stamp(g, 470, 620, pop(lt, T.buk + .3, .35), false, 30);
  // fog bands roll in on "tidak pernah melihat petanya" and lift just ahead of her as she walks
  const fogIn = K.eo(K.seg(lt, T.kamu - .2, T.kamu + 1)) * out(lt, T.kar - .3, .8);
  for (let k = 0; k < 3; k++) { const fx0 = Math.max(fx + 80 + k * 70, K.lerp(1250, 340 + k * 160, fogIn)); put(g, ARTS.fog(k), fx0 + 230, 1300 + k * 30, 1.1, { shadow: false, alpha: .95 * Math.min(1, fogIn * 3) }); }
  bubble(g, 'pt', '?', 150, 660, 120, 110, [fx - 30, 900], pop(lt, T.pet - .2, .4) * out(lt, T.jal, .3), { size: 70 });
  // the two teachings: hanging scroll-boards
  hang(g, lt, T.kar + .2, 70, 214, 940, 190, yy => { board(g, 70, yy, 940, 190, '#fff9ec');
    blk(g, 'q1', '“Wahai para pemuda, siapa yang mampu, menikahlah.”', { x: 110, y: yy + 16, w: 860, h: 116 }, { ...BODY, size: 44, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['MENIKAHLAH'], col: RED }], BROWN, RED) });
    blk(g, 'r1', 'HR. Bukhari 5065 · Muslim 1400', { x: 110, y: yy + 134, w: 860, h: 38 }, { family: 'Fredoka', weight: 700, size: 28, min: 18, color: '#9a6a3a', align: 'center', valign: 'middle' }); }, { exit: T.dua - .2 });
  hang(g, lt, T.aj - .2, 150, 440, 780, 150, yy => { board(g, 150, yy, 780, 150, '#f3fbef');
    blk(g, 'q2', '“Pilihlah karena agamanya.”', { x: 180, y: yy + 14, w: 720, h: 80 }, { ...BODY, size: 46, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['AGAMANYA'], col: GREEN }], BROWN, GREEN) });
    blk(g, 'r2', 'HR. Bukhari 5090', { x: 180, y: yy + 98, w: 720, h: 36 }, { family: 'Fredoka', weight: 700, size: 28, min: 18, color: '#5a8a4a', align: 'center', valign: 'middle' }); }, { dir: -1, exit: T.dua - .2 });
  // a young man walks in on "pemuda"; a ring pops between them on "menikah"
  const Mg = figure('m', 'teal'), mu = K.seg(lt, T.pem - .6, T.pem + 1.2), mx = K.lerp(1150, 900, K.ss(mu)), mw = mu > 0 && mu < 1;
  if (lt > T.pem - .6) fig(g, Mg, mx, 1282, 1.02, mw ? walk((lt - T.pem) * 7) : { bob: Math.sin(t * 2 + 1) * 2, aL: K.lerp(.12, .8, pop(lt, T.nik, .4)) });
  const rg = pop(lt, T.nik - .1, .45); if (rg > .01) { g.save(); g.translate(830, 900); g.scale(rg, rg); g.strokeStyle = BROWN; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#8fd0ff'; g.strokeStyle = BROWN; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -30); g.lineTo(0, -52); g.lineTo(14, -30); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  decorFront(g, 'meadow', lt, -1, { skip: [0] });
}
function tulisThree(g, c, lt, T) {
  const t = c.t;
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 170, 470, .7, 3, '#ffffff', 1);
  decorBack(g, 'meadow', lt, -1, { skip: [2, 3] });
  titleBoard(g, lt, T.dua - .1, 'db', 'DUA-DUANYA BENAR', null, [{ words: ['BENAR'], col: '#2f8f5a' }], { y: 214, h: 140, w: 820, x: 130, size: 74,
    after: yy => tag(g, lt, T.sal - .2, 'sal', 'salah kalau cuma pegang satu', 540, yy + 172, { size: 30, fill: '#ffe4dc', top: yy + 140, color: '#a3302a' }) });
  const act = k => [T.sal + 1.8, T.y2 - .2, T.y3 - .2][k], X = [205, 540, 870], fy = 1290, s = .86;
  // 1) only "nggak akan ke mana" → rebahan, waiting on a mat, phone, Zzz
  const u1 = pop(lt, act(0) - .3, .5), dim1 = .35 * K.ss(K.seg(lt, T.y2, T.y2 + .5));
  if (u1 > .01) { g.save(); g.globalAlpha *= 1 - dim1;
    put(g, ARTS.mat(), X[0] + 10, fy - 8, .82, { u: u1, sy: 3 }); put(g, ARTS.pillow(), X[0] - 92, fy - 34, .8, { u: u1 });
    g.save(); g.translate(X[0] + 140, fy - 40); g.rotate(-Math.PI / 2 + .02 * Math.sin(t * 1.5)); fig(g, figure('m', 'purple'), 0, 0, .7, { u: u1, aR: 2.2 + Math.sin(t * 2) * .1, aL: .1 }); g.restore();
    put(g, ARTS.phone(), X[0] - 20, fy - 150, .9 * u1, { rot: -.3 });
    for (let k = 0; k < 3; k++) { const z = (t * .6 + k / 3) % 1; blk(g, 'z' + k, 'Z', { x: X[0] + 30 + z * 70, y: fy - 200 - z * 120 - k * 6, w: 50, h: 50 }, { ...TITLE, size: 34 + k * 8, min: 20, color: '#7a5fb0', alpha: u1 * Math.sin(z * Math.PI) }); }
    bubble(g, 'b1', 'Nanti juga datang sendiri…', 60, 700, 330, 130, [X[0] - 40, fy - 170], pop(lt, act(0) + .3, .4) * out(lt, T.y2 + .3, .3), { size: 34 });
    tag(g, lt, T.reb - .2, 'reb', 'REBAHAN', X[0], 900, { size: 32, top: 860, fill: '#efe6ff' });
    stamp(g, X[0] + 100, 1050, pop(lt, T.reb + .3, .35), false, 28); g.restore(); }
  // 2) only "harus dijemput" → cemas: pacing under her own little storm, sweat drops
  const u2 = pop(lt, act(1) - .2, .5), dim2 = .35 * K.ss(K.seg(lt, T.y3, T.y3 + .5));
  if (u2 > .01) { g.save(); g.globalAlpha *= 1 - dim2; const pace = Math.sin((lt - act(1)) * 2.6), ph = (lt - act(1)) * 9;
    const cx2 = X[1] + pace * 60; putA(g, ARTS.cloud(9, '#8c93a3'), cx2, 740, .85 * u2);
    rain(g, t, u2, { x0: cx2 - 120, x1: cx2 + 130, y0: 860, y1: fy - 20 }, 26);
    fig(g, figure('w', 'red'), cx2, fy, s, { ...walk(ph, 1.2), aL: 2.5 + Math.sin(t * 8) * .15, aR: 2.5 - Math.sin(t * 8) * .15, flip: Math.cos((lt - act(1)) * 2.6) < 0, u: u2 });
    for (let k = 0; k < 3; k++) { const d = (t * 1.4 + k / 3) % 1; g.fillStyle = `rgba(143,208,255,${1 - d})`; g.beginPath(); g.ellipse(cx2 + (k - 1) * 46, fy - 330 + d * 60, 7, 11, 0, 0, TAU); g.fill(); }
    bubble(g, 'b2', 'Semua tergantung aku!', 380, 610, 320, 120, [X[1], 860], pop(lt, act(1) + .5, .4) * out(lt, T.y3 + .3, .3), { size: 34, fill: '#ffece8' });
    tag(g, lt, T.cem - .2, 'cem', 'CEMAS', X[1], 900, { size: 32, top: 860, fill: '#ffe4dc' });
    stamp(g, X[1] + 84, 1050, pop(lt, T.cem + .3, .35), false, 28); g.restore(); }
  // 3) the right way: plant, water (berusaha) → stand calm, the sun comes out, the tree grows (hasil diatur Allah)
  const u3 = pop(lt, act(2) - .2, .5);
  if (u3 > .01) { const work = env(lt, T.ber - .5, T.ten, .3, .4), calm = K.ss(K.seg(lt, T.ten - .2, T.ten + .6)), grow = K.eo(K.seg(lt, T.ber + .3, T.atur + .4));
    sunBob(g, X[2] + 20, 700, .55, t, calm);
    put(g, ARTS.mound(), X[2] + 60, fy + 6, .9, { u: u3, sy: 3 });
    if (grow > .01) card(g, am('lt6', () => A.lolliTree(.11, '#62c24c', '#3e9a34', 6)), X[2] + 60, fy, 1, grow * .95);
    for (let k = 0; k < 3; k++) { const fu = pop(lt, T.has + k * .25, .4); if (fu > .01) put(g, ARTS.heart(['#ff7a7a', '#ffd23f', '#ff8fb1'][k]), X[2] + 20 + k * 40, fy - 230 - (k % 2) * 30, .45 * fu); }
    const Wg = figure('w', 'green'), fx = X[2] - 60;
    fig(g, Wg, fx, fy, s, { u: u3, lean: work * .22, aR: work > .01 ? 1.2 : K.lerp(.12, -.5, calm), aL: K.lerp(.12, -.5, calm), bob: Math.sin(t * 2) * 2 });
    if (work > .01) { put(g, ARTS.can(), fx + 96, fy - 150, .9, { rot: .35 * work, alpha: work });
      for (let k = 0; k < 6; k++) { const d = (t * 2 + k / 6) % 1; g.fillStyle = `rgba(110,190,240,${work * (1 - d)})`; g.beginPath(); g.ellipse(fx + 150 + d * 20, fy - 140 + d * 130, 5, 8, 0, 0, TAU); g.fill(); } }
    bubble(g, 'b3', 'Aku usahakan, Allah yang atur.', 690, 610, 330, 120, [X[2] - 40, 880], pop(lt, T.ten - .1, .4), { size: 32, fill: '#effbea' });
    tag(g, lt, T.y3 + .2, 'ok', 'USAHA, LALU TENANG', X[2] - 70, 900, { size: 26, top: 860, fill: '#e6f7dc', maxW: 330 });
    stamp(g, X[2] + 120, 1050, pop(lt, T.ten + .2, .35), true, 32); }
  decorFront(g, 'meadow', lt);
}

// ================================================================ scene 3: cerai ≠ bukan jodoh
function cerai(g, c) {
  const w = k => wt(c, ...k);
  const T = { sel: w(['selama', 0, 3.1]), dia: w(['dialah', 0, 4.3]), per: w(['perceraiannya', 0, 6.0]), tak: w(['takdir', 0, 6.9]), lagi: w(['lagi', 0, 9.0]), ber: w(['berikutnya', 0, 10.0]), jod: w(['jodoh', 3, 12.0]), nam: w(['nama', 0, 13.2]),
    alq: w(['al-quran', 0, 14.9]), zaid: w(['zaid', 0, 16.5]), bc: w(['bercerai', 1, 18.0]), zai: w(['zainab', 0, 18.7]), set: w(['setelah', 0, 20.5]), ist: w(['istri', 0, 22.2]), per2: w(['perintah', 0, 25.2]),
    cer: w(['cerai', 0, 26.1]), dis: w(['disukai', 0, 27.9]), tapi: w(['tapi', 0, 28.9]), atu: w(['aturan', 0, 30.4]), jan: w(['berjanji', 0, 32.0]), pis: w(['berpisah', 0, 33.9]), cuk: w(['mencukupi', 0, 35.6]), mas: w(['masing-masing', 0, 36.3]), kar: w(['karunia-nya', 0, 37.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => ceraiCouple(g, c, lt, T) },
    { t0: T.alq, draw: (g, c, lt) => ceraiZaid(g, c, lt, T) },
    { t0: T.cer, draw: (g, c, lt) => ceraiRiver(g, c, lt, T) },
  ]);
}
function ceraiCouple(g, c, lt, T) {
  const t = c.t, s = c.s, sad = env(lt, T.per - .2, T.lagi, .4, .6);
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 190, 430, .7, 3, '#ffffff', 1); hangCloud(g, lt, -1, 900, 360, .6, 5, '#ffffff', -1);
  decorBack(g, 'meadow', lt, -1, { skip: [3] });
  put(g, ARTS.house(), 540, 1206, 1.05, { sa: .3 });
  const Mg = figure('m', 'blue'), Wg = figure('w', 'red'), Ng = figure('m', 'green');
  const apart = K.ss(K.seg(lt, T.per + .3, T.per + 1.6)), ph = (lt - T.per) * 7, moving = apart > 0 && apart < 1;
  const mx = K.lerp(410, 200, apart), wx = K.lerp(670, 860, apart), fy = 1290;
  const back2 = K.ss(K.seg(lt, T.lagi - .6, T.lagi + .2));   // she turns back to centre-right for the new chapter
  const n = K.ss(K.seg(lt, T.lagi - .4, T.ber - .3)), nx = K.lerp(1180, 700, n), nWalk = n > 0 && n < 1;
  const m1 = moving ? walk(ph) : { bob: Math.sin(t * 2) * 2 }, w1 = moving ? walk(ph + 1) : { bob: Math.sin(t * 2 + 1) * 2 };
  // the red thread between them (snips on "perceraiannya")
  const hM = handAt(Mg, mx, fy, 1, 1, .9), hW = handAt(Wg, wx, fy, 1, -1, .9), snip = lt > T.per + .1;
  if (!snip) thread(g, [hM, [(hM[0] + hW[0]) / 2, Math.max(hM[1], hW[1]) + 40 + Math.sin(t * 2) * 6], hW], 1);
  else if (apart < 1) { const d = 1 - apart; g.save(); g.globalAlpha *= d; thread(g, [hM, [hM[0] + 60, hM[1] + 70 * apart + 30]], 1); thread(g, [hW, [hW[0] - 60, hW[1] + 70 * apart + 30]], 1); g.restore(); }
  if (lt > T.per && lt < T.per + .6) { const u = K.seg(lt, T.per, T.per + .6); g.save(); g.translate(540, 1150); g.rotate(u * 2); g.globalAlpha = 1 - u; g.strokeStyle = GOLD; g.lineWidth = 6; for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(20 + u * 30, 0); g.lineTo(46 + u * 50, 0); g.stroke(); } g.restore(); }
  fig(g, Mg, mx, fy, 1, { ...m1, aR: snip ? (moving ? m1.aR : .15) : .9, flip: apart > .02 });
  fig(g, Wg, wx, fy, 1, { ...w1, aL: snip ? (moving ? w1.aL : .15) : .9, flip: apart > .02 && back2 < .5, aR: K.lerp(.12, .9, K.ss(K.seg(lt, T.ber - .3, T.ber + .3))) });
  // the next chapter: a new man walks in, a new thread ties on "berikutnya pun jodohmu"
  if (n > 0) { fig(g, Ng, nx, fy + 4, 1, nWalk ? walk((lt - T.lagi) * 7) : { bob: Math.sin(t * 2 + 2) * 2, aL: K.lerp(.12, .9, K.ss(K.seg(lt, T.ber - .3, T.ber + .3))), flip: false });
    const tu = K.seg(lt, T.ber - .2, T.ber + .7); if (tu > 0) { const a = handAt(Wg, wx, fy, 1, 1, .9), b = handAt(Ng, nx, fy + 4, 1, -1, .9); thread(g, [a, [(a[0] + b[0]) / 2, a[1] + 40], b], tu); } }
  // hearts while married; rain while parting
  const hu = env(lt, T.sel - .2, T.per, .3, .3); for (let k = 0; k < 4; k++) { const d = (t * .5 + k / 4) % 1; if (hu > .01) put(g, ARTS.heart('#ff7a8a'), 540 + Math.sin(d * 6 + k) * 60, 1000 - d * 260, .5 * hu * (1 - d * .5), { alpha: 1 - d }); }
  decorFront(g, 'meadow', lt);
  mood(g, .75 * sad, .25 * sad); rain(g, t, sad * .9);
  // boards: the question, then the answers in order
  titleBoard(g, lt, -1, 'cq', s.headline, null, [{ words: ['CERAI'], col: RED }], { y: 214, h: 140, w: 820, x: 130, size: 80, exit: T.dia - .4 });
  tag(g, lt, T.dia + .15, 'jm', 'SELAMA MENIKAH: DIALAH JODOHMU', 540, 230, { size: 34, fill: '#fff3f3', exit: T.tak - .8 });
  tag(g, lt, T.tak - .2, 'tk', 'PERCERAIANNYA JUGA TAKDIR', 540, 230, { size: 34, fill: '#eef0f4', exit: T.lagi });
  tag(g, lt, T.ber - .1, 'b2', 'YANG BERIKUTNYA PUN JODOHMU', 540, 230, { size: 34, fill: '#eefbe8' });
  tag(g, lt, T.jod - .2, 'nm', 'jodoh bukan selalu satu nama seumur hidup', 540, 340, { size: 30, fill: '#fff9e8', top: 292, dir: -1 });
  stamp(g, 760, 1000, pop(lt, T.dia + .3, .35), true, 30);
}
function ceraiZaid(g, c, lt, T) {
  const t = c.t;
  spread(g, 'parch'); roomTop(g);
  decorBack(g, 'parch', lt, -1, { skip: [2, 3] });
  const light = K.ss(K.seg(lt, T.per2 - .5, T.per2 + .6));
  // the scroll title: QS. Al-Ahzab: 37
  hang(g, lt, T.alq - .1, 120, 214, 840, 120, yy => { board(g, 120, yy, 840, 120, '#fff6e0');
    blk(g, 'ay', 'QS. Al-Ahzab: 37', { x: 150, y: yy + 14, w: 780, h: 90 }, { ...TITLE, size: 66, min: 34, align: 'center', valign: 'middle', color: '#7a3f1a' }); });
  // two anonymous, faceless figures (sepia = a story from history); the thread between them snips on "Jahsy"
  const zu = pop(lt, T.zaid - .3, .5), bu = pop(lt, T.zai - .3, .5), leave = K.ss(K.seg(lt, T.set - .2, T.set + 1.4)), move = K.eio(K.seg(lt, T.set + .2, T.set + 1.8));
  const zx = K.lerp(300, 110, leave), bx = K.lerp(770, 540, move), fy = 1290;
  rays(g, bx, 980, 520, light, t, '255,226,140');
  const Zg = figure('m', 'sepiaB'), Bg = figure('w', 'sepiaR'), sn = lt > T.zai + 1.1;
  const hz = handAt(Zg, zx, fy, 1, 1, .85), hb = handAt(Bg, bx, fy, 1, -1, .85), th = K.seg(lt, T.zai + .1, T.zai + .6);
  if (th > 0 && lt < T.set + .6) { if (!sn) thread(g, [hz, [(hz[0] + hb[0]) / 2, hz[1] + 50], hb], th); else { const d = K.seg(lt, T.zai + 1.1, T.zai + 1.8); g.save(); g.globalAlpha *= out(lt, T.set, .5); thread(g, [hz, [hz[0] + 60, hz[1] + 40 + d * 50]], 1); thread(g, [hb, [hb[0] - 60, hb[1] + 40 + d * 50]], 1); g.restore(); } }
  if (lt > T.zai + 1.1 && lt < T.zai + 1.7) { const u = K.seg(lt, T.zai + 1.1, T.zai + 1.7); g.save(); g.translate(530, hz[1] + 50); g.rotate(u * 2); g.globalAlpha = 1 - u; g.strokeStyle = GOLD; g.lineWidth = 6; for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.moveTo(20 + u * 30, 0); g.lineTo(46 + u * 50, 0); g.stroke(); } g.restore(); }
  const zw = leave > 0 && leave < 1, bw = move > 0 && move < 1;
  fig(g, Zg, zx, fy, 1, { u: zu, alpha: out(lt, T.set + 1, .5), ...(zw ? walk((lt - T.set) * 7) : { bob: Math.sin(t * 2) * 2, aR: sn ? .15 : .85 }), flip: leave > .02 });
  fig(g, Bg, bx, fy, 1, { u: bu, ...(bw ? walk((lt - T.set) * 7 + 1) : { bob: Math.sin(t * 2 + 1) * 2, aL: sn ? K.lerp(.15, 2.3, light) : .85, aR: K.lerp(.12, 2.3, light) }), flip: bw });
  tag(g, lt, T.zaid - .2, 'za', 'ZAID BIN HARITSAH', 290, 700, { size: 36, fill: '#e9eef6', top: 334, exit: T.set });
  tag(g, lt, T.zai - .2, 'zb', 'ZAINAB BINTI JAHSY', bx, 700, { size: 36, fill: '#fbeae6', top: 334, dir: -1 });
  tag(g, lt, T.bc - .1, 'bc', 'bercerai', 540, 450, { size: 34, fill: '#eef0f4', top: 334, exit: T.set - .1 });
  tag(g, lt, T.ist - .3, 'is', 'lalu menjadi istri Rasulullah', 540, 420, { size: 36, fill: '#fff3d6', top: 334 });
  tag(g, lt, T.per2 - .3, 'pa', 'ATAS PERINTAH ALLAH', 540, 590, { size: 40, fill: '#fff9e0', top: 500, color: '#7a3f1a' });
  card(g, am('hz', () => A.hill(.3, .05, '#e7d8b6', '#cdbb93', 40, { bumps: 4 })), 540, BK.gut + 190, 1, 1);
  decorFront(g, 'parch', lt, -1, { skip: [0] });
}
function ceraiRiver(g, c, lt, T) {
  const t = c.t, grey = env(lt, -1, T.tapi + .4, .1, .6), gift = K.ss(K.seg(lt, T.cuk - .3, T.cuk + 1));
  spread(g, 'river'); roomTop(g);
  hangCloud(g, lt, -1, 200, 360, .7, 3, '#ffffff', 1); hangCloud(g, lt, -1, 880, 330, .6, 9, '#ffffff', -1);
  decorBack(g, 'river', lt, -1, { skip: [2, 3] });
  // the river between two banks
  card(g, am('wv', () => A.waveStrip(.56, .05, '#7fc3e0', '#4a9fc6', 3)), 540, BK.gut + 70, 1, 1, Math.sin(t * 1.5) * .006);
  // gifts on each side: a tree grows, flowers pop, a sun over each; they lift their hands
  for (const [x, k] of [[200, 0], [880, 1]]) { sunBob(g, x + (k ? -40 : 40), 780, .45, t + k, gift);
    const tu = K.eo(K.seg(lt, T.cuk + k * .2, T.kar + .5)); if (tu > .01) card(g, am('ltr' + k, () => A.lolliTree(.1, '#62c24c', '#3e9a34', 8 + k)), x + (k ? 90 : -90), BK.gut + 40, 1, tu);
    for (let j = 0; j < 3; j++) { const fu = pop(lt, T.mas + j * .2 + k * .1, .4); if (fu > .01) card(g, am('flr' + j, () => A.flower(.04, ['#ff7a7a', '#ffd23f', '#c86ad8'][j], 40 + j)), x - 40 + j * 40 + (k ? -30 : 30), BK.gut + 120, fu, 1); }
    for (let j = 0; j < 6; j++) { const d = (t * .5 + j / 6) % 1; if (gift > .01) { g.fillStyle = `rgba(255,214,90,${gift * (1 - d)})`; g.beginPath(); g.arc(x - 70 + K.hash(j + k * 7) * 140, 500 + d * 640, 6, 0, TAU); g.fill(); } } }
  const pray = K.ss(K.seg(lt, T.mas - .2, T.mas + .5));
  fig(g, figure('w', 'red'), 230, 1288, 1, { bob: Math.sin(t * 2) * 2, lean: .04 * (1 - pray), aL: K.lerp(.1, 2.3, pray), aR: K.lerp(.1, 2.3, pray) });
  fig(g, figure('m', 'blue'), 850, 1288, 1, { bob: Math.sin(t * 2 + 1) * 2, lean: -.04 * (1 - pray), aL: K.lerp(.1, 2.3, pray), aR: K.lerp(.1, 2.3, pray) });
  decorFront(g, 'river', lt);
  mood(g, .7 * grey, .2 * grey);
  titleBoard(g, lt, T.cer - .3, 'ct', 'CERAI BUKAN HAL YANG DISUKAI', null, [{ words: ['DISUKAI'], col: RED }], { y: 214, h: 140, w: 900, x: 90, size: 60, exit: T.tapi - .2 });
  titleBoard(g, lt, T.tapi, 'ca', 'TAPI DIATUR DENGAN JELAS', null, [{ words: ['DIATUR'], col: '#2f8f5a' }], { y: 214, h: 140, w: 900, x: 90, size: 64 });
  hang(g, lt, T.jan - .1, 110, 400, 860, 230, yy => { board(g, 110, yy, 860, 230, '#fffaf0');
    blk(g, 'an', '“Jika keduanya bercerai, Allah akan mencukupi masing-masing dari karunia-Nya.”', { x: 150, y: yy + 18, w: 780, h: 150 }, { ...BODY, size: 42, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['MENCUKUPI', 'MASING-MASING'], col: '#2f8f5a' }], BROWN, GREEN) });
    blk(g, 'anr', 'QS. An-Nisa: 130', { x: 150, y: yy + 172, w: 780, h: 40 }, { family: 'Fredoka', weight: 700, size: 30, min: 18, color: '#9a6a3a', align: 'center', valign: 'middle' }); }, { top: 354, dir: -1 });
}

// ================================================================ scene 4: what part 2 answers + CTA
function p1end(g, c) {
  const { lt, t } = c, s = c.s, w = k => wt(c, ...k);
  const T = { waf: w(['wafat', 0, 1.4]), dan: w(['dan', 0, 3.4]), mem: w(['memilih', 0, 4.9]), cal: w(['calon', 0, 7.2]), jom: w(['jomblo', 0, 8.0]), itu: w(['itu', 0, 9.2]), part: w(['part', 0, 10.4]), tul: w(['tulis', 0, 11.7]) };
  spread(g, 'night'); roomTop(g);
  hang(g, lt, -1, 860, 560, 120, 120, yy => { const m = am('moon', () => A.moon(.03)); g.drawImage(m.c, 860, yy, 120, 120); }, { dir: -1 });
  decorBack(g, 'night', lt, -1, { skip: [3] });
  // left: a woman with a lantern walks slowly toward a soft light (wafat sebelum menikah)
  const wu = K.seg(lt, .2, T.dan + 3), lx = K.lerp(330, 150, K.ss(wu));
  rays(g, 110, 1000, 300, pop(lt, T.waf - .3, .6), t, '255,236,170');
  const Lg = figure('w', 'purple'), wk = walk(lt * 4, .5); fig(g, Lg, lx, 1286, .95, { ...wk, lean: 0, aR: 1.05, flip: true });
  { const hx = lx - (Lg.sh[0] + Math.sin(1.05) * Lg.len) * .95, hy = 1286 - wk.bob + (Lg.sh[1] + Math.cos(1.05) * Lg.len) * .95; rays(g, hx, hy + 60, 150, .9 + .1 * Math.sin(t * 6), t, '255,214,110'); put(g, ARTS.lantern(), hx, hy - 8, 1, { rot: Math.sin(t * 2) * .08 }); }
  // right: a man alone on a bench, the empty place, a dotted "calon pasangan" appears, "?"
  if (lt > T.mem - .4) fig(g, figure('m', 'teal'), 700, 1300, .95, { u: pop(lt, T.mem - .3, .5), bob: Math.sin(t * 2) * 1.5, aL: .25, aR: .3 });
  put(g, ARTS.bench(), 760, 1296, 1, { u: pop(lt, T.mem - .4, .5) });
  const du = pop(lt, T.cal - .2, .5); if (du > .01) { g.save(); g.globalAlpha *= .9 * du; put(g, ARTS.dotted(), 930, 1290, .9, { shadow: false }); g.restore(); }
  bubble(g, 'qj', '?', 840, 760, 110, 110, [920, 940], pop(lt, T.jom - .1, .4), { size: 72 });
  decorFront(g, 'night', lt);
  // boards
  titleBoard(g, lt, -1, 'w1', s.q1, null, [{ words: ['WAFAT'], col: RED }], { y: 214, h: 130, w: 900, x: 90, size: 64 });
  titleBoard(g, lt, T.dan - .2, 'w2', s.q2, null, [{ words: ['JOMBLO'], col: RED }], { y: 380, h: 130, w: 900, x: 90, size: 60, top: 344 });
  // PART 2 stamp board, then the CTA bubble pointing to the comments
  const pu = pop(lt, T.itu - .1, .5);
  if (pu > .01) { g.save(); g.translate(540, 640); g.rotate(-.06); g.scale(pu, pu); g.translate(-540, -640); board(g, 360, 570, 360, 130, RED, 26);
    blk(g, 'p2', s.label || 'PART 2', { x: 380, y: 584, w: 320, h: 100 }, { ...TITLE, size: 92, min: 40, align: 'center', valign: 'middle', color: '#fffaf0' }); g.restore(); }
  bubble(g, 'cta', 'Tulis di komentar: pertanyaan mana yang paling ingin kamu tahu?', 150, 760, 600, 170, [880, 1180], pop(lt, T.tul - .2, .5), { size: 36, tx: .7 });
}

// ---------------------------------------------------------------- entry
const PARTS = { hook, tulis, cerai, p1end };
export function prep(c) { K = c.K; }
export default function (g, c) {
  K = c.K; const f = PARTS[c.s.part]; if (!f) throw new Error('jodoh1.js: unknown part ' + c.s.part);
  g.save(); g.globalAlpha = 1; f(g, c); g.restore();
}
