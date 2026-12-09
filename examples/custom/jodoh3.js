// "Jodoh yang Sering Disalahpahami" Part 3 — "Nikah itu wajib?" — paper pop-up book, drawn per video (same hand-made world as
// Part 1–2: jodoh1.js / jodoh2.js). Boards on strings, page turns between stages, big faceless figures acting every VO beat.
// The Prophet ﷺ is never drawn (his words appear on boards, with light); scholars are named on boards only.
// Scene field "part": p3hook | teks | sikap | hukum | p3end.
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
    const ex = key[0] === '=', kk = ex ? key.slice(1) : key;
    if ((ex ? tx === kk : tx.startsWith(kk)) && k++ === n) { r = w.t0 - c.s.t0; break; }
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
  const size = o.size || 34; K.font(g, size, { family: 'Fredoka', weight: 700 }); const tw = g.measureText(txt).width, w = Math.min(o.maxW || 850, tw + 70), h = o.h || size * 1.7, x = cx - w / 2;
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


// ================================================================ PART 3 — extra props + helpers
Object.assign(ARTS, {
  scissors: () => art('scissors', 150, 90, (x, w, h) => {
    for (const s of [-1, 1]) { const bl = () => P2(x, () => { x.moveTo(60, h / 2); x.lineTo(w, h / 2 + s * 6); x.lineTo(w - 6, h / 2 + s * 16); x.lineTo(60, h / 2 + s * 14); x.closePath(); }); shade(x, bl, '#dfe6ee', '#b4c0cc', 0, s * 4, 4); }
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(30, h / 2 + s * 24, 24, 16, 0, 0, TAU); x.lineWidth = 12; x.strokeStyle = INK; x.stroke(); x.lineWidth = 8; x.strokeStyle = RED; x.stroke(); }
    x.beginPath(); x.arc(62, h / 2, 6, 0, TAU); sh(x, '#8a93a6', 3); }, { ay: .5, border: 10 }),
  roll: () => art('roll', 820, 70, (x, w, h) => { const p = () => P2(x, () => x.roundRect(0, 6, w, h - 12, 26)); shade(x, p, '#f3e6c8', '#d8c39a', 0, -10);
    for (const ex of [0, w]) { x.beginPath(); x.ellipse(ex, h / 2, 14, h / 2 - 4, 0, 0, TAU); sh(x, '#c9a86a', 4); } }, { ay: 0, border: 10 }),
  shield: () => art('shield', 120, 140, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(w / 2, 4); x.quadraticCurveTo(w * .8, 18, w - 6, 16); x.quadraticCurveTo(w, h * .6, w / 2, h - 4); x.quadraticCurveTo(0, h * .6, 6, 16); x.quadraticCurveTo(w * .2, 18, w / 2, 4); x.closePath(); });
    shade(x, p, '#6fb7e8', '#3f86c0', 14, 0); x.fillStyle = '#fff1b8'; x.beginPath(); x.arc(w / 2 - 4, h * .45, 26, 0, TAU); x.fill(); x.fillStyle = '#3f86c0'; x.beginPath(); x.arc(w / 2 + 8, h * .42, 23, 0, TAU); x.fill(); }, { ay: .5, border: 10 }),
  chalk: () => art('chalk', 330, 230, (x, w, h) => { const fr = () => P2(x, () => x.roundRect(0, 0, w, h - 40, 12)); shade(x, fr, '#a8693e', '#84502c', 0, 10);
    x.beginPath(); x.roundRect(16, 16, w - 32, h - 72, 6); x.fillStyle = '#2f5d4a'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(44, 60); x.lineTo(130, 60); x.moveTo(44, 100); x.lineTo(200, 100); x.moveTo(44, 140); x.lineTo(160, 140); x.stroke();
    x.beginPath(); x.arc(250, 98, 34, 0, TAU); x.stroke(); for (const lx of [60, w - 70]) { x.beginPath(); x.rect(lx, h - 40, 12, 40); sh(x, '#7a4a2a', 3); } }),
  foot: () => art('foot', 26, 40, (x, w, h) => { x.beginPath(); x.ellipse(w / 2, h * .62, 10, 14, 0, 0, TAU); x.fillStyle = '#5a3e2c'; x.fill(); x.beginPath(); x.ellipse(w / 2, 9, 8, 7, 0, 0, TAU); x.fill(); }, { ay: .5, border: 6, raw: true }),
  pillow2: () => art('pillow2', 120, 50, (x, w, h) => { const p = () => P2(x, () => x.roundRect(2, 2, w - 4, h - 4, 20)); shade(x, p, '#cfe4ff', '#9fbfe6', 0, -8, 4.5); }, { ay: .5, border: 10 }),
  bowl: () => art('bowl', 120, 70, (x, w, h) => { const p = () => P2(x, () => { x.moveTo(6, 20); x.lineTo(w - 6, 20); x.quadraticCurveTo(w - 10, h, w / 2, h - 2); x.quadraticCurveTo(10, h, 6, 20); x.closePath(); }); shade(x, p, '#f07a3a', '#c95a22', 10, 0, 4.5);
    x.beginPath(); x.ellipse(w / 2, 20, w / 2 - 8, 10, 0, 0, TAU); sh(x, '#fff1d6', 4); for (let k = 0; k < 3; k++) { x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(40 + k * 20, 8); x.quadraticCurveTo(46 + k * 20, -6, 40 + k * 20, -16); x.stroke(); } }, { ay: .5, border: 10 }),
});
FCOL.brown = ['#9a6a44', '#7a5034', '#b98a62'];
// a stamp with a word (rounded, rotated, white cut border)
function wordStamp(g, id, txt, x, y, w, h, u, rot = -.1, col = RED, size = 54) {
  if (u <= .01) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(u, u); g.translate(-x, -y);
  const p = new Path2D(); p.roundRect(x - w / 2, y - h / 2, w, h, 18);
  g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 20; g.lineJoin = 'round'; g.stroke(p); g.restore();
  g.fillStyle = col; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p); g.strokeStyle = 'rgba(255,253,247,.8)'; g.lineWidth = 3; g.setLineDash([10, 8]); const p2 = new Path2D(); p2.roundRect(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 12); g.stroke(p2); g.setLineDash([]);
  blk(g, id, txt, { x: x - w / 2 + 18, y: y - h / 2 + 8, w: w - 36, h: h - 16 }, { ...TITLE, size, min: 24, align: 'center', valign: 'middle', color: '#fffaf0', alpha: u > .7 ? 1 : 0 });
  g.restore();
}
// chapter board: title + a red "BAB n/4" badge on its top edge
function chapter(g, lt, t0, id, n, txt, kws, o = {}) {
  const y = o.y ?? 280, h = o.h ?? 150;
  return titleBoard(g, lt, t0, id, txt, o.l2 || null, kws, { ...o, y, h, size: o.size || 66, after: yy => { const bw = 210, bx = 540 - bw / 2; board(g, bx, yy - 58, bw, 66, RED, 20);
    blk(g, id + 'n', 'BAB ' + n + '/4', { x: bx + 14, y: yy - 52, w: bw - 28, h: 54 }, { ...TITLE, size: 40, min: 22, align: 'center', valign: 'middle', color: '#fffaf0' }); if (o.after) o.after(yy); } });
}
// a glowing paper road from the front edge to the horizon (u = how far it is lit)
function litPath(g, u, t, dim = 0) {
  if (u <= .01) return; const yb = 1640, yt = BK.gut - 6, yy = K.lerp(yb, yt, Math.min(1, u));
  g.save(); g.beginPath(); g.moveTo(340, yb); g.lineTo(740, yb); g.lineTo(K.lerp(740, 575, (yb - yy) / (yb - yt)), yy); g.lineTo(K.lerp(340, 505, (yb - yy) / (yb - yt)), yy); g.closePath();
  const gr = g.createLinearGradient(0, yt, 0, yb); gr.addColorStop(0, `rgba(255,236,160,${.95 - dim * .5})`); gr.addColorStop(1, `rgba(255,214,110,${.9 - dim * .5})`); g.fillStyle = gr;
  g.shadowColor = 'rgba(255,214,110,.8)'; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; g.strokeStyle = '#fffdf7'; g.lineWidth = 6; g.stroke(); g.restore();
  if (u >= 1) rays(g, 540, yt - 20, 260, (1 - dim) * (.8 + .2 * Math.sin(t * 2)), t, '255,236,170');
}
function sidePath(g, u) {   // a dull side road branching to the right
  if (u <= .01) return; g.save(); g.globalAlpha *= Math.min(1, u * 1.5); g.beginPath(); g.moveTo(600, 1420); g.quadraticCurveTo(800, 1330, 1060, 1300); g.lineTo(1060, 1360); g.quadraticCurveTo(820, 1400, 660, 1500); g.closePath();
  g.fillStyle = '#5e6070'; g.fill(); g.strokeStyle = 'rgba(58,42,36,.6)'; g.lineWidth = 4; g.stroke(); g.restore();
}
function bub(g, lt, t0, t1, id, txt, x, y, w, h, tail, o = {}) { bubble(g, id, txt, x, y, w, h, tail, vis(lt, t0, t1, .45, .3), o); }

