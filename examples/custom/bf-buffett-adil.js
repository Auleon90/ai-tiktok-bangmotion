// Custom pop-up scenes for "Berderma 99% Harta, Tetap Masuk Neraka?" (paper-popup kit, per-video code).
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

// ================================================================ scenes
const P = {};

// 1 — hook / thumbnail. Frame 0: title sign + subtitle tag + the balance (coins vs "?") already standing.
P.hook = g => {
  const lt = C.lt, tAsk = bt('bertanya'), tAns = bt('jawabannya'), tAdil = bt('tetap'), tKita = bt('kita'), tSalah = bt('salah', 2);
  backdropNight(g, 1 - ss(seg(lt, .15, .95)));
  // the balance: coins (good deeds) against a question mark; it levels when the VO says "tetap adil"
  const lvl = ss(seg(lt, tAdil, tAdil + .9)), tilt = lerp(-.2 + Math.sin(C.t * 1.6) * .03, Math.sin(C.t * 1.2) * .006, lvl);
  rays(g, CX, 808, 420, lvl);
  pop(g, -9, CX, 1228, () => balance(g, CX, 1228, { H: 420, span: 300, hang: 175, tilt,
    left: (g, x, y) => coinPile(g, x, y + 8, 9, 24),
    right: (g, x, y) => { const q = rrect(x - 52, y - 128, 104, 130, 14); g.save(); g.globalAlpha *= 1 - lvl; paper(g, q, '#ffffff'); T(g, 'q', '?', x, y - 120, 90, 116, { k: 'title', size: 110, color: RED, alpha: 1 - lvl }); g.restore();
      if (lvl > 0) { g.save(); g.globalAlpha *= lvl; coinPile(g, x, y + 8, 9, 24); g.restore(); } } }));
  // title sign (already hanging at frame 0)
  hang(g, -3, CX, 250, 930, 340, g => {
    board(g, CX, 250, 930, 340);
    T(g, 'title', 'BERDERMA 99% HARTA,\nTETAP MASUK NERAKA?', CX, 272, 860, 296, { k: 'title', size: 96, min: 40, lh: 1.08, paint: painter('NERAKA?', RED) });
  }, { out: tAsk - .5 });
  hang(g, -3, CX, 636, 840, 92, g => {
    board(g, CX, 636, 840, 92, '#ffd23f', 18);
    T(g, 'sub', 'Menjawab komentar saat Warren Buffett tutup usia', CX, 648, 780, 68, { size: 34, min: 22, color: BR });
  }, { out: tAsk - .5, dir: -1 });
  // the comment, as a paper speech bubble
  const bu = back(seg(lt, tAsk - .2, tAsk + .3), 2) * (1 - ss(seg(lt, tAns - .3, tAns + .1)));
  if (bu > .01) {
    g.save(); g.translate(CX, 760); g.scale(bu, bu); g.translate(-CX, -760);
    speech(g, 96, 300, 888, 400, 700, 790);
    g.beginPath(); g.arc(170, 370, 36, 0, TAU); paper(g, (() => { const p = new Path2D(); p.arc(170, 370, 36, 0, TAU); return p; })(), '#9aa3b5', { shadow: false, border: 6 });
    T(g, 'who', 'netizen · komentar', 450, 344, 420, 52, { k: 'label', size: 28, align: 'left', color: '#8a5a31', alpha: bu });
    T(g, 'comment', C.s.reply_comment, CX, 420, 800, 250, { size: 42, min: 24, lh: 1.22, color: BR, alpha: bu });
    g.restore();
  }
  // the answer
  stamp(g, tAdil, CX, 640, 600, 130, 'TETAP ADIL', { col: GREEN, size: 76, id: 'adil' });
  // chapter tags: the three questions answered one by one (open loop)
  const tags = ['1 · SALAH PILIH?', '2 · ATURANNYA', '3 · KEBAIKANNYA KE MANA?'];
  tags.forEach((s2, k) => hang(g, tKita + .1 + k * .3, CX + (k - 1) * 18, 316 + k * 104, 760, 88, g => {
    const hl = k === 0 ? ss(seg(lt, tSalah - .1, tSalah + .3)) : 0;
    board(g, CX + (k - 1) * 18, 316 + k * 104, 760, 88, hl > .5 ? '#ffd23f' : ['#fff1d6', '#e8f6ff', '#fff1d6'][k], 18);
    T(g, 'tag' + k, s2, CX + (k - 1) * 18, 326 + k * 104, 700, 68, { k: 'title', size: 48, min: 24, color: '#5a3417' });
  }, { dir: k % 2 ? -1 : 1 }));
};

