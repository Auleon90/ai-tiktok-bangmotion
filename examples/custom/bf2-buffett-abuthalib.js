// Custom pop-up scenes v2 (Al-Bayyinah 6 & Abu Thalib) for "Berderma 99% Harta, Tetap Masuk Neraka?" (paper-popup kit, per-video code).
// One module, one "part" per scene. Everything is cut paper standing on / hanging over the book, acted out on the VO words
// (K.WORDS beats). Faceless figures only. Every text goes through K.block so the 9:16 layout check sees it.
import { spring, mulberry } from '../demo/lib.js';
import { GRAIN, cv, paperFill } from '../demo/paper.js';

const BR = '#3a2a24', CR = '#fff7ea', RED = '#e8413a', BLUE = '#3fa1de', GOLD = '#ffc83a', GREEN = '#3f9e45', CX = 540, TAU = Math.PI * 2;
const lerp = (a, b, u) => a + (b - a) * u, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a)), eo = x => 1 - Math.pow(1 - clamp(x), 3), ei = x => Math.pow(clamp(x), 3);
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = (x, s = 1.8) => { x = clamp(x) - 1; return 1 + x * x * ((s + 1) * x + s); };
let K, TH, C, PAT;
const grain = g => PAT || (PAT = g.createPattern(GRAIN, 'repeat'));

// ---------------------------------------------------------------- word beats (scene-local seconds)
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9-]/g, '');
const BEAT = new Map();
function bt(key, n = 1, dflt = 0) {
  const id = `${C.s.id}|${key}|${n}`; if (BEAT.has(id)) return BEAT.get(id);
  const t0 = C.t - C.lt, k = norm(key); let m = 0, r = dflt;
  for (const w of K.WORDS) { if (w.t0 < t0 - .05 || w.t0 >= t0 + C.d) continue; if (norm(w.text).startsWith(k) && ++m === n) { r = w.t0 - t0; break; } }
  BEAT.set(id, r); return r;
}

// ---------------------------------------------------------------- text
function T(g, id, str, x, y, w, h, o = {}) {
  const base = TH[o.k || 'body'] || TH.body;
  return K.block(g, id, str, { x: x - w / 2, y, w, h }, { ...base, align: 'center', valign: 'middle', min: 18, ...o });
}
// a line where one word (key) is painted in another colour
const painter = (key, col, rest = '#5a3417') => (g, ln, x, base) => {
  const i = ln.indexOf(key); if (i < 0) { g.fillStyle = rest; g.fillText(ln, x, base); return; }
  const a = ln.slice(0, i), b = ln.slice(i, i + key.length), c2 = ln.slice(i + key.length);
  g.fillStyle = rest; g.fillText(a, x, base); let xx = x + g.measureText(a).width;
  g.fillStyle = col; g.fillText(b, xx, base); xx += g.measureText(b).width; g.fillStyle = rest; g.fillText(c2, xx, base);
};