// ================================================================ scene 1: hook / thumbnail
function p3hook(g, c) {
  const { lt, t } = c, s = c.s, w = k => wt(c, ...k);
  const T = { nik1: w(['=nikah', 1, 1.3]), yang: w(['=yang', 0, 3.5]), per: w(['=pernah', 0, 6.2]), jadi: w(['=jadi', 0, 7.8]), ber: w(['=berdosa', 0, 9.8]), apa: w(['=apakah', 0, 10.9]), waj: w(['=wajib', 0, 11.8]),
    part: w(['=part', 0, 13.2]), bed: w(['=bedah', 0, 14.7]), teks: w(['=teks', 0, 16.1]), kis: w(['=kisah', 0, 17.6]) };
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [2, 3] });
  // rain cloud over her on "berdosa?"
  const cl = env(lt, T.jadi - .2, T.part, .5, .5);
  if (cl > .01) { const it = ARTS.cloud(4, '#8d939e'), k = F * 1.5, cw = it.c.width * k, ch = it.c.height * k; g.save(); g.globalAlpha *= cl; g.drawImage(it.c, 540 - cw / 2, 560 + (1 - cl) * -160, cw, ch); g.restore(); rain(g, t, cl, { x0: 420, x1: 680, y0: 700, y1: 1280 }, 26); }
  // relatives point at her (frame 0), lower their arms after the quote, then leave on "part tiga"
  const leave = K.ss(K.seg(lt, T.part - .4, T.part + .6)), calm = K.ss(K.seg(lt, T.per - .3, T.per + .3));
  const shrink = K.lerp(1, .84, K.ss(K.seg(lt, T.nik1, T.yang + 1.5))) * K.lerp(1, 1.19, K.ss(K.seg(lt, T.part, T.part + .8)));
  const Lg = figure('w', 'red'), Rg = figure('m', 'mustard');
  fig(g, Lg, 210 - leave * 400, 1292, .95, { aR: K.lerp(1.55 + Math.sin(t * 6) * .06, .2, calm), aL: .15, bob: Math.sin(t * 2.4) * 2, alpha: 1 - leave });
  fig(g, Rg, 870 + leave * 400, 1292, .95, { aL: K.lerp(1.55 + Math.sin(t * 6 + 1) * .06, .2, calm), aR: .15, bob: Math.sin(t * 2.4 + 1) * 2, alpha: 1 - leave });
  // she shrinks under the questions, then stands tall again with her lantern
  const Wg = figure('w', 'purple'), tall = K.ss(K.seg(lt, T.part, T.part + .8));
  fig(g, Wg, 540, 1292, 1.0 * shrink, { aL: K.lerp(.2, 1.05, tall), aR: K.lerp(-.55, .2, tall), lean: (1 - tall) * .05 * K.ss(K.seg(lt, T.nik1, T.yang)), bob: Math.sin(t * 2.2) * 2 });
  if (tall > .05) { g.save(); g.globalAlpha *= tall; lanternAt(g, Wg, 540, 1292, shrink, -1, 1.05, t); g.restore(); }
  // ring + WAJIB? stamp (frame 0), re-slammed on "wajib"
  const ringA = 1 - K.ss(K.seg(lt, T.part - .3, T.part + .2));
  if (ringA > .01) { put(g, ARTS.ring(), 540, 780 + Math.sin(t * 2) * 6, 1.5, { alpha: ringA });
    const slam = lt > T.waj - .15 ? 1 + .35 * Math.exp(-(lt - T.waj + .15) * 6) * Math.max(0, Math.cos((lt - T.waj) * 14)) : 1;
    wordStamp(g, 'wj', 'WAJIB?', 540, 860, 280, 104, slam * ringA, -.12, RED, 72); }
  // the book of dalil opens on "bedah hadisnya"
  const bk = pop(lt, T.bed - .3, .6); if (bk > .01) { rays(g, 800, 1000, 300, bk, t); put(g, ARTS.bigBook(), 800, 1110, .42 * bk, { sa: .35 }); }
  decorFront(g, 'dusk', lt);
  // bubbles (frame 0: both "Kapan nikah?") → the half-quoted hadith
  bub(g, lt, -1, T.nik1 - .15, 'b1', 'Kapan nikah?', 96, 620, 290, 150, [250, 930], { size: 46 });
  bub(g, lt, T.nik1 - .1, T.per - .2, 'b1b', 'Nikah itu sunnah Nabi, lho!', 96, 620, 290, 150, [250, 930], { size: 40 });
  bub(g, lt, -1, T.yang - .15, 'b2', 'Kapan nikah?', 694, 620, 290, 150, [830, 930], { size: 46, tx: .5 });
  bub(g, lt, T.yang - .1, T.per - .2, 'b2b', 'Yang nggak ikut, bukan golongan beliau!', 694, 620, 290, 150, [830, 930], { size: 36, tx: .5 });
  // thumbnail title + sub (frame 0) → questions → PART 3 → teks lengkap / kisah
  titleBoard(g, lt, -1, 'h', s.headline, s.headline2, [{ words: ['WAJIB?'], col: RED }, { words: ['BERDOSA?'], col: RED }], { exit: T.per - .4, size: 92,
    after: yy => hang(g, lt, -1, 120, yy + 318, 840, 76, y2 => { board(g, 120, y2, 840, 76, '#ffd84a', 34); blk(g, 'sub', s.sub, { x: 148, y: y2 + 12, w: 784, h: 52 }, { ...BODY, weight: 700, size: 34, min: 22, align: 'center', valign: 'middle' }); }, { top: yy + 290 }) });
  tag(g, lt, T.jadi - .1, 'q1', 'YANG BELUM MENIKAH = BERDOSA?', 540, 236, { size: 44, fill: '#eef0f4', exit: T.part - .5, paint: kwPaint([{ words: ['BERDOSA?'], col: RED }], BROWN, RED) });
  tag(g, lt, T.apa - .1, 'q2', 'NIKAH ITU WAJIB?', 540, 340, { size: 48, fill: '#ffe4dc', top: 300, exit: T.part - .5, dir: -1, paint: kwPaint([{ words: ['WAJIB?'], col: RED }], BROWN, RED) });
  const pu = pop(lt, T.part - .1, .5);
  if (pu > .01) { g.save(); g.translate(540, 300); g.rotate(-.05); g.scale(pu, pu); g.translate(-540, -300); board(g, 380, 242, 320, 116, RED, 26);
    blk(g, 'p3', 'PART 3', { x: 400, y: 252, w: 280, h: 96 }, { ...TITLE, size: 84, min: 40, align: 'center', valign: 'middle', color: '#fffaf0', alpha: pu > .7 ? 1 : 0 }); g.restore(); }
  tag(g, lt, T.teks - .1, 'tl', '1. TEKS LENGKAPNYA', 540, 420, { size: 40, fill: '#fff3d6', top: 360 });
  tag(g, lt, T.kis - .1, 'kb', '2. KISAH DI BALIKNYA', 540, 510, { size: 40, fill: '#eefbe8', top: 470, dir: -1 });
}