// 2 — "salah pilih?": a menu that gets crossed out, then the ayat, the stamp and the hadith
P.pilih = g => {
  const lt = C.lt, tMenu = bt('menu'), tAllah = bt('allah'), tSes = bt('sesungguhnya'), tTegas = bt('tegas'), tNabi = bt('nabi');
  eyebrow(g);
  // a confused reader in front of a menu card
  pop(g, .3, 430, 1185, g => {
    const p = rrect(190, 470, 480, 715, 20); paper(g, p, '#fffaf0');
    T(g, 'menu', 'MENU', 430, 500, 400, 90, { k: 'title', size: 72, color: '#5a3417' });
    for (let i = 0; i < 4; i++) { const y = 650 + i * 92; g.beginPath(); g.arc(250, y, 16, 0, TAU); g.fillStyle = [RED, BLUE, GOLD, GREEN][i]; g.fill(); g.strokeStyle = BR; g.lineWidth = 3; g.stroke();
      g.setLineDash([10, 12]); g.beginPath(); g.moveTo(290, y); g.lineTo(610, y); g.strokeStyle = 'rgba(58,42,36,.5)'; g.lineWidth = 4; g.stroke(); g.setLineDash([]); }
    T(g, 'menuq', 'Salah pilih menu?', 430, 1040, 420, 90, { size: 46, color: '#8a5a31' });
    cross(g, 430, 820, 230, seg(lt, tMenu - .1, tMenu + .5));
  }, { out: tAllah + .2 });
  pop(g, .5, 830, 1236, () => person(g, 830, 1236, 330, { col: '#7b6cd9', dir: -1, armF: 2.6, bendF: 1.9, armB: -.2 }), { out: tAllah + .2 });
  // ayat: the scroll unrolls, the meaning hangs under it
  const su = scroll(g, tAllah + .1, CX, 320, 900, 300, { out: tNabi - .5 });
  if (su > .9) ayatText(g, 'ar', C.s.arabic, CX, 340, 800, 260, 1);
  hang(g, tSes, CX, 650, 880, 210, g => {
    board(g, CX, 650, 880, 210, '#ffffff');
    T(g, 'tr', '“Agama yang diterima di sisi Allah hanyalah Islam.”', CX, 664, 800, 120, { k: 'quote', size: 46, min: 26 });
    T(g, 'ref', "QS. Ali 'Imran: 19", CX, 790, 600, 50, { k: 'label', size: 30 });
  }, { out: tNabi - .5 });
  // the ruling, stamped
  stamp(g, tTegas, CX, 900, 900, 180, 'KAFIR + SUDAH SAMPAI\n= NERAKA', { size: 62, id: 'hukum' });
  // the hadith
  hang(g, tNabi, CX, 320, 910, 540, g => {
    board(g, CX, 320, 910, 540, '#ffffff');
    T(g, 'hd-lab', 'Nabi bersabda', CX, 340, 600, 54, { k: 'label', size: 32, color: RED });
    T(g, 'hd', '“Tidaklah seorang Yahudi atau Nasrani mendengar tentangku, lalu mati tanpa beriman kepada ajaranku, kecuali ia termasuk penghuni neraka.”', CX, 400, 830, 340, { k: 'quote', size: 46, min: 24, lh: 1.22 });
    T(g, 'hd-ref', 'HR. Muslim 153', CX, 762, 500, 56, { k: 'label', size: 32 });
  });
};

// 3 — the exception: who has NOT been reached; Allah's rule; when it counts as "reached"
P.kecuali = g => {
  const lt = C.lt, tTidak = bt('tidak'), tGamb = bt('gambaran'), tUrus = bt('urusannya'), tAllah = bt('allah', 2), tKapan = bt('kapan'), tAjar = bt('ajaran'), tMampu = bt('mampu'), tAlasan = bt('beralasan');
  eyebrow(g);
  const outD = tKapan - .3;
  hang(g, .25, CX, 320, 900, 170, g => { board(g, CX, 320, 900, 170, '#fff1d6'); T(g, 'b1', 'HANYA YANG BELUM SAMPAI\nKEBENARAN ISLAM', CX, 336, 840, 138, { k: 'title', size: 54, min: 26, lh: 1.05 }); }, { out: tUrus - .2 });
  hang(g, tUrus + .1, CX, 320, 900, 120, g => { board(g, CX, 320, 900, 120, '#ffd23f'); T(g, 'b2', 'DISERAHKAN KEPADA ALLAH', CX, 334, 840, 92, { k: 'title', size: 56, min: 26 }); }, { out: outD });
  // the world: a house on the mainland, a house on an island across the sea
  const glow = ss(seg(lt, tUrus, tUrus + .8)) * (1 - seg(lt, outD, outD + .3));
  rays(g, 285, 980, 300, glow); rays(g, 790, 1000, 300, glow);
  pop(g, .4, 540, 1200, () => {
    const sea = new Path2D(); sea.moveTo(440, 1200); for (let i = 0; i <= 8; i++) sea.quadraticCurveTo(450 + i * 70 - 35, 1140 + Math.sin(C.t * 2 + i) * 8, 450 + i * 70, 1160); sea.lineTo(1000, 1200); sea.closePath();
    paper(g, sea, '#7fc3e0');
    const hill = new Path2D(); hill.moveTo(90, 1200); hill.quadraticCurveTo(160, 1080, 300, 1090); hill.quadraticCurveTo(440, 1100, 500, 1200); hill.closePath(); paper(g, hill, '#93cc78');
    house(g, 285, 1110, 190, 150);
    const isl = new Path2D(); isl.moveTo(640, 1175); isl.quadraticCurveTo(790, 1080, 940, 1175); isl.closePath(); paper(g, isl, '#f0d38a');
    house(g, 790, 1125, 140, 110, '#fff1d6', '#3fa1de');
  }, { out: outD });
  // island: never heard ("?") — mainland: hears a distorted picture (scribbled letter)
  if (lt > tTidak && lt < outD + .3) { const u = back(seg(lt, tTidak, tTidak + .4)) * (1 - seg(lt, outD, outD + .3)); g.save(); g.translate(790, 900); g.scale(u, u); g.translate(-790, -900); speech(g, 730, 830, 120, 110, 790, 970); T(g, 'qq', '?', 790, 838, 90, 94, { k: 'title', size: 90, color: RED, alpha: u }); g.restore(); }
  hang(g, tTidak + .1, 790, 560, 360, 116, g => { board(g, 790, 560, 360, 116, '#e8f6ff'); T(g, 't1', 'TIDAK PERNAH\nMENDENGAR', 790, 572, 320, 92, { k: 'label', size: 30, lh: 1.15, color: BR }); }, { out: tUrus - .1, dir: -1 });
  const fl = eo(seg(lt, tGamb - .6, tGamb + .4));
  if (lt > tGamb - .6 && lt < outD + .3) envelope(g, lerp(120, 290, fl), lerp(420, 930, fl), 120, lerp(-.6, .15, fl), seg(lt, tGamb + .2, tGamb + .6), 1 - seg(lt, outD, outD + .3));
  hang(g, tGamb + .1, 285, 560, 360, 116, g => { board(g, 285, 560, 360, 116, '#ffe3e0'); T(g, 't2', 'GAMBARAN\nYANG KELIRU', 285, 572, 320, 92, { k: 'label', size: 30, lh: 1.15, color: BR }); }, { out: tUrus - .1 });
  // the ayat (Al-Isra 15), on a strip between the sign and the world
  hang(g, tAllah + .1, CX, 470, 900, 330, g => {
    board(g, CX, 470, 900, 330, '#fbf3df');
    ayatText(g, 'ar', C.s.arabic, CX, 484, 820, 150, 1);
    T(g, 'tr', '“Kami tidak akan mengazab sebelum mengutus seorang rasul.”', CX, 640, 820, 100, { k: 'quote', size: 40, min: 24 });
    T(g, 'ref', "QS. Al-Isra': 15", CX, 744, 500, 44, { k: 'label', size: 28 });
  }, { out: outD });
  // when does it count as "reached"? a checklist board, then the excuse stamped out
  hang(g, tKapan, CX, 320, 910, 560, g => {
    board(g, CX, 320, 910, 560, '#ffffff');
    T(g, 'kq', 'KAPAN DIANGGAP SAMPAI?', CX, 340, 840, 90, { k: 'title', size: 60, min: 28, color: '#5a3417' });
    const rows = [['Ajaran Islam yang BENAR sudah ia dengar', tAjar], ['Ia MAMPU memahaminya', tMampu]];
    rows.forEach(([s2, tt], k) => {
      const y = 470 + k * 175; paper(g, rrect(130, y, 110, 110, 18), '#fff7ea', { shadow: false });
      check(g, 185, y + 55, 90, GREEN, seg(lt, tt, tt + .5));
      T(g, 'k' + k, s2, 580, y, 640, 110, { size: 44, min: 24, align: 'left', color: BR });
    });
  });
  stamp(g, tAlasan, CX, 930, 900, 190, '“SAYA BELUM YAKIN”\nBUKAN ALASAN', { size: 62, id: 'alasan' });
};

