// Shared pieces for the "Bukumu Belum Selesai" remake (paper-popup kit): cut-paper props drawn in pixel space with the demo's own
// paper finish (white cut border, grey card edge, grain), hanging signs, bubbles, a faceless paper figure, the open "book of life"
// written by a quill. Every function is a pure function of time (no clock, no Math.random).
import { cv, finishCut, GRAIN, INK } from '../demo/paper.js';
import { back, spring, mulberry, clamp, lerp, seg, eo, ss, TAU } from '../demo/lib.js';
export { cv, GRAIN, INK, back, spring, mulberry, clamp, lerp, seg, eo, ss, TAU };
export const BROWN = '#3a2a24', CREAM = '#fff7ea', RED = '#e8413a', GOLD = '#f2b234', BLUE = '#3fa1de', TEAL = '#2f9c8c', GUT = 1190;
export const TITLE = { family: 'Lilita', weight: 400, lh: 1.02, color: '#5a3417' };
export const BODY = { family: 'Fredoka', weight: 500, lh: 1.2, color: '#5a4a3e' };
export const LABEL = { family: 'Fredoka', weight: 700, ls: .06, upper: true, color: '#8a5a31' };

// time (scene-relative, s) at which `word` is spoken inside this scene; nth = which occurrence
export function wt(c, word, nth = 0, fallback = 0) {
  const norm = x => x.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '');
  const want = norm(word); let k = 0;
  for (const w of c.K.WORDS) if (w.t0 >= c.s.t0 - .05 && w.t0 < c.s.t1 && norm(w.text) === want) { if (k++ === nth) return w.t0 - c.s.t0; }
  return fallback;
}

// a cut-out in pixel space, cached by key: {c, pad, w, h}
const CACHE = new Map();
export function cutout(key, w, h, draw, border = 12) {
  if (CACHE.has(key)) return CACHE.get(key);
  const pad = border + 12, c = cv(w + pad * 2, h + pad * 2), x = c.getContext('2d'); x.translate(pad, pad); draw(x, w, h);
  const r = { c: border ? finishCut(c, border) : c, pad, w, h }; CACHE.set(key, r); return r;
}
// draw a cut-out with its anchor (ax, ay in 0..1 of the art box) at (x, y); sy squashes it about the anchor (pop-up), soft drop shadow
export function put(g, co, x, y, o = {}) {
  const s = o.s ?? 1, ax = o.ax ?? .5, ay = o.ay ?? 1;
  if ((o.sy ?? 1) <= .01 || (o.a ?? 1) <= 0) return;
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(s * (o.sx ?? 1), s * (o.sy ?? 1)); g.globalAlpha *= o.a ?? 1;
  if (o.shadow !== false) { g.shadowColor = 'rgba(40,24,10,.32)'; g.shadowBlur = 16; g.shadowOffsetY = 9; }
  g.drawImage(co.c, -co.pad - ax * co.w, -co.pad - ay * co.h); g.restore();
}
// pop-up from the page: 0 flat → 1 standing with an overshoot
export const popU = (lt, t0, dur = .5) => clamp(back(seg(lt, t0, t0 + dur), 1.9), 0, 1.15);