// ================================================================ scene 2: the full text of Ibnu Majah 1846
function teks(g, c) {
  const w = k => wt(c, ...k);
  const T = { has: w(['=hasan', 0, 3.9]), bia: w(['=biasanya', 0, 6.3]), dik: w(['=dikutip', 0, 7.5]), per: w(['=pertamanya', 0, 8.7]), pad: w(['=padahal', 0, 9.6]), mnk: w(['=menikahlah', 0, 11.8]), umt: w(['=umatku', 0, 15.0]),
    sia: w(['=siapa', 0, 16.1]), mnh: w(['=menikah', 0, 18.5]), sia2: w(['=siapa', 1, 19.7]), bpa: w(['=berpuasa', 0, 22.0]), red: w(['=peredam', 0, 23.9]), perh: w(['=perhatikan', 0, 25.5]), dua: w(['=dua', 0, 29.0]),
    mam: w(['=mampu', 1, 30.0]), blm: w(['=belum', 1, 31.3]), unt: w(['=untuk', 0, 32.7]), prt: w(['=perintahnya', 0, 34.3]), bpa2: w(['=berpuasa', 1, 35.9]), jadi: w(['=jadi', 0, 38.0]), sem: w(['=semua', 0, 40.5]), waj: w(['=wajib', 0, 41.2]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => tkCut(g, c, lt, T) },
    { t0: T.pad - .2, draw: (g, c, lt) => tkFull(g, c, lt, T) },
    { t0: T.perh - .2, draw: (g, c, lt) => tkFork(g, c, lt, T) },
  ]);
}
function tkCut(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'parch'); roomTop(g);
  decorBack(g, 'parch', lt, -1, { skip: [2, 3] });
  // the quoted first sentence on a scroll; the rest stays rolled — scissors cut it off and it drops away
  const cut = K.ss(K.seg(lt, T.dik - .1, T.per + .2)), drop = K.eo(K.seg(lt, T.per + .2, T.per + 1.0));
  hang(g, lt, .1, 110, 470, 860, 270, yy => { board(g, 110, yy, 860, 270, '#fffaf0');
    blk(g, 'q1', '“' + s.q1 + '”', { x: 150, y: yy + 18, w: 780, h: 170 }, { ...BODY, size: 46, min: 24, align: 'center', valign: 'middle', paint: kwPaint([{ words: ['SUNNAHKU', 'SUNNAHKU,'], col: '#2f8f5a' }, { words: ['GOLONGANKU'], col: RED }], BROWN, RED) });
    blk(g, 'q1r', s.ref, { x: 150, y: yy + 206, w: 780, h: 44 }, REFS);
    if (drop < 1) put(g, ARTS.roll(), 540, yy + 270 + drop * 700, 1, { alpha: 1 - drop, rot: drop * .4, shadow: drop < .05 });
    if (cut > .01 && cut < 1) { g.save(); g.setLineDash([14, 10]); g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.moveTo(120, yy + 276); g.lineTo(120 + 840 * cut, yy + 276); g.stroke(); g.restore(); }
    const sc = env(lt, T.dik - .3, T.per + .5, .3, .3); if (sc > .01) put(g, ARTS.scissors(), 100 + 860 * cut, yy + 276, 1, { rot: Math.sin(t * 18) * .12, alpha: sc }); });
  // hasan stamp
  wordStamp(g, 'hs', 'HASAN', 860, 800, 200, 80, pop(lt, T.has - .1, .4), .1, GREEN, 44);
  // she reads; a relative quotes only the first line
  fig(g, figure('w', 'purple'), 300, 1292, 1.0, { aL: 1.05, aR: .25, bob: Math.sin(t * 2.2) * 2 });
  fig(g, figure('m', 'mustard'), 780, 1292, .95, { aL: K.lerp(.2, 1.6, env(lt, T.bia - .2, T.pad, .3, .3)), aR: .15, bob: Math.sin(t * 2.4 + 1) * 2 });
  decorFront(g, 'parch', lt);
  chapter(g, lt, -1, 'ch', 1, s.headline, [{ words: ['DIPOTONG'], col: RED }], { y: 280, h: 140, size: 64 });
}
function tkFull(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'parch'); roomTop(g);
  decorBack(g, 'parch', lt, -1, { skip: [2, 3] });
  // the scroll unrolls to its full length; the rest of the hadith writes itself line by line
  const un = K.eo(K.seg(lt, T.pad - .1, T.pad + .9)), H = K.lerp(300, 660, un), x = 90, y = 214, ww = 900;
  board(g, x, y, ww, H, '#fffaf0'); put(g, ARTS.roll(), 540, y + H - 8, 1.05, { sy: 4 });
  g.save(); g.beginPath(); g.rect(x, y, ww, H - 20); g.clip();
  blk(g, 'l0', '“' + s.q1 + '”', { x: x + 40, y: y + 16, w: ww - 80, h: 100 }, { ...BODY, size: 32, min: 20, align: 'center', valign: 'middle', color: '#8a6a50' });
  const L = [[T.mnk - .2, 'l1', 'Menikahlah, karena aku akan berbangga dengan banyaknya umatku.', 124, 120, 42, []],
    [T.sia - .2, 'l2', 'Siapa yang punya kemampuan, menikahlah.', 252, 130, 54, [{ words: ['KEMAMPUAN', 'MENIKAHLAH'], col: '#2f8f5a' }]],
    [T.sia2 - .2, 'l3', 'Siapa yang belum mampu, berpuasalah, karena puasa itu peredam baginya.', 390, 190, 54, [{ words: ['BELUM', 'MAMPU'], col: '#c2571a' }, { words: ['BERPUASALAH', 'PEREDAM'], col: '#7a3fc4' }]]];
  for (const [t0, id, q, dy, hh, size, kws] of L) { const a = K.ss(K.seg(lt, t0, t0 + .5)); if (a <= .01) continue;
    const hi = t0 === T.sia2 - .2 ? env(lt, T.red - .2, T.perh, .3, .3) : 0; if (hi > .01) { g.fillStyle = `rgba(255,226,140,${.55 * hi})`; g.fillRect(x + 30, y + dy, ww - 60, hh); }
    blk(g, id, q, { x: x + 40, y: y + dy, w: ww - 80, h: hh }, { ...BODY, size, min: 24, align: 'center', valign: 'middle', alpha: a, paint: kws.length ? kwPaint(kws, BROWN, RED) : undefined }); }
  if (un > .9) blk(g, 'lr', s.ref, { x: x + 40, y: y + H - 74, w: ww - 80, h: 40 }, REFS);
  g.restore();
  // the capable one: a house and a ring · the not-yet-capable: a crescent and a paper shield
  const u1 = pop(lt, T.sia - .2, .5), u2 = pop(lt, T.sia2 - .2, .5);
  if (u1 > .01) { put(g, ARTS.house(), 170, 1250, .8, { u: u1 }); fig(g, figure('m', 'blue'), 330, 1292, .92, { u: u1, aR: 1.5, aL: .2, bob: Math.sin(t * 2) * 2 }); const h = handAt(figure('m', 'blue'), 330, 1292, .92, 1, 1.5); put(g, ARTS.ring(), h[0] + 26, h[1] - 10, .8 * pop(lt, T.mnh - .2, .4)); }
  if (u2 > .01) { const Yg = figure('m', 'green'), sh = pop(lt, T.red - .2, .5); putA(g, am('moon', () => A.moon(.03)), 900, 960, .9 * u2);
    fig(g, Yg, 760, 1292, .92, { u: u2, aL: K.lerp(.2, 1.3, sh), aR: .2, bob: Math.sin(t * 2 + 1) * 2 }); if (sh > .01) { const h = handAt(Yg, 760, 1292, .92, -1, 1.3); rays(g, h[0] - 20, h[1], 120, sh * .8, t, '160,210,255'); put(g, ARTS.shield(), h[0] - 30, h[1] - 6, .9 * sh); } }
  decorFront(g, 'parch', lt);
}
function tkFork(g, c, lt, T) {
  const t = c.t;
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 200, 640, .6, 3, '#ffffff', 1);
  decorBack(g, 'meadow', lt, -1, { skip: [2, 3] });
  // two paper roads from the signpost: MAMPU (right: house + ring) · BELUM MAMPU (left: crescent + shield)
  for (const s of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(500, 1640); g.lineTo(580, 1640); g.quadraticCurveTo(540 + s * 160, 1380, 540 + s * 480, 1260); g.lineTo(540 + s * 480, 1300); g.quadraticCurveTo(540 + s * 120, 1420, s < 0 ? 500 : 580, 1640); g.closePath(); g.fillStyle = s > 0 ? '#f3dca8' : '#dfe6f3'; g.fill(); g.strokeStyle = 'rgba(58,42,36,.5)'; g.lineWidth = 4; g.stroke(); g.restore(); }
  put(g, ARTS.house(), 930, 1250, .7, { u: pop(lt, T.mam - .2, .5) }); const ru = pop(lt, T.mam, .4); if (ru > .01) put(g, ARTS.ring(), 930, 980, .9 * ru);
  const bu = pop(lt, T.blm - .2, .5); if (bu > .01) { putA(g, am('moon', () => A.moon(.03)), 150, 960, .9 * bu); put(g, ARTS.shield(), 150, 1180, 1.0 * bu); }
  // the signpost
  const pu = pop(lt, -1); put(g, ARTS.post(), 540, 1300, 1.0, { u: pu }); sunBob(g, 860, 560, .45, t);
  const ar = (dir, txt, id, t0, y, col) => { const u = pop(lt, t0, .45); if (u <= .01) return; const it = ARTS.arrow(dir, col), xx = 540 + dir * 150; put(g, it, xx, y, 1.05 * u, { rot: dir * .04 });
    blk(g, id, txt, { x: xx - 120 + dir * 6, y: y - 32, w: 240, h: 60 }, { ...TITLE, size: 40, min: 20, align: 'center', valign: 'middle', color: '#fffaf0', alpha: u > .7 ? 1 : 0 }); };
  ar(1, 'MAMPU', 'am', T.mam - .2, 790, '#2f9a55'); ar(-1, 'BELUM MAMPU', 'ab', T.blm - .2, 890, '#c2571a');
  // two walkers take their roads
  const m = K.ss(K.seg(lt, T.mam - .1, T.mam + 1.6)), b = K.ss(K.seg(lt, T.blm - .1, T.blm + 1.6));
  fig(g, figure('m', 'blue'), K.lerp(600, 780, m), K.lerp(1330, 1290, m), .82, m > 0 && m < 1 ? walk((lt - T.mam) * 7) : { bob: Math.sin(t * 2) * 2, aR: m >= 1 ? 1.4 : .15 });
  const Yg = figure('m', 'green'), fast = K.ss(K.seg(lt, T.bpa2 - .3, T.bpa2 + .3));
  fig(g, Yg, K.lerp(480, 300, b), K.lerp(1330, 1290, b), .82, b > 0 && b < 1 ? walk((lt - T.blm) * 7) : { bob: Math.sin(t * 2 + 1) * 2, aL: K.lerp(.15, 1.3, fast) });
  if (fast > .01) { const h = handAt(Yg, 300, 1290, .82, -1, 1.3); put(g, ARTS.shield(), h[0] - 20, h[1] - 6, .7 * fast); }
  decorFront(g, 'meadow', lt, -1, { skip: [0] });
  titleBoard(g, lt, T.perh - .1, 'nb', 'NABI MEMBEDAKAN DUA ORANG', null, [{ words: ['DUA'], col: RED }], { y: 214, h: 140, w: 900, x: 90, size: 64, exit: T.jadi - .7 });
  tag(g, lt, T.prt - .2, 'pr', 'yang belum mampu: BERPUASA & MENJAGA DIRI', 540, 390, { size: 36, fill: '#efe6ff', top: 354, exit: T.jadi - .7, dir: -1, paint: kwPaint([{ words: ['BERPUASA', 'MENJAGA', 'DIRI', '&'], col: '#7a3fc4' }], BROWN, RED) });
  titleBoard(g, lt, T.jadi - .1, 'sw', 'SEMUA WAJIB NIKAH SEKARANG?', null, [{ words: ['WAJIB'], col: RED }], { y: 214, h: 140, w: 900, x: 90, size: 62, fill: '#f3ece0',
    after: yy => stamp(g, 540, yy + 190, pop(lt, T.waj - .05, .35), false, 60) });
}