// 4 — the school notice: the sick pupil who was never told vs the pupil who heard and turned away
P.seragam = g => {
  const lt = C.lt, tGuru = bt('guru'), tMurid = bt('murid'), tDiberi = bt('diberi'), tAdil = bt('adil'), tTapi = bt('tapi'), tCuek = bt('cuek'), tWajar = bt('wajar'), tJadi = bt('jadi');
  eyebrow(g);
  hang(g, tGuru, CX, 320, 900, 230, g => {
    board(g, CX, 320, 900, 230, '#fff1d6');
    T(g, 'p0', 'PENGUMUMAN', CX, 336, 500, 50, { k: 'label', size: 30, color: RED });
    T(g, 'p1', 'BESOK WAJIB\nSERAGAM PUTIH', CX, 390, 740, 148, { k: 'title', size: 66, min: 30, lh: 1.05 });
    const sw = Math.sin((lt - tGuru) * 14) * .5 * Math.exp(-(lt - tGuru) * 1.2);   // the bell rings
    g.save(); g.translate(925, 336); g.rotate(sw); g.scale(.8, .8); const bl = new Path2D(); bl.moveTo(-34, 60); bl.quadraticCurveTo(-34, 0, 0, 0); bl.quadraticCurveTo(34, 0, 34, 60); bl.closePath(); paper(g, bl, GOLD, { border: 8 }); g.beginPath(); g.arc(0, 66, 10, 0, TAU); g.fillStyle = BR; g.fill(); g.restore();
  }, { out: tJadi - .3 });
  // sound waves from the notice reach the right pupil (he hears it)
  if (lt > tTapi && lt < tCuek + .6) { const a = 1 - seg(lt, tCuek, tCuek + .6); g.save(); g.strokeStyle = BR; g.lineWidth = 5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const u = (lt * 1.3 + k / 3) % 1; g.globalAlpha = a * (1 - u); g.beginPath(); g.arc(700, 580, 40 + u * 140, .5, 1.4); g.stroke(); } g.restore(); }
  // left: at home, sick in bed (never told)
  pop(g, tMurid, 300, 1195, () => {
    house(g, 300, 1195, 380, 330, '#fff1d6', '#ff8fb1');
    paper(g, rrect(150, 1095, 300, 70, 14), '#a8733f', { shadow: false });                       // bed
    g.beginPath(); g.arc(185, 1080, 34, 0, TAU); paper(g, (() => { const p = new Path2D(); p.ellipse(185, 1085, 52, 26, 0, 0, TAU); return p; })(), '#ffffff', { shadow: false }); // pillow
    paper(g, (() => { const p = new Path2D(); p.arc(192, 1062, 30, 0, TAU); return p; })(), '#d9a07a', { shadow: false, border: 8 });                                 // head (faceless)
    paper(g, (() => { const p = new Path2D(); p.moveTo(220, 1100); p.quadraticCurveTo(320, 1040, 440, 1070); p.lineTo(440, 1110); p.lineTo(220, 1110); p.closePath(); return p; })(), '#7fd8b8', { shadow: false }); // blanket
    g.save(); g.translate(228, 1050); g.rotate(-.6); paper(g, rrect(-6, -40, 12, 50, 6), '#ffffff', { shadow: false, border: 6 }); g.fillStyle = RED; g.fillRect(-3, -2, 6, 12); g.restore(); // thermometer
    for (let k = 0; k < 3; k++) { const u = (C.t * .5 + k / 3) % 1; T(g, 'z' + k, 'z', 250 + u * 80 + k * 6, 1000 - u * 110, 70, 70, { k: 'title', size: 30 + k * 8, color: '#5a4a3e', alpha: k === 0 ? 1 - u : 0 }); }
  });
  hang(g, tDiberi, 300, 600, 360, 116, g => { board(g, 300, 600, 360, 116, '#e8f6ff'); T(g, 'l1', 'TIDAK DIBERI\nTAHU', 300, 612, 320, 92, { k: 'label', size: 30, lh: 1.15, color: BR }); });
  stamp(g, tAdil, 300, 760, 330, 96, 'TIDAK DIHUKUM', { col: GREEN, size: 40, id: 'ok' });
  // right: in class; hears the notice, then turns his back (cuek)
  const turn = ss(seg(lt, tCuek, tCuek + .35));
  pop(g, tTapi, 780, 1195, () => {
    paper(g, rrect(600, 860, 340, 170, 10), '#2f5f4a');                                           // chalkboard
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(630, 900 + i * 40); g.lineTo(830 - i * 50, 900 + i * 40); g.stroke(); }
    paper(g, rrect(650, 1110, 260, 30, 8), '#c98a4a'); paper(g, rrect(670, 1140, 16, 55, 4), '#a8733f', { shadow: false }); paper(g, rrect(874, 1140, 16, 55, 4), '#a8733f', { shadow: false });
  });
  if (lt > tTapi + .2) { const mv = ss(seg(lt, tCuek + .2, tCuek + 1.3)), walking = mv > 0 && mv < 1;
    person(g, 780 + 110 * mv, 1200, 300, turn < .5 ? { col: '#ffffff', head: '#d9a07a', dir: -1, armF: 2.75, bendF: 1.5, armB: -.1 } : { col: '#ffffff', head: '#d9a07a', dir: 1, walk: walking, armF: walking ? undefined : -.25, armB: walking ? undefined : -.35 }); }
  hang(g, tCuek, 780, 600, 360, 116, g => { board(g, 780, 600, 360, 116, '#ffe3e0'); T(g, 'l2', 'DENGAR,\nLALU CUEK', 780, 612, 320, 92, { k: 'label', size: 30, lh: 1.15, color: BR }); }, { dir: -1 });
  stamp(g, tWajar, 780, 760, 300, 96, 'DIHUKUM', { size: 46, id: 'no' });
  // the point
  hang(g, tJadi + .1, CX, 320, 910, 230, g => {
    board(g, CX, 320, 910, 230, '#ffffff');
    T(g, 'c', 'BUKAN SALAH PILIH,\nTAPI BERPALING', CX, 340, 840, 190, { k: 'title', size: 70, min: 30, lh: 1.08, paint: painter('BERPALING', RED) });
  });
};

