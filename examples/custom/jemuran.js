// Per-video custom scenes for the Paper Pop-up Book kit: "Bedakan Urusanmu dan Urusan Allah" (jemuran & hujan).
// One module, nine acts (scene field "act"): hook · jemur · kering · ngobrol · kenapa · ayat · angkat · wilayah · tauhid.
// Everything is cut paper (white border + ink outline), faceless figures, props timed to the source VO words (K.WORDS).
import * as A from '../demo/art.js';
import { cv, finishCut, GRAIN, INK } from '../demo/paper.js';
import { spring } from '../demo/lib.js';

const BROWN = '#3a2a24', CREAM = '#fff7ea', PAPER = '#fffdf7', SKIN = '#f1c7a0', GROUND = 1248;
const RED = '#e8413a', BLUE = '#3fa1de', YEL = '#ffd23f', GRN = '#4fae4c', GOLD = '#c9952e';
const WA = { hij: '#3fa1de', dress: '#2f74ad' }, WB = { hij: '#e8413a', dress: '#b8322c' };
let K, CL = {};

// ---------------------------------------------------------------- helpers
const norm = s => s.toLowerCase().replace(/[^a-z\-]/g, '');
function wt(c, word, n = 0, fb = 0) {   // local time of the n-th occurrence of a word in this scene (fallback fb)
  let k = 0; for (const w of K.WORDS) { if (w.t0 < c.s.t0 - .05 || w.t0 >= c.s.t1) continue; if (norm(w.text).startsWith(word)) { if (k++ === n) return w.t0 - c.s.t0; } }
  return fb;
}
function pp(g, p, fill, k = 1) { g.save(); g.lineJoin = 'round'; g.strokeStyle = PAPER; g.lineWidth = 10 * k; g.stroke(p); g.fillStyle = fill; g.fill(p); g.strokeStyle = INK; g.lineWidth = 3.4 * k; g.stroke(p); g.restore(); }
function limb(g, pts, w, col) {
  const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = PAPER; g.lineWidth = w + 11; g.stroke(p); g.strokeStyle = INK; g.lineWidth = w + 6; g.stroke(p); g.strokeStyle = col; g.lineWidth = w; g.stroke(p); g.restore();
}
function grain(g, p, a = .5) { g.save(); g.clip(p); g.globalAlpha = a; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(-2000, -2000, 4000, 4000); g.restore(); }
const dirv = a => [Math.sin(a), Math.cos(a)];   // angle from straight down, + = forward

// a faceless woman in a long dress and hijab; arms: [upper, lower] absolute angles (0 = down, PI = straight up, + = forward)
function woman(g, o, t) {
  const S = o.S, dir = o.dir || 1, ph = o.walk ?? null, hs = ph != null ? Math.sin(ph) * S * .025 : 0;
  g.save(); g.translate(o.x, o.y);
  g.fillStyle = 'rgba(40,24,10,.22)'; g.beginPath(); g.ellipse(0, 0, S * .22, S * .035, 0, 0, K.TAU); g.fill();
  g.scale(dir, 1); g.translate(0, -(o.bob || 0)); g.rotate(o.lean || 0);
  const sh = [S * .01, -S * .67], L1 = S * .19, L2 = S * .17;
  const arm = (a, col) => { const [ux, uy] = dirv(a[0]), [lx, ly] = dirv(a[1]), e = [sh[0] + ux * L1, sh[1] + uy * L1], h = [e[0] + lx * L2, e[1] + ly * L2];
    limb(g, [sh, e, h], S * .06, col); g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(h[0], h[1], S * .03, 0, K.TAU); g.fill(); g.stroke(); return h; };
  const hands = {};
  hands.back = arm(o.armB || [.15, .1], K.mix(o.dress, '#000000', .25));
  // feet
  for (const f of [-1, 1]) { const fx = ph != null ? Math.sin(ph + (f > 0 ? 0 : Math.PI)) * S * .07 : f * S * .05; g.fillStyle = '#4a3428'; g.beginPath(); g.ellipse(fx + S * .02, -S * .015, S * .05, S * .022, 0, 0, K.TAU); g.fill(); }
  // dress
  const d = new Path2D(); d.moveTo(-S * .1, -S * .66); d.quadraticCurveTo(S * .01, -S * .75, S * .11, -S * .66); d.lineTo(S * .19 + hs, -S * .04); d.quadraticCurveTo(S * .01, S * .0, -S * .17 + hs, -S * .04); d.closePath();
  pp(g, d, o.dress, S / 330); grain(g, d, .35);
  g.save(); g.clip(d); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-S * .3, -S * .3, S * .6, S * .3); g.restore();
  // hijab: cape + head (no face: a blank oval)
  const hy = -S * .855, cape = new Path2D();
  cape.moveTo(-S * .08, hy); cape.bezierCurveTo(-S * .12, hy + S * .12, -S * .17, hy + S * .2, -S * .13, hy + S * .25); cape.quadraticCurveTo(S * .02, hy + S * .3, S * .15, hy + S * .24);
  cape.bezierCurveTo(S * .18, hy + S * .17, S * .12, hy + S * .1, S * .085, hy); cape.arc(0, hy, S * .085, 0, Math.PI, true); cape.closePath();
  pp(g, cape, o.hij, S / 330); grain(g, cape, .3);
  const head = new Path2D(); head.arc(0, hy, S * .088, 0, K.TAU); pp(g, head, o.hij, S / 330);
  g.fillStyle = SKIN; g.beginPath(); g.ellipse(S * .03, hy + S * .008, S * .05, S * .062, 0, 0, K.TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
  hands.front = arm(o.armF || [-.1, -.05], o.dress);
  const m = g.getTransform(); g.restore();
  const toW = p => { const q = new DOMPoint(p[0], p[1]).matrixTransform(m); return [q.x, q.y]; };
  return { front: toW(hands.front), back: toW(hands.back), head: toW([0, hy]) };
}

// ---------------------------------------------------------------- clothesline
const CLOTH = [
  { u: .07, type: 'shirt', col: '#ff7a7a' }, { u: .21, type: 'towel', col: BLUE }, { u: .36, type: 'pants', col: '#5a6fb8' },
  { u: .52, type: 'sarong', col: GRN }, { u: .67, type: 'shirt', col: YEL }, { u: .81, type: 'towel', col: '#c86ad8' }, { u: .94, type: 'pants', col: '#ff9f43' }];