// ================================================================ scene 3: the three men · the attitude · murid & guru · jalan hidup
function sikap(g, c) {
  const w = k => wt(c, ...k);
  const T = { bukh: w(['=bukhari', 0, 9.3]), tiga: w(['=tiga', 0, 10.5]), sed: w(['=sedikit', 0, 13.0]), kar: w(['=karena', 0, 15.0]), s1: w(['=satu', 0, 17.4]), s2: w(['=satu', 1, 21.6]), s3: w(['=satu', 2, 25.5]), men: w(['=menikah', 0, 27.5]),
    neg: w(['=menegur', 0, 29.5]), tid1: w(['=tidur', 1, 31.7]), buk1: w(['=berbuka', 1, 33.4]), mn1: w(['=menikah', 1, 34.9]), sek: w(['=sekarang', 0, 36.0]), mas: w(['=masalah', 0, 37.5]), msl: w(['=masalahnya', 0, 42.2]),
    mer: w(['=merasa', 0, 44.3]), kur: w(['=kurang', 0, 45.3]), mem: w(['=membuat', 0, 46.6]), ber: w(['=berat', 0, 47.9]), sal: w(['=saleh', 0, 49.3]), ib: w(['=ibaratnya', 0, 50.3]), cara2: w(['=cara', 2, 52.7]),
    yng3: w(['=yang', 3, 56.5]), raj: w(['=rajinnya', 0, 57.5]), mer2: w(['=merasa', 2, 58.9]), tahu: w(['=tahu', 0, 59.5]), ibnu: w(['=ibnu', 0, 60.8]), kat: w(['=kata', 1, 63.4]), ist: w(['=istilah', 0, 64.9]),
    sun2: w(['=sunnah', 1, 71.3]), jal: w(['=jalan', 0, 72.8]), sh2: w(['=shalat', 2, 74.7]), pu3: w(['=puasa', 3, 76.1]), mn2: w(['=menikah', 2, 77.9]), jadi: w(['=jadi', 0, 78.7]), rag: w(['=raghiba', 0, 84.5]),
    mng: w(['=meninggalkan', 0, 86.0]), amb: w(['=mengambil', 0, 88.0]), tiga2: w(['=tiga', 1, 89.7]), bag: w(['=bagaimana', 1, 93.1]), blm1: w(['=belum', 1, 97.7]), bps: w(['=berpuasalah', 0, 98.8]),
    jadi2: w(['=jadi', 1, 99.7]), blm3: w(['=belum', 3, 101.3]), bert: w(['=bertemu', 0, 103.3]), tdk: w(['=tidak', 3, 104.5]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => skAsk(g, c, lt, T) },
    { t0: T.tiga - .2, draw: (g, c, lt) => skThree(g, c, lt, T) },
    { t0: T.ib - .2, draw: (g, c, lt) => skMurid(g, c, lt, T) },
    { t0: T.ibnu - .2, draw: (g, c, lt) => skPath(g, c, lt, T) },
  ]);
}
function skAsk(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [2, 3] });
  const bk = pop(lt, T.bukh - .5, .6); if (bk > .01) { rays(g, 700, 1080, 320, bk, t); put(g, ARTS.bigBook(), 700, 1190, .45 * bk, { sa: .35 }); }
  fig(g, figure('w', 'purple'), 260, 1292, 1.0, { aL: 1.05, aR: K.lerp(.25, -.5, env(lt, .3, T.bukh - .6, .4, .4)), bob: Math.sin(t * 2.2) * 2 }); lanternAt(g, figure('w', 'purple'), 260, 1292 - Math.sin(t * 2.2) * 2, 1.0, -1, 1.05, t);
  decorFront(g, 'dusk', lt);
  chapter(g, lt, -1, 'ch', 2, s.headline, [{ words: ['SIKAPNYA'], col: RED }], { y: 280, h: 140, size: 64 });
  quote(g, lt, .2, 'pq', '“Siapa yang tidak mengikuti sunnahku, bukan golonganku?”', null, 110, 470, 860, 190, [{ words: ['GOLONGANKU?”'], col: RED }], { size: 44, top: 420 });
  tag(g, lt, T.bukh - .4, 'bk', 'kisahnya: HR. Bukhari 5063', 540, 720, { size: 38, fill: '#fff3d6', top: 660, dir: -1 });
  if (pop(lt, T.bukh - .5, .6) > .01) sparkle(g, 700, 1100, 160, pop(lt, T.bukh - .5, .6), t);
}
function skThree(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [2, 3] });
  const X = [210, 540, 870], fy = 1292, sc = .9, lit = env(lt, T.neg - .3, T.sek - .2, .6, .5), bow = lit * .1, proud = K.ss(K.seg(lt, T.msl - .2, T.msl + .5)) * (1 - K.ss(K.seg(lt, T.ib - .6, T.ib)));
  rays(g, 540, 160, 900, lit, t, '255,236,170');
  // 1) prays all night (mat, moon) · 2) fasts every day (empty plate, sun & moon) · 3) never marries (ring, crossed)
  const u = [pop(lt, T.tiga, .5), pop(lt, T.tiga + .15, .5), pop(lt, T.tiga + .3, .5)];
  const act = [env(lt, T.s1, T.s2, .3, .3), env(lt, T.s2, T.s3, .3, .3), env(lt, T.s3, T.neg - .2, .3, .3)];
  put(g, ARTS.mat(), X[0], fy - 4, .6, { u: u[0], sy: 3 });
  fig(g, figure('m', 'blue'), X[0], fy, sc, { u: u[0], aL: K.lerp(.25, 2.3, act[0]), aR: K.lerp(.25, 2.3, act[0]) + proud * .3, lean: bow - proud * .06, bob: Math.sin(t * 2) * 2 });
  if (act[0] > .01) putA(g, am('moon', () => A.moon(.03)), 150, 520, .9 * act[0]);
  fig(g, figure('m', 'green'), X[1], fy, sc, { u: u[1], aL: K.lerp(.25, .9, act[1]), aR: K.lerp(.25, .9, act[1]) + proud * .3, lean: bow - proud * .06, bob: Math.sin(t * 2 + 1) * 2, hold: act[1] > .3 ? gg => put(gg, ARTS.plate(), 0, -130, 1, { shadow: false }) : null });
  if (act[1] > .01) { const ph = (t * .4) % 1; put(g, ARTS.sun(), X[1] - 160 + ph * 320, 540 - Math.sin(ph * Math.PI) * 40, .3 * act[1]); }
  fig(g, figure('m', 'purple'), X[2], fy, sc, { u: u[2], aR: K.lerp(.15, 1.4, act[2]), aL: .15 + proud * .3, lean: bow - proud * .06, bob: Math.sin(t * 2 + 2) * 2 });
  if (act[2] > .01) { put(g, ARTS.ring(), X[2] - 10, 540, .95 * act[2]); stamp(g, X[2] + 34, 570, pop(lt, T.men, .35) * act[2], false, 26); }
  // "terlalu sedikit": a tiny paper ruler next to each of them on "sedikit" (their measure of the Prophet's worship)
  // the Prophet's balance answers each one: pillow (sleep) · bowl (breaking the fast) · ring (marriage)
  const ans = [pop(lt, T.tid1 - .1, .45), pop(lt, T.buk1 - .1, .45), pop(lt, T.mn1 - .1, .45)], aside = K.ss(K.seg(lt, T.mas - .2, T.mas + .6)) * (1 - K.ss(K.seg(lt, T.msl - .4, T.msl)));
  const asideOut = out(lt, T.msl - .4, .4);
  [ARTS.pillow2(), ARTS.bowl(), ARTS.ring()].forEach((it, k) => { if (ans[k] > .01) put(g, it, X[k] + aside * (k - 1) * 30, 640 + Math.sin(t * 2 + k) * 6 - aside * 20, (k === 2 ? .9 : 1) * ans[k] * asideOut, { alpha: 1 - aside * .45 }); });
  // "lebih berat": a heavy pile next to the middle one
  const pile = K.seg(lt, T.ber - .3, T.ber + .6) * (1 - K.ss(K.seg(lt, T.ib - .6, T.ib))); if (pile > .01) bookStack(g, 680, 1290, 8, pile, 2);
  decorFront(g, 'dusk', lt);
  // labels under each man (until the attitude part)
  const LB = ['shalat malam terus', 'puasa terus', 'tidak menikah'], LX = [240, 540, 820], TS = [T.s1, T.s2, T.s3];
  LB.forEach((l, k) => tag(g, lt, TS[k] + .1, 'lb' + k, l, LX[k], 880, { size: 30, maxW: 330, top: 760, fill: ['#e9eef6', '#e9f6ee', '#f1e9fb'][k], exit: T.msl - .4, dir: k % 2 ? 1 : -1 }));
  // their words (bubbles, one after another)
  bub(g, lt, T.s1 + .2, T.s2 - .1, 'w1', 'Aku akan shalat malam terus, tanpa tidur.', 90, 640, 460, 160, [210, 870], { size: 36, tx: .3 });
  bub(g, lt, T.s2 + .2, T.s3 - .1, 'w2', 'Aku akan puasa terus, tanpa berbuka.', 310, 640, 460, 160, [540, 870], { size: 36, tx: .44 });
  bub(g, lt, T.s3 + .2, T.neg - .3, 'w3', 'Aku tidak akan menikah selamanya.', 500, 640, 460, 160, [870, 870], { size: 36, tx: .56 });
  // boards: "dianggap sedikit" → (bubbles) → the rebuke → not the acts → the attitude
  titleBoard(g, lt, T.tiga - .1, 'ds', 'IBADAH NABI DIANGGAP SEDIKIT', null, [{ words: ['SEDIKIT'], col: RED }], { y: 214, h: 130, w: 900, x: 90, size: 60, exit: T.s1 - .3 });
  tag(g, lt, T.kar - .1, 'al', 'alasan mereka: Nabi sudah diampuni dosanya', 540, 380, { size: 32, fill: '#eef0f4', top: 344, exit: T.s1 - .3, dir: -1 });
  quote(g, lt, T.neg - .2, 'sb', 'Aku shalat dan tidur, aku puasa dan berbuka, dan aku menikah. Siapa yang membenci sunnahku, bukan golonganku.', s.r1, 90, 214, 900, 330,
    [{ words: ['TIDUR,', 'BERBUKA,', 'MENIKAH.'], col: '#2f8f5a' }, { words: ['MEMBENCI'], col: RED }], { head: 'Nabi menegur ketiganya:', size: 42, exit: T.sek - .3 });
  titleBoard(g, lt, T.mas - .2, 'bs', 'BUKAN SOAL TIDUR, PUASA,', 'ATAU NIKAHNYA', [{ words: ['BUKAN'], col: RED }], { y: 214, h: 230, w: 900, x: 90, size: 64, exit: T.msl - .8 });
  titleBoard(g, lt, T.msl - .2, 'sk', 'MASALAHNYA: SIKAP', null, [{ words: ['SIKAP'], col: RED }], { y: 214, h: 140, w: 900, x: 90, size: 80 });
  bub(g, lt, T.mer - .2, null, 'th1', 'CARA NABI KURANG', 100, 420, 420, 130, [240, 900], { size: 44, tx: .3, fill: '#fff6e0' });
  bub(g, lt, T.mem - .2, null, 'th2', 'CARAKU LEBIH SALEH', 560, 420, 420, 130, [840, 900], { size: 44, tx: .5, fill: '#fff6e0' });
  stamp(g, 480, 440, pop(lt, T.kur + .2, .35), false, 36); stamp(g, 940, 440, pop(lt, T.sal + .1, .35), false, 36);
}
function skMurid(g, c, lt, T) {
  const t = c.t;
  spread(g, 'day'); roomTop(g);
  hangCloud(g, lt, -1, 860, 620, .55, 5, '#ffffff', -1);
  decorBack(g, 'day', lt, -1, { skip: [2, 3] });
  put(g, ARTS.chalk(), 230, 1140, 1, { u: pop(lt, -1) });
  // the teacher explains (points at the board); the pupil turns away, waving it off, and walks his own way
  const Gg = scholar('olive'), Mg = figure('m', 'teal');
  fig(g, Gg, 420, 1292, 1.0, { aL: 1.7 + Math.sin(t * 3) * .08, aR: .2, bob: Math.sin(t * 2) * 2 });
  const turn = K.ss(K.seg(lt, T.cara2 - .3, T.cara2 + 1.4)), wave = env(lt, T.cara2 - .2, T.yng3, .3, .4);
  const mx = K.lerp(720, 860, turn); fig(g, Mg, mx, 1292, .95, turn > 0 && turn < 1 ? { ...walk((lt - T.cara2) * 7), aR: 2.2 + Math.sin(t * 9) * .35 * wave } : { bob: Math.sin(t * 2 + 1) * 2, aR: K.lerp(.2, 2.2, wave) + Math.sin(t * 9) * .35 * wave, aL: .2 });
  // his own (heavy) pile of books: the diligence is not the problem ✓
  const bu = pop(lt, T.yng3 - .2, .5); if (bu > .01) { bookStack(g, 990, 1290, 6, Math.min(1, bu), 4); stamp(g, 990, 1060, pop(lt, T.raj - .1, .35), true, 34); }
  decorFront(g, 'day', lt, -1, { skip: [0] });
  titleBoard(g, lt, T.ib - .1, 'mg', 'IBARAT MURID & GURU', null, [{ words: ['MURID'], col: '#2f8f9a' }, { words: ['GURU'], col: '#5e6d27' }], { y: 214, h: 140, w: 900, x: 90, size: 72 });
  bub(g, lt, T.cara2 - .2, null, 'mb', '“Cara Bapak terlalu ringan, saya pakai cara saya sendiri.”', 440, 500, 520, 200, [800, 920], { size: 38, tx: .62 });
  stamp(g, 930, 520, pop(lt, T.yng3 + .1, .35), false, 38);
  tag(g, lt, T.yng3 - .1, 'r1', 'yang paling salah BUKAN rajinnya', 540, 390, { size: 36, fill: '#eefbe8', top: 354, exit: T.mer2 - .7, paint: kwPaint([{ words: ['BUKAN'], col: RED }], BROWN, RED) });
  tag(g, lt, T.mer2 - .2, 'r2', 'tapi MERASA LEBIH TAHU dari gurunya', 540, 390, { size: 36, fill: '#ffe4dc', top: 354, dir: -1, paint: kwPaint([{ words: ['MERASA', 'LEBIH', 'TAHU'], col: RED }], BROWN, RED) });
}
function skPath(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [0, 3] });
  // the lit road of the Prophet's way of life; a dull side road; footsteps leaving it on "raghiba 'an"
  const lit = K.eo(K.seg(lt, T.jal - .3, T.jal + 1.2)), side = K.ss(K.seg(lt, T.mng - .3, T.mng + .6)) * out(lt, T.bag - .3, .5);
  sidePath(g, side); litPath(g, lit, t);
  if (side > .01) for (let k = 0; k < 7; k++) { const fu = K.ss(K.seg(lt, T.mng + k * .28, T.mng + k * .28 + .2)) * side; if (fu <= .01) continue; const p = k / 6;
    put(g, ARTS.foot(), K.lerp(560, 980, p) + (k % 2 ? 10 : -10), K.lerp(1470, 1330, p) - 10, .9, { rot: 1.25, alpha: fu, shadow: false }); }
  // icons along the road: shalat & tidur · puasa & berbuka · menikah
  const IC = [[T.sh2, 300, 760], [T.pu3, 770, 840], [T.mn2, 540, 930]], keep = out(lt, T.rag - .4, .5);
  IC.forEach(([t0, x, y], k) => { const u = pop(lt, t0 - .1, .45) * keep; if (u <= .01) return; sparkle(g, x, y, 90, u, t, 5);
    if (k === 0) { put(g, ARTS.mat(), x, y + 20, .7 * u); put(g, ARTS.pillow2(), x + 50, y - 20, 1.1 * u); putA(g, am('moon', () => A.moon(.03)), x - 80, y - 30, .55 * u); }
    else if (k === 1) { put(g, ARTS.bowl(), x - 30, y, 1.3 * u); putA(g, am('moon', () => A.moon(.03)), x + 80, y - 20, .55 * u); } else put(g, ARTS.ring(), x, y, 1.4 * u); });
  // the three walk off on the side road (raghiba 'an)
  const go = K.seg(lt, T.tiga2 - .3, T.bag) ; if (go > 0 && side > .01) for (let k = 0; k < 3; k++) { const p = K.clamp(go * 1.1 - k * .12); if (p <= 0) continue;
    fig(g, figure('m', ['blue', 'green', 'purple'][k]), K.lerp(660, 1060, p), K.lerp(1420, 1320, p), .78, { ...walk((lt - T.tiga2) * 7 + k), alpha: side * (1 - K.ss(K.seg(p, .8, 1))) }); }
  // the end: the fasting youth and the girl with the lantern walk the lit road ✓
  const wk = K.ss(K.seg(lt, T.jadi2 - .2, T.tdk + .6));
  if (lt > T.jadi2 - .3) { const Yg = figure('m', 'green'), Wg = figure('w', 'purple'), sY = K.lerp(.95, .8, wk), sW = K.lerp(1.0, .84, wk), yy = K.lerp(1300, 1250, wk), ap = pop(lt, T.jadi2 - .3, .5), moving = wk > 0 && wk < 1;
    fig(g, Yg, K.lerp(440, 480, wk), yy, sY, { ...(moving ? walk((lt - T.jadi2) * 6) : { bob: Math.sin(t * 2) * 2 }), u: ap });
    fig(g, Wg, K.lerp(640, 600, wk), yy, sW, { ...(moving ? walk((lt - T.jadi2) * 6 + 1) : { bob: Math.sin(t * 2 + 1) * 2 }), aL: 1.05, u: ap }); if (ap > .5) lanternAt(g, Wg, K.lerp(640, 600, wk), yy, sW, -1, 1.05, t);
    stamp(g, 380, 980, pop(lt, T.tdk - .1, .35), true, 36); stamp(g, 720, 980, pop(lt, T.tdk + .1, .35), true, 36); }
  decorFront(g, 'dusk', lt, -1, { skip: [0] });
  // boards: two key words → istilah fikih (not the meaning here) → SUNNAH = jalan hidup → RAGHIBA 'AN → Ibnu Majah again
  titleBoard(g, lt, T.ibnu - .1, 'dk', 'IBNU HAJAR: DUA KATA KUNCI', null, [{ words: ['DUA', 'KATA', 'KUNCI'], col: '#2f8f5a' }], { y: 214, h: 130, w: 900, x: 90, size: 60, exit: T.sun2 - .8 });
  quote(g, lt, T.ist - .2, 'fk', 'berpahala kalau dikerjakan, tidak berdosa kalau ditinggalkan', null, 130, 410, 820, 200, null, { head: 'BUKAN istilah fikih:', size: 40, fill: '#eceae6', exit: T.sun2 - .8, top: 344 });
  quote(g, lt, T.sun2 - .2, 'sn', 'SUNNAH di hadis ini = JALAN HIDUP NABI', s.r2, 90, 214, 900, 230, [{ words: ['SUNNAH'], col: '#2f8f5a' }, { words: ['JALAN', 'HIDUP', 'NABI'], col: '#c27a12' }], { head: 'Ibnu Hajar menjelaskan:', size: 52, exit: T.rag - .8 });
  tag(g, lt, T.sun2 + .3, 'nf', 'bukan istilah hukum fikih', 540, 520, { size: 32, fill: '#eceae6', top: 444, exit: T.jadi - .7 });
  tag(g, lt, T.jadi - .1, 'nh', 'bicara jalan hidup, BUKAN menetapkan hukum nikah', 540, 520, { size: 32, fill: '#fff3d6', top: 444, exit: T.rag - .4, dir: -1, paint: kwPaint([{ words: ['BUKAN'], col: RED }], BROWN, RED) });
  const LB = [[T.sh2, 'shalat & tidur', 300, 640], [T.pu3, 'puasa & berbuka', 770, 720], [T.mn2, 'menikah', 540, 800]];
  LB.forEach(([t0, l, x, y], k) => tag(g, lt, t0, 'ic' + k, l, x, y, { size: 30, maxW: 320, top: y - 60, fill: '#fffaf0', exit: T.rag - .4, dir: k % 2 ? 1 : -1 }));
  quote(g, lt, T.rag - .2, 'rg', 'RAGHIBA ‘AN = meninggalkan jalan Nabi, mengambil jalan orang lain', s.r2, 90, 214, 900, 250, [{ words: ['RAGHIBA', '‘AN'], col: RED }, { words: ['MENINGGALKAN'], col: RED }], { head: 'Ibnu Hajar menjelaskan:', size: 44, exit: T.bag - .8 });
  tag(g, lt, T.tiga2 - .1, 'tg', 'seperti tiga orang tadi', 540, 540, { size: 32, fill: '#eef0f4', top: 464, exit: T.bag - .8 });
  const hl = env(lt, T.blm1 - .3, T.jadi2 + .4, .4, .4);
  quote(g, lt, T.bag - .2, 'im', '“Siapa yang belum mampu, berpuasalah.”', 'HR. Ibnu Majah 1846', 90, 214, 900, 190, [{ words: ['BELUM', 'MAMPU,'], col: '#c2571a' }, { words: ['BERPUASALAH.”'], col: '#7a3fc4' }], { size: 50, fill: K.mix('#fffaf0', '#ffe9a8', hl) });
  tag(g, lt, T.blm3 - .2, 'bb', 'belum mampu · belum bertemu', 540, 470, { size: 36, fill: '#efe6ff', top: 404, dir: -1 });
  tag(g, lt, T.tdk - .2, 'tm', 'TIDAK MENINGGALKAN JALAN NABI', 540, 570, { size: 40, fill: '#eefbe8', top: 520, paint: kwPaint([{ words: ['TIDAK'], col: '#2f8f5a' }], BROWN, RED) });
}