// 5 — Al-'Asr: time runs out; all lose except those who believe and do good; iman = 1, amal = 0s
P.asr = g => {
  const lt = C.lt, tTegas = bt('tegas'), tDemi = bt('demi'), tSemua = bt('semua'), tKec = bt('kecuali'), tIman = bt('iman'), tGamp = bt('gampangnya'), tIman2 = bt('iman', 2), tNol = bt('nol'),
    tSatu = bt('satu', 1), tSejuta = bt('sejuta'), tSatunya = bt('satunya'), tNilai = bt('nilainya'), tTawar = bt('ditawar');
  eyebrow(g);
  hang(g, .2, CX, 320, 880, 140, g => { board(g, CX, 320, 880, 140, '#fff1d6'); T(g, 'a0', 'BAGI YANG SUDAH SAMPAI', CX, 336, 820, 108, { k: 'title', size: 58, min: 26 }); }, { out: tDemi - .3 });
  hang(g, tDemi - .1, CX, 320, 880, 140, g => { board(g, CX, 320, 880, 140, '#ffd23f'); T(g, 'a1', 'DEMI MASA', CX, 336, 820, 108, { k: 'title', size: 76, min: 30 }); }, { out: tKec - .3 });
  hang(g, tKec, CX, 320, 910, 260, g => {
    board(g, CX, 320, 910, 260, '#fbf3df');
    ayatText(g, 'ar', C.s.arabic, CX, 332, 850, 130, 1);
    T(g, 'tr', '“…kecuali yang beriman dan beramal saleh.”', CX, 468, 840, 62, { k: 'quote', size: 40, min: 22 });
    T(g, 'ref', "QS. Al-'Ashr: 1–3", CX, 530, 500, 40, { k: 'label', size: 26 });
  });
  // part A: the hourglass and the people
  const outA = tGamp + .1;
  pop(g, .3, 260, 1190, () => hourglass(g, 260, 1190, 460, seg(lt, tDemi, C.d * .9)), { out: outA });
  const ppl = [[600, 1215], [690, 1205], [780, 1218], [870, 1206], [645, 1110], [825, 1112]];
  ppl.forEach(([x, y], k) => { const good = k === 1 || k === 4, gl = good ? ss(seg(lt, tKec + .3, tKec + 1)) : 0;
    pop(g, tSemua + k * .08, x, y, () => { if (gl) rays(g, x, y - 90, 140, gl); person(g, x, y, 170, { col: gl > .5 ? GOLD : '#9aa3b5', dir: k % 2 ? -1 : 1, ph: k }); }, { out: outA }); });
  hang(g, tSemua + .2, 760, 620, 330, 84, g => { board(g, 760, 620, 330, 84, '#ffe3e0', 18); T(g, 'rugi', 'SEMUA RUGI…', 760, 630, 290, 64, { k: 'title', size: 40, color: RED }); }, { out: tIman - .2, dir: -1 });
  hang(g, tIman, 760, 620, 330, 84, g => { board(g, 760, 620, 330, 84, '#fff1d6', 18); T(g, 'urut', 'IMAN → AMAL', 760, 630, 290, 64, { k: 'title', size: 42, color: '#5a3417' }); }, { out: outA, dir: -1 });
  // part B: 1 followed by zeros
  const bx = k => 132 + 54 + k * 118, BY = 640, BH = 200;
  const tz = [tNol, tNol + .35, bt('nol', 2), bt('nol', 2) + .3, bt('nol', 3), bt('nol', 4)];
  const lift = ei(seg(lt, tSatunya, tSatunya + .8)), flop = ss(seg(lt, tNilai, tNilai + .6));
  if (lt > tIman2 && lift < 1) {
    const u = back(seg(lt, tIman2, tIman2 + .45), 2), y = BY - lift * 900;
    g.save(); g.translate(bx(0), BY + BH); g.scale(1, u); g.translate(-bx(0), -(BY + BH));
    if (lift > 0) { g.strokeStyle = BR; g.lineWidth = 3; g.beginPath(); g.moveTo(bx(0), 0); g.lineTo(bx(0), y + 10); g.stroke(); }
    paper(g, rrect(bx(0) - 52, y, 104, BH, 16), RED); T(g, 'one', '1', bx(0), y + 18, 90, BH - 36, { k: 'num', size: 150, color: '#fffdf7', alpha: lift < .2 ? 1 : 0 });
    g.restore();
  }
  for (let k = 1; k <= 6; k++) {
    const t0 = tz[k - 1]; if (lt < t0) continue; const u = back(seg(lt, t0, t0 + .4), 2), shake = lift > 0 && flop < 1 ? Math.sin(C.t * 30 + k) * .04 * seg(lt, tSatunya + .4, tSatunya + .8) : 0;
    g.save(); g.translate(bx(k), BY + BH); g.rotate(shake + flop * (k % 2 ? .12 : -.1)); g.scale(1, u * (1 - flop * .35)); g.translate(-bx(k), -(BY + BH));
    paper(g, rrect(bx(k) - 52, BY, 104, BH, 16), BLUE); T(g, 'z' + k, '0', bx(k), BY + 18, 90, BH - 36, { k: 'num', size: 150, color: '#fffdf7' });
    g.restore();
  }
  if (lt > tIman2 + .3 && lift < .3) T(g, 'iman', 'IMAN', bx(0), 858, 120, 46, { k: 'label', size: 30, color: RED, alpha: 1 - lift / .3 });
  if (lt > tNol + .2) { g.strokeStyle = BR; g.lineWidth = 4; g.beginPath(); g.moveTo(bx(1) - 40, 852); g.lineTo(bx(1) - 40, 866); g.lineTo(bx(6) + 40, 866); g.lineTo(bx(6) + 40, 852); g.stroke(); T(g, 'amal', 'AMAL', (bx(1) + bx(6)) / 2, 872, 300, 46, { k: 'label', size: 30, color: BLUE }); }
  hang(g, tSejuta - .1, CX, 940, 760, 150, g => {
    board(g, CX, 940, 760, 150, '#ffffff');
    const zero = lt > tNilai;
    T(g, 'sum', zero ? '= 0' : '= 1.000.000', CX, 954, 700, 122, { k: 'num', size: 104, min: 40, color: zero ? RED : '#5a3417' });
  });
  stamp(g, tTawar - .3, CX, 640, 860, 160, 'TIDAK BISA DITAWAR', { size: 72, id: 'tawar', rot: -.07 });
};