function clothPath(type) {
  const p = new Path2D();
  if (type === 'shirt') { p.moveTo(-38, 0); p.lineTo(-72, 14); p.lineTo(-88, 52); p.lineTo(-60, 60); p.lineTo(-50, 40); p.lineTo(-50, 132); p.lineTo(50, 132); p.lineTo(50, 40); p.lineTo(60, 60); p.lineTo(88, 52); p.lineTo(72, 14); p.lineTo(38, 0); p.quadraticCurveTo(0, 22, -38, 0); }
  else if (type === 'pants') { p.moveTo(-46, 0); p.lineTo(46, 0); p.lineTo(54, 146); p.lineTo(12, 146); p.lineTo(0, 52); p.lineTo(-12, 146); p.lineTo(-54, 146); p.closePath(); }
  else if (type === 'towel') { p.roundRect(-50, 0, 100, 118, 6); }
  else { p.roundRect(-64, 0, 128, 150, 6); }
  return p;
}
function cloth(g, it, x, y, o, t) {
  const p = clothPath(it.type), sway = Math.sin(t * 2.3 + it.u * 9) * .06 * (o.wind ?? 1), s = (o.s || .82) * (o.pop ?? 1);
  if (s <= .01) return;
  g.save(); g.translate(x, y); g.rotate(sway + (o.rot || 0)); g.scale(o.s || .82, s);
  pp(g, p, it.col, 1.1); grain(g, p, .4);
  g.save(); g.clip(p); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 8;
  if (it.type === 'towel') { for (const yy of [22, 96]) { g.beginPath(); g.moveTo(-60, yy); g.lineTo(60, yy); g.stroke(); } }
  if (it.type === 'sarong') { g.strokeStyle = 'rgba(30,60,30,.35)'; g.lineWidth = 6; for (let k = -48; k <= 48; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 150); g.stroke(); } for (let k = 30; k < 150; k += 36) { g.beginPath(); g.moveTo(-70, k); g.lineTo(70, k); g.stroke(); } }
  const wt0 = o.wet || 0; if (wt0 > 0) { g.fillStyle = `rgba(20,40,90,${wt0 * .42})`; g.fillRect(-100, 0, 200, 200); }
  g.restore();
  // pins
  for (const px of [-30, 30]) { g.fillStyle = '#c98a4b'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.roundRect(px - 6, -14, 12, 30, 4); g.fill(); g.stroke(); }
  g.restore();
  // drips (world space) and steam
  const wet = o.wet || 0, bot = y + 140 * (o.s || .82);
  if (wet > .25) for (let k = 0; k < 3; k++) { const ph = ((t * 1.6 + K.hash(k, it.u * 10)) % 1), dx = (k - 1) * 30 * (o.s || .82), dy = ph * 110 * wet;
    g.globalAlpha = 1 - ph; drop(g, x + dx + sway * 140, bot + dy, 9); g.globalAlpha = 1; }
  if ((o.dry || 0) > .05) { g.save(); g.globalAlpha = o.dry * .7; g.strokeStyle = PAPER; g.lineWidth = 5; g.lineCap = 'round';
    for (let k = 0; k < 2; k++) { const ph = (t * .5 + k * .5 + it.u) % 1, yy = y - 20 - ph * 90; g.globalAlpha = o.dry * .7 * Math.sin(ph * Math.PI); g.beginPath();
      for (let j = 0; j <= 8; j++) { const xx = x + (k - .5) * 36 + Math.sin(j * .9 + t * 3) * 9, y2 = yy - j * 7; j ? g.lineTo(xx, y2) : g.moveTo(xx, y2); } g.stroke(); } g.restore(); }
}
function drop(g, x, y, r) { g.fillStyle = '#9fd0ff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - r * 1.6); g.quadraticCurveTo(x + r, y - r * .2, x, y + r * .6); g.quadraticCurveTo(x - r, y - r * .2, x, y - r * 1.6); g.fill(); g.stroke(); }
const ropePt = (L, u) => [K.lerp(L.x0, L.x1, u), (1 - u) * (1 - u) * L.y + 2 * u * (1 - u) * (L.y + 2 * L.sag) + u * u * L.y];
function line(g, L, t, st, opt = {}) {   // st(k) -> { pop, wet, dry, off } per cloth
  for (const x of [L.x0, L.x1]) { const p = new Path2D(); p.roundRect(x - 11, L.y - 36, 22, GROUND - L.y + 36, 6); pp(g, p, '#a8713f'); const c = new Path2D(); c.roundRect(x - 30, L.y - 40, 60, 16, 6); pp(g, c, '#8d5a31'); }
  g.save(); g.strokeStyle = PAPER; g.lineWidth = 9; const rp = new Path2D(); rp.moveTo(L.x0, L.y); rp.quadraticCurveTo((L.x0 + L.x1) / 2, L.y + 2 * L.sag, L.x1, L.y); g.stroke(rp); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(rp); g.restore();
  CLOTH.forEach((it, k) => { if (opt.only && !opt.only(k)) return; const s = st(k); if (!s || (s.off ?? 0) >= 1) return; const [x, y] = ropePt(L, it.u); cloth(g, it, x, y, s, t); });
}

// ---------------------------------------------------------------- weather
function makeCloud(w, h, main, shade, seed) {
  const pad = 26, c = cv(w + pad * 2, h + pad * 2), x = c.getContext('2d'), R = K.mulberry(seed);
  const C = [[.16, .7, .3], [.36, .44, .42], [.6, .36, .46], [.84, .62, .32], [.5, .72, .34], [.27, .8, .26], [.72, .8, .28]].map(([a, b, r]) => [pad + a * w + (R() - .5) * 14, pad + b * h, r * h]);
  x.save(); x.beginPath(); x.rect(0, 0, c.width, pad + h * .94); x.clip();
  x.fillStyle = INK; for (const [a, b, r] of C) { x.beginPath(); x.arc(a, b, r + 5, 0, K.TAU); x.fill(); }
  x.fillStyle = shade; for (const [a, b, r] of C) { x.beginPath(); x.arc(a, b, r, 0, K.TAU); x.fill(); }
  x.fillStyle = main; for (const [a, b, r] of C) { x.beginPath(); x.arc(a, b - r * .1, r * .86, 0, K.TAU); x.fill(); }
  x.restore(); x.fillStyle = INK; x.fillRect(pad + w * .05, pad + h * .94 - 5, w * .9, 5);
  return finishCut(c, 12);
}
function drawCloud(g, c, cx, cy, w, wob = 0) { const h = c.height * w / c.width; g.save(); g.translate(cx, cy); g.rotate(wob); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); }
function rain(g, t, x0, x1, y0, y1, n, a = 1, seed = 1) {
  if (a <= .01) return; g.save(); g.globalAlpha = a; g.lineCap = 'round';
  for (let k = 0; k < n; k++) { const x = K.lerp(x0, x1, K.hash(k, seed)), sp = 900 + K.hash(k, seed + 2) * 500, span = y1 - y0, y = y0 + ((t * sp + K.hash(k, seed + 1) * span) % span);
    g.strokeStyle = 'rgba(40,60,100,.5)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 38); g.stroke();
    g.strokeStyle = '#dcecff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 9, y + 38); g.stroke();
    if (y + 38 > y1 - 40) { g.strokeStyle = 'rgba(220,236,255,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x - 9, y1 - 4, 16, 5, 0, Math.PI, K.TAU); g.stroke(); } }
  g.restore();
}
function storm(g, a, col = '#7f8cab') { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = K.mix('#ffffff', col, a); g.fillRect(0, 0, 1080, 1920); g.restore(); }
function bolt(g, x, y, s, a) { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(s, s); const p = new Path2D(); p.moveTo(0, 0); p.lineTo(-40, 120); p.lineTo(-8, 116); p.lineTo(-36, 240); p.lineTo(48, 92); p.lineTo(12, 96); p.lineTo(40, 0); p.closePath(); pp(g, p, YEL, 1 / s); g.restore(); }
function flash(g, a) { if (a <= 0) return; g.fillStyle = `rgba(255,255,240,${a})`; g.fillRect(0, 0, 1080, 1920); }

// ---------------------------------------------------------------- paper UI: hanging boards, bubbles, tags
function hang(g, c, t0, x, y, w, h, fill, drawIn, o = {}) {
  const lt = c.lt, d = o.settled ? 1 : spring(lt - t0, 6, .68), yy = K.lerp(-h - 200, y, d), ang = Math.sin((lt - t0) * 3) * (o.settled ? .012 : .05 * Math.exp(-(lt - t0) * 1.2)) * (o.dir || 1);
  if (lt < t0 && !o.settled) return null;
  g.save(); g.strokeStyle = 'rgba(58,42,36,.75)'; g.lineWidth = 2.5;
  for (const sx of [x - w * .32, x + w * .32]) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + ang * 200, yy); g.stroke(); }
  g.translate(x, yy); g.rotate(ang); board(g, w, h, fill); g.restore();
  // text is laid out unrotated at the resting place (the swing is tiny), so the layout check sees the real box
  const dy = yy - y; g.save(); g.translate(0, dy); drawIn(x - w / 2, y, w, h); g.restore();
  return { x0: x - w / 2, y0: yy, x1: x + w / 2, y1: yy + h };
}
function board(g, w, h, fill = CREAM) {
  const p = new Path2D(); p.roundRect(-w / 2, 0, w, h, 22);
  g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.fillStyle = '#b9ad9c'; g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.strokeStyle = PAPER; g.lineWidth = 26; g.stroke(p); g.fillStyle = fill; g.fill(p);
  g.clip(p); g.fillStyle = '#d9c3a0'; g.globalAlpha = .55; g.fillRect(-w / 2, h - 26, w, 26); g.globalAlpha = .5; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(-w / 2, 0, w, h); g.restore();
  g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p);
}
function bubble(g, x, y, w, h, tail, u = 1) {
  if (u <= 0) return; const cx = x + w / 2, cy = y + h; g.save(); g.translate(cx, cy); g.scale(u, u); g.translate(-cx, -cy);
  const p = new Path2D(); p.roundRect(x, y, w, h, 40); const bx = K.clamp(tail.x, x + 70, x + w - 110); p.moveTo(bx, y + h - 4); p.lineTo(tail.x, tail.y); p.lineTo(bx + 60, y + h - 4);
  g.lineJoin = 'round'; g.save(); g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.strokeStyle = PAPER; g.lineWidth = 20; g.stroke(p); g.restore();
  g.fillStyle = '#ffffff'; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p); g.restore();
}
function tag(g, x, y, w, h, fill, rot = 0, u = 1) {   // a paper tag with a punched hole
  if (u <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(u, u); const p = new Path2D(); p.roundRect(-w / 2, -h / 2, w, h, 14); pp(g, p, fill); grain(g, p, .35);
  g.fillStyle = '#8a6a4a'; g.beginPath(); g.arc(-w / 2 + 18, 0, 6, 0, K.TAU); g.fill(); g.restore();
}
const T = (c, o) => ({ ...c.theme.title, ...o }), B = (c, o) => ({ ...c.theme.body, ...o }), Lb = (c, o) => ({ ...c.theme.label, ...o });
const pop = (lt, a, d = .45, s = 1.9) => K.clamp(K.back(K.seg(lt, a, a + d), s));
function spiral(g, x, y, r, t, a = 1) {
  if (a <= 0) return; g.save(); g.translate(x, y); g.rotate(t * 5); g.globalAlpha = a; const p = new Path2D();
  for (let i = 0; i <= 60; i++) { const u = i / 60, ang = u * 3 * K.TAU, rr = 4 + u * r; i ? p.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr * .55) : p.moveTo(rr, 0); }
  g.lineCap = 'round'; g.strokeStyle = PAPER; g.lineWidth = 11; g.stroke(p); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(p); g.restore();
}
function star(g, x, y, r, col = YEL) { const p = new Path2D(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; k ? p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } p.closePath(); pp(g, p, col, .6); }
function basket(g, x, y, s = 1, full = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (full > 0) for (let k = 0; k < Math.ceil(full * 6); k++) { const c = CLOTH[k % CLOTH.length]; g.fillStyle = c.col; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(-50 + k * 20, -44 - (k % 2) * 10, 34, 18, (k - 3) * .2, 0, K.TAU); g.fill(); g.stroke(); }
  const p = new Path2D(); p.moveTo(-80, -50); p.lineTo(80, -50); p.lineTo(62, 18); p.lineTo(-62, 18); p.closePath(); pp(g, p, '#d39a55');
  g.save(); g.clip(p); g.strokeStyle = '#a8713f'; g.lineWidth = 4; for (let k = -90; k < 90; k += 18) { g.beginPath(); g.moveTo(k, -50); g.lineTo(k + 20, 18); g.stroke(); } for (let yy = -36; yy < 18; yy += 16) { g.beginPath(); g.moveTo(-80, yy); g.lineTo(80, yy); g.stroke(); } g.restore();
  g.restore();
}
function porch(g, x0, x1, y, u = 1) {   // a striped paper awning on two posts
  if (u <= 0) return; g.save(); g.translate(0, GROUND); g.scale(1, u); g.translate(0, -GROUND);
  for (const x of [x0 + 30, x1 - 30]) { const p = new Path2D(); p.roundRect(x - 10, y, 20, GROUND - y, 5); pp(g, p, '#a8713f'); }
  const r = new Path2D(); r.moveTo(x0 - 20, y + 20); r.lineTo((x0 + x1) / 2, y - 120); r.lineTo(x1 + 20, y + 20); r.closePath(); pp(g, r, '#ffefd0');
  g.save(); g.clip(r); for (let k = 0; k < 12; k++) { if (k % 2) continue; g.fillStyle = RED; g.beginPath(); const xa = x0 - 20 + k * (x1 - x0 + 40) / 12, xb = xa + (x1 - x0 + 40) / 12; g.moveTo((x0 + x1) / 2, y - 120); g.lineTo(xa, y + 20); g.lineTo(xb, y + 20); g.closePath(); g.fill(); } g.restore();
  g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke(r);
  for (let k = 0; k < 8; k++) { const xx = K.lerp(x0 - 10, x1 + 10, (k + .5) / 8); const p = new Path2D(); p.arc(xx, y + 20, (x1 - x0 + 40) / 16, 0, Math.PI); pp(g, p, k % 2 ? '#ffefd0' : RED, .7); }
  g.restore();
}
function sun(g, x, y, r, t, a = 1) {   // a paper sun on a stick, rays turning
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(t * .4);
  for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * K.TAU / 12); const p = new Path2D(); p.moveTo(-14, -r - 8); p.lineTo(0, -r - 52 - (k % 2) * 16); p.lineTo(14, -r - 8); p.closePath(); pp(g, p, '#ffb52e', .8); g.restore(); }
  const p = new Path2D(); p.arc(0, 0, r, 0, K.TAU); pp(g, p, YEL); grain(g, p, .4); g.restore();
}
// a full sky panel (used where the kit's backdrop is still rising at t = 0, so frame 0 is a complete cover)
let SKY;
function skyPanel(g, top, bot, col1, col2) {
  if (!SKY) { SKY = cv(1012, 1050); const x = SKY.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 1050); gr.addColorStop(0, col1); gr.addColorStop(1, col2); x.fillStyle = gr; x.fillRect(0, 0, 1012, 1050); x.globalAlpha = .6; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, 1012, 1050);
    const R = K.mulberry(3); for (let k = 0; k < 4; k++) { const yy = 700 + k * 90, p = []; x.globalAlpha = 1; x.fillStyle = ['#4c5a72', '#566683', '#617394', '#6b7f9f'][k]; x.beginPath(); x.moveTo(0, 1050); for (let i = 0; i <= 10; i++) x.lineTo(i * 101.2, yy - Math.sin(i * 1.3 + k * 2) * 40 - R() * 30); x.lineTo(1012, 1050); x.closePath(); x.fill(); x.strokeStyle = '#2c2430'; x.lineWidth = 3; x.stroke(); } }
  g.drawImage(SKY, 34, top, 1012, bot - top);
}