// ================================================================ scene 4: the ruling follows your condition
function hukum(g, c) {
  const w = k => wt(c, ...k);
  const T = { huk: w(['=hukum', 0, 1.2]), sat: w(['=satu', 0, 3.9]), kea: w(['=keadaanmu', 0, 6.4]), mir: w(['=mirip', 0, 8.0]), kel: w(['=kelaparan', 0, 10.0]), waj: w(['=wajib', 0, 12.0]), lap: w(['=lapar', 0, 13.7]), dia: w(['=dianjurkan', 0, 15.0]),
    ken: w(['=kenyang', 0, 17.3]), sak: w(['=sakit', 0, 19.9]), nik1: w(['=nikah', 1, 20.8]), qud: w(['=qudamah', 0, 22.6]), or3: w(['=orang', 3, 25.7]), or4: w(['=orang', 4, 32.0]), naw: w(['=nawawi', 0, 37.3]),
    y5: w(['=yang', 5, 39.0]), pua: w(['=puasa', 0, 44.9]), ula1: w(['=ulama', 1, 46.1]), or5: w(['=orang', 5, 47.6]), har: w(['=haram', 0, 50.5]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => hkGauge(g, c, lt, T) },
    { t0: T.mir - .2, draw: (g, c, lt) => hkFood(g, c, lt, T) },
    { t0: T.nik1 - .2, draw: (g, c, lt) => hkLadder(g, c, lt, T) },
  ]);
}
function hkGauge(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'meadow'); roomTop(g);
  hangCloud(g, lt, -1, 200, 640, .55, 3, '#ffffff', 1);
  decorBack(g, 'meadow', lt, -1, { skip: [2, 3] });
  // a paper gauge whose needle swings with "keadaanmu"
  const gu = pop(lt, T.huk - .2, .6), cx = 660, cy = 1150, R = 230;
  if (gu > .01) { g.save(); g.translate(cx, cy); g.scale(gu, gu); const C = [RED, GREEN, '#e0a12a', '#7a1d16'];
    for (let k = 0; k < 4; k++) { const a0 = Math.PI + k * Math.PI / 4, p = new Path2D(); p.moveTo(0, 0); p.arc(0, 0, R, a0 + .02, a0 + Math.PI / 4 - .02); p.closePath();
      g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 10; g.shadowOffsetY = 6; g.strokeStyle = '#fffdf7'; g.lineWidth = 16; g.lineJoin = 'round'; g.stroke(p); g.restore(); g.fillStyle = C[k]; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke(p); }
    g.beginPath(); g.arc(0, 0, 70, Math.PI, 0); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke();
    const sw = K.ss(K.seg(lt, T.kea - .6, T.kea + .4)); g.rotate(Math.sin(lt * 2.4) * 1.25 * sw); g.beginPath(); g.moveTo(-10, 0); g.lineTo(0, -R + 20); g.lineTo(10, 0); g.closePath(); g.fillStyle = BROWN; g.fill(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fillStyle = GOLD; g.fill(); g.stroke(); g.restore(); }
  const Wg = figure('w', 'purple'); fig(g, Wg, 270, 1292, 1.0, { aR: K.lerp(.2, 1.5, pop(lt, T.kea - .4, .5)), aL: 1.05, bob: Math.sin(t * 2.2) * 2 }); lanternAt(g, Wg, 270, 1292 - Math.sin(t * 2.2) * 2, 1.0, -1, 1.05, t);
  bub(g, lt, T.huk - .1, T.sat - .3, 'qh', '?', 330, 720, 110, 110, [300, 900], { size: 72 });
  decorFront(g, 'meadow', lt, -1, { skip: [0] });
  chapter(g, lt, -1, 'ch', 3, s.headline, [{ words: ['KEADAANMU'], col: '#2f8f5a' }], { y: 280, h: 140, size: 62 });
  tag(g, lt, T.sat - .2, 'sk', 'ulama tidak menjawab dengan satu kata', 540, 490, { size: 36, fill: '#fffaf0', top: 420, dir: -1 });
}
function hkFood(g, c, lt, T) {
  const t = c.t;
  spread(g, 'garden'); roomTop(g);
  sunBob(g, 880, 560, .5, t); hangCloud(g, lt, -1, 220, 600, .6, 3, '#ffffff', 1);
  decorBack(g, 'garden', lt, -1, { skip: [2, 3] });
  const X = [210, 540, 870], fy = 1292, sc = .88, u = [pop(lt, T.kel - .3, .5), pop(lt, T.lap - .3, .5), pop(lt, T.ken - .3, .5)], sick = K.ss(K.seg(lt, T.sak - .4, T.sak + .2));
  // 1) starving: hunched, hand on the stomach, an empty plate · 2) normal hunger: one bowl · 3) full yet forcing: plates piled, then sick
  fig(g, figure('m', 'grey'), X[0], fy, sc, { u: u[0], lean: .14, aR: -.6, aL: .5 + Math.sin(t * 5) * .1, bob: Math.sin(t * 2) * 1 });
  fig(g, figure('m', 'blue'), X[1], fy, sc, { u: u[1], aR: 1.0, aL: .25, bob: Math.sin(t * 2 + 1) * 2 });
  fig(g, figure('m', 'red'), X[2], fy, sc * (1 + .06 * K.ss(K.seg(lt, T.ken, T.sak))), { u: u[2], lean: -sick * .12, aL: K.lerp(1.2, -.6, sick), aR: K.lerp(1.2, -.5, sick), bob: Math.sin(t * 2 + 2) * 2 });
  X.forEach((x, k) => { if (u[k] > .01) put(g, ARTS.desk(), x, 1330, .6, { u: u[k] }); });
  if (u[0] > .01) put(g, ARTS.plate(), X[0], 1236, .9 * u[0]);
  if (u[1] > .01) put(g, ARTS.bowl(), X[1], 1222, .9 * u[1]);
  for (let k = 0; k < 4; k++) { const pu = pop(lt, T.ken + k * .2, .35) * (u[2] > .01 ? 1 : 0); if (pu > .01) put(g, ARTS.plate(), X[2] + (k % 2 ? 6 : -6), 1236 - k * 22, .9 * pu); }
  if (sick > .01) { for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; putA(g, am('star1', () => A.star(.012, '#ffe35a')), X[2] + Math.cos(a) * 60, 900 + Math.sin(a) * 18, .5 * sick, { shadow: false }); } }
  decorFront(g, 'garden', lt, -1, { skip: [0] });
  titleBoard(g, lt, T.mir - .1, 'mk', 'MIRIP SEPERTI MAKAN', null, [{ words: ['MAKAN'], col: '#c2571a' }], { y: 214, h: 140, w: 900, x: 90, size: 76 });
  tag(g, lt, T.waj - .2, 'f1', 'WAJIB MAKAN', X[0] + 20, 880, { size: 36, maxW: 330, top: 700, fill: '#ffe4dc', color: RED });
  tag(g, lt, T.dia - .2, 'f2', 'DIANJURKAN', X[1], 800, { size: 36, maxW: 330, top: 640, fill: '#eefbe8', color: '#2f8f5a', dir: -1 });
  tag(g, lt, T.sak - .3, 'f3', 'JUSTRU SAKIT', 810, 880, { size: 36, maxW: 330, top: 700, fill: '#eceae6', color: '#7a1d16' });
  stamp(g, X[2] + 90, 1000, pop(lt, T.sak, .35), false, 32);
}
function hkLadder(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'meadow'); roomTop(g);
  decorBack(g, 'meadow', lt, -1, { skip: [0, 2, 3] });
  const R0 = 440, ST = 172, RH = 152, rx = 330, rw = 640, TT = [T.or3, T.or4, T.y5, T.or5];
  const COL = [RED, '#2f8f5a', '#c27a12', '#7a1d16'], FILL = ['#ffe4dc', '#e6f6ea', '#fff0d6', '#eee0dc'];
  // a paper ladder on the left; the girl steps to the rung of the condition being read
  const L0 = 140, L1 = 280; g.save(); g.lineCap = 'round';
  for (const lx of [L0, L1]) { g.strokeStyle = '#fffdf7'; g.lineWidth = 26; g.beginPath(); g.moveTo(lx, R0 - 20); g.lineTo(lx, 1300); g.stroke(); g.strokeStyle = '#a8733f'; g.lineWidth = 16; g.stroke(); }
  for (let k = 0; k < 4; k++) { const y = R0 + RH - 6 + k * ST; g.strokeStyle = '#fffdf7'; g.lineWidth = 22; g.beginPath(); g.moveTo(L0, y); g.lineTo(L1, y); g.stroke(); g.strokeStyle = '#c98b50'; g.lineWidth = 12; g.stroke(); }
  g.restore();
  let act = -1; TT.forEach((tt, k) => { if (lt >= tt - .2) act = k; });
  const step = k => R0 + RH - 6 + k * ST; let fy = 1300;
  if (act >= 0) { const tt = TT[act], e = K.eio(K.seg(lt, tt - .2, tt + .5)), from = act === 0 ? 1300 : step(act - 1); fy = K.lerp(from, step(act), e) - Math.sin(e * Math.PI) * 30; }
  const Wg = figure('w', 'purple'); fig(g, Wg, (L0 + L1) / 2, fy, .5, { aL: 1.05, aR: act >= 0 ? 1.4 : .2, bob: Math.sin(t * 2.4) * 2 }); lanternAt(g, Wg, (L0 + L1) / 2, fy, .5, -1, 1.05, t);
  decorFront(g, 'meadow', lt, -1, { skip: [0, 1, 3, 4, 5] });
  // rows
  s.rows.forEach(([lab, desc], k) => { const tt = TT[k], u = pop(lt, tt - .25, .5); if (u <= .01) return; const y = R0 + k * ST, on = act === k ? 1 : 0;
    g.save(); g.translate(rx, y + RH / 2); g.scale(u, u); g.translate(-rx, -y - RH / 2); board(g, rx, y, rw, RH, on ? FILL[k] : '#fffaf0', 20);
    g.fillStyle = COL[k]; g.beginPath(); g.roundRect(rx + 14, y + 14, 16, RH - 28, 8); g.fill();
    blk(g, 'rl' + k, lab, { x: rx + 46, y: y + 12, w: rw - 70, h: 64 }, { ...TITLE, size: 54, min: 26, align: 'left', valign: 'middle', color: COL[k], alpha: u > .7 ? 1 : 0 });
    blk(g, 'rd' + k, desc, { x: rx + 46, y: y + 78, w: rw - 70, h: 56 }, { ...BODY, size: 36, min: 20, align: 'left', valign: 'middle', alpha: u > .7 ? 1 : 0 }); g.restore(); });
  // crescent by the third rung on "puasa"; ✗ on the last
  const mu = pop(lt, T.pua - .2, .45); if (mu > .01) putA(g, am('moon', () => A.moon(.03)), 1010, R0 + 2 * ST + 30, .55 * mu);
  stamp(g, 960, R0 + 3 * ST + 30, pop(lt, T.har, .35), false, 30);
  quote(g, lt, T.nik1 - .1, 'hn', 'HUKUM NIKAH MENGIKUTI KEADAAN', s.ref, 90, 214, 900, 190, [{ words: ['KEADAAN'], col: '#2f8f5a' }], { size: 54 });
}