// 6 — Hud 15: the balance DUNIA / AKHIRAT; the deeds are paid in full in this world
P.dunia = g => {
  const lt = C.lt, tKeb = bt('kebaikannya'), tBalas = bt('membalasnya'), tAllah = bt('allah', 2), tTapi = bt('tapi', 2), tTafsir = bt('tafsir'), tNabi = bt('nabi'), tHarum = bt('namanya'), tHormat = bt('dihormati'), tKenang = bt('dikenang'), tDerm = bt('dermawan');
  eyebrow(g);
  const fly = eo(seg(lt, tBalas, tBalas + 1.1)), extra = [tHarum, tHormat, tKenang].filter(x => lt > x + .5).length;
  const tilt = lerp(0, -.16, fly) - extra * .02 + Math.sin(C.t * 1.4) * .012;
  pop(g, .3, CX, 1228, () => balance(g, CX, 1228, { H: 360, span: 290, hang: 165, tilt, colL: '#f3c35a', colR: '#c9d3e6',
    left: (g, x, y) => { if (fly > .98) coinPile(g, x, y + 8, 6 + extra, 22); },
    right: (g, x, y) => { g.save(); g.setLineDash([10, 10]); g.strokeStyle = 'rgba(58,42,36,.6)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 50, 54, 50, 0, 0, TAU); g.stroke(); g.restore(); T(g, 'nol', '0', x, y - 100, 90, 100, { k: 'num', size: 96, color: '#8a5a31' }); },
    labelL: (g, x, y) => T(g, 'dun', 'DUNIA', x, y + 22, 220, 50, { k: 'title', size: 44, color: '#5a3417' }),
    labelR: (g, x, y) => T(g, 'akh', 'AKHIRAT', x, y + 22, 240, 50, { k: 'title', size: 44, color: '#5a3417' }) }));
  // the deeds: a pouch of coins appears, then pours into the DUNIA pan
  if (lt > tKeb && fly < 1) {
    const u = back(seg(lt, tKeb, tKeb + .4)), sx = lerp(CX, CX - 290 * Math.cos(.16), fly), sy = lerp(720, 1000, fly) - Math.sin(fly * Math.PI) * 160;
    g.save(); g.translate(sx, sy); g.scale(u * (1 - fly * .4), u * (1 - fly * .4)); bag(g, 0, 0, 150, '#e9b552'); g.restore();
    if (fly < .05) T(g, 'kb', 'KEBAIKAN', CX, 600, 300, 50, { k: 'label', size: 32, color: BR, alpha: u });
  }
  hang(g, tAllah, CX, 320, 910, 350, g => {
    board(g, CX, 320, 910, 350, '#fbf3df');
    ayatText(g, 'ar', C.s.arabic, CX, 332, 860, 170, 1);
    T(g, 'tr', '“…Kami penuhi balasan amal mereka di dunia.”', CX, 510, 840, 90, { k: 'quote', size: 42, min: 24 });
    T(g, 'ref', 'QS. Hud: 15–16', CX, 608, 500, 44, { k: 'label', size: 28 });
  }, { out: tTafsir - .5 });
  hang(g, tTapi + .2, 830, 700, 330, 110, g => { board(g, 830, 700, 330, 110, '#ffe3e0'); T(g, 'tb', 'TIDAK ADA\nBAGIAN', 830, 712, 290, 86, { k: 'title', size: 38, min: 22, lh: 1.05, color: RED }); }, { dir: -1 });
  hang(g, tTafsir - .2, CX, 320, 910, 330, g => {
    board(g, CX, 320, 910, 330, '#ffffff');
    const bk = new Path2D(); bk.moveTo(130, 360); bk.quadraticCurveTo(170, 345, 210, 360); bk.lineTo(210, 430); bk.quadraticCurveTo(170, 415, 130, 430); bk.closePath(); paper(g, bk, '#3fa1de', { border: 8 });
    T(g, 'tf0', 'TAFSIR IBNU KATSIR', 600, 345, 680, 60, { k: 'label', size: 34, color: RED });
    T(g, 'tf1', 'Qatadah: siapa yang niat dan tujuannya hanya dunia, Allah balas kebaikannya di dunia.', CX, 440, 830, 190, { k: 'quote', size: 44, min: 24 });
  }, { out: tNabi - .4 });
  hang(g, tNabi, CX, 320, 910, 270, g => {
    board(g, CX, 320, 910, 270, '#ffffff');
    T(g, 'h0', 'Nabi bersabda', CX, 338, 500, 50, { k: 'label', size: 32, color: RED });
    T(g, 'h1', '“Orang kafir merasakan balasan kebaikannya di dunia.”', CX, 392, 830, 120, { k: 'quote', size: 46, min: 24 });
    T(g, 'h2', 'HR. Muslim 2808', CX, 520, 500, 48, { k: 'label', size: 30 });
  });
  // what the world pays: three tags drop by the DUNIA pan, each with a coin falling into it
  [['NAMA HARUM', tHarum], ['DIHORMATI', tHormat], ['DIKENANG DERMAWAN', tKenang]].forEach(([s2, tt], k) => {
    hang(g, tt, 290, 612 + k * 78, 400, 64, g => { board(g, 290, 612 + k * 78, 400, 64, '#fff1d6', 16); T(g, 'w' + k, s2, 290, 618 + k * 78, 370, 52, { k: 'title', size: 34, min: 18, color: '#5a3417' }); }, { dir: k % 2 ? -1 : 1 });
    if (lt > tt && lt < tt + .6) coin(g, CX - 290 * Math.cos(.2), lerp(850, 1010, eo(seg(lt, tt, tt + .5))), 22);
  });
  stamp(g, tDerm + .3, 250, 880, 260, 96, 'LUNAS', { size: 58, id: 'lunas', rot: -.1 });
};

// 6 — even for Muslims: the generous man who gave to be praised (HR. Muslim 1905)
P.riya = g => {
  const lt = C.lt, tNabi = bt('nabi'), tSalah = bt('salah'), tKaya = bt('kaya'), tInfak = bt('berinfak'), tDisebut = bt('disebut'), tSudah = bt('sudah'), tPuji = bt('pujian'), tPuji2 = bt('pujian', 2), tDunia = bt('dunia');
  eyebrow(g);
  const hl = ss(seg(lt, tSalah, tSalah + .5));
  hang(g, tNabi, CX, 320, 910, 330, g => {
    board(g, CX, 320, 910, 330, '#fff1d6');
    T(g, 'j0', 'YANG PERTAMA DIADILI', CX, 334, 820, 70, { k: 'title', size: 52, min: 26 });
    [['PEJUANG', 'sword'], ['BERILMU', 'book'], ['DERMAWAN', 'bag']].forEach(([lab, ic], k) => {
      const x = 240 + k * 300, on = k === 2 ? 1 : 1 - hl * .6;
      g.save(); g.globalAlpha *= on; paper(g, rrect(x - 120, 414, 240, 200, 18), k === 2 && hl > .5 ? '#ffd23f' : '#ffffff', { shadow: false });
      if (ic === 'sword') { g.save(); g.translate(x, 490); g.rotate(-.7); paper(g, rrect(-8, -60, 16, 95, 4), '#c9d3e6', { border: 6 }); paper(g, rrect(-26, 30, 52, 12, 4), '#a8733f', { border: 6 }); paper(g, rrect(-6, 40, 12, 26, 4), '#a8733f', { border: 6 }); g.restore(); }
      if (ic === 'book') { paper(g, rrect(x - 60, 450, 120, 84, 8), '#3fa1de', { border: 6 }); g.strokeStyle = '#fffdf7'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 452); g.lineTo(x, 532); g.stroke(); }
      if (ic === 'bag') bag(g, x, 492, 96, '#e9b552');
      T(g, 'j' + (k + 1), lab, x, 556, 220, 46, { k: 'label', size: 28, color: BR, alpha: on });
      g.restore();
    });
    T(g, 'jref', 'HR. Muslim 1905', CX, 0 + 616, 400, 30, { k: 'label', size: 22, color: '#8a5a31' });
  });
  // the stage: he hands over a bag of coins while a phone films it
  const give = eo(seg(lt, tInfak - .3, tInfak + .7)), fl = Math.max(seg(lt, tInfak, tInfak + .08) * (1 - seg(lt, tInfak + .1, tInfak + .5)), seg(lt, tDisebut - .2, tDisebut - .12) * (1 - seg(lt, tDisebut - .1, tDisebut + .3)));
  pop(g, tKaya - .4, 300, 1232, () => person(g, 300, 1232, 340, { col: '#e9b552', armF: lerp(.5, 1.45, give), bendF: .1 }));
  pop(g, tKaya - .2, 560, 1232, () => person(g, 560, 1232, 270, { col: '#9aa3b5', dir: -1, armF: lerp(.3, 1.2, give), bendF: .3 }));
  if (lt > tKaya - .3) { const bx2 = lerp(420, 470, give), by = lerp(1010, 1050, give); bag(g, bx2, by, 90, '#c98a4a'); }
  pop(g, tKaya, 840, 1232, () => person(g, 840, 1232, 310, { col: '#7b6cd9', dir: -1, armF: 2.5, bendF: .6, hold: (g, hx, hy) => { g.save(); g.scale(-1, 1); phone(g, -hx, hy - 30, 60, fl); g.restore(); } }));
  // praise pops up, hearts float to him
  const praise = [['Dermawan!', 250, 812], ['MasyaAllah!', 560, 796], ['Keren!', 850, 816]];
  const pOut = tPuji + .2;
  praise.forEach(([s2, x, y], k) => {
    const t0 = tDisebut + k * .25; if (lt < t0) return; let u = back(seg(lt, t0, t0 + .35), 2); const e = ss(seg(lt, pOut, pOut + .5)); if (e >= 1) return;
    const xx = lerp(x, 300, e), yy = lerp(y, 860, e); u *= 1 - e;
    g.save(); g.translate(xx, yy); g.scale(u, u); g.translate(-xx, -yy); speech(g, xx - 120, yy - 44, 240, 88, xx + (k === 2 ? -40 : 20), yy + 70); T(g, 'pr' + k, s2, xx, yy - 38, 210, 76, { k: 'title', size: 38, min: 20, color: '#5a3417', alpha: u > .5 ? 1 : 0 }); g.restore();
  });
  for (let k = 0; k < 7; k++) { const t0 = tDisebut + .3 + k * .35; if (lt < t0) continue; const u = seg(lt, t0, t0 + 2.4), e = ss(seg(lt, pOut, pOut + .6)); heart(g, lerp(lerp(620 + k * 40, 760 - k * 30, u), 300, e), lerp(lerp(1000, 780, u), 870, e), 34, (1 - u * .4) * (1 - e)); }
  if (lt > tPuji) rays(g, 300, 880, 220, ss(seg(lt, tPuji, tPuji + .6)) * (1 - seg(lt, tPuji2 + .3, tPuji2 + 1.2)));
  hang(g, tSudah, CX, 664, 760, 86, g => { board(g, CX, 664, 760, 86, '#ffffff', 18); T(g, 'sd', 'SUDAH DIKATAKAN ORANG', CX, 672, 700, 70, { k: 'title', size: 46, min: 22, color: '#5a3417' }); }, { out: tPuji2 - .3 });
  hang(g, tPuji2, CX, 664, 820, 104, g => { board(g, CX, 664, 820, 104, '#ffd23f', 18); T(g, 'dd', 'SUDAH DIDAPAT DI DUNIA', CX, 674, 760, 84, { k: 'title', size: 52, min: 24, color: '#5a3417' }); });
};