// ---------------------------------------------------------------- acts
export function prep(c) {
  K = c.K;
  if (!CL.storm) { CL.storm = makeCloud(560, 230, '#6c7894', '#4f5a74', 7); CL.small = makeCloud(260, 120, '#6c7894', '#4f5a74', 9); CL.white = makeCloud(300, 130, '#ffffff', '#d7e6f2', 4); }
}
export default function (g, c) {
  K = c.K; const f = ACTS[c.s.act]; if (f) f(g, c);
}
const L1 = { x0: 120, x1: 960, y: 880, sag: 34 };   // the main clothesline
const ACTS = {
  // 1 · hook — frame 0 is the cover: storm sky, title board, a faceless figure pushing up a huge rain cloud, dizzy spiral
  hook(g, c) {
    const { lt, t } = c, pz = wt(c, 'pusing', 0, 3.2), press = K.ss(K.seg(lt, pz - .1, pz + .5));
    skyPanel(g, 140, 1190, '#3d4a66', '#7a87a6');
    rain(g, t, 60, 1020, 560, GROUND, 70, .9, 3);
    const cy = 700 + press * 40 + Math.sin(t * 2.2) * 8, wob = Math.sin(t * 1.7) * .015;
    drawCloud(g, CL.storm, 540, cy - 10, 760, wob);
    const S = 400 - press * 20, knee = .08 + press * .08;
    const h = woman(g, { x: 540, y: GROUND, S, dir: 1, hij: '#ffd23f', dress: '#c58a1e', armF: [Math.PI - .35, Math.PI - .1], armB: [Math.PI + .35, Math.PI + .1], bob: knee * 30 + Math.sin(t * 9) * 3 * press, lean: Math.sin(t * 7) * .02 }, t);
    // effort lines + dizzy spiral + stars orbiting the head
    spiral(g, h.head[0], h.head[1] - 92, 46 + press * 20, t, 1);
    for (let k = 0; k < 3; k++) { const a = t * 3 + k * K.TAU / 3; star(g, h.head[0] + Math.cos(a) * 95, h.head[1] - 30 + Math.sin(a) * 26, 15); }
    g.save(); g.strokeStyle = PAPER; g.lineWidth = 6; g.lineCap = 'round'; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + sx * (.5 + k * .3), r0 = 150, r1 = 190 + Math.sin(t * 8 + k) * 8; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0 * sx * sx, 1000 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * r1, 1000 + Math.sin(a) * r1); g.stroke(); } g.restore();
    // title board: already hanging at frame 0 (thumbnail), only a gentle swing
    hang(g, c, -9, 540, 228, 900, 330, CREAM, (x, y, w) => {
      K.block(g, 't1', 'KAMU PUSING NGURUS', { x: x + 50, y: y + 26, w: w - 100, h: 96 }, T(c, { size: 84, min: 50, align: 'center', valign: 'middle' }));
      K.block(g, 't2', 'URUSAN ALLAH?', { x: x + 40, y: y + 116, w: w - 80, h: 140 }, T(c, { size: 136, min: 70, align: 'center', valign: 'middle', color: RED }));
      K.block(g, 'sub', 'Bedakan urusanmu & urusan Allah', { x: x + 60, y: y + 254, w: w - 120, h: 54 }, B(c, { size: 40, min: 26, align: 'center', valign: 'middle', color: '#6a5444' }));
    }, { settled: true });
  },
  // 2 · jemur — sunny yard; two women pin the washing, each piece pops onto the line on the words
  jemur(g, c) {
    const { lt, t } = c, ti = wt(c, 'ibu', 0, 3.1), tj = wt(c, 'jemur', 0, 5.1), tp = wt(c, 'pakaian', 0, 5.4);
    sun(g, 830, 560, 70, t, pop(lt, .2, .6, 1.5));
    hang(g, c, .15, 540, 236, 700, 150, CREAM, (x, y, w, h) => K.block(g, 'hd', 'MISALNYA BEGINI…', { x: x + 40, y: y + 20, w: w - 80, h: h - 40 }, T(c, { size: 84, align: 'center', valign: 'middle' })));
    const uL = pop(lt, .3, .5, 1.4); g.save(); g.translate(0, GROUND); g.scale(1, uL); g.translate(0, -GROUND);
    line(g, L1, t, k => ({ pop: pop(lt, k < 3 ? K.lerp(1.0, ti, k / 3) : K.lerp(ti + .3, tp + .2, (k - 3) / 3), .4, 2.2), wind: 1 }));
    g.restore();
    // women come in on "ibu-ibu", reaching up and pinning
    const uw = pop(lt, ti - .25, .5, 1.6), reach = k => Math.PI - .25 + Math.sin(t * 5 + k) * .12;
    if (uw > 0) { g.save(); g.translate(0, GROUND); g.scale(1, uw); g.translate(0, -GROUND);
      woman(g, { x: 300, y: GROUND + 14, S: 340, dir: 1, ...WA, armF: [reach(0), reach(0) + .1], armB: [Math.PI - .5, Math.PI - .3] }, t);
      woman(g, { x: 770, y: GROUND + 14, S: 340, dir: -1, ...WB, armF: [reach(2), reach(2) + .1], armB: [.4, .2] }, t);
      basket(g, 540, GROUND + 6, .9, .6); g.restore(); }
  },
  // 3 · kering — the washing is nearly dry (meter climbs, steam), then the sky slams shut: thunder, rain, meter to 0
  kering(g, c) {
    const { lt, t } = c, tb = wt(c, 'tiba', 0, 2.44), th = wt(c, 'hujan', 0, 2.78), dark = K.ss(K.seg(lt, tb, th + .1)), wet = K.ss(K.seg(lt, th, th + .8));
    const dry = K.ss(K.seg(lt, .1, tb)) * (1 - wet);
    sun(g, 830, 600, 70, t, 1 - dark);
    line(g, L1, t, k => ({ wet, dry: dry * (1 - dark), wind: 1 + dark * 2.5 }));
    woman(g, { x: 330, y: GROUND + 14, S: 330, dir: 1, ...WA, armF: [.5, .9], armB: [-.2, -.1] }, t);
    woman(g, { x: 740, y: GROUND + 14, S: 330, dir: -1, ...WB, armF: [.7 + Math.sin(t * 4) * .15, 1.3], armB: [.1, .1] }, t);
    storm(g, dark * .8);
    drawCloud(g, CL.storm, 540, K.lerp(-260, 620, K.eo(K.seg(lt, tb - .05, tb + .35))) + Math.sin(t * 3) * 6, 880);
    rain(g, t, 60, 1020, 720, GROUND + 20, 90, wet, 5);
    const fl = K.seg(lt, th, th + .08) * (1 - K.seg(lt, th + .1, th + .45)); flash(g, fl * .7); bolt(g, 760, 690, 1.1, lt > th && lt < th + .5 ? 1 : 0);
    // the dryness meter: a hanging board with a bar (drawn last: stays readable through the storm)
    const val = K.lerp(.2, .9, K.ss(K.seg(lt, .2, tb))) * (1 - wet);
    hang(g, c, .1, 540, 236, 760, 210, CREAM, (x, y, w) => {
      K.block(g, 'lab', wet > .5 ? 'BASAH LAGI!' : 'BARU MAU KERING…', { x: x + 40, y: y + 22, w: w - 80, h: 78 }, T(c, { size: 70, align: 'center', valign: 'middle', color: wet > .5 ? BLUE : c.theme.title.color }));
      const bx = x + 70, by = y + 118, bw = w - 220; g.fillStyle = '#efe2c8'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(bx, by, bw, 50, 25); g.fill(); g.stroke();
      g.fillStyle = wet > .5 ? BLUE : YEL; g.beginPath(); g.roundRect(bx + 5, by + 5, Math.max(10, (bw - 10) * val), 40, 20); g.fill();
      K.text(g, 'pct', `${Math.round(val * 100)}%`, x + w - 80, by + 42, { family: 'Lilita', size: 46, align: 'center', color: '#5a3417' });
    });
  },
  // 4 · ngobrol — under the porch they chat and complain; behind them the washing soaks and drips
  ngobrol(g, c) {
    const { lt, t } = c, ts = wt(c, 'susah', 0, 2.46), ta = wt(c, 'aduh', 0, 5.32), tjm = wt(c, 'jemuran', 0, 6.44);
    storm(g, .75); drawCloud(g, CL.storm, 300, 330 + Math.sin(t * 2) * 6, 620); drawCloud(g, CL.small, 860, 420, 300);
    rain(g, t, 40, 1040, 430, GROUND + 20, 80, .95, 7);
    line(g, { x0: 90, x1: 500, y: 900, sag: 26 }, t, k => k % 2 ? null : ({ wet: K.lerp(.7, 1, K.seg(c.p, 0, 1)), wind: 2.4, s: .7 }));
    porch(g, 570, 1010, 880, 1);
    const talk = (k, base) => (Math.sin(t * 7 + k) * .25 + base);
    const a = woman(g, { x: 680, y: GROUND + 10, S: 300, dir: 1, ...WA, armF: [talk(0, 1.0), talk(1, 1.8)], armB: [.1, .1] }, t);
    const b = woman(g, { x: 900, y: GROUND + 10, S: 300, dir: -1, ...WB, armF: [talk(2, .9), talk(3, 1.6)], armB: [.2, .1] }, t);
    // little gloomy clouds over their heads on "susah"
    const gu = pop(lt, ts, .4); if (gu > 0) { drawCloud(g, CL.small, a.head[0], a.head[1] - 110 + Math.sin(t * 3) * 5, 170 * gu); drawCloud(g, CL.small, b.head[0], b.head[1] - 110 + Math.cos(t * 3) * 5, 170 * gu);
      rain(g, t, a.head[0] - 60, a.head[0] + 60, a.head[1] - 80, a.head[1] - 20, 6, gu, 11); rain(g, t, b.head[0] - 60, b.head[0] + 60, b.head[1] - 80, b.head[1] - 20, 6, gu, 12); }
    // chat dots, then the two complaints
    if (lt < ta - .1) { const u = pop(lt, .3, .4); bubble(g, 300, 540, 300, 130, { x: a.head[0] - 30, y: a.head[1] - 60 }, u); if (u > 0) for (let k = 0; k < 3; k++) { g.fillStyle = BROWN; g.beginPath(); g.arc(390 + k * 60, 605 + Math.sin(t * 8 + k) * 8, 13, 0, K.TAU); g.fill(); } }
    const u1 = pop(lt, ta - .1, .4), u2 = pop(lt, tjm - .1, .4);
    if (u1 > 0) { bubble(g, 110, 240, 860, 200, { x: a.head[0] - 20, y: a.head[1] - 150 }, u1); if (u1 > .6) K.block(g, 'b1', '“Aduh, hujan lagi!”', { x: 150, y: 266, w: 780, h: 150 }, T(c, { size: 92, align: 'center', valign: 'middle', color: RED })); }
    if (u2 > 0) { bubble(g, 250, 490, 720, 160, { x: b.head[0], y: b.head[1] - 150 }, u2); if (u2 > .6) K.block(g, 'b2', '“Padahal mau kering…”', { x: 280, y: 510, w: 660, h: 120 }, B(c, { size: 62, align: 'center', valign: 'middle', color: BROWN })); }
  },
  // 5 · kenapa — a big question, then the comedy: both of them try to pull the cloud away with ropes; it does not budge
  kenapa(g, c) {
    const { lt, t } = c, tm = wt(c, 'mengatur', 0, 1.58), pull = K.ss(K.seg(lt, tm - .3, tm + .2));
    storm(g, .78);
    const cx = 540, cy = 640;
    drawCloud(g, CL.storm, cx + Math.sin(t * 13) * 2 * pull, cy, 720);
    rain(g, t, 120, 960, cy + 60, GROUND + 20, 60, .9, 13);
    const tgU = pop(lt, tm + .15, .45, 2.2); if (tgU > 0) { tag(g, cx, cy + 160, 520, 110, '#fff1c2', -.04, tgU); if (tgU > .6) K.block(g, 'tg', 'URUSAN ALLAH', { x: cx - 215, y: cy + 112, w: 450, h: 96 }, T(c, { size: 70, align: 'center', valign: 'middle', color: '#8a5a31' })); }
    const lean = -.22 * pull + Math.sin(t * 10) * .03 * pull, slide = Math.sin(t * 6) * 6 * pull;
    const ropeTo = (h, ax) => { g.save(); g.lineCap = 'round'; g.strokeStyle = PAPER; g.lineWidth = 10; g.beginPath(); g.moveTo(h[0], h[1]); g.quadraticCurveTo((h[0] + ax) / 2, (h[1] + cy + 80) / 2 + 30, ax, cy + 80); g.stroke(); g.strokeStyle = '#a8713f'; g.lineWidth = 5; g.stroke(); g.restore(); };
    const a = woman(g, { x: 230 + slide, y: GROUND + 10, S: 320, dir: 1, ...WA, lean, armF: [K.lerp(.3, 2.2, pull), K.lerp(.2, 2.3, pull)], armB: [K.lerp(.1, 2.0, pull), K.lerp(.1, 2.1, pull)] }, t);
    const b = woman(g, { x: 850 - slide, y: GROUND + 10, S: 320, dir: -1, ...WB, lean, armF: [K.lerp(.3, 2.2, pull), K.lerp(.2, 2.3, pull)], armB: [K.lerp(.1, 2.0, pull), K.lerp(.1, 2.1, pull)] }, t);
    if (pull > .05) { ropeTo(a.front, cx - 160); ropeTo(b.front, cx + 160);
      g.save(); g.globalAlpha = pull; for (const [h, s] of [[a.head, -1], [b.head, 1]]) for (let k = 0; k < 2; k++) drop(g, h[0] + s * (40 + k * 22), h[1] - 40 + ((t * 2 + k * .5) % 1) * 40, 10); g.restore(); }
    // question board: drops first, stays
    hang(g, c, .02, 540, 222, 860, 190, CREAM, (x, y, w, h) => K.block(g, 'q', 'KENAPA MEREKA SUSAH?', { x: x + 50, y: y + 24, w: w - 100, h: h - 48 }, T(c, { size: 86, align: 'center', valign: 'middle' })));
  },
  // 6 · ayat — the verse unrolls on a paper scroll under the rain: Allah sends down the rain (QS. Luqman: 34)
  ayat(g, c) {
    const { lt, t } = c;
    storm(g, .55); drawCloud(g, CL.storm, 260, 210, 520); drawCloud(g, CL.storm, 840, 240, 480);
    rain(g, t, 40, 1040, 300, GROUND + 20, 70, .8, 17);
    const y = 300, u = K.ss(K.seg(lt, .05, .6)), w = 880 * u + 70, h = 330;
    g.save(); g.translate(540, y); board(g, w, h, '#fbf3df'); for (const sx of [-1, 1]) { g.fillStyle = '#e9d9b4'; g.strokeStyle = BROWN; g.lineWidth = 4; g.beginPath(); g.roundRect(sx * w / 2 - 28, -16, 56, h + 32, 26); g.fill(); g.stroke(); } g.restore();
    if (u > .9) {
      const a = K.eo(K.seg(lt, .55, .9));
      g.save(); g.globalAlpha = a; g.strokeStyle = GOLD; g.lineWidth = 4; for (const yy of [y + 46, y + 252]) { g.beginPath(); g.moveTo(220, yy); g.lineTo(860, yy); g.stroke(); g.save(); g.translate(540, yy); g.rotate(Math.PI / 4); g.fillStyle = GOLD; g.fillRect(-10, -10, 20, 20); g.restore(); } g.restore();
      K.block(g, 'ar', 'وَيُنَزِّلُ الْغَيْثَ', { x: 170, y: y + 62, w: 740, h: 180 }, { family: 'Amiri', weight: 700, size: 130, min: 60, lh: 1.5, align: 'center', valign: 'middle', color: '#a8741e', shadow: 'rgba(40,24,10,.45)', shadowBlur: 6, alpha: a,
        reveal: () => ({ a, dy: (1 - a) * 14 }) });
    }
    const r = hang(g, c, .75, 540, y + h + 70, 860, 250, '#ffffff', (x, yy, w2, h2) => {
      K.block(g, 'tr', '“Dan Dialah yang menurunkan hujan.”', { x: x + 50, y: yy + 26, w: w2 - 100, h: 140 }, { ...(c.theme.quote || c.theme.body), size: 62, align: 'center', valign: 'middle' });
      K.block(g, 'ref', 'QS. Luqman: 34', { x: x + 50, y: yy + 170, w: w2 - 100, h: 56 }, Lb(c, { size: 40, align: 'center', valign: 'middle' }));
    });
    woman(g, { x: 170, y: GROUND + 10, S: 250, dir: 1, ...WA, armF: [.2, .1], armB: [-.1, -.1] }, t);
    woman(g, { x: 920, y: GROUND + 10, S: 250, dir: -1, ...WB, armF: [.2, .1], armB: [-.1, -.1] }, t);
  },
  // 7 · angkat — the one job that IS theirs: run out, lift the washing into the basket, done (✓)
  angkat(g, c) {
    const { lt, t } = c, tr = wt(c, 'ringan', 0, 1.14), tbg = wt(c, 'banget', 0, 2.04), tn = wt(c, 'ngangkat', 0, 2.96), tc = wt(c, 'cuma', 0, 4.2);
    storm(g, .5); drawCloud(g, CL.storm, 800, 600, 520);
    rain(g, t, 40, 1040, 680, GROUND + 20, 55, .75, 19);
    const LL = { x0: 90, x1: 640, y: 890, sag: 26 }, idx = [0, 2, 4, 6], tOff = k => K.lerp(tn - .1, tc - .2, idx.indexOf(k) / 4);
    // the woman: under the porch → runs to the line → lifts → walks back
    const run1 = K.ss(K.seg(lt, tbg - .1, tn - .1)), back = K.ss(K.seg(lt, tc + .15, tc + 1.1));
    const wx = K.lerp(K.lerp(880, 520, run1), 860, back), walking = (run1 > 0 && run1 < 1) || (back > 0 && back < 1);
    const lifting = lt > tn - .1 && lt < tc + .15;
    porch(g, 700, 1020, 900, 1);
    line(g, LL, t, k => idx.includes(k) ? ({ wet: .8, wind: 2, s: .72, off: K.seg(lt, tOff(k), tOff(k) + .35) }) : null);
    const filled = idx.filter(k => lt > tOff(k) + .35).length / 4;
    const w1 = woman(g, { x: wx, y: GROUND + 10, S: 300, dir: back > 0 ? 1 : -1, ...WA, walk: walking ? t * 14 : null, bob: walking ? Math.abs(Math.sin(t * 14)) * 8 : 0,
      armF: lifting ? [Math.PI - .5 + Math.sin(t * 9) * .3, Math.PI - .3] : [.5, 1.2], armB: [.7, 1.3] }, t);
    basket(g, w1.back[0] + (back > 0 ? 10 : -10), w1.back[1] + 30, .7, filled);
    // cloths flying from the line into the basket
    idx.forEach(k => { const p = K.seg(lt, tOff(k), tOff(k) + .35); if (p <= 0 || p >= 1) return; const [x0, y0] = ropePt(LL, CLOTH[k].u), x1 = w1.back[0], y1 = w1.back[1];
      cloth(g, CLOTH[k], K.lerp(x0, x1, K.eo(p)), K.lerp(y0, y1, K.ei(p)) - Math.sin(p * Math.PI) * 120, { s: .72 * (1 - p * .5), wet: .8, rot: p * 2 }, t); });
    woman(g, { x: 960, y: GROUND + 8, S: 280, dir: -1, ...WB, armF: [.9, 2.0 + Math.sin(t * 6) * .2], armB: [.1, .1] }, t);
    // the board: "URUSANMU: ANGKAT JEMURAN" + the check stamp on "cuma itu lah"; hadith note on "ringan"
    hang(g, c, .02, 540, 222, 880, 230, CREAM, (x, y, w) => {
      K.block(g, 'u1', 'URUSANMU:', { x: x + 50, y: y + 18, w: w - 100, h: 70 }, Lb(c, { size: 52, align: 'center', valign: 'middle' }));
      K.block(g, 'u2', 'ANGKAT JEMURAN', { x: x + 40, y: y + 88, w: w - 180, h: 118 }, T(c, { size: 100, align: 'center', valign: 'middle', color: GRN }));
    });
    const cu = pop(lt, tc - .05, .45, 2.4); if (cu > 0) { g.save(); g.translate(890, 400); g.rotate(-.15); g.scale(cu, cu); const p = new Path2D(); p.arc(0, 0, 66, 0, K.TAU); pp(g, p, GRN); g.strokeStyle = PAPER; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-30, 2); g.lineTo(-8, 26); g.lineTo(34, -24); g.stroke(); g.restore(); }
    const nu = pop(lt, tr, .45); if (nu > 0) { tag(g, 540, 528, 760, 84, '#e8f6ff', .015, nu); if (nu > .6) K.block(g, 'note', '“Ikat untamu, lalu tawakal” · HR. Tirmidzi 2517', { x: 190, y: 494, w: 700, h: 68 }, B(c, { size: 36, min: 24, align: 'center', valign: 'middle' })); }
  },
  // 8 · wilayah — two pop-up discs: yours (small) and Allah's (big); tags fly into the right one on the words
  wilayah(g, c) {
    const { lt, t } = c, tk = wt(c, 'mana', 0, 1.2), ta = wt(c, 'mana', 1, 2.0);
    discs(g, c, lt, t, tk, ta, 1);
  },
  // 9 · tauhid — "TAUHID" draws the line between the two discs (QS. Yunus: 31); end card: the rain prayer + share CTA, rainbow
  tauhid(g, c) {
    const { lt, t } = c, vo = c.s.vo_ms ? c.s.vo_ms / 1000 : 2.56, endA = K.ss(K.seg(lt, vo + .1, vo + .6));
    if (endA < 1) { g.save(); g.globalAlpha = 1 - endA; discs(g, c, 9, t, -1, -1, .82, 300);
      // gold divider drawn down between the discs
      const dl = K.eo(K.seg(lt, .1, .9)); g.strokeStyle = GOLD; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(490, 640); g.lineTo(490, 640 + 560 * dl); g.stroke(); g.strokeStyle = PAPER; g.lineWidth = 4; g.stroke();
      hang(g, c, .02, 540, 222, 820, 300, CREAM, (x, y, w) => {
        K.block(g, 'th', 'TAUHID', { x: x + 40, y: y + 16, w: w - 80, h: 120 }, T(c, { size: 120, align: 'center', valign: 'middle', color: GOLD, alpha: 1 - endA }));
        K.block(g, 'ar2', 'وَمَن يُدَبِّرُ الْأَمْرَ ۚ فَسَيَقُولُونَ اللَّهُ', { x: x + 40, y: y + 134, w: w - 80, h: 90 }, { family: 'Amiri', weight: 700, size: 58, min: 34, lh: 1.5, align: 'center', valign: 'middle', color: '#7a5418', alpha: 1 - endA });
        K.block(g, 'ref2', '“Siapa yang mengatur segala urusan?” “Allah.” · QS. Yunus: 31', { x: x + 40, y: y + 226, w: w - 80, h: 58 }, B(c, { size: 30, min: 22, align: 'center', valign: 'middle', alpha: 1 - endA }));
      });
      g.restore(); }
    if (endA > 0) {
      const e = lt - vo - .1;
      // rainbow pops up from behind the hills, soft drizzle
      const ru = K.clamp(K.back(K.seg(e, .2, 1), 1.4)); g.save(); g.translate(0, GROUND); g.scale(1, ru); g.translate(0, -GROUND);
      ['#e8413a', '#ff9f43', '#ffd23f', '#4fae4c', '#3fa1de', '#8a6ad8'].forEach((col, k) => { const r = 470 - k * 30; g.lineWidth = 30; g.strokeStyle = PAPER; g.beginPath(); g.arc(540, GROUND, r, Math.PI, K.TAU); g.lineWidth = 34; g.stroke(); g.strokeStyle = col; g.lineWidth = 24; g.stroke(); });
      g.restore();
      rain(g, t, 60, 1020, 200, GROUND + 20, 26, .5 * endA * (1 - K.seg(e, 2, 3)), 23);
      hang(g, c, vo + .25, 540, 222, 900, 500, CREAM, (x, y, w) => {
        K.block(g, 'e1', 'Hujan turun? Jangan bilang “aduh”.', { x: x + 50, y: y + 22, w: w - 100, h: 80 }, T(c, { size: 58, min: 36, align: 'center', valign: 'middle' }));
        K.block(g, 'e2', 'Ucapkan:', { x: x + 50, y: y + 104, w: w - 100, h: 50 }, Lb(c, { size: 38, align: 'center', valign: 'middle' }));
        K.block(g, 'ear', 'اللَّهُمَّ صَيِّبًا نَافِعًا', { x: x + 50, y: y + 150, w: w - 100, h: 160 }, { family: 'Amiri', weight: 700, size: 104, min: 56, lh: 1.5, align: 'center', valign: 'middle', color: '#a8741e', shadow: 'rgba(40,24,10,.4)', shadowBlur: 6 });
        K.block(g, 'etr', '“Ya Allah, jadikan hujan yang bermanfaat.”', { x: x + 50, y: y + 318, w: w - 100, h: 80 }, B(c, { size: 44, min: 28, align: 'center', valign: 'middle' }));
        K.block(g, 'eref', 'HR. Bukhari 1032', { x: x + 50, y: y + 404, w: w - 100, h: 60 }, Lb(c, { size: 36, align: 'center', valign: 'middle' }));
      });
      const cu = pop(e, 1.3, .5, 1.8); if (cu > 0) { tag(g, 540, 850, 860, 150, '#fff1c2', -.02, cu); if (cu > .6) K.block(g, 'cta', 'Kirim ke yang lagi pusing mikirin hal di luar kendalinya', { x: 150, y: 790, w: 790, h: 120 }, T(c, { size: 50, min: 32, align: 'center', valign: 'middle', color: RED })); }
      woman(g, { x: 230, y: GROUND + 10, S: 260, dir: 1, ...WA, armF: [Math.PI - .5, Math.PI - .35], armB: [Math.PI - .7, Math.PI - .5] }, t);
      woman(g, { x: 850, y: GROUND + 10, S: 260, dir: -1, ...WB, armF: [Math.PI - .5, Math.PI - .35], armB: [Math.PI - .7, Math.PI - .5] }, t);
      // loop: the storm cloud of the opening slides back in during the last moments
      const lp = K.ss(K.seg(lt, c.d - .7, c.d)); if (lp > 0) { storm(g, lp * .6); drawCloud(g, CL.storm, 540, K.lerp(-300, 700, lp), 640); }
    }
  },
};
// the two discs ("WILAYAHMU" small, "WILAYAH ALLAH" big) with tags flying in on the words
function discs(g, c, lt, t, tk, ta, k = 1, yoff = 0) {
  const D = [{ x: 285, y: 860 + yoff * .3, r: 190 * k, fill: '#cfeafb', ring: BLUE, label: 'WILAYAHMU', items: ['angkat jemuran', 'usaha', 'doa', 'sabar'], t0: tk, d: .2 },
             { x: 735, y: 760 + yoff * .3, r: 270 * k, fill: '#fff1c2', ring: GOLD, label: 'WILAYAH ALLAH', items: ['turunnya hujan', 'hasil akhir', 'kapan rezeki datang', 'takdir'], t0: ta, d: .45 }];
  if (yoff) { D[0].x = 260; D[1].x = 760; D[0].y = 900; D[1].y = 860; }
  D.forEach((d, i) => {
    const u = tk < 0 ? 1 : pop(lt, d.d, .5, 1.8); if (u <= 0) return;
    g.save(); g.translate(d.x, d.y + d.r); g.scale(u, u); g.translate(-d.x, -d.y - d.r);
    const p = new Path2D(); p.arc(d.x, d.y, d.r, 0, K.TAU); pp(g, p, d.fill, 1.4); grain(g, p, .35); g.strokeStyle = d.ring; g.lineWidth = 10; g.beginPath(); g.arc(d.x, d.y, d.r - 16, 0, K.TAU); g.stroke();
    g.restore();
    if (u > .7) { const ly = d.y - d.r - 52 * k, lw = d.label.length * 31 * k + 56; tag(g, d.x, ly, lw, 84 * k, d.ring === GOLD ? YEL : BLUE, 0, 1);
      K.block(g, 'dl' + i, d.label, { x: d.x - lw / 2 + 34, y: ly - 36 * k, w: lw - 50, h: 72 * k }, T(c, { size: 58 * k, min: 26, align: 'center', valign: 'middle', color: i ? '#5a3417' : '#ffffff' })); }
    d.items.forEach((s, j) => {
      const tj = (tk < 0 ? -9 : d.t0) + j * .1, q = tk < 0 ? 1 : K.eo(K.seg(lt, tj, tj + .35)); if (q <= 0) return;
      const n = d.items.length, tx = d.x, ty = d.y - d.r * .5 + j * d.r * 1.0 / (n - 1), sx = i ? 1200 : -140, x = K.lerp(sx, tx, q), y = K.lerp(ty + 200, ty, q) - Math.sin(q * Math.PI) * 90, w = d.r * 1.6, h = d.r * .3;
      tag(g, x, y, w, h, PAPER, (1 - q) * (i ? .6 : -.6) + (j % 2 ? .02 : -.02), 1);
      if (q > .95) K.block(g, `it${i}${j}`, s, { x: tx - w / 2 + 34, y: ty - h / 2 + 4, w: w - 52, h: h - 8 }, B(c, { size: 46 * k, min: 20, align: 'center', valign: 'middle', color: BROWN }));
    });
  });
}