// ---------------------------------------------------------------- paper pieces
function paper(g, p, fill, o = {}) {
  g.save(); g.lineJoin = 'round';
  if (o.shadow !== false) { g.shadowColor = 'rgba(40,24,10,.28)'; g.shadowBlur = 14; g.shadowOffsetY = 8; }
  g.strokeStyle = '#fffdf7'; g.lineWidth = o.border ?? 16; g.stroke(p); g.restore();
  g.fillStyle = fill; g.fill(p);
  if (o.grain !== false) { g.save(); g.clip(p); g.globalAlpha *= .45; g.fillStyle = grain(g); g.fillRect(-200, -200, 1500, 2400); g.restore(); }
  g.strokeStyle = o.ink || BR; g.lineWidth = o.lw ?? 5; g.lineJoin = 'round'; g.stroke(p);
}
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
function board(g, x, y, w, h, fill = CR, r = 22) {   // cardboard sign (x = centre, y = top)
  const p = rrect(x - w / 2, y, w, h, r);
  g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.fillStyle = '#b9ad9c'; g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 24; g.stroke(p); g.fillStyle = fill; g.fill(p);
  g.clip(p); g.fillStyle = '#d9c3a0'; g.globalAlpha = .45; g.fillRect(x - w / 2, y + h - 22, w, 22); g.globalAlpha = .5; g.fillStyle = grain(g); g.fillRect(x - w / 2, y, w, h); g.restore();
  g.strokeStyle = BR; g.lineWidth = 5; g.stroke(p);
}
// a piece hanging on two threads: drops on a spring, swings to rest; o.out = time it is pulled back up. draw(g) uses final coords.
function hang(g, t0, x, y, w, h, draw, o = {}) {
  const lt = C.lt; if (lt < t0) return false;
  const k = lt - t0, d = spring(k, 6, .45); let yy = lerp(-h - 220, y, d);
  if (o.out != null) { const e = ei(seg(lt, o.out, o.out + .45)); if (e >= 1) return false; yy = lerp(yy, -h - 260, e); }
  const ang = Math.sin(k * 3) * .045 * Math.exp(-k * 1.2) * (o.dir || 1) + Math.sin(C.t * 1.1 + x * .01) * .004;
  g.save(); g.strokeStyle = 'rgba(58,42,36,.75)'; g.lineWidth = 2.5;
  for (const sx of [x - w * .32, x + w * .32]) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + ang * 220, yy + 4); g.stroke(); }
  g.translate(x, yy); g.rotate(ang); g.translate(-x, -y); draw(g, yy - y); g.restore(); return true;
}
// a piece standing on the page that pops up from its base (back ease) and folds down at o.out
function pop(g, t0, x, base, draw, o = {}) {
  const lt = C.lt; let u = t0 < -1 ? 1 : back(seg(lt, t0, t0 + (o.dur || .5)), 1.9);
  if (o.out != null) u *= 1 - ss(seg(lt, o.out, o.out + .4));
  if (u <= .01) return 0;
  g.save(); g.translate(x, base); g.scale(1, u); g.translate(-x, -base); draw(g, u); g.restore(); return u;
}
// rubber stamp slammed onto the page
function stamp(g, t0, x, y, w, h, text, o = {}) {
  const lt = C.lt; if (lt < t0) return;
  const u = seg(lt, t0, t0 + .2), sc = lerp(1.9, 1, eo(u)); let a = Math.min(1, u * 3);
  if (o.out != null) a *= 1 - seg(lt, o.out, o.out + .3); if (a <= .02) return;
  const col = o.col || RED;
  g.save(); g.globalAlpha *= a; g.translate(x, y + h / 2); g.rotate(o.rot ?? -.05); g.scale(sc, sc); g.translate(-x, -(y + h / 2));
  g.fillStyle = 'rgba(255,251,242,.93)'; g.fill(rrect(x - w / 2, y, w, h, 16));
  g.strokeStyle = col; g.lineWidth = 9; g.stroke(rrect(x - w / 2, y, w, h, 16)); g.lineWidth = 3; g.stroke(rrect(x - w / 2 + 12, y + 12, w - 24, h - 24, 10));
  T(g, 'stamp' + (o.id || ''), text, x, y + 16, w - 56, h - 32, { k: 'title', color: col, size: o.size || 60, min: 22, lh: 1.05, alpha: a });
  g.restore();
}
function eyebrow(g) {
  const s = C.s; if (!s.eyebrow) return;
  hang(g, .12, CX, 228, 560, 68, g => {
    const w = 560, h = 68, x = CX - w / 2, y = 228, p = new Path2D();
    p.moveTo(x, y); p.lineTo(x + w, y); p.lineTo(x + w - 26, y + h / 2); p.lineTo(x + w, y + h); p.lineTo(x, y + h); p.lineTo(x + 26, y + h / 2); p.closePath();
    g.fillStyle = RED; g.fill(p); g.strokeStyle = BR; g.lineWidth = 4; g.stroke(p);
    T(g, 'eyebrow', s.eyebrow, CX, y + 10, w - 100, h - 20, { k: 'label', color: '#fffdf7', size: 30, min: 18 });
  });
}
// faceless cut-paper person. y = feet, S = height. o: col, dir, armF/armB (rad, 0 = hanging down, + = forward), bendF/bendB, walk, hold
function person(g, x, y, S, o = {}) {
  const col = o.col || BLUE, head = o.head || shade(col, .82), dir = o.dir ?? 1, t = C.t, ph = o.ph || 0;
  const wk = o.walk ? Math.sin(t * 7 + ph) : 0, bob = o.walk ? Math.abs(wk) * S * .015 : 0;
  g.save(); g.translate(x, y - bob); g.scale(dir, 1); if (o.rot) g.rotate(o.rot);
  const hip = -S * .43, sh = -S * .73, hy = -S * .855, hr = S * .088, L = S * .17;
  const leg = s2 => [[s2 * S * .045, hip], [s2 * S * .05 + wk * s2 * S * .07, -S * .2], [s2 * S * .055 + wk * s2 * S * .1, 0]];
  const arm = (a, b, s2) => { const p0 = [s2 * S * .02, sh + S * .045], p1 = [p0[0] + Math.sin(a) * L, p0[1] + Math.cos(a) * L], p2 = [p1[0] + Math.sin(a + b) * L, p1[1] + Math.cos(a + b) * L]; return [p0, p1, p2]; };
  const aB = arm(o.armB ?? -.15 - wk * .3, o.bendB ?? .1, -1), aF = arm(o.armF ?? .15 + wk * .3, o.bendF ?? .15, 1);
  const lines = [[leg(-1), S * .075, shade(col, .7)], [leg(1), S * .075, shade(col, .7)], [aB, S * .062, shade(col, .85)], [aF, S * .062, col]];
  const body = new Path2D(); body.moveTo(-S * .1, sh); body.quadraticCurveTo(0, sh - S * .035, S * .1, sh); body.lineTo(S * .135, hip + S * .09); body.quadraticCurveTo(0, hip + S * .12, -S * .135, hip + S * .09); body.closePath();
  const hd = new Path2D(); hd.arc(S * .01, hy, hr, 0, TAU);
  const pl = (pts, w, c, lw) => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w + lw; g.stroke(); };
  g.save(); g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 10; g.shadowOffsetY = 6;
  for (const [p, w] of lines) pl(p, w, '#fffdf7', 16); g.strokeStyle = '#fffdf7'; g.lineWidth = 16; g.lineJoin = 'round'; g.stroke(body); g.stroke(hd); g.restore();
  for (const [p, w] of lines) pl(p, w, BR, 8); g.strokeStyle = BR; g.lineWidth = 8; g.stroke(body); g.stroke(hd);
  for (const [p, w, c] of lines) pl(p, w, c, 0); g.fillStyle = col; g.fill(body); g.fillStyle = head; g.fill(hd);
  g.save(); g.clip(body); g.globalAlpha = .4; g.fillStyle = grain(g); g.fillRect(-S, -S, S * 2, S * 2); g.restore();
  if (o.hold) o.hold(g, aF[2][0], aF[2][1], S);
  g.restore();
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) * f | 0},${(n >> 8 & 255) * f | 0},${(n & 255) * f | 0})`; }
function coin(g, x, y, r, a = 1) {
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = GOLD; g.fill(); g.lineWidth = 4; g.strokeStyle = BR; g.stroke();
  g.beginPath(); g.arc(x, y, r * .6, 0, TAU); g.strokeStyle = '#d99a1c'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.ellipse(x - r * .35, y - r * .4, r * .22, r * .12, -.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.restore();
}
function coinPile(g, x, y, n, r = 22) { let k = 0; for (let row = 0; k < n; row++) { const m = Math.max(1, 4 - row); for (let i = 0; i < m && k < n; i++, k++) coin(g, x + (i - (m - 1) / 2) * r * 1.7, y - r - row * r * 1.25, r); } }
function check(g, x, y, s, col = GREEN, p = 1) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const pts = [[x - s * .45, y], [x - s * .12, y + s * .32], [x + s * .5, y - s * .38]];
  for (const [w, c] of [[s * .34, '#fffdf7'], [s * .22, BR], [s * .14, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); if (p > 0) g.lineTo(lerp(pts[0][0], pts[1][0], clamp(p * 2)), lerp(pts[0][1], pts[1][1], clamp(p * 2))); if (p > .5) g.lineTo(lerp(pts[1][0], pts[2][0], clamp(p * 2 - 1)), lerp(pts[1][1], pts[2][1], clamp(p * 2 - 1))); g.stroke(); }
  g.restore();
}
function cross(g, x, y, s, p = 1, col = RED) {   // red marker X drawn in two strokes
  g.save(); g.lineCap = 'round';
  for (const [w, c] of [[s * .2, '#fffdf7'], [s * .13, col]]) {
    g.strokeStyle = c; g.lineWidth = w; const a = clamp(p * 2), b = clamp(p * 2 - 1);
    if (a > 0) { g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); g.stroke(); }
    if (b > 0) { g.beginPath(); g.moveTo(x + s, y - s); g.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); g.stroke(); }
  }
  g.restore();
}
// balance scale: pivot at (cx, base - H); tilt > 0 lowers the RIGHT pan. left/right(g, px, rimY) draw the pan contents.
function balance(g, cx, base, o) {
  const H = o.H, span = o.span, tilt = o.tilt || 0, hangL = o.hang || 170, py = base - H;
  paper(g, (() => { const p = new Path2D(); p.moveTo(cx - 130, base); p.lineTo(cx + 130, base); p.lineTo(cx + 60, base - 46); p.lineTo(cx - 60, base - 46); p.closePath(); return p; })(), '#c98a4a');
  paper(g, rrect(cx - 15, py, 30, H - 40, 8), '#d9a36c', { shadow: false });
  for (const s2 of [-1, 1]) {
    const ex = cx + s2 * span * Math.cos(tilt), ey = py + s2 * span * Math.sin(tilt), ry = ey + hangL;
    g.strokeStyle = BR; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 110, ry); g.moveTo(ex, ey); g.lineTo(ex + 110, ry); g.stroke();
    const bowl = new Path2D(); bowl.moveTo(ex - 135, ry); bowl.quadraticCurveTo(ex, ry + 110, ex + 135, ry); bowl.closePath();
    (s2 < 0 ? o.left : o.right)?.(g, ex, ry);
    paper(g, bowl, s2 < 0 ? (o.colL || '#f3c35a') : (o.colR || '#9fd0ef'));
    (s2 < 0 ? o.labelL : o.labelR)?.(g, ex, ry);
  }
  g.save(); g.translate(cx, py); g.rotate(tilt); paper(g, rrect(-span - 14, -14, span * 2 + 28, 28, 14), '#d9a36c'); g.restore();
  g.beginPath(); g.arc(cx, py, 24, 0, TAU); paper(g, (() => { const p = new Path2D(); p.arc(cx, py, 24, 0, TAU); return p; })(), GOLD, { shadow: false });
}
function speech(g, x, y, w, h, tx, ty, fill = '#ffffff') {
  const p = rrect(x, y, w, h, Math.min(46, h / 2)); p.moveTo(tx - 26, y + h - 3); p.lineTo(tx, ty); p.lineTo(tx + 26, y + h - 3);
  g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 22; g.stroke(p); g.restore();
  g.fillStyle = fill; g.fill(p); g.strokeStyle = BR; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(p);
}
function rays(g, x, y, r, a, n = 14) {   // soft gold light rays (lamp-lit paper glow)
  if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .5;
  for (let i = 0; i < n; i++) { const an = i / n * TAU + C.t * .15, w = .09; g.fillStyle = i % 2 ? 'rgba(255,214,120,.35)' : 'rgba(255,236,170,.25)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, an - w, an + w); g.fill(); }
  const gr = g.createRadialGradient(x, y, 0, x, y, r * .6); gr.addColorStop(0, 'rgba(255,240,190,.8)'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
}
function scroll(g, t0, x, y, w, h, o = {}) {   // a paper scroll that unrolls sideways (ayat)
  const lt = C.lt; if (lt < t0) return 0; let u = ss(seg(lt, t0, t0 + .8));
  if (o.out != null) { const e = ss(seg(lt, o.out, o.out + .45)); if (e >= 1) return 0; u *= 1 - e; }
  const ww = (w - 60) * u + 60;
  board(g, x, y, ww, h, '#fbf3df');
  for (const s2 of [-1, 1]) paper(g, rrect(x + s2 * ww / 2 - 26, y - 16, 52, h + 32, 24), '#e9d9b4', { shadow: false });
  return u;
}
function ayatText(g, id, ar, x, y, w, h, a) { T(g, id, ar, x, y, w, h, { family: 'Amiri', weight: 700, size: 80, min: 36, lh: 1.55, color: '#4a2c16', alpha: a }); }

// ---------------------------------------------------------------- props (drawn objects)
function hourglass(g, x, base, h, flow) {
  const w = h * .55, top = base - h, mid = base - h / 2;
  paper(g, rrect(x - w / 2 - 20, top, w + 40, 34, 10), '#a8733f');
  paper(g, rrect(x - w / 2 - 20, base - 34, w + 40, 34, 10), '#a8733f');
  for (const s2 of [-1, 1]) paper(g, rrect(x + s2 * (w / 2 + 4) - 9, top + 30, 18, h - 60, 8), '#c98a4a', { shadow: false });
  const glass = new Path2D(); glass.moveTo(x - w / 2 + 14, top + 36); glass.lineTo(x + w / 2 - 14, top + 36); glass.quadraticCurveTo(x + w / 2 - 14, mid - 30, x + 8, mid); glass.quadraticCurveTo(x + w / 2 - 14, mid + 30, x + w / 2 - 14, base - 36);
  glass.lineTo(x - w / 2 + 14, base - 36); glass.quadraticCurveTo(x - w / 2 + 14, mid + 30, x - 8, mid); glass.quadraticCurveTo(x - w / 2 + 14, mid - 30, x - w / 2 + 14, top + 36); glass.closePath();
  g.fillStyle = 'rgba(220,240,255,.55)'; g.fill(glass);
  g.save(); g.clip(glass); const f = clamp(flow);
  g.fillStyle = '#f0c060'; const tt = top + 36 + (mid - top - 36) * (.25 + f * .75); g.fillRect(x - w / 2, tt, w, mid - tt);
  const bt2 = base - 36 - (base - 36 - mid) * (.15 + f * .7); g.beginPath(); g.moveTo(x - w / 2, base); g.lineTo(x - w / 2, bt2 + 30); g.quadraticCurveTo(x, bt2 - 30, x + w / 2, bt2 + 30); g.lineTo(x + w / 2, base); g.fill();
  if (f < 1) { g.fillRect(x - 3, mid, 6, base - mid); }
  g.restore(); g.strokeStyle = BR; g.lineWidth = 5; g.stroke(glass);
}
function house(g, x, base, w, h, wall = '#fff1d6', roof = '#e8513f') {
  paper(g, rrect(x - w / 2, base - h, w, h, 6), wall);
  const r = new Path2D(); r.moveTo(x - w / 2 - 30, base - h + 6); r.lineTo(x, base - h - w * .42); r.lineTo(x + w / 2 + 30, base - h + 6); r.closePath(); paper(g, r, roof);
  paper(g, rrect(x - w * .12, base - h * .55, w * .24, h * .55, 6), '#a8683a', { shadow: false });
  paper(g, rrect(x + w * .2, base - h * .78, w * .18, w * .18, 4), '#ffd766', { shadow: false });
}
function envelope(g, x, y, w, rot = 0, bad = 0, a = 1) {
  if (a <= 0) return; const h = w * .62; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  paper(g, rrect(-w / 2, -h / 2, w, h, 8), '#fffdf7', { border: 10 });
  g.strokeStyle = BR; g.lineWidth = 4; g.beginPath(); g.moveTo(-w / 2 + 6, -h / 2 + 6); g.lineTo(0, h * .08); g.lineTo(w / 2 - 6, -h / 2 + 6); g.stroke();
  g.beginPath(); g.arc(0, h * .1, w * .09, 0, TAU); g.fillStyle = RED; g.fill();
  if (bad > 0) {   // scribbled-over, torn: a distorted picture
    g.globalAlpha *= bad; g.strokeStyle = '#555'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(-w * .4 + i * w * .1, (i % 2 ? -1 : 1) * h * .3); g.stroke();
    g.fillStyle = '#8a5a31'; g.beginPath(); g.moveTo(w / 2, -h / 2); g.lineTo(w / 2 - w * .22, -h / 2); g.lineTo(w / 2, -h / 2 + h * .3); g.fill();
  }
  g.restore();
}
function phone(g, x, y, s, flash = 0) {
  paper(g, rrect(x - s * .3, y - s * .55, s * .6, s, 8), '#2b2b33', { border: 8 });
  g.fillStyle = '#7fd8f0'; g.fillRect(x - s * .22, y - s * .45, s * .44, s * .78);
  if (flash > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y - s * .2, 0, x, y - s * .2, s * 3); gr.addColorStop(0, `rgba(255,255,255,${flash})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - s * 3, y - s * 3.2, s * 6, s * 6); g.restore(); }
}
function bag(g, x, y, s, col = '#c98a4a') {
  const p = new Path2D(); p.moveTo(x - s * .3, y - s * .55); p.quadraticCurveTo(x - s * .55, y + s * .4, x, y + s * .45); p.quadraticCurveTo(x + s * .55, y + s * .4, x + s * .3, y - s * .55); p.closePath();
  paper(g, p, col, { border: 10 }); g.strokeStyle = BR; g.lineWidth = 4; g.beginPath(); g.moveTo(x - s * .3, y - s * .4); g.lineTo(x + s * .3, y - s * .4); g.stroke();
  coin(g, x, y + s * .05, s * .2);
}
function heart(g, x, y, s, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; const p = new Path2D(); p.moveTo(x, y + s * .35); p.bezierCurveTo(x - s * .9, y - s * .2, x - s * .4, y - s * .85, x, y - s * .3); p.bezierCurveTo(x + s * .4, y - s * .85, x + s * .9, y - s * .2, x, y + s * .35);
  paper(g, p, '#ff6b81', { border: 8, lw: 4 }); g.restore();
}
function backdropNight(g, a) {   // same paper as the kit's night spread, so frame 0 is a full picture before the book opens
  if (a <= 0) return;
  if (!backdropNight.c) { const sky = cv(1012, 1050), x = sky.getContext('2d'); paperFill(x, sky.width, sky.height, '#2e3f86', 3, .1); const r = mulberry(4); x.fillStyle = 'rgba(255,240,180,.8)'; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(r() * sky.width, r() * sky.height * .7, 1.5 + r() * 2.5, 0, TAU); x.fill(); } backdropNight.c = sky; }
  g.save(); g.globalAlpha *= a; g.drawImage(backdropNight.c, 34, 140); g.restore();
}