// ================================================================ scene 5: Ibnu Hazm · two roads · a better question
function p3end(g, c) {
  const w = k => wt(c, ...k);
  const T = { ibnu: w(['=ibnu', 0, 2.8]), mew: w(['=mewajibkan', 0, 5.3]), min: w(['=minoritas', 0, 9.0]), blm: w(['=belum', 0, 12.1]), pua: w(['=puasa', 0, 15.2]), jadi: w(['=jadi', 0, 16.2]), kal: w(['=kalau', 0, 17.2]),
    jan: w(['=jangan', 0, 20.0]), tapi1: w(['=tapi', 1, 21.9]), blm1: w(['=belum', 1, 22.9]), bert: w(['=bertemu', 0, 24.7]), kam2: w(['=kamu', 2, 25.7]), mnj: w(['=menjaga', 0, 28.3]), mmp: w(['=memperbaiki', 0, 29.4]),
    doa: w(['=berdoa', 0, 31.6]), dan3: w(['=dan', 3, 32.7]), kap: w(['=kapan', 0, 34.4]), mung: w(['=mungkin', 0, 35.6]), ada2: w(['=ada', 2, 37.7]), kir: w(['=kirim', 0, 39.1]) };
  stages(g, c, [
    { t0: 0, draw: (g, c, lt) => peHazm(g, c, lt, T) },
    { t0: T.jadi - .3, draw: (g, c, lt) => peRoads(g, c, lt, T) },
    { t0: T.dan3 - .3, draw: (g, c, lt) => peAsk(g, c, lt, T) },
  ]);
}
function peHazm(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'night'); roomTop(g);
  decorBack(g, 'night', lt, -1, { skip: [2, 3] });
  const bk = pop(lt, T.ibnu - .3, .6); if (bk > .01) { rays(g, 540, 1100, 320, bk, t); put(g, ARTS.bigBook(), 540, 1200, .45 * bk, { sa: .35 }); }
  const mu = pop(lt, T.pua - .3, .5); if (mu > .01) { putA(g, am('moon', () => A.moon(.03)), 880, 1000, 1.0 * mu); sparkle(g, 880, 960, 110, mu, t); }
  fig(g, figure('m', 'green'), 200, 1292, .92, { aR: K.lerp(.2, 1.4, pop(lt, T.pua - .3, .5)), aL: .2, bob: Math.sin(t * 2) * 2 });
  decorFront(g, 'night', lt);
  chapter(g, lt, -1, 'ch', 4, 'PENDAPAT YANG LEBIH TEGAS', [{ words: ['TEGAS'], col: RED }], { y: 280, h: 140, size: 62 });
  quote(g, lt, T.ibnu - .2, 'hz', 'Wajib menikah bagi siapa pun yang mampu.', s.ref, 90, 460, 900, 210, [{ words: ['WAJIB'], col: RED }], { head: 'Ibnu Hazm (mazhab Zhahiri):', size: 44, top: 420 });
  tag(g, lt, T.min - .2, 'mn', 'pendapat MINORITAS', 540, 712, { size: 40, fill: '#ffe4dc', top: 670, dir: -1, paint: kwPaint([{ words: ['MINORITAS'], col: RED }], BROWN, RED) });
  tag(g, lt, T.blm - .2, 'bm', 'belum mampu: TIDAK BERDOSA, perbanyak puasa', 540, 800, { size: 32, fill: '#efe6ff', top: 760, paint: kwPaint([{ words: ['TIDAK', 'BERDOSA,'], col: '#2f8f5a' }], BROWN, RED) });
}
function peRoads(g, c, lt, T) {
  const t = c.t, s = c.s;
  spread(g, 'night'); roomTop(g);
  decorBack(g, 'night', lt, -1, { skip: [0, 3] });
  // two roads from the front: left to a lit house (the ready couple) · right to a quiet hill where she prays
  for (const sd of [-1, 1]) { g.save(); g.beginPath(); g.moveTo(480, 1640); g.lineTo(600, 1640); g.quadraticCurveTo(540 + sd * 200, 1400, 540 + sd * 420, 1270); g.lineTo(540 + sd * 420, 1310); g.quadraticCurveTo(540 + sd * 150, 1440, sd < 0 ? 480 : 600, 1640); g.closePath(); g.fillStyle = sd < 0 ? '#f3dca8' : '#dfe6f3'; g.fill(); g.strokeStyle = 'rgba(58,42,36,.5)'; g.lineWidth = 4; g.stroke(); g.restore(); }
  const hu = pop(lt, T.kal - .2, .5); if (hu > .01) { rays(g, 150, 1100, 200, hu * .7, t, '255,214,110'); put(g, ARTS.house(), 150, 1260, .75, { u: hu }); }
  const cu = pop(lt, T.kal, .5), go = K.ss(K.seg(lt, T.jan - .2, T.jan + 1.5));
  if (cu > .01) { const Mg = figure('m', 'blue'), Wg = figure('w', 'red'), mv = go > 0 && go < 1;
    fig(g, Mg, K.lerp(380, 300, go), 1300, .8, { ...(mv ? walk((lt - T.jan) * 7) : { bob: Math.sin(t * 2) * 2 }), u: cu, aR: .9 }); fig(g, Wg, K.lerp(450, 370, go), 1300, .8, { ...(mv ? walk((lt - T.jan) * 7 + 1) : { bob: Math.sin(t * 2 + 1) * 2 }), u: cu, aL: .9 });
    const a = handAt(Mg, K.lerp(380, 300, go), 1300, .8, 1, .9), b = handAt(Wg, K.lerp(450, 370, go), 1300, .8, -1, .9); if (cu > .7) thread(g, [a, [(a[0] + b[0]) / 2, a[1] + 26], b], 1, 6); }
  const wu = pop(lt, T.blm1 - .2, .5), pray = K.ss(K.seg(lt, T.doa - .6, T.doa + .2));
  if (wu > .01) { const Wg = figure('w', 'purple'); put(g, ARTS.mat(), 820, 1286, .55, { u: wu, sy: 3 }); fig(g, Wg, 820, 1290, .95, { u: wu, aL: K.lerp(1.05, 2.5, pray), aR: K.lerp(.2, 2.5, pray), bob: Math.sin(t * 2) * 2 });
    if (pray < .5) lanternAt(g, Wg, 820, 1290, .95, -1, K.lerp(1.05, 2.5, pray), t); else { rays(g, 940, 1250, 120, .9, t, '255,214,110'); put(g, ARTS.lantern(), 940, 1190, 1); }
    sparkle(g, 820, 820, 140, pray, t, 8); }
  decorFront(g, 'night', lt, -1, { skip: [0] });
  tag(g, lt, T.kal - .1, 'k1', 'mampu & sudah ada yang cocok:', 540, 236, { size: 36, fill: '#fff3d6', exit: T.kam2 - .8 });
  tag(g, lt, T.jan - .2, 'k2', 'JANGAN MENUNDA TANPA ALASAN', 540, 330, { size: 44, fill: '#ffe4dc', color: RED, top: 290, exit: T.kam2 - .8, dir: -1 });
  tag(g, lt, T.blm1 - .2, 'k3', 'belum mampu · belum bertemu?', 540, 430, { size: 36, fill: '#efe6ff', top: 390, exit: T.kam2 - .8 });
  titleBoard(g, lt, T.kam2 - .3, 'ts', 'KAMU TIDAK SEDANG', 'MELAWAN SUNNAH', [{ words: ['TIDAK'], col: RED }, { words: ['SUNNAH'], col: '#2f8f5a' }], { y: 214, h: 230, w: 900, x: 90, size: 80 });
  const TG = [[T.mnj, 'jaga diri', 520], [T.mmp, 'perbaiki diri', 610], [T.doa, 'terus berdoa', 700]];
  TG.forEach(([t0, l, y], k) => tag(g, lt, t0 - .2, 'tg' + k, (k + 1) + '. ' + l, 760, y, { size: 36, maxW: 360, top: y - 60, fill: ['#eefbe8', '#e9eef6', '#fff3d6'][k], dir: k % 2 ? 1 : -1 }));
}
function peAsk(g, c, lt, T) {
  const t = c.t;
  spread(g, 'dusk'); roomTop(g);
  decorBack(g, 'dusk', lt, -1, { skip: [2, 3] });
  const nice = K.ss(K.seg(lt, T.ada2 - .4, T.ada2 + .3));
  const Lg = figure('w', 'red'), Rg = figure('m', 'mustard'), Wg = figure('w', 'purple'), comeIn = K.eo(K.seg(lt, T.dan3 - .3, T.dan3 + .8));
  fig(g, Lg, K.lerp(-180, 210, comeIn), 1292, .95, { aR: K.lerp(K.lerp(.2, 1.5, env(lt, T.kap - .2, T.mung, .3, .3)), .9, nice), aL: .15, bob: Math.sin(t * 2.4) * 2 + nice * Math.abs(Math.sin(t * 5)) * 4 });
  fig(g, Rg, K.lerp(1260, 870, comeIn), 1292, .95, { aL: K.lerp(.2, .9, nice), aR: .15, bob: Math.sin(t * 2.4 + 1) * 2 + nice * Math.abs(Math.sin(t * 5 + 1)) * 4 });
  fig(g, Wg, 540, 1292, 1.0, { aL: 1.05, aR: K.lerp(.2, 1.0, nice), bob: Math.sin(t * 2.2) * 2 }); lanternAt(g, Wg, 540, 1292 - Math.sin(t * 2.2) * 2, 1.0, -1, 1.05, t);
  for (let k = 0; k < 5; k++) { const hu = pop(lt, T.ada2 + .2 + k * .12, .4); if (hu > .01) put(g, ARTS.heart(['#e8413a', '#ff8fb1', '#ffd23f'][k % 3]), 380 + k * 80, 1000 - (k % 2) * 40 + Math.sin(t * 3 + k) * 8, .55 * hu); }
  decorFront(g, 'dusk', lt);
  bub(g, lt, T.kap - .2, T.ada2 - .3, 'kn', 'Kapan nikah?', 100, 630, 340, 150, [250, 930], { size: 46 });
  bub(g, lt, T.ada2 - .2, null, 'ab', 'Ada yang bisa aku bantu?', 100, 630, 400, 150, [250, 930], { size: 42, fill: '#eefbe8' });
  titleBoard(g, lt, T.mung - .3, 'pb', 'PERTANYAAN YANG LEBIH BAIK', null, [{ words: ['LEBIH', 'BAIK'], col: '#2f8f5a' }], { y: 214, h: 140, w: 900, x: 90, size: 64 });
  bub(g, lt, T.kir - .2, null, 'cta', 'Kirim ke temanmu yang paling sering ditanya “kapan nikah?”', 120, 400, 840, 170, [700, 900], { size: 40, tx: .6, fill: '#fff6e0' });
}

// ---------------------------------------------------------------- entry
const PARTS = { p3hook, teks, sikap, hukum, p3end };
export function prep(c) { K = c.K; }
export default function (g, c) {
  K = c.K; const f = PARTS[c.s.part]; if (!f) throw new Error('jodoh3.js: unknown part ' + c.s.part);
  g.save(); g.globalAlpha = 1; f(g, c); g.restore();
}