// cardboard sign / tag (the kit's board)
export function board(g, w, h, fill = CREAM, edge = '#d9c3a0') {
  const p = new Path2D(); p.roundRect(-w / 2, 0, w, h, 22);
  g.save(); g.shadowColor = 'rgba(40,24,10,.3)'; g.shadowBlur = 18; g.shadowOffsetY = 10; g.fillStyle = '#b9ad9c'; g.fill(p); g.restore();
  g.save(); g.lineJoin = 'round'; g.strokeStyle = '#fffdf7'; g.lineWidth = 26; g.stroke(p); g.fillStyle = fill; g.fill(p);
  g.clip(p); g.fillStyle = edge; g.globalAlpha = .55; g.fillRect(-w / 2, h - 28, w, 28); g.globalAlpha = .5; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(-w / 2, 0, w, h); g.restore();
  g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p);
}
// a card hanging on two threads from the top of the frame; drops on a spring from t0 (scene time) and swings to rest
export function hang(g, lt, t0, x, y, w, h, draw, o = {}) {
  if (lt < t0) return null;
  const d = spring(lt - t0, 6, .45), yy = lerp(-h - 200, y, d), ang = Math.sin((lt - t0) * 3) * .05 * Math.exp(-(lt - t0) * 1.2) * (o.dir || 1);
  g.save(); g.strokeStyle = 'rgba(58,42,36,.75)'; g.lineWidth = 2.5;
  for (const sx of [x - w * .32, x + w * .32]) { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + ang * 200, yy); g.stroke(); }
  g.translate(x, yy); g.rotate(ang); draw(g, w, h); g.restore();
  return { x0: x - w / 2, y0: yy, x1: x + w / 2, y1: yy + h, settled: d > .97 };
}
// paper speech bubble (round, with a tail to `tail`); thought = cloud bubble
export function bubble(g, x, y, w, h, tail, o = {}) {
  const p = new Path2D();
  if (o.thought) { const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU, bx = x + w / 2 + Math.cos(a) * w * .42, by = y + h / 2 + Math.sin(a) * h * .36; p.moveTo(bx + w * .16, by); p.arc(bx, by, w * .16, 0, TAU); }
    p.roundRect(x + w * .12, y + h * .16, w * .76, h * .68, 40); }
  else { p.roundRect(x, y, w, h, Math.min(46, h / 2)); p.moveTo(x + w * .3, y + h - 4); p.lineTo(tail.x, tail.y); p.lineTo(x + w * .46, y + h - 4); }
  g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(40,24,10,.25)'; g.shadowBlur = 14; g.shadowOffsetY = 8; g.strokeStyle = '#fffdf7'; g.lineWidth = 22; g.stroke(p); g.restore();
  if (o.thought) {   // lobes: every outline first, then every fill on top, so only the outer edge keeps its ink line
    const n = 9, lobes = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; lobes.push([x + w / 2 + Math.cos(a) * w * .42, y + h / 2 + Math.sin(a) * h * .36, w * .16]); }
    const shape = (grow) => { g.beginPath(); for (const [bx, by, r] of lobes) { g.moveTo(bx + r + grow, by); g.arc(bx, by, r + grow, 0, TAU); }
      g.moveTo(x + w * .5, y + h * .5); g.ellipse(x + w * .5, y + h * .5, w * .42, h * .36, 0, 0, TAU); g.fill('nonzero'); };
    g.fillStyle = BROWN; shape(5); g.fillStyle = o.fill || '#ffffff'; shape(0); }
  else { g.fillStyle = o.fill || '#ffffff'; g.fill(p, 'nonzero'); g.strokeStyle = BROWN; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(p); }
  if (o.thought) { for (const [k, r] of [[.25, 16], [.55, 10]]) { g.beginPath(); g.arc(lerp(x + w * .35, tail.x, k + .2), lerp(y + h, tail.y, k + .2), r, 0, TAU); g.fillStyle = o.fill || '#fff'; g.fill(); g.stroke(); } }
}
// a bubble that pops at t0 (scale from the tail) with text
export function sayAt(g, c, id, text, t0, x, y, w, h, tail, o = {}) {
  const u = clamp(back(seg(c.lt, t0, t0 + .35), 2.2), 0, 1.2); if (u <= .02) return;
  g.save(); g.translate(tail.x, tail.y); g.scale(u, u); g.translate(-tail.x, -tail.y); bubble(g, x, y, w, h, tail, o);
  c.K.block(g, id, text, { x: x + 34, y: y + 18, w: w - 68, h: h - 36 }, { ...TITLE, size: o.size || 64, min: 30, color: o.color || '#5a3417', align: 'center', valign: 'middle' });
  g.restore();
}