// ---------------------------------------------------------------- v2 props
// a paper lantern: the sign used for the Prophet ﷺ and his da'wah (he is never drawn as a figure)
function lantern(g, x, base, s, glow = 1) {
  rays(g, x, base - s * .55, s * 1.9, glow * .9);
  paper(g, rrect(x - s * .1, base - s * 1.15, s * .2, s * .12, 4), '#a8733f', { border: 8 });
  const body = new Path2D(); body.moveTo(x - s * .32, base - s * 1.03); body.quadraticCurveTo(x - s * .52, base - s * .55, x - s * .32, base - s * .1);
  body.lineTo(x + s * .32, base - s * .1); body.quadraticCurveTo(x + s * .52, base - s * .55, x + s * .32, base - s * 1.03); body.closePath();
  paper(g, body, mix2('#fff1c4', '#ffd766', glow));
  g.save(); g.clip(body); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, base - s * .55, 0, x, base - s * .55, s * .5); gr.addColorStop(0, `rgba(255,230,150,${.85 * glow})`); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(x - s, base - s * 1.2, s * 2, s * 1.2); g.restore();
  g.strokeStyle = 'rgba(58,42,36,.45)'; g.lineWidth = 3; for (const k of [-.15, .15]) { g.beginPath(); g.moveTo(x + s * k, base - s * 1.02); g.quadraticCurveTo(x + s * k * 1.6, base - s * .55, x + s * k, base - s * .1); g.stroke(); }
  paper(g, rrect(x - s * .38, base - s * .12, s * .76, s * .12, 4), '#a8733f', { border: 8 });
}
function mix2(a, b, u) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(u))).toString(16).padStart(2, '0')).join(''); }
function flame(g, x, base, h, col = '#ff7a3a', inner = '#ffd23f', ph = 0) {
  const w = h * .55, sw = Math.sin(C.t * 5 + ph) * h * .06, p = new Path2D();
  p.moveTo(x - w / 2, base); p.quadraticCurveTo(x - w * .62, base - h * .5, x + sw, base - h); p.quadraticCurveTo(x + w * .62, base - h * .5, x + w / 2, base); p.closePath();
  paper(g, p, col, { border: 8, lw: 4, shadow: false });
  const q = new Path2D(); q.moveTo(x - w * .25, base); q.quadraticCurveTo(x - w * .3, base - h * .3, x + sw * .6, base - h * .55); q.quadraticCurveTo(x + w * .3, base - h * .3, x + w * .25, base); q.closePath();
  g.fillStyle = inner; g.fill(q);
}
function menuCard(g, lt, tMenu) {
  const p = rrect(190, 470, 480, 715, 20); paper(g, p, '#fffaf0');
  T(g, 'menu', 'MENU', 430, 500, 400, 90, { k: 'title', size: 72, color: '#5a3417' });
  for (let i = 0; i < 4; i++) { const y = 650 + i * 92; g.beginPath(); g.arc(250, y, 16, 0, TAU); g.fillStyle = [RED, BLUE, GOLD, GREEN][i]; g.fill(); g.strokeStyle = BR; g.lineWidth = 3; g.stroke();
    g.setLineDash([10, 12]); g.beginPath(); g.moveTo(290, y); g.lineTo(610, y); g.strokeStyle = 'rgba(58,42,36,.5)'; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
  T(g, 'menuq', 'Salah pilih menu?', 430, 1040, 420, 90, { size: 46, color: '#8a5a31' });
  cross(g, 430, 820, 230, seg(lt, tMenu - .1, tMenu + .5));
}

// ================================================================ scenes
const P = {};

// 1 — hook / thumbnail: title sign + subtitle + balance (coins vs "?") already standing at frame 0; the comment pops up
P.hook = g => {
  const lt = C.lt, tAsk = bt('bertanya'), tDi = bt('di'), tAdil = bt('adilnya');
  backdropNight(g, 1 - ss(seg(lt, .15, .95)));
  const q = 1 + .18 * Math.sin(seg(lt, tAdil, tAdil + .5) * Math.PI);
  const tilt = -.2 + Math.sin(C.t * 1.6) * .03 + Math.sin(C.t * 9) * .02 * seg(lt, tDi, tDi + .3);
  pop(g, -9, CX, 1228, () => balance(g, CX, 1228, { H: 420, span: 300, hang: 175, tilt,
    left: (g, x, y) => coinPile(g, x, y + 8, 9, 24),
    right: (g, x, y) => { g.save(); g.translate(x, y - 64); g.scale(q, q); g.translate(-x, -(y - 64)); paper(g, rrect(x - 52, y - 128, 104, 130, 14), '#ffffff'); T(g, 'q', '?', x, y - 120, 90, 116, { k: 'title', size: 110, color: RED }); g.restore(); } }));
  hang(g, -3, CX, 250, 930, 340, g => {
    board(g, CX, 250, 930, 340);
    T(g, 'title', 'BERDERMA 99% HARTA,\nTETAP MASUK NERAKA?', CX, 272, 830, 296, { k: 'title', size: 96, min: 40, lh: 1.08, maxLines: 2, paint: painter('NERAKA?', RED) });
  }, { out: tAsk - .5 });
  hang(g, -3, CX, 636, 840, 92, g => {
    board(g, CX, 636, 840, 92, '#ffd23f', 18);
    T(g, 'sub', 'Menjawab komentar saat Warren Buffett tutup usia', CX, 648, 780, 68, { size: 34, min: 22, color: BR });
  }, { out: tAsk - .5, dir: -1 });
  const bu = back(seg(lt, tAsk - .2, tAsk + .3), 2);
  if (bu > .01) {
    g.save(); g.translate(CX, 760); g.scale(bu, bu); g.translate(-CX, -760);
    speech(g, 96, 300, 888, 400, 700, 790);
    paper(g, (() => { const p = new Path2D(); p.arc(170, 370, 36, 0, TAU); return p; })(), '#9aa3b5', { shadow: false, border: 6 });
    T(g, 'who', 'netizen · komentar', 450, 344, 420, 52, { k: 'label', size: 28, align: 'left', color: '#8a5a31', alpha: bu });
    T(g, 'comment', C.s.reply_comment, CX, 420, 800, 250, { size: 42, min: 24, lh: 1.22, color: BR, alpha: bu, paint: (g, ln, x, base) => { g.fillStyle = BR; g.fillText(ln, x, base); } });
    g.restore();
  }
};

// 2 — Al-Bayyinah 6, plainly: the scroll, its meaning, flames on the page, "KEKAL DI JAHANAM"
P.bayyinah = g => {
  const lt = C.lt, tSurat = bt('surat'), tSes = bt('sesungguhnya'), tNeraka = bt('neraka'), tKekal = bt('kekal'), tBuruk = bt('seburuk-buruk');
  eyebrow(g);
  const su = scroll(g, tSurat - .2, CX, 320, 910, 300);
  if (su > .9) ayatText(g, 'ar', C.s.arabic, CX, 336, 820, 266, 1);
  hang(g, tSes, CX, 650, 880, 250, g => {
    board(g, CX, 650, 880, 250, '#ffffff');
    T(g, 'tr', '“Orang-orang kafir dari Ahli Kitab dan orang-orang musyrik, di neraka Jahanam, kekal di dalamnya. Mereka seburuk-buruk makhluk.”', CX, 664, 820, 170, { k: 'quote', size: 40, min: 22, lh: 1.18 });
    T(g, 'ref', 'QS. Al-Bayyinah: 6', CX, 840, 500, 46, { k: 'label', size: 30 });
  });
  for (let k = 0; k < 9; k++) { const x = 130 + k * 102, u = pop(g, tNeraka + k * .05, x, 1215, () => flame(g, x, 1215, 120 + (k % 3) * 34, k % 2 ? '#ff7a3a' : RED, '#ffd23f', k)); }
  stamp(g, tKekal, CX, 945, 760, 130, 'KEKAL DI JAHANAM', { size: 66, id: 'kekal' });
  if (lt > tBuruk) { const u = back(seg(lt, tBuruk, tBuruk + .3)); g.save(); g.globalAlpha *= clamp(u); T(g, 'buruk', 'SEBURUK-BURUK MAKHLUK', CX, 1086, 700, 50, { k: 'label', size: 32, color: '#fff3dc', stroke: BR, strokeW: 8 }); g.restore(); }
};

// 3 — not "choosing the wrong menu": Al-Isra 15, HR. Muslim 153, then the truth arrives and he turns away
P.sampai = g => {
  const lt = C.lt, tMenu = bt('menu'), tAllah = bt('allah'), tKami = bt('kami'), tNabi = bt('nabi'), tJadi = bt('jadi'), tSampai = bt('sampai'), tPaling = bt('berpaling');
  eyebrow(g);
  pop(g, .25, 430, 1185, g2 => menuCard(g, lt, tMenu), { out: tAllah + .1 });
  pop(g, .4, 830, 1236, () => person(g, 830, 1236, 330, { col: '#7b6cd9', dir: -1, armF: 2.6, bendF: 1.9, armB: -.2 }), { out: tAllah + .1 });
  const su = scroll(g, tAllah + .1, CX, 320, 900, 220, { out: tNabi - .5 });
  if (su > .9) ayatText(g, 'ar', C.s.arabic, CX, 336, 820, 186, 1);
  hang(g, tKami - .2, CX, 570, 880, 190, g => {
    board(g, CX, 570, 880, 190, '#ffffff');
    T(g, 'tr', '“Kami tidak akan mengazab sebelum mengutus seorang rasul.”', CX, 584, 820, 110, { k: 'quote', size: 44, min: 24 });
    T(g, 'ref', "QS. Al-Isra': 15", CX, 700, 500, 46, { k: 'label', size: 30 });
  }, { out: tNabi - .5 });
  hang(g, tNabi, CX, 320, 910, 500, g => {
    board(g, CX, 320, 910, 500, '#ffffff');
    T(g, 'hd-lab', 'Nabi bersabda', CX, 340, 600, 54, { k: 'label', size: 32, color: RED });
    T(g, 'hd', '“Tidaklah seorang Yahudi atau Nasrani mendengar tentangku, lalu mati tanpa beriman kepada ajaranku, kecuali ia termasuk penghuni neraka.”', CX, 400, 830, 320, { k: 'quote', size: 46, min: 24, lh: 1.22 });
    T(g, 'hd-ref', 'HR. Muslim 153', CX, 736, 500, 56, { k: 'label', size: 32 });
  }, { out: tJadi - .3 });
  // the truth arrives; he turns his back on it
  if (lt > tJadi - .2) {
    pop(g, tJadi - .2, 300, 1195, () => house(g, 300, 1195, 300, 250, '#fff1d6', '#e8513f'));
    const turn = ss(seg(lt, tPaling - .2, tPaling + .2)), mv = ss(seg(lt, tPaling, tPaling + .9));
    pop(g, tJadi, 720, 1236, () => person(g, 720 + mv * 120, 1236, 320, turn < .5 ? { col: '#7b6cd9', dir: -1, armF: 1.2, bendF: .3 } : { col: '#7b6cd9', dir: 1, walk: mv > 0 && mv < 1 }));
    const fl = eo(seg(lt, tJadi + .3, tSampai + .2)), drop = ss(seg(lt, tPaling, tPaling + .6));
    const ex = lerp(-60, 600, fl), ey = lerp(560, 960, fl) - Math.sin(fl * Math.PI) * 120 + drop * 220;
    envelope(g, ex, ey, 150, lerp(-.5, .1, fl) + drop * .9, 0, 1);
    if (fl > .95 && drop < .3) T(g, 'kb', 'KEBENARAN', ex, ey - 96, 260, 44, { k: 'label', size: 30, color: '#fff3dc', stroke: BR, strokeW: 8 });
  }
  stamp(g, tPaling - .1, CX, 350, 880, 170, 'SUDAH SAMPAI\n+ BERPALING', { size: 66, id: 'paling' });
};

// 4 — Abu Thalib: raised him, shielded him, defended the da'wah (a lantern he keeps safe; stones from the right)
P.thalib1 = g => {
  const lt = C.lt, tAbu = bt('abu'), tAsuh = bt('mengasuh'), tLind = bt('melindungi'), tBela = bt('membela'), tAkhir = bt('akhir');
  eyebrow(g);
  hang(g, tAbu - .3, CX, 320, 760, 150, g => { board(g, CX, 320, 760, 150, '#fff1d6'); T(g, 'nm', 'ABU THALIB', CX, 330, 700, 90, { k: 'title', size: 80 }); T(g, 'nm2', 'PAMAN NABI', CX, 416, 400, 40, { k: 'label', size: 28, color: '#8a5a31' }); });
  const grow = ss(seg(lt, tAsuh, tAkhir + .6)), ls = lerp(120, 230, grow);
  if (lt > tAsuh - .3) pop(g, tAsuh - .3, 300, 1215, () => lantern(g, 300, 1215, ls, .5 + grow * .5));
  const guard = ss(seg(lt, tLind - .3, tLind));
  pop(g, tAbu, 560, 1238, () => person(g, 560, 1238, 400, guard < .5
    ? { col: '#8a5a31', head: '#6e4528', dir: -1, armF: 1.3, bendF: .6, armB: .4 }
    : { col: '#8a5a31', head: '#6e4528', dir: 1, armF: 1.45, bendF: -.2, armB: -.6, hold: (g, hx, hy, S) => { paper(g, (() => { const p = new Path2D(); p.ellipse(hx + 8, hy - 10, S * .09, S * .2, 0, 0, TAU); return p; })(), '#c9d3e6', { border: 10 }); } }));
  // stones and arrows from the right bounce off the shield
  if (lt > tLind) for (let k = 0; k < 6; k++) {
    const t0 = tLind + .15 + k * .55; if (lt < t0) continue; const u = seg(lt, t0, t0 + .5), b = seg(lt, t0 + .5, t0 + 1.1);
    if (b >= 1) continue; const hx = 640, hy = 905 + (k % 3 - 1) * 40;
    const x = u < 1 ? lerp(1110, hx, u) : hx + b * 140, y = u < 1 ? hy - Math.sin(u * Math.PI) * 60 : hy + b * b * 320;
    g.save(); g.translate(x, y); g.rotate(b * 6); if (k % 2) paper(g, (() => { const p = new Path2D(); p.ellipse(0, 0, 18, 14, 0, 0, TAU); return p; })(), '#9aa3b5', { border: 6, lw: 3, shadow: false });
    else { g.strokeStyle = BR; g.lineWidth = 5; g.beginPath(); g.moveTo(-30, 0); g.lineTo(20, 0); g.stroke(); g.fillStyle = BR; g.beginPath(); g.moveTo(26, 0); g.lineTo(12, -8); g.lineTo(12, 8); g.fill(); }
    g.restore();
  }
  [['MENGASUH SEJAK KECIL', tAsuh], ['MELINDUNGI', tLind], ['MEMBELA DAKWAH SAMPAI AKHIR HAYAT', tBela]].forEach(([s2, tt], k) =>
    hang(g, tt, CX + (k - 1) * 20, 500 + k * 96, 780, 80, g => { board(g, CX + (k - 1) * 20, 500 + k * 96, 780, 80, ['#e8f6ff', '#fff1d6', '#ffd23f'][k], 18); T(g, 'lb' + k, s2, CX + (k - 1) * 20, 509 + k * 96, 720, 62, { k: 'title', size: 42, min: 20, color: '#5a3417' }); }, { dir: k % 2 ? -1 : 1 }));
};

// 5 — the deathbed: the shahadah offered, refused; the candle goes out; Al-Qashash 56 comes down
P.thalib2 = g => {
  const lt = C.lt, tMohon = bt('memohon'), tUcap = bt('ucapkanlah'), tTolak = bt('menolak'), tWafat = bt('wafat', 2), tNenek = bt('nenek'), tTurun = bt('turun'), tEngkau = bt('engkau');
  eyebrow(g);
  // the room: bed, the dying man (faceless), a candle; the lantern (the Prophet ﷺ) at the bedside, two men whispering at the head
  pop(g, .2, 860, 1215, () => lantern(g, 860, 1215, 160, .9));
  pop(g, .3, 500, 1205, () => {
    paper(g, rrect(260, 1100, 470, 80, 16), '#8a5530'); paper(g, rrect(270, 1180, 22, 30, 4), '#6e4528', { shadow: false }); paper(g, rrect(700, 1180, 22, 30, 4), '#6e4528', { shadow: false });
    paper(g, (() => { const p = new Path2D(); p.ellipse(320, 1092, 62, 28, 0, 0, TAU); return p; })(), '#ffffff', { shadow: false });
    paper(g, (() => { const p = new Path2D(); p.arc(325, 1064, 34, 0, TAU); return p; })(), '#6e4528', { shadow: false, border: 8 });
    paper(g, (() => { const p = new Path2D(); p.moveTo(350, 1104); p.quadraticCurveTo(500, 1040, 720, 1080); p.lineTo(720, 1110); p.lineTo(350, 1110); p.closePath(); return p; })(), '#c9b18a', { shadow: false });
  });
  const out = seg(lt, tWafat, tWafat + .4);
  pop(g, .4, 200, 1215, () => { paper(g, rrect(170, 1150, 60, 65, 6), '#a8733f'); paper(g, rrect(188, 1075, 24, 78, 6), '#fffaf0', { shadow: false, border: 6 });
    if (out < 1) { g.save(); g.globalAlpha *= 1 - out; flame(g, 200, 1078, 46, '#ffb52e', '#fff1a0', 2); g.restore(); }
    if (out > 0 && out < 1 || lt < tWafat + 2) { if (lt > tWafat) for (let k = 0; k < 3; k++) { const u = ((lt - tWafat) * .6 + k / 3) % 1; g.save(); g.globalAlpha *= (1 - u) * .5; g.strokeStyle = '#cfc8ba'; g.lineWidth = 5; g.beginPath(); g.arc(200 + Math.sin(u * 6 + k) * 12, 1060 - u * 140, 10, 0, TAU); g.stroke(); g.restore(); } } });
  for (const [x, ph] of [[110, 0], [190, 1]]) pop(g, tTolak - 1.2 + ph * .15, x, 1240, () => person(g, x, 1240, 250, { col: '#4a4f63', head: '#3a3e4f', dir: 1, armF: .9, bendF: 1.2, ph }));
  // the shahadah card from the lantern to the bed; refused
  const fl = eo(seg(lt, tUcap - .3, tUcap + .6)), cardOut = ss(seg(lt, tTurun - .4, tTurun));
  if (lt > tUcap - .3 && cardOut < 1) {
    const x = lerp(820, 560, fl), y = lerp(1000, 640, fl);
    g.save(); g.globalAlpha *= 1 - cardOut; g.translate(x, y); g.scale(lerp(.3, 1, fl), lerp(.3, 1, fl)); g.translate(-x, -y);
    board(g, x, y, 560, 150, '#fffaf0');
    T(g, 'shd', 'لَا إِلٰهَ إِلَّا اللّٰهُ', x, y + 14, 500, 120, { family: 'Amiri', weight: 700, size: 76, min: 36, lh: 1.4, color: '#4a2c16', alpha: fl > .9 ? 1 : 0 });
    g.restore();
  }
  stamp(g, tTolak, 560, 800, 380, 100, 'MENOLAK', { size: 58, id: 'tolak', out: tTurun - .4 });
  hang(g, tNenek - .3, CX, 330, 820, 96, g => { board(g, CX, 330, 820, 96, '#e9e2d4', 18); T(g, 'nk', 'WAFAT DI ATAS AGAMA NENEK MOYANG', CX, 340, 760, 76, { k: 'title', size: 40, min: 20, color: '#5a3417' }); }, { out: tTurun - .4 });
  const su = scroll(g, tTurun, CX, 320, 900, 190);
  if (su > .9) ayatText(g, 'ar', C.s.arabic, CX, 336, 820, 156, 1);
  hang(g, tEngkau - .3, CX, 540, 880, 180, g => {
    board(g, CX, 540, 880, 180, '#ffffff');
    T(g, 'tr', '“Engkau tidak dapat memberi hidayah kepada orang yang engkau cintai.”', CX, 552, 820, 100, { k: 'quote', size: 42, min: 22 });
    T(g, 'ref', 'QS. Al-Qashash: 56', CX, 660, 500, 44, { k: 'label', size: 30 });
  });
};

// 6 — where is the justice? Abbas asks; the answer; the layers of the Fire (shallowest vs the bottom)
P.adil = g => {
  const lt = C.lt, tTidak = bt('tidak'), tAbbas = bt('abbas'), tJawab = bt('menjawab'), tBerada = bt('berada'), tKalau = bt('kalau'), tDasar = bt('dasar'), tItulah = bt('itulah'), tKeb = bt('kebaikan'), tTanpa = bt('tanpa');
  eyebrow(g);
  hang(g, .2, CX, 320, 860, 140, g => { board(g, CX, 320, 860, 140, '#fff1d6'); T(g, 'sia', 'PEMBELAANNYA SIA-SIA?', CX, 336, 800, 108, { k: 'title', size: 60, min: 26 }); }, { out: tAbbas - .3 });
  stamp(g, tTidak, CX, 490, 300, 96, 'TIDAK', { col: GREEN, size: 60, id: 'tdk', out: tAbbas - .3 });
  // Abbas's question, a speech bubble
  const qb = back(seg(lt, tAbbas, tAbbas + .35), 2) * (1 - ss(seg(lt, tJawab - .4, tJawab)));
  if (qb > .01) { g.save(); g.translate(300, 640); g.scale(qb, qb); g.translate(-300, -640); speech(g, 110, 320, 860, 260, 300, 640);
    T(g, 'ab', 'ABBAS BERTANYA', CX, 340, 500, 48, { k: 'label', size: 30, color: RED, alpha: qb });
    T(g, 'abq', '“Apa manfaatnya bagi pamanmu yang selalu membelamu?”', CX, 394, 780, 160, { k: 'quote', size: 46, min: 24, alpha: qb }); g.restore(); }
  hang(g, tJawab - .1, CX, 320, 910, 330, g => {
    board(g, CX, 320, 910, 330, '#ffffff');
    T(g, 'nj', 'Nabi menjawab', CX, 338, 500, 50, { k: 'label', size: 32, color: RED });
    T(g, 'nja', '“Ia di neraka yang paling dangkal. Kalau bukan karena aku, ia di dasar neraka.”', CX, 394, 830, 180, { k: 'quote', size: 46, min: 24 });
    T(g, 'njr', 'HR. Muslim 209', CX, 584, 500, 48, { k: 'label', size: 30 });
  }, { out: tItulah - .3 });
  // the layers: five bands of paper flame, shallow at the top, the bottom darkest
  const L0 = 690, LH = 100, cols = ['#ffb52e', '#ff8a3a', '#f0603a', '#c9382e', '#7a2420'];
  for (let k = 0; k < 5; k++) pop(g, tJawab + .1 + k * .08, CX, L0 + (k + 1) * LH, () => {
    const y = L0 + k * LH, inset = k * 26, p = rrect(110 + inset, y, 860 - inset * 2, LH - 8, 14); paper(g, p, cols[k], { shadow: false, border: 10 });
    for (let i = 0; i < 6; i++) flame(g, 170 + inset + i * (740 - inset * 2) / 5, y + LH - 12, 46, k > 2 ? '#ff7a3a' : RED, '#ffd23f', i + k);
  }, { out: tItulah - .3 });
  if (lt > tJawab) {
    T(g, 'L1', 'PALING DANGKAL', 300, L0 + 10, 300, 40, { k: 'label', size: 26, color: '#fff3dc', stroke: BR, strokeW: 7, align: 'left', alpha: lt < tItulah - .3 ? 1 : 0 });
    T(g, 'L5', 'DASAR', 300 + 52, L0 + 4 * LH + 10, 200, 40, { k: 'label', size: 26, color: '#fff3dc', stroke: BR, strokeW: 7, align: 'left', alpha: lt < tItulah - .3 ? 1 : 0 });
  }
  const mk = (y, a, dashed) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; if (dashed) { g.setLineDash([10, 8]); g.strokeStyle = '#fff3dc'; g.lineWidth = 5; g.beginPath(); g.arc(760, y, 34, 0, TAU); g.stroke(); g.setLineDash([]); }
    else person(g, 760, y + 40, 130, { col: '#8a5a31', head: '#6e4528' }); g.restore(); };
  const vis = 1 - seg(lt, tItulah - .3, tItulah);
  mk(L0 + 46, ss(seg(lt, tBerada, tBerada + .4)) * vis, false);
  mk(L0 + 4 * LH + 46, ss(seg(lt, tKalau, tKalau + .4)) * vis, true);
  if (lt > tDasar - .4 && vis > 0) { g.save(); g.globalAlpha *= vis; g.strokeStyle = '#fff3dc'; g.lineWidth = 5; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(760, L0 + 4 * LH + 8); g.lineTo(760, L0 + 100); g.stroke(); g.setLineDash([]); g.restore(); }
  // the lesson
  hang(g, tKeb - .3, CX, 400, 860, 130, g => { board(g, CX, 400, 860, 130, '#e3f5dc'); T(g, 'k1', 'KEBAIKAN TIDAK HILANG', CX, 414, 800, 100, { k: 'title', size: 58, min: 26, color: GREEN }); });
  hang(g, tTanpa - .3, CX, 570, 900, 200, g => { board(g, CX, 570, 900, 200, '#ffe3e0'); T(g, 'k2', 'TANPA IMAN,\nTIDAK MENYELAMATKAN', CX, 584, 840, 170, { k: 'title', size: 62, min: 26, lh: 1.05, color: RED }); }, { dir: -1 });
};