// 7 — firm, but knows its limit: the ruling is clear; the verdict on a person belongs to Allah
P.batas = g => {
  const lt = C.lt, tJelas = bt('jelas'), tApakah = bt('apakah'), tItu = bt('itu'), tKita = bt('kita'), tHanya = bt('hanya'), tSampai = bt('sampai'), tAkhir = bt('akhir');
  eyebrow(g);
  hang(g, .25, 285, 640, 370, 470, g => {
    board(g, 285, 640, 370, 470, '#ffffff');
    T(g, 'hj', 'HUKUMNYA\nJELAS', 285, 660, 330, 140, { k: 'title', size: 54, min: 26, lh: 1.05 });
    T(g, 'hb', 'Tahu kebenaran lalu menolak: amal tak menyelamatkan di akhirat', 285, 810, 320, 210, { size: 34, min: 20, color: BR });
  });
  stamp(g, tJelas + .1, 285, 1030, 260, 84, 'TEGAS', { col: GREEN, size: 50, id: 'tegas', rot: -.08 });
  hang(g, tApakah - .2, CX, 320, 900, 240, g => {
    board(g, CX, 320, 900, 240, '#fff1d6');
    T(g, 'q', 'APAKAH BUFFETT\nMASUK NERAKA?', CX, 340, 830, 200, { k: 'title', size: 66, min: 30, lh: 1.05, paint: painter('NERAKA?', RED) });
  });
  hang(g, tItu, 765, 640, 370, 470, g => {
    board(g, 765, 640, 370, 470, '#ffffff');
    const slam = seg(lt, tItu + .1, tItu + .35), ang = lerp(-1.1, .25, eo(slam));
    g.save(); g.translate(765, 800); g.rotate(ang); paper(g, rrect(-12, -10, 24, 120, 6), '#a8733f', { border: 8 }); paper(g, rrect(-60, -44, 120, 52, 12), '#8a5530', { border: 8 }); g.restore();
    cross(g, 765, 790, 70, seg(lt, tKita - .1, tKita + .4));
    T(g, 'bk', 'BUKAN URUSAN KITA', 765, 660, 330, 54, { k: 'label', size: 28, color: RED, alpha: lt > tKita - .1 ? 1 : 0 });
    if (lt > tHanya) { rays(g, 765, 900, 200, ss(seg(lt, tHanya, tHanya + .6))); T(g, 'ha', 'HANYA ALLAH\nYANG TAHU', 765, 880, 330, 110, { k: 'title', size: 44, min: 22, lh: 1.05 }); }
    if (lt > tSampai) T(g, 'h1', '• sampai dengan benar?', 765, 1000, 330, 44, { size: 28, min: 18, color: BR });
    if (lt > tAkhir) T(g, 'h2', '• akhir hidupnya?', 765, 1048, 330, 44, { size: 28, min: 18, color: BR });
  }, { dir: -1 });
};