// ---------------------------------------------------------------- a faceless cut-paper figure
// (x, y) = feet on the ground; S = height. Angles: 0 = straight down, + = toward the facing side (dir), π/2 = horizontal forward.
export function person(g, x, y, S, o = {}) {
  const dir = o.dir || 1, col = o.col || BLUE, skin = o.skin || '#f0c7a0';
  const P = (p, a, l) => [p[0] + Math.sin(a) * l * dir, p[1] + Math.cos(a) * l];
  const sit = !!o.sit, hip = sit ? [x, y - S * .07] : [x, y - S * .47];
  const lean = o.lean || 0, sh = P(hip, Math.PI + lean, S * .3), head = P(sh, Math.PI + lean + (o.nod || 0), S * .15);
  const L = o.legs || (sit ? [[2.05, .12], [1.95, .05]] : [[-.1, .02], [.12, -.02]]);
  const A = o.arms || (sit ? [[.85, 1.95], [.75, 1.85]] : [[-.2, -.05], [.25, .1]]);
  const legs = L.map(([a1, a2]) => { const k = P(hip, a1, S * .25); return [hip, k, P(k, a2, S * .24)]; });
  const arms = A.map(([a1, a2]) => { const e = P(sh, a1, S * .17); return [sh, e, P(e, a2, S * .16)]; });
  const parts = [[legs[1], S * .085, col], [arms[1], S * .062, col], [[hip, sh], S * .2, col], [legs[0], S * .085, col], [arms[0], S * .062, col]];
  const line = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // shadow on the page
  g.fillStyle = 'rgba(40,24,10,.22)'; g.beginPath(); g.ellipse(x + S * .06 * dir, y + 4, S * .26, S * .045, 0, 0, TAU); g.fill();
  for (const pass of [0, 1, 2]) {
    for (const [pts, lw, cc] of parts) { line(pts); g.lineWidth = lw + (pass === 0 ? 20 : pass === 1 ? 9 : 0); g.strokeStyle = pass === 0 ? '#fffdf7' : pass === 1 ? BROWN : cc; g.stroke(); }
    g.beginPath(); g.arc(head[0], head[1], S * .088 + (pass === 0 ? 10 : pass === 1 ? 4.5 : 0), 0, TAU); g.fillStyle = pass === 0 ? '#fffdf7' : pass === 1 ? BROWN : skin; g.fill();
  }
  // hair cap (faceless: no eyes, no mouth)
  g.beginPath(); g.arc(head[0], head[1], S * .088, Math.PI * (1.05 + lean / 3), Math.PI * (1.95 + lean / 3)); g.closePath(); g.fillStyle = o.hair || '#3a2a24'; g.fill();
  g.restore();
  return { hip, sh, head, hand: arms[0][2], hand2: arms[1][2] };
}