// 7 — 1 and the zeros; Buffett's fate is Allah's; we already hold the 1
P.angka = g => {
  const lt = C.lt, tSatu = bt('satu'), tNol = bt('nol'), tTanpa = bt('tanpa'), tNolnya = bt('nolnya'), tTetap = bt('tetap'), tNasib = bt('nasib'), tTapi = bt('tapi'), tPunya = bt('punya'), tSudah = bt('sudah', 2);
  eyebrow(g);
  const outA = tTapi - .3, bx = k => 132 + 54 + k * 118, BY = 360, BH = 200;
  const lift = ei(seg(lt, tTanpa, tTanpa + .8)), flop = ss(seg(lt, tTetap, tTetap + .6)), endA = ss(seg(lt, outA, outA + .4));
  if (endA < 1) {
    g.save(); g.globalAlpha *= 1 - endA;
    if (lt > tSatu - .4 && lift < 1) { const u = back(seg(lt, tSatu - .4, tSatu), 2), y = BY - lift * 700;
      g.save(); g.translate(bx(0), BY + BH); g.scale(1, u); g.translate(-bx(0), -(BY + BH));
      if (lift > 0) { g.strokeStyle = BR; g.lineWidth = 3; g.beginPath(); g.moveTo(bx(0), 0); g.lineTo(bx(0), y + 10); g.stroke(); }
      paper(g, rrect(bx(0) - 52, y, 104, BH, 16), RED); T(g, 'one', '1', bx(0), y + 18, 90, BH - 36, { k: 'num', size: 150, color: '#fffdf7', alpha: lift < .2 ? 1 : 0 }); g.restore(); }
    for (let k = 1; k <= 6; k++) { const t0 = tNol - .1 + (k - 1) * .14; if (lt < t0) continue; const u = back(seg(lt, t0, t0 + .35), 2), sh = lift > 0 && flop < 1 ? Math.sin(C.t * 30 + k) * .04 * seg(lt, tNolnya - .4, tNolnya) : 0;
      g.save(); g.translate(bx(k), BY + BH); g.rotate(sh + flop * (k % 2 ? .12 : -.1)); g.scale(1, u * (1 - flop * .35)); g.translate(-bx(k), -(BY + BH));
      paper(g, rrect(bx(k) - 52, BY, 104, BH, 16), BLUE); T(g, 'z' + k, '0', bx(k), BY + 18, 90, BH - 36, { k: 'num', size: 150, color: '#fffdf7' }); g.restore(); }
    if (lt > tSatu && lift < .3) T(g, 'iman', 'IMAN', bx(0), 578, 120, 46, { k: 'label', size: 30, color: RED });
    if (lt > tNol + .3) { g.strokeStyle = BR; g.lineWidth = 4; g.beginPath(); g.moveTo(bx(1) - 40, 572); g.lineTo(bx(1) - 40, 586); g.lineTo(bx(6) + 40, 586); g.lineTo(bx(6) + 40, 572); g.stroke(); T(g, 'amal', 'AMAL', (bx(1) + bx(6)) / 2, 592, 300, 46, { k: 'label', size: 30, color: BLUE }); }
    g.restore();
  }
  hang(g, tNol + .6, CX, 670, 760, 150, g => { board(g, CX, 670, 760, 150, '#ffffff'); const zero = lt > tTetap;
    T(g, 'sum', zero ? '= 0 DI AKHIRAT' : '= 1.000.000', CX, 684, 700, 122, { k: 'num', size: zero ? 84 : 104, min: 36, color: zero ? RED : '#5a3417' }); }, { out: outA });
  hang(g, tNasib - .2, CX, 860, 860, 110, g => { board(g, CX, 860, 860, 110, '#e9e2d4', 18); T(g, 'nasib', 'NASIB BUFFETT: HANYA ALLAH YANG TAHU', CX, 872, 800, 86, { k: 'title', size: 40, min: 20, color: '#5a3417' }); }, { out: outA, dir: -1 });
  // part B: we hold the 1; how many zeros?
  hang(g, tTapi, CX, 330, 860, 130, g => { board(g, CX, 330, 860, 130, '#ffd23f'); T(g, 'kp', 'KITA SUDAH PUNYA ANGKA 1', CX, 344, 800, 100, { k: 'title', size: 58, min: 26, color: '#5a3417' }); });
  const u1 = back(seg(lt, tPunya, tPunya + .45), 2);
  if (u1 > .01) { rays(g, 230, 660, 260, u1 * .9); g.save(); g.translate(230, 800); g.scale(1, u1); g.translate(-230, -800);
    paper(g, rrect(150, 500, 160, 300, 22), GOLD); T(g, 'one2', '1', 230, 520, 140, 260, { k: 'num', size: 230, color: '#fffdf7' }); g.restore();
    T(g, 'kt', 'KITA', 230, 814, 200, 50, { k: 'label', size: 34, color: RED, alpha: u1 > .5 ? 1 : 0 }); }
  for (let k = 0; k < 4; k++) { const t0 = tSudah + k * .2; if (lt < t0) continue; const u = back(seg(lt, t0, t0 + .35), 2), x = 400 + k * 140;
    g.save(); g.translate(x, 800); g.scale(1, u); g.translate(-x, -800);
    g.save(); g.setLineDash([12, 10]); g.strokeStyle = BR; g.lineWidth = 6; g.stroke(rrect(x - 55, 580, 110, 220, 18)); g.restore();
    T(g, 'e' + k, '?', x, 620, 90, 140, { k: 'title', size: 96, color: '#8a5a31', alpha: .5 + .5 * Math.sin(C.t * 4 + k) ** 2 }); g.restore(); }
  hang(g, tSudah, CX, 900, 820, 120, g => { board(g, CX, 900, 820, 120, '#ffffff'); T(g, 'brp', 'SUDAH BERAPA NOL?', CX, 912, 760, 96, { k: 'title', size: 64, min: 28, color: '#5a3417' }); });
};