// 8 — the twist: the question is for us. We already hold the 1. How many zeros have we added?
P.kita = g => {
  const lt = C.lt, tTapi = bt('tapi'), tKita2 = bt('kita', 2), tSudah = bt('sudah', 2);
  const fl = seg(lt, tTapi - .1, tTapi + .3), sx = Math.cos(fl * Math.PI);
  hang(g, .2, CX, 300, 760, 190, g => {
    g.save(); g.translate(CX, 395); g.scale(Math.abs(sx) < .02 ? .02 : sx, 1); g.translate(-CX, -395);
    const p = new Path2D(); p.moveTo(CX - 380, 300); p.lineTo(CX + 300, 300); p.lineTo(CX + 380, 395); p.lineTo(CX + 300, 490); p.lineTo(CX - 380, 490); p.closePath();
    paper(g, p, sx > 0 ? '#e8f6ff' : '#ffd23f'); g.restore();
    T(g, 'sign', sx > 0 ? 'UNTUK BUFFETT?' : 'UNTUK KITA', CX - 30, 330, 660, 130, { k: 'title', size: 74, min: 30, color: sx > 0 ? '#5a3417' : RED, alpha: Math.abs(sx) > .3 ? 1 : 0 });
  });
  const u1 = back(seg(lt, tKita2, tKita2 + .45), 2);
  if (u1 > .01) { rays(g, 230, 760, 260, u1 * .9); g.save(); g.translate(230, 900); g.scale(1, u1); g.translate(-230, -900);
    paper(g, rrect(150, 600, 160, 300, 22), GOLD); T(g, 'one', '1', 230, 620, 140, 260, { k: 'num', size: 230, color: '#fffdf7' }); g.restore();
    T(g, 'kt', 'KITA', 230, 914, 200, 50, { k: 'label', size: 34, color: RED, alpha: u1 > .5 ? 1 : 0 }); }
  for (let k = 0; k < 4; k++) {
    const t0 = tSudah + k * .25; if (lt < t0) continue; const u = back(seg(lt, t0, t0 + .35), 2), x = 400 + k * 140;
    g.save(); g.translate(x, 900); g.scale(1, u); g.translate(-x, -900);
    g.save(); g.setLineDash([12, 10]); g.strokeStyle = '#fff7ea'; g.lineWidth = 6; g.stroke(rrect(x - 55, 680, 110, 220, 18)); g.restore();
    T(g, 'e' + k, '?', x, 720, 90, 140, { k: 'title', size: 96, color: '#fff7ea', alpha: .5 + .5 * Math.sin(C.t * 4 + k) ** 2 });
    g.restore();
  }
  hang(g, tSudah, CX, 990, 820, 120, g => { board(g, CX, 990, 820, 120, '#ffffff'); T(g, 'brp', 'SUDAH BERAPA NOL?', CX, 1002, 760, 96, { k: 'title', size: 64, min: 28, color: '#5a3417' }); });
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
  const f = P[c.s.part]; if (!f) throw new Error('bf.js: unknown part ' + c.s.part);
  f(g);
}