// ---------------------------------------------------------------- the book of life
// handwriting: a wavy ink stroke with word gaps, revealed up to u (0..1)
export function scribble(g, x0, y0, len, u, seed, col, lw = 5, amp = 5) {
  if (u <= 0) return null; const R = mulberry(seed); let x = x0, end = x0 + len * clamp(u), pen = null;
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  while (x < end) { const wl = 40 + R() * 80, xe = Math.min(x + wl, end); g.beginPath();
    for (let px = x; px <= xe; px += 4) { const py = y0 + Math.sin(px * .19 + seed) * amp + Math.sin(px * .47 + seed * 2) * amp * .45 - (px - x < 8 ? 0 : 0); px === x ? g.moveTo(px, py) : g.lineTo(px, py); pen = [px, py]; }
    g.stroke(); x = xe + 16 + R() * 10; }
  g.restore(); return pen;
}
// an open book standing up on the page (cover, page block, two curved pages, gold writing, red edits, glow)
// o: write 0..1 (how much is written, line by line, left page then right), red [{line, u}] scribbles over lines, glow, open 0..1 (1 = flat open, 0 = closed)
export function book(g, cx, base, w, h, lt, o = {}) {
  const open = o.open ?? 1, top = base - h, lines = o.lines || 7, out = { pen: null };
  // glow behind
  if (o.glow) { const r = g.createRadialGradient(cx, base - h * .55, 40, cx, base - h * .55, w * .8); r.addColorStop(0, `rgba(255,214,120,${.55 * o.glow})`); r.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = r; g.fillRect(cx - w, top - h, w * 2, h * 2.4); }
  // shadow on the page
  g.fillStyle = 'rgba(40,24,10,.25)'; g.beginPath(); g.ellipse(cx + 20, base + 8, w * .55, 22, 0, 0, TAU); g.fill();
  const cover = (x0, x1) => { g.save(); g.lineJoin = 'round'; const p = new Path2D(); p.roundRect(Math.min(x0, x1), top - 16, Math.abs(x1 - x0), h + 30, 18);
    g.strokeStyle = '#fffdf7'; g.lineWidth = 22; g.stroke(p); g.fillStyle = o.cover || '#8a2f2a'; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p); g.restore(); };
  const halfW = w / 2;
  // right half always open; the left half folds over it as open → 0 (a closing cover)
  cover(cx, cx + halfW + 14);
  const page = (side, sk) => {   // side -1 left, +1 right; curved top edge near the gutter
    const x0 = cx, x1 = cx + side * (halfW - 6), p = new Path2D();
    p.moveTo(x0, top + 22); p.quadraticCurveTo(lerp(x0, x1, .25), top - 6, x1, top + 6); p.lineTo(x1, base - 6); p.quadraticCurveTo(lerp(x0, x1, .25), base - 22, x0, base - 2); p.closePath();
    g.save(); g.fillStyle = '#fbf3df'; g.fill(p); g.clip(p); g.globalAlpha = .5; g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.fillRect(cx - w, top - 30, w * 2, h + 60);
    const sh = g.createLinearGradient(x0, 0, x0 + side * 70, 0); sh.addColorStop(0, 'rgba(90,60,30,.35)'); sh.addColorStop(1, 'rgba(90,60,30,0)'); g.globalAlpha = 1; g.fillStyle = sh; g.fillRect(cx - 80, top - 30, 160, h + 60); g.restore();
    g.strokeStyle = BROWN; g.lineWidth = 4; g.stroke(p);
    // page-block edges (stacked lines)
    g.strokeStyle = 'rgba(120,90,60,.5)'; g.lineWidth = 2; for (let k = 1; k <= 4; k++) { g.beginPath(); g.moveTo(x1 + side * k * 3, top + 8 + k * 3); g.lineTo(x1 + side * k * 3, base - 4 + k); g.stroke(); }
  };
  page(1);
  // writing: lines on the left page then the right page
  const per = lines * 2, lx = (side) => side < 0 ? cx - halfW + 44 : cx + 40, ll = halfW - 92, ly = k => top + 58 + (k % lines) * ((h - 100) / lines);
  const drawLines = (side) => { for (let k = 0; k < lines; k++) { const idx = (side < 0 ? 0 : lines) + k, u = clamp((o.write ?? 1) * per - idx);
      const pen = scribble(g, lx(side), ly(k), ll * (k === lines - 1 && side > 0 ? .6 : 1), u, idx * 7 + 3, o.ink || '#b07a1c', 5, 4);
      if (u > 0 && u < 1) out.pen = pen;
      for (const r of o.red || []) if (r.line === idx && r.u > 0) { g.save(); g.globalAlpha = r.a ?? 1; scribbleRed(g, lx(side) - 10, ly(k) - 6, ll + 20, r.u, idx); g.restore(); } } };
  drawLines(1);
  if (open > .02) {   // the left page (and the left cover behind it) rotating about the spine: x-scale = open*2-1 → negative folds over
    const sx = lerp(-1, 1, open);
    g.save(); g.translate(cx, 0); g.scale(sx, 1); g.translate(-cx, 0);
    cover(cx, cx - halfW - 14); page(-1); if (sx > 0) drawLines(-1);
    g.restore();
  } else { g.save(); g.translate(cx, 0); g.scale(1, 1); g.restore(); }
  if (open < .5) {   // closed cover on top: show the outside of the left cover over the right half
    const sx = lerp(-1, 1, open); g.save(); g.translate(cx, 0); g.scale(Math.abs(sx), 1); g.translate(-cx, 0);
    const p = new Path2D(); p.roundRect(cx, top - 16, halfW + 14, h + 30, 18); g.fillStyle = o.cover || '#8a2f2a'; g.fill(p); g.strokeStyle = BROWN; g.lineWidth = 5; g.stroke(p);
    g.strokeStyle = GOLD; g.lineWidth = 4; g.strokeRect(cx + 40, top + 30, halfW - 66, h - 60); g.restore();
  }
  // bookmark ribbon
  if (o.ribbon) { g.fillStyle = RED; g.strokeStyle = BROWN; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 8, top + 10); g.lineTo(cx + 18, top + 10); g.lineTo(cx + 18, base + 70); g.lineTo(cx + 5, base + 56); g.lineTo(cx - 8, base + 70); g.closePath(); g.fill(); g.stroke(); }
  out.top = top; out.lx = lx; out.ly = ly; out.ll = ll;
  return out;
}
// red pencil edits: zig-zags crossing out a line
export function scribbleRed(g, x0, y0, len, u, seed) {
  const R = mulberry(seed * 13 + 1), n = 9, end = clamp(u) * n; g.save(); g.strokeStyle = RED; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= Math.floor(end); i++) { const px = x0 + len * i / n, py = y0 + (i % 2 ? -14 : 14) + R() * 6; i === 0 ? g.moveTo(px, py) : g.lineTo(px, py); }
  g.stroke(); g.restore();
}
// the quill (a cut-paper feather with a nib) with its tip at (x, y)
export function quill(g, x, y, ang = -.6, S = 1, glow = 0) {
  const co = cutout('quill', 90, 330, (q, w, h) => {
    q.beginPath(); q.moveTo(w * .5, h); q.bezierCurveTo(w * .1, h * .7, -w * .1, h * .25, w * .55, 0); q.bezierCurveTo(w * 1.05, h * .3, w * .85, h * .7, w * .5, h); q.closePath();
    q.fillStyle = '#fff6dc'; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
    q.strokeStyle = 'rgba(176,122,28,.8)'; q.lineWidth = 3; for (let k = 1; k < 9; k++) { const yy = h * k / 10; q.beginPath(); q.moveTo(w * .5, yy + 20); q.lineTo(w * .18, yy); q.moveTo(w * .5, yy + 20); q.lineTo(w * .82, yy); q.stroke(); }
    q.beginPath(); q.moveTo(w * .5, h * .12); q.lineTo(w * .5, h); q.lineWidth = 5; q.strokeStyle = '#b07a1c'; q.stroke();
    q.beginPath(); q.moveTo(w * .44, h * .9); q.lineTo(w * .5, h + 6); q.lineTo(w * .56, h * .9); q.closePath(); q.fillStyle = BROWN; q.fill();
  }, 10);
  if (glow) { const r = g.createRadialGradient(x, y, 0, x, y, 60); r.addColorStop(0, `rgba(255,220,120,${.9 * glow})`); r.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = r; g.fillRect(x - 60, y - 60, 120, 120); }
  put(g, co, x, y, { ax: .5, ay: 1, rot: ang, s: S });
}
// a judge's gavel (cut paper)
export function gavel(g, x, y, ang, S = 1) {
  const co = cutout('gavel', 220, 220, (q, w, h) => {
    q.save(); q.translate(w * .5, h * .5); q.rotate(-.6);
    q.beginPath(); q.roundRect(-14, -10, 28, 140, 10); q.fillStyle = '#c98a4a'; q.fill(); q.lineWidth = 5; q.strokeStyle = BROWN; q.stroke();
    q.beginPath(); q.roundRect(-70, -60, 140, 56, 14); q.fillStyle = '#8a5a31'; q.fill(); q.stroke();
    q.fillStyle = '#ffd23f'; q.fillRect(-60, -48, 10, 32); q.fillRect(50, -48, 10, 32); q.restore();
  }, 10);
  put(g, co, x, y, { ax: .5, ay: .5, rot: ang, s: S });
}