// 9 — CTA: type the answer in the comments; send it to a friend (paper plane)
P.cta = g => {
  const lt = C.lt, tKirim = bt('kirim');
  hang(g, .2, CX, 320, 910, 360, g => {
    board(g, CX, 320, 910, 360, '#ffffff');
    T(g, 'c0', 'TULIS DI KOMENTAR', CX, 340, 600, 56, { k: 'label', size: 34, color: RED });
    paper(g, rrect(140, 420, 800, 220, 26), '#f4f1ea', { shadow: false });
    const full = 'Sudah berapa nolmu tahun ini?', n = Math.round(full.length * clamp((lt - .5) / 1.6)), shown = full.slice(0, Math.max(1, n));
    const f = K.fit(g, full, 720, 180, { ...TH.title, size: 64, min: 30, lh: 1.1 });
    K.block(g, 'typed', shown, { x: 180, y: 440, w: 720, h: 180 }, { ...TH.title, size: f.size, min: f.size, lh: 1.1, color: '#5a3417', align: 'left', valign: 'middle' });
    if (n < full.length || Math.sin(C.t * 8) > 0) { g.fillStyle = RED; g.fillRect(900, 470, 6, 120); }
  });
  // the paper plane: folds out of the comment box and flies off
  if (lt > tKirim - .2) {
    const u = eo(seg(lt, tKirim, tKirim + 1.4)), x = lerp(560, 1180, u), y = lerp(760, 380, u) - Math.sin(u * Math.PI) * 220;
    g.save(); g.setLineDash([14, 14]); g.strokeStyle = 'rgba(255,247,234,.8)'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k <= 30; k++) { const v = u * k / 30; g.lineTo(lerp(560, 1180, v), lerp(760, 380, v) - Math.sin(v * Math.PI) * 220); } g.stroke(); g.restore();
    g.save(); g.translate(x, y); g.rotate(-.5 + u * .3); const pl = new Path2D(); pl.moveTo(-70, -30); pl.lineTo(70, 0); pl.lineTo(-70, 30); pl.lineTo(-40, 0); pl.closePath(); paper(g, pl, '#ffffff', { border: 10 }); g.restore();
  }
  hang(g, tKirim + .2, CX, 900, 760, 120, g => { board(g, CX, 900, 760, 120, '#ffd23f'); T(g, 'kr', 'KIRIM KE TEMANMU', CX, 912, 700, 96, { k: 'title', size: 64, min: 28, color: '#5a3417' }); });
};

export default function (g, c) {
  K = c.K; TH = c.theme; C = c;
  const f = P[c.s.part]; if (!f) throw new Error('bf2.js: unknown part ' + c.s.part);
  f(g);
}
