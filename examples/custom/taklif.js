// Custom scenes for "Kalau Allah Tak Membebani di Luar Kemampuan" (QS. Al-Baqarah 286 & depresi), stick-explainer kit.
// One module, eight beats (s.beat): hook · konteks · sakit · guru · depresi · pena · janji · cta.
// Everything is drawn in the kit's language: warm paper, one ink line weight, round heads, one signal red; the story is ACTED
// by stick figures and props that move on the spoken words (K.WORDS). Deterministic: no clocks, no Math.random.
const C = { paper: '#F3F0EA', ink: '#24242C', mute: '#9C978C', tint: '#E2DDD2', sig: '#EB4A2A', soft: '#F4C3B4' };
const LW = 7, TAU = Math.PI * 2;

// ---------------------------------------------------------------- timing helpers
// time (scene-local s) of the n-th spoken word in this scene that starts with `key`
function wt(c, key, n = 1, dflt = null) {
  const t0 = c.t - c.lt, k = key.toLowerCase(); let i = 0;
  for (const w of c.K.WORDS) {
    if (w.t0 < t0 - .05 || w.t0 >= t0 + c.d) continue;
    if (w.text.toLowerCase().replace(/[^a-z0-9'\-]/g, '').startsWith(k) && ++i === n) return w.t0 - t0;
  }
  return dflt ?? c.d * .5;
}
const up = (c, a, len = .35) => c.K.eo(c.K.seg(c.lt, a, a + len));             // 0 → 1 from time a
const pop = (c, a, len = .45) => c.K.back(c.K.seg(c.lt, a, a + len), 1.8);
const win = (c, a, b, f = .3) => Math.min(up(c, a, f), 1 - c.K.seg(c.lt, b - f, b)); // visible inside [a, b]

// ---------------------------------------------------------------- text (always through K.block / K.text so QA sees it)
function T(g, c, id, str, box, st, a, extra = {}) {
  if (a <= .04 || !str) return null;
  g.save(); g.globalAlpha *= a; const r = c.K.block(g, id, str, box, { ...st, ...extra, alpha: a }); g.restore(); return r;
}

// ---------------------------------------------------------------- drawing primitives
function ln(g, pts, col = C.ink, w = LW, dash = null) {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
  g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function card(g, x, y, w, h, a = 1, o = {}) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  g.fillStyle = C.tint; g.fillRect(x + 10, y + 12, w, h);                   // flat offset shadow (paper on paper)
  g.fillStyle = o.fill || '#FBF9F4'; g.fillRect(x, y, w, h);
  g.strokeStyle = o.stroke || C.ink; g.lineWidth = o.lw || 5; g.strokeRect(x, y, w, h); g.restore();
}
// a red rubber stamp, rotated; the text box is registered by hand for the layout check
function stamp(g, c, id, str, x, y, a, o = {}) {
  if (a <= .04) return; const size = o.size || 40, rot = o.rot ?? -.12, sc = o.scale ?? 1;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha *= a;
  c.K.font(g, size, { family: 'Jost', weight: 600, ls: .08 }); const w = g.measureText(str).width + 40, h = size * 1.5;
  g.strokeStyle = C.sig; g.lineWidth = 6; g.strokeRect(-w / 2, -h / 2, w, h); g.lineWidth = 2; g.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14);
  g.fillStyle = C.sig; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, 0, 2); g.restore();
  const hw = (w / 2) * sc * Math.cos(rot) + (h / 2) * sc * Math.abs(Math.sin(rot)), hh = (h / 2) * sc * Math.cos(rot) + (w / 2) * sc * Math.abs(Math.sin(rot));
  if (a > .05) c.K.reg(id, str, { x0: x - hw, y0: y - hh * .6, x1: x + hw, y1: y + hh * .6 });
}
function ground(g, y, u = 1, x0 = 120, x1 = 960) { if (u <= 0) return; ln(g, [[x0 + (x1 - x0) * (1 - u) / 2, y], [x1 - (x1 - x0) * (1 - u) / 2, y]], C.tint, 3); }

// ---------------------------------------------------------------- the stick figure (kit look: one line weight, quadratic limbs, round head)
// (x, y) ground point, S height. o: dir, bend (torso lean, + = toward dir), aL / aR (arm angle from straight down, screen space,
// + = to the right), sit (seated on the ground, legs toward dir), walk (stride phase speed), lie, head fill, jitter
function fig(g, c, x, y, S, col, seed, o = {}, appear = 1) {
  if (!(appear > .02)) return null;
  const { K, t } = c, sc = K.back(K.clamp(appear), 1.8), dir = o.dir || 1, br = Math.sin(t * 2.1 + seed) * .012;
  const sway = (K.vnoise(t * .7, seed) - .5) * .05, jit = o.jitter ? Math.sin(t * 47 + seed) * o.jitter : 0;
  g.save(); g.translate(x + jit, y); g.scale(sc, sc);
  if (o.lie) { g.rotate(-dir * Math.PI / 2); }
  g.lineWidth = LW * (S / 300) ** .4 / sc; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col;
  const hipH = o.sit ? S * .1 : S * .44, sp = S * .32, hr = S * .1, bend = (o.bend || 0) * dir + sway;
  const hip = [0, -hipH], neck = [hip[0] + Math.sin(bend) * sp, hip[1] - Math.cos(bend) * sp * (1 + br)];
  if (o.sit) {               // knees up toward dir, feet on the ground
    for (const s of [0, 1]) { const kx = dir * S * (.2 + s * .03), ky = -S * (o.knees ?? .22); g.beginPath(); g.moveTo(...hip); g.lineTo(kx, ky); g.quadraticCurveTo(kx + dir * S * .06, ky * .4, kx + dir * S * .1, 0); g.stroke(); }
  } else {
    const ph = o.walk ? t * o.walk + seed : 0, st = o.walk ? .14 : .1;
    for (const s of [-1, 1]) { const fx = (o.walk ? Math.sin(ph) * s * S * .14 : s * S * st); g.beginPath(); g.moveTo(...hip); g.quadraticCurveTo(fx * .6, -hipH * .5, fx, 0); g.stroke(); }
  }
  g.beginPath(); g.moveTo(...hip); g.quadraticCurveTo((hip[0] + neck[0]) / 2 - Math.sin(bend) * 8, (hip[1] + neck[1]) / 2, ...neck); g.stroke();
  const sh = [neck[0], neck[1] + S * .05], L = S * .3, hands = [];
  for (const [s, a0] of [[-1, o.aL ?? -.35], [1, o.aR ?? .35]]) {
    const a = a0 + Math.sin(t * 1.7 + seed + s) * .05 + (s > 0 && o.wave ? Math.sin(t * 9) * .35 : 0);
    const hx = sh[0] + Math.sin(a) * L, hy = sh[1] + Math.cos(a) * L, ex = (sh[0] + hx) / 2 + s * S * .035, ey = (sh[1] + hy) / 2 + S * .02;
    g.beginPath(); g.moveTo(...sh); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke(); hands.push([hx, hy]);
  }
  const head = [neck[0] + Math.sin(bend) * hr * 1.15 + dir * (o.look || 0) * hr * .3, neck[1] - Math.cos(bend) * hr * 1.15];
  g.fillStyle = o.fill ? col : C.paper; g.beginPath(); g.arc(head[0], head[1], hr, 0, TAU); g.fill(); g.stroke();
  if (o.badge) {           // a small cross on the chest: a health worker
    const bx = (sh[0] + hip[0]) / 2, by = (sh[1] + hip[1]) / 2; g.fillStyle = C.paper; g.fillRect(bx - S * .06, by - S * .06, S * .12, S * .12);
    g.strokeStyle = C.sig; g.lineWidth = LW * .55; g.beginPath(); g.moveTo(bx - S * .035, by); g.lineTo(bx + S * .035, by); g.moveTo(bx, by - S * .035); g.lineTo(bx, by + S * .035); g.stroke();
  }
  const m = g.getTransform(); g.restore();
  const P = ([px, py]) => [m.a * px + m.c * py + m.e, m.b * px + m.d * py + m.f];
  return { hands: hands.map(P), head: P(head) };
}
function link(g, a, b, u, col = C.ink) {
  if (!a || !b || u <= 0) return; const L = (p, q) => p + (q - p) * u, mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + 18;
  g.save(); g.strokeStyle = col; g.lineWidth = LW * .8; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(L(a[0], mx), L(a[1], my), L(a[0], b[0]), L(a[1], b[1])); g.stroke(); g.restore();
}

// ---------------------------------------------------------------- props
function cloud(g, c, x, y, r, a, dark = 1) {         // a scribbled grey cloud with rain: the weight of depression
  if (a <= 0) return; const { K, t } = c; g.save(); g.globalAlpha *= a; g.strokeStyle = K.mix(C.mute, C.ink, dark * .6); g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); for (let k = 0; k <= 160; k++) { const u = k / 160, an = u * TAU * 5 + t * 1.3, rr = .55 + .45 * Math.sin(u * TAU * 3 + t * .7);
    const px = x + Math.cos(an) * r * rr + Math.sin(u * 40 + t) * 8, py = y + Math.sin(an) * r * .45 * rr; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  g.strokeStyle = C.mute; g.lineWidth = 3;
  for (let k = 0; k < 9; k++) { const u = (t * .9 + K.hash(k, 7)) % 1, rx = x + (K.hash(k, 3) - .5) * r * 1.6, ry = y + r * .4 + u * r * 1.5;
    g.globalAlpha = a * (1 - u) * .8; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 6, ry + 26); g.stroke(); }
  g.restore();
}
function book(g, x, y, w, h, a, o = {}) {           // an open book seen from the front
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y);
  g.fillStyle = '#FBF9F4'; g.strokeStyle = C.ink; g.lineWidth = 5; g.lineJoin = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -h * .42); g.quadraticCurveTo(s * w * .25, -h * .52, s * w * .5, -h * .45); g.lineTo(s * w * .5, h * .45); g.quadraticCurveTo(s * w * .25, h * .38, 0, h * .48); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = C.mute; g.lineWidth = 3;
  for (const s of [-1, 1]) for (let k = 0; k < (o.lines ?? 5); k++) { const yy = -h * .28 + k * h * .13; g.beginPath(); g.moveTo(s * w * .08, yy); g.lineTo(s * w * .42, yy); g.stroke(); }
  g.restore();
}
function sajadah(g, x, y, s, col = C.ink) { g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round';
  g.strokeRect(-s * .32, -s * .5, s * .64, s); g.beginPath(); g.moveTo(-s * .2, -s * .1); g.lineTo(-s * .2, -s * .28); g.quadraticCurveTo(0, -s * .5, s * .2, -s * .28); g.lineTo(s * .2, -s * .1); g.stroke();
  for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * s * .12, s * .5); g.lineTo(k * s * .12, s * .6); g.stroke(); } g.restore(); }
function bag(g, x, y, s, col = C.ink, fill = '#FBF9F4') { g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = fill; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-s * .18, -s * .3); g.quadraticCurveTo(-s * .55, s * .1, -s * .35, s * .42); g.lineTo(s * .35, s * .42); g.quadraticCurveTo(s * .55, s * .1, s * .18, -s * .3); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-s * .2, -s * .3); g.lineTo(-s * .1, -s * .45); g.moveTo(s * .2, -s * .3); g.lineTo(s * .1, -s * .45); g.stroke(); g.restore(); }
// a balance; tilt -1..1, pans hang; returns the two pan centres
function scale(g, x, y, s, tilt = 0, col = C.ink) {
  g.save(); g.strokeStyle = col; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + s * .9); g.moveTo(x - s * .25, y + s * .9); g.lineTo(x + s * .25, y + s * .9); g.stroke();
  const an = tilt * .25, dx = Math.cos(an) * s * .6, dy = Math.sin(an) * s * .6, pans = [];
  g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill();
  for (const [px, py] of [[x - dx, y - dy], [x + dx, y + dy]]) {
    const pb = py + s * .42; g.beginPath(); g.moveTo(px, py); g.lineTo(px - s * .2, pb); g.moveTo(px, py); g.lineTo(px + s * .2, pb); g.stroke();
    g.beginPath(); g.moveTo(px - s * .26, pb); g.quadraticCurveTo(px, pb + s * .14, px + s * .26, pb); g.stroke(); pans.push([px, pb]);
  }
  g.restore(); return pans;
}
function heart(g, x, y, s, col = C.sig) { g.save(); g.translate(x, y); g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, s * .38); g.bezierCurveTo(-s * .6, -s * .05, -s * .32, -s * .5, 0, -s * .18); g.bezierCurveTo(s * .32, -s * .5, s * .6, -s * .05, 0, s * .38); g.stroke(); g.restore(); }
function rays(g, x, y, r, u, t, col = C.sig) { if (u <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.arc(x, y, r * .6 * u, 0, TAU); g.stroke();
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .15; g.beginPath(); g.moveTo(x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85); g.lineTo(x + Math.cos(a) * r * (.85 + .4 * u), y + Math.sin(a) * r * (.85 + .4 * u)); g.stroke(); }
  g.restore(); }
function check(g, x, y, s, u, col = C.sig) { if (u <= 0) return; ln(g, [[x - s * .4, y], [x - s * .4 + s * .3 * Math.min(1, u * 2), y + s * .3 * Math.min(1, u * 2)]], col, 8);
  if (u > .5) ln(g, [[x - s * .1, y + s * .3], [x - s * .1 + s * .6 * (u - .5) * 2, y + s * .3 - s * .7 * (u - .5) * 2]], col, 8); }
function cross(g, x, y, s, u, col = C.sig) { if (u <= 0) return; const k = Math.min(1, u * 2); ln(g, [[x - s, y - s], [x - s + 2 * s * k, y - s + 2 * s * k]], col, 9);
  if (u > .5) { const k2 = (u - .5) * 2; ln(g, [[x + s, y - s], [x + s - 2 * s * k2, y - s + 2 * s * k2]], col, 9); } }
function underline(g, x0, x1, y, u, col = C.sig, w = 7) { if (u <= 0) return; ln(g, [[x0, y], [x0 + (x1 - x0) * u, y + 3]], col, w); }

// ---------------------------------------------------------------- the scenes
const X0 = 84, X1 = 960, WD = 876, CX = 540;

function hook(g, c) {
  const { K, t } = c, th = c.theme; g.globalAlpha = 1;                              // frame 0 is the thumbnail: no fade-in
  T(g, c, 'eb', 'Menjawab satu pertanyaan', { x: X0, y: 222, w: WD, h: 44 }, th.label, 1, { color: C.sig });
  const r1 = T(g, c, 't1', "AL-QUR'AN", { x: X0, y: 268, w: WD, h: 150 }, th.title, 1, { size: 150, min: 90, upper: true, valign: 'bottom' });
  const r2 = T(g, c, 't2', 'BOHONG?', { x: X0, y: 418, w: WD, h: 150 }, th.title, 1, { size: 150, min: 90, color: C.sig, valign: 'top' });
  if (r2) { const wob = Math.sin(t * 3) * 3; underline(g, r2.x0, r2.x1, r2.y1 + 14 + wob, 1, C.ink, 8); }
  T(g, c, 'sub', 'Kalau Allah tak membebani di luar kemampuan…', { x: X0, y: 608, w: WD, h: 120 }, th.body, 1, { size: 50, color: '#5d594f' });
  // the scene: a book that says "sesuai kemampuan", and someone sitting under a grey cloud
  const gy = 1205, dk = up(c, wt(c, 'depresi'), .8);
  ground(g, gy + 4, 1);
  book(g, 290, 1010, 300, 210, 1);
  T(g, c, 'ref', 'QS 2:286', { x: 190, y: 1135, w: 200, h: 40 }, th.label, 1, { size: 28, align: 'center', color: C.ink });
  const q = 1 + .35 * pop(c, wt(c, 'keliru'), .5) - .35 * K.seg(c.lt, wt(c, 'keliru') + .6, wt(c, 'keliru') + 1.2);
  const qy = 860 + Math.sin(t * 2.2) * 8;
  g.save(); g.translate(455, qy); g.rotate(Math.sin(t * 1.4) * .08); g.scale(q, q); K.font(g, 190, { family: 'Jost', weight: 600 });
  g.fillStyle = C.sig; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 0); g.restore();
  K.reg('q', '?', { x0: 455 - 60 * q, y0: qy - 90 * q, x1: 455 + 60 * q, y1: qy + 90 * q });
  cloud(g, c, 735, 815, 120 + 30 * dk, 1, .4 + .6 * dk);
  fig(g, c, 700, gy, 330, C.sig, 2, { sit: true, dir: 1, bend: .55 + .1 * dk, aL: .55, aR: .95, knees: .26 }, 1);
}

function konteks(g, c) {
  const { K, t, lt } = c, th = c.theme;
  const tJadi = wt(c, 'jadi'), tShalat = wt(c, 'shalat'), tNafkah = wt(c, 'nafkah'), tWus = wt(c, "wus'aha", 1, c.d - 4);
  // the verse stays on top through the first phase
  const aV = 1 - K.seg(lt, tJadi - .3, tJadi);
  T(g, c, 'ar', 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا', { x: X0, y: 232, w: WD, h: 150 }, th.arabic, aV * up(c, .1, .6), { size: 86, min: 50, lh: 1.6, align: 'center', valign: 'middle' });
  T(g, c, 'arref', 'QS. Al-Baqarah: 286', { x: X0, y: 392, w: WD, h: 44 }, th.label, aV * up(c, 1.3), { align: 'center', color: C.sig });
  // phase 1: ayat 284 → the companions feel the weight → 286 comes down and lifts it
  const a1 = aV;
  if (a1 > 0) {
    const tDua = wt(c, 'dua', 2), tBerat = wt(c, 'berat'), tTurun = wt(c, 'turunlah');
    card(g, 110, 480, 420, 170, a1 * up(c, tDua));
    T(g, c, 'c284', 'QS. 2:284', { x: 135, y: 498, w: 370, h: 40 }, th.label, a1 * up(c, tDua), { color: C.sig });
    T(g, c, 'c284b', 'Dihisab, sampai isi hati', { x: 135, y: 545, w: 370, h: 90 }, th.body, a1 * up(c, wt(c, 'menghisab')), { size: 42 });
    heart(g, 470, 610, 60, C.sig);
    const lift = up(c, tTurun, .9), weight = up(c, tBerat - .4, .5) * (1 - lift);
    const gy = 1200, xs = [600, 740, 880], bend = .45 * weight;
    xs.forEach((x, k) => fig(g, c, x, gy, 270, C.ink, 10 + k, { bend, dir: -1, aL: -.4 - 1.5 * lift, aR: .4 + 1.5 * lift, look: 1 }, a1 * pop(c, wt(c, 'para') + k * .12)));
    // the weight: a dark slab pressing on their heads, rising away when the verse comes
    if (weight > .02 || (lift > 0 && lift < 1)) {
      const sy = 860 - 10 * weight - 400 * lift; g.save(); g.globalAlpha *= a1 * Math.max(weight, 1 - lift) ;
      g.fillStyle = C.ink; g.fillRect(540, sy, 400, 70); T(g, c, 'berat', 'BERAT', { x: 560, y: sy + 10, w: 360, h: 50 }, th.label, 1, { color: C.paper, align: 'center', valign: 'middle' }); g.restore();
    }
    card(g, 110, 700, 420, 170, a1 * up(c, tTurun));
    T(g, c, 'c286', 'QS. 2:286', { x: 135, y: 718, w: 370, h: 40 }, th.label, a1 * up(c, tTurun), { color: C.sig });
    T(g, c, 'c286b', 'Sesuai kemampuan', { x: 135, y: 765, w: 370, h: 80 }, th.body, a1 * up(c, tTurun + .3), { size: 44 });
    if (lift > 0) rays(g, 320, 960, 70, lift, t);
  }
  // phase 2: TAKLIF = what Allah asks + what we answer for, in all of life
  const a2 = win(c, tJadi, tShalat);
  if (a2 > 0) {
    T(g, c, 'tk', 'TAKLIF', { x: X0, y: 250, w: WD, h: 170 }, th.title, a2 * pop(c, wt(c, 'taklif')), { size: 170, min: 90, color: C.sig });
    T(g, c, 'tk1', '= tuntutan Allah', { x: X0, y: 440, w: WD, h: 70 }, th.body, a2 * up(c, wt(c, 'tuntutan')), { size: 54 });
    T(g, c, 'tk2', '+ pertanggungjawaban kita', { x: X0, y: 515, w: WD, h: 70 }, th.body, a2 * up(c, wt(c, 'pertanggungjawaban')), { size: 54 });
    const tS = wt(c, 'seluruh'), names = ['IBADAH', 'NAFKAH', 'AMANAH', 'HATI'];
    T(g, c, 'all', 'dalam seluruh hidup', { x: X0, y: 650, w: WD, h: 60 }, th.label, a2 * up(c, tS), { size: 40, align: 'center', color: C.ink });
    names.forEach((n, k) => {
      const x = 192 + k * 232, y = 900, ap = a2 * pop(c, tS + .2 + k * .3); if (ap <= 0) return;
      g.save(); g.globalAlpha *= Math.min(1, ap); g.translate(x, y); g.scale(Math.max(0, ap), Math.max(0, ap)); g.translate(-x, -y);
      g.strokeStyle = k === 0 ? C.ink : C.ink; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 95, 0, TAU); g.stroke();
      if (k === 0) sajadah(g, x, y, 110); else if (k === 1) bag(g, x, y + 5, 120); else if (k === 2) scale(g, x, y - 45, 110, Math.sin(t * 1.5) * .3); else heart(g, x, y + 5, 110);
      g.restore();
      T(g, c, 'ic' + k, n, { x: x - 110, y: 1010, w: 220, h: 50 }, th.label, a2 * up(c, tS + .3 + k * .3), { size: 32, align: 'center', color: k === 0 ? C.mute : C.ink });
    });
    // "bukan hanya ibadah": the other three get a red ring
    const bh = up(c, wt(c, 'bukan'), .5);
    for (let k = 1; k < 4; k++) { if (bh <= 0) break; g.save(); g.globalAlpha *= a2; g.strokeStyle = C.sig; g.lineWidth = 6; g.beginPath(); g.arc(192 + k * 232, 900, 104, -Math.PI / 2, -Math.PI / 2 + TAU * bh); g.stroke(); g.restore(); }
    ground(g, 1204, a2);
  }
  // phase 3: prayer within ability — standing, can't, sits
  const a3 = win(c, tShalat, tNafkah);
  if (a3 > 0) {
    T(g, c, 'sh', 'SHALAT', { x: X0, y: 250, w: WD, h: 140 }, th.title, a3 * up(c, tShalat), { size: 130 });
    T(g, c, 'sh2', 'sesuai kemampuan', { x: X0, y: 395, w: WD, h: 70 }, th.body, a3 * up(c, tShalat + .3), { size: 56, color: C.sig });
    const tK = wt(c, 'kuat'), tD = wt(c, 'duduk'), gy = 1180, shake = K.seg(lt, tK, tK + .6) * (1 - K.seg(lt, tD, tD + .3));
    ln(g, [[230, gy], [430, gy]], C.tint, 10); ln(g, [[630, gy], [830, gy]], C.tint, 10);
    fig(g, c, 330, gy, 330, K.mix(C.ink, C.mute, K.seg(lt, tK, tD)), 21, { aL: .45, aR: -.45, jitter: 6 * shake, bend: .08 * shake }, a3 * pop(c, tShalat + .1));
    T(g, c, 'l1', 'BERDIRI', { x: 230, y: 1200, w: 200, h: 44 }, th.label, a3 * up(c, wt(c, 'berdiri')), { size: 30, align: 'center' });
    cross(g, 330, 770, 34, a3 * up(c, tK + .3, .5));
    const ar = up(c, tD - .4, .4); if (ar > 0) { ln(g, [[460, 1000], [460 + 120 * ar, 1000]], C.sig, 7); if (ar > .9) ln(g, [[565, 985], [582, 1000], [565, 1015]], C.sig, 7); }
    fig(g, c, 690, gy, 330, C.sig, 22, { sit: true, aL: .5, aR: 1.1, bend: .05 }, a3 * pop(c, tD));
    T(g, c, 'l2', 'DUDUK', { x: 630, y: 1200, w: 200, h: 44 }, th.label, a3 * up(c, tD), { size: 30, align: 'center', color: C.sig });
    check(g, 760, 780, 70, a3 * up(c, tD + .3, .5));
  }
  // phase 4: provision within ability (QS. Ath-Thalaq 7) — the bag grows and shrinks, it is handed over all the same
  const a4 = win(c, tNafkah, tWus);
  if (a4 > 0) {
    T(g, c, 'nf', 'NAFKAH', { x: X0, y: 250, w: WD, h: 140 }, th.title, a4 * up(c, tNafkah), { size: 130 });
    T(g, c, 'nf2', 'sesuai kemampuan', { x: X0, y: 395, w: WD, h: 70 }, th.body, a4 * up(c, tNafkah + .3), { size: 56, color: C.sig });
    T(g, c, 'nfr', 'QS. Ath-Thalaq: 7', { x: X0, y: 480, w: WD, h: 44 }, th.label, a4 * up(c, wt(c, 'allah', 1)), { color: C.ink });
    const gy = 1190, give = K.eio(K.seg(lt, wt(c, 'melainkan'), wt(c, 'kepadanya') + .3)), size = 70 + 40 * (.5 + .5 * Math.sin(lt * 1.9));
    const h = fig(g, c, 330, gy, 340, C.ink, 31, { aL: -.3, aR: 1.25 - .2 * give, dir: 1 }, a4 * pop(c, tNafkah + .1));
    fig(g, c, 700, gy, 220, C.ink, 32, { dir: -1, aL: -1.2 * give, aR: .3, look: 1 }, a4 * pop(c, tNafkah + .3));
    fig(g, c, 830, gy, 170, C.ink, 33, { dir: -1, aL: -.9 * give, aR: .3 }, a4 * pop(c, tNafkah + .45));
    if (h) { const bx = K.lerp(h.hands[1][0] + 40, 700, give), by = K.lerp(h.hands[1][1] + 10, 1010, give); g.save(); g.globalAlpha *= a4; bag(g, bx, by, size, C.ink, C.soft); g.restore(); }
    T(g, c, 'nfb', 'sesuai yang Allah berikan', { x: X0, y: 640, w: WD, h: 60 }, th.label, a4 * up(c, wt(c, 'berikan')), { size: 38, align: 'center', color: C.sig });
    ground(g, gy + 4, a4);
  }
  // phase 5: wus'aha = the capacity one can bear — a load inside the dashed outline of what the person can hold
  const a5 = up(c, tWus - .1);
  if (a5 > 0) {
    T(g, c, 'wu', "WUS'AHA", { x: X0, y: 250, w: WD, h: 160 }, th.title, a5 * pop(c, tWus), { size: 150, color: C.sig });
    T(g, c, 'wu2', '= kemampuan yang sanggup ditanggung', { x: X0, y: 425, w: WD, h: 130 }, th.body, a5 * up(c, wt(c, 'kemampuan', 3)), { size: 56 });
    const gy = 1190, hold = up(c, wt(c, 'sanggup'), .6), f = fig(g, c, 540, gy, 330, C.ink, 41, { aL: -2.75 + .2 * (1 - hold), aR: 2.75 - .2 * (1 - hold) }, a5 * pop(c, tWus + .3));
    if (f) { const hx = (f.hands[0][0] + f.hands[1][0]) / 2, hy = Math.min(f.hands[0][1], f.hands[1][1]);
      g.save(); g.globalAlpha *= a5; g.setLineDash([14, 12]); g.strokeStyle = C.sig; g.lineWidth = 4; g.strokeRect(hx - 150, hy - 230, 300, 230); g.setLineDash([]);
      g.fillStyle = C.soft; g.fillRect(hx - 95, hy - 130 * (.4 + .6 * hold), 190, 130 * (.4 + .6 * hold)); g.strokeStyle = C.ink; g.lineWidth = 5; g.strokeRect(hx - 95, hy - 130 * (.4 + .6 * hold), 190, 130 * (.4 + .6 * hold)); g.restore();
      T(g, c, 'cap', 'kapasitas', { x: hx - 150, y: hy - 286, w: 300, h: 44 }, th.label, a5 * up(c, wt(c, 'sanggup')), { size: 30, align: 'center', color: C.sig }); }
    ground(g, gy + 4, a5);
  }
}

function sakit(g, c) {
  const { K, t, lt } = c, th = c.theme;
  T(g, c, 'tt', 'SAKIT ≠ DOSA', { x: X0, y: 240, w: WD, h: 140 }, th.title, up(c, 0, .4), { size: 120 });
  const tDosa = wt(c, 'dosa', 1), tDim = wt(c, 'dimintai'), tNabi = wt(c, 'nabi');
  const items = [['SAKIT', wt(c, 'jatuh')], ['KEHILANGAN', wt(c, 'ditinggal')], ['DEPRESI', wt(c, 'mengalami')]];
  const shrink = K.eio(K.seg(lt, tNabi - .3, tNabi + .4));
  items.forEach(([n, ta], k) => {
    const drop = K.eo(K.seg(lt, ta, ta + .5)), x = 110 + k * 290, w = 250, h = K.lerp(250, 175, shrink), y = 420 - 200 * (1 - drop); if (drop <= 0) return;
    card(g, x, y, w, h, drop);
    g.save(); g.globalAlpha *= drop; const cx = x + w / 2, cy = y + K.lerp(h * .4, 92, shrink), s = K.lerp(1, .5, shrink);
    if (k === 0) {                                        // a thermometer
      g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.roundRect(cx - 14 * s, cy - 70 * s, 28 * s, 110 * s, 14 * s); g.stroke();
      g.fillStyle = C.sig; g.beginPath(); g.arc(cx, cy + 50 * s, 24 * s, 0, TAU); g.fill(); g.fillRect(cx - 6 * s, cy - 40 * s + 20 * s * Math.sin(t * 2), 12 * s, 90 * s);
    } else if (k === 1) {                                 // one figure and the dashed outline of who is gone
      fig(g, c, cx - 40 * s, cy + 75 * s, 140 * s, C.ink, 51, {}, 1); g.save(); g.setLineDash([8, 9]); g.globalAlpha *= .7; fig(g, c, cx + 40 * s, cy + 75 * s, 140 * s, C.mute, 52, {}, 1); g.restore();
    } else cloud(g, c, cx, cy - 10 * s, 70 * s, 1, .8);
    g.restore();
    T(g, c, 'card' + k, n, { x: x + 10, y: y + h - 58, w: w - 20, h: 44 }, th.label, drop, { size: 30, align: 'center', color: C.ink });
    stamp(g, c, 'st' + k, 'BUKAN DOSA', x + w / 2, y + K.lerp(h * .42, 34, shrink), up(c, tDosa + k * .18, .2), { size: K.lerp(30, 24, shrink), rot: -.16 + k * .08, scale: 1 + .5 * (1 - up(c, tDosa + k * .18, .25)) });
  });
  // "penghapus dosanya": a page of dark marks being wiped clean
  const aP = win(c, tNabi, tDim);
  if (aP > 0) {
    T(g, c, 'hd', 'Sakit & kesusahan menghapus dosa', { x: X0, y: 620, w: WD, h: 60 }, th.label, aP * up(c, wt(c, 'sakit', 2)), { size: 36, color: C.sig });
    T(g, c, 'hdr', 'HR. Bukhari 5641 · Muslim 2573', { x: X0, y: 690, w: WD, h: 40 }, th.label, aP * up(c, wt(c, 'sakit', 2) + .3), { size: 28 });
    card(g, 200, 770, 680, 400, aP);
    const tE = wt(c, 'penghapus'), wipe = K.eio(K.seg(lt, tE - .3, tE + 1.4));
    g.save(); g.globalAlpha *= aP;
    for (let k = 0; k < 16; k++) { const x = 250 + K.hash(k, 1) * 580, y = 810 + K.hash(k, 2) * 320, gone = K.seg(wipe, (x - 250) / 580 - .05, (x - 250) / 580 + .1);
      g.globalAlpha = aP * (1 - gone) * .85; g.fillStyle = C.ink; g.beginPath(); g.ellipse(x, y, 16 + K.hash(k, 3) * 22, 10 + K.hash(k, 4) * 12, K.hash(k, 5) * 3, 0, TAU); g.fill(); }
    g.globalAlpha = aP; if (wipe > 0 && wipe < 1) { const ex = 250 + 600 * wipe; g.fillStyle = C.soft; g.strokeStyle = C.sig; g.lineWidth = 5; g.beginPath(); g.roundRect(ex - 35, 790, 70, 360, 20); g.fill(); g.stroke(); }
    g.restore();
  }
  // the scale: what is weighed is our choices and actions, within what we can still do
  const aS = up(c, tDim - .1);
  if (aS > 0) {
    T(g, c, 'yd', 'yang dimintai pertanggungjawaban:', { x: X0, y: 620, w: WD, h: 60 }, th.label, aS, { size: 36, color: C.ink });
    const tilt = Math.sin(lt * 1.3) * .25 * (1 - up(c, wt(c, 'sebatas'), 1)), pans = scale(g, 540, 760, 400, tilt);
    const pA = up(c, wt(c, 'pilihan')), tA = up(c, wt(c, 'tindakan'));
    T(g, c, 'pp', 'PILIHAN', { x: pans[0][0] - 130, y: pans[0][1] + 34 - 30 * (1 - pA), w: 260, h: 50 }, th.label, aS * pA, { size: 34, align: 'center', color: C.sig });
    T(g, c, 'pt', 'TINDAKAN', { x: pans[1][0] - 130, y: pans[1][1] + 34 - 30 * (1 - tA), w: 260, h: 50 }, th.label, aS * tA, { size: 34, align: 'center', color: C.sig });
    T(g, c, 'sb', 'sebatas kemampuan yang masih ada', { x: X0, y: 1185, w: WD, h: 56 }, th.body, aS * up(c, wt(c, 'sebatas')), { size: 44, align: 'center' });
  }
}

function guru(g, c) {
  const { K, t, lt } = c, th = c.theme;
  const tAllah = wt(c, 'allah'), fade = 1 - .75 * K.seg(lt, tAllah - .3, tAllah + .2), gone = 1 - K.seg(lt, tAllah - .3, tAllah);
  T(g, c, 'tt', 'GURU YANG ADIL', { x: X0, y: 240, w: WD, h: 120 }, th.title, up(c, 0, .4) * gone, { size: 100 });
  // the classroom
  g.save(); g.globalAlpha *= fade;
  card(g, 560, 390, 380, 210, gone, { fill: '#2f3a33', stroke: C.ink });
  T(g, c, 'board', 'UJIAN', { x: 580, y: 440, w: 340, h: 100 }, th.title, gone, { size: 80, color: C.paper, align: 'center', valign: 'middle' });
  const gy = 1150, tDemam = wt(c, 'demam'), sick = up(c, tDemam, .5);
  fig(g, c, 230, gy, 330, C.ink, 61, { dir: 1, aL: -.3, aR: 1.3, look: 1 }, pop(c, .1));
  const papers = up(c, wt(c, 'menilainya') - .3);
  for (const [x, red] of [[560, 0], [820, 1]]) {
    ln(g, [[x - 110, gy - 120], [x + 110, gy - 120]], C.ink, 6); ln(g, [[x - 90, gy - 120], [x - 90, gy]], C.ink, 5); ln(g, [[x + 90, gy - 120], [x + 90, gy]], C.ink, 5);
    fig(g, c, x - 20, gy - 10, 270, red ? C.sig : C.ink, 62 + red, { sit: true, dir: 1, aL: .7, aR: 1.25, bend: red ? .25 * sick : .1, jitter: red ? 3.5 * sick : 0 }, pop(c, .25 + red * .15));
  }
  // fever: sweat drops and a thermometer over the red student, the pencil falls
  if (sick > 0) { g.save(); g.globalAlpha *= sick * gone;
    for (let k = 0; k < 3; k++) { const u = (lt * .8 + k / 3) % 1; g.fillStyle = '#6fa8dc'; g.globalAlpha = sick * gone * (1 - u); g.beginPath(); g.arc(860 + k * 22, 830 + u * 60, 7, 0, TAU); g.fill(); }
    g.restore(); }
  const tP = wt(c, 'ujian'), fall = K.ei(K.seg(lt, tP, tP + .7)), pr = fall * 2.6;
  g.save(); g.globalAlpha *= gone; g.translate(870 + 40 * fall, 1015 + 125 * fall); g.rotate(-.5 + pr); g.fillStyle = '#e7b84a'; g.fillRect(-6, -40, 12, 80); g.fillStyle = C.ink; g.beginPath(); g.moveTo(-6, 40); g.lineTo(0, 54); g.lineTo(6, 40); g.fill(); g.restore();
  // two exam papers: a zero that the fair teacher does not give
  if (papers > 0) for (const [x, red] of [[560, 0], [820, 1]]) {
    card(g, x - 95, 650, 190, 230, papers * gone);
    if (!red) { T(g, c, 'pa', 'A', { x: x - 80, y: 690, w: 160, h: 140 }, th.title, papers * gone, { size: 120, align: 'center', valign: 'middle', color: C.ink }); }
    else {
      const z = up(c, wt(c, 'sama')), zx = up(c, wt(c, 'sehat'), .5);
      T(g, c, 'pz', '0', { x: x - 80, y: 690, w: 160, h: 140 }, th.title, papers * gone * z, { size: 120, align: 'center', valign: 'middle', color: C.mute });
      cross(g, x, 760, 55, zx * gone);
      stamp(g, c, 'stp', 'SESUAI KONDISI', x - 40, 820, gone * up(c, wt(c, 'memperhitungkan'), .2), { size: 30, rot: -.2, scale: 1 + .6 * (1 - up(c, wt(c, 'memperhitungkan'), .25)) });
    }
  }
  ground(g, gy + 4, 1);
  g.restore();
  // "Allah jauh lebih adil, dan jauh lebih tahu isi hati": a large light above the room
  const aL = up(c, tAllah, .6);
  if (aL > 0) {
    rays(g, 540, 470, 110, aL, t);
    T(g, c, 'adil', 'JAUH LEBIH ADIL', { x: X0, y: 640, w: WD, h: 70 }, th.title, up(c, wt(c, 'adil', 2)), { size: 66, align: 'center', color: C.sig });
    T(g, c, 'tahu', 'JAUH LEBIH TAHU ISI HATI', { x: X0, y: 720, w: WD, h: 70 }, th.title, up(c, wt(c, 'tahu')), { size: 60, align: 'center' });
  }
}

function depresi(g, c) {
  const { K, t, lt } = c, th = c.theme;
  const tObat = wt(c, 'diobati'), tBer = wt(c, 'berobatlah'), heal = K.eio(K.seg(lt, tObat, tObat + 1.6));
  T(g, c, 'tt', 'DEPRESI', { x: X0, y: 240, w: WD, h: 130 }, th.title, up(c, 0, .4), { size: 124, color: C.sig });
  T(g, c, 'n1', '≠ sekadar sedih', { x: X0, y: 380, w: 430, h: 60 }, th.body, up(c, wt(c, 'sedih')) * (1 - K.seg(lt, wt(c, 'gangguan') - .3, wt(c, 'gangguan'))), { size: 46 });
  T(g, c, 'n2', '≠ kurang iman', { x: 520, y: 380, w: 440, h: 60 }, th.body, up(c, wt(c, 'kurang')) * (1 - K.seg(lt, wt(c, 'gangguan') - .3, wt(c, 'gangguan'))), { size: 46 });
  const aG = win(c, wt(c, 'gangguan'), tBer);
  T(g, c, 'gk', 'GANGGUAN KESEHATAN', { x: X0, y: 380, w: WD, h: 80 }, th.title, aG, { size: 70 });
  // what it touches: four lamps go grey on their words, and light again when it is treated
  const labs = [['PERASAAN', 'perasaan'], ['PIKIRAN', 'berpikir'], ['PERILAKU', 'perilaku'], ['FUNGSI HIDUP', 'sehari-hari']];
  const gy = 1190, heavy = up(c, wt(c, 'berat'), .6) * (1 - heal);
  const f = fig(g, c, 470 - 40 * heal, gy, 330, C.ink, 71, { walk: 1.8 * (1 - heavy * .8), bend: .35 * heavy, aL: -.35, aR: .35 + .9 * heal }, pop(c, .1));
  labs.forEach(([n, key], k) => {
    const x = 200 + k * 213, y = 650, on = up(c, .3 + k * .15), dim = up(c, wt(c, key), .5) * (1 - K.seg(lt, tObat + k * .3, tObat + .5 + k * .3));
    if (on <= 0) return;
    g.save(); g.globalAlpha *= on;
    if (f) { g.setLineDash([6, 10]); g.strokeStyle = C.tint; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 80); g.lineTo(f.head[0], f.head[1] - 40); g.stroke(); g.setLineDash([]); }
    g.fillStyle = K.mix(C.soft, C.tint, dim); g.strokeStyle = K.mix(C.sig, C.mute, dim); g.lineWidth = 6; g.beginPath(); g.arc(x, y, 72, 0, TAU); g.fill(); g.stroke();
    if (dim > .05) { g.strokeStyle = C.mute; g.lineWidth = 3; g.globalAlpha *= dim; g.beginPath(); for (let j = 0; j <= 40; j++) { const u = j / 40, an = u * TAU * 3 + t, r = 30 + 20 * Math.sin(u * 17); j ? g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r) : g.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.stroke(); }
    g.restore();
    T(g, c, 'lb' + k, n, { x: x - 106, y: y + 90, w: 212, h: 44 }, th.label, on, { size: 26, align: 'center', color: dim > .5 ? C.mute : C.ink });
  });
  // treatment: a health worker walks in and holds his hand
  const hw = up(c, tObat - .2, .8);
  if (hw > 0) { const h2 = fig(g, c, K.lerp(1060, 760, hw), gy, 320, C.ink, 72, { dir: -1, badge: true, walk: hw < 1 ? 2.5 : 0, aL: -.35 - .9 * heal, aR: .35 }, 1);
    if (f && h2) link(g, f.hands[1], h2.hands[0], heal); }
  const aB = up(c, tBer - .2);
  if (aB > 0) { card(g, X0, 380, WD, 130, aB, { stroke: C.sig });
    T(g, c, 'hb', '“Berobatlah, Allah menurunkan obatnya”', { x: X0 + 24, y: 392, w: WD - 48, h: 70 }, th.body, aB, { size: 44, align: 'center', valign: 'middle' });
    T(g, c, 'hbr', 'HR. Abu Dawud 3855', { x: X0 + 24, y: 462, w: WD - 48, h: 38 }, th.label, aB, { size: 26, align: 'center', color: C.sig }); }
}

function pena(g, c) {
  const { K, t, lt } = c, th = c.theme;
  const tTapi = wt(c, 'tapi'), tBun = wt(c, 'bunuh'), tNamun = wt(c, 'namun');
  // phase 1: the pen is lifted from the one who has lost his mind
  const a1 = win(c, 0, tTapi);
  if (a1 > 0) {
    T(g, c, 'tt', 'PENA DIANGKAT', { x: X0, y: 240, w: WD, h: 130 }, th.title, a1, { size: 116 });
    book(g, 540, 820, 560, 300, a1);
    const lift = K.eio(K.seg(lt, wt(c, 'diangkat'), wt(c, 'diangkat') + 1)), wr = (1 - lift) * Math.sin(lt * 9) * 14;
    g.save(); g.globalAlpha *= a1; g.translate(650 + wr, 790 - 200 * lift); g.rotate(.6 - .5 * lift);
    g.fillStyle = C.ink; g.fillRect(-10, -150, 20, 140); g.beginPath(); g.moveTo(-10, -10); g.lineTo(0, 20); g.lineTo(10, -10); g.fill(); g.fillStyle = C.sig; g.fillRect(-10, -150, 20, 26); g.restore();
    if (lift > .3) { g.save(); g.globalAlpha *= a1 * lift; g.strokeStyle = C.sig; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(560 + k * 40, 560 - 20 * k); g.lineTo(560 + k * 40, 500 - 20 * k); g.stroke(); } g.restore(); }
    T(g, c, 'ha', 'dari orang yang HILANG AKAL', { x: X0, y: 1010, w: WD, h: 60 }, th.body, a1 * up(c, wt(c, 'hilang')), { size: 48, align: 'center' });
    T(g, c, 'har', 'HR. Abu Dawud 4403', { x: X0, y: 1080, w: WD, h: 44 }, th.label, a1 * up(c, wt(c, 'hilang') + .4), { align: 'center', color: C.sig });
  }
  // phase 2: depression does not automatically remove the mind; how far one answers, only Allah knows
  const a2 = win(c, tTapi, tBun);
  if (a2 > 0) {
    T(g, c, 'd1', 'DEPRESI', { x: X0, y: 250, w: WD, h: 120 }, th.title, a2, { size: 110, color: C.sig });
    T(g, c, 'd2', '≠ otomatis hilang akal', { x: X0, y: 380, w: WD, h: 80 }, th.title, a2 * up(c, wt(c, 'otomatis')), { size: 70 });
    const aS = up(c, wt(c, 'seberapa'), .5);
    if (aS > 0) { g.save(); g.globalAlpha *= a2 * aS; scale(g, 540, 640, 360, Math.sin(lt * 2) * .5); g.restore();
      // a veil over the scale: we cannot see its reading
      g.save(); g.globalAlpha *= a2 * up(c, wt(c, 'allah'), .6) * .92; g.fillStyle = C.paper; g.strokeStyle = C.mute; g.lineWidth = 4; g.setLineDash([10, 10]); g.beginPath(); g.roundRect(250, 600, 580, 480, 40); g.fill(); g.stroke(); g.restore();
      T(g, c, 'qq', '?', { x: 440, y: 720, w: 200, h: 220 }, th.title, a2 * up(c, wt(c, 'allah'), .6), { size: 200, align: 'center', valign: 'middle', color: C.mute });
      T(g, c, 'at', 'HANYA ALLAH YANG TAHU', { x: X0, y: 1120, w: WD, h: 70 }, th.title, a2 * up(c, wt(c, 'allah')), { size: 62, align: 'center' }); }
  }
  // phase 3: suicide is forbidden; we do not pass verdicts, we pray
  const a3 = up(c, tBun - .15);
  if (a3 > 0) {
    T(g, c, 'b1', 'BUNUH DIRI DILARANG', { x: X0, y: 250, w: WD, h: 130 }, th.title, a3, { size: 96 });
    T(g, c, 'b2', 'QS. An-Nisa: 29', { x: X0, y: 392, w: WD, h: 44 }, th.label, a3 * up(c, wt(c, 'islam')), { color: C.sig });
    T(g, c, 'b3', 'untuk yang sudah pergi:', { x: X0, y: 470, w: WD, h: 60 }, th.body, up(c, tNamun), { size: 46 });
    const tV = wt(c, 'memvonis'), aV = up(c, tNamun + .5);
    if (aV > 0) { g.save(); g.globalAlpha *= aV; g.translate(540, 650); g.rotate(-.5 + .3 * Math.sin(Math.min(lt, tV) * 3));
      g.fillStyle = C.ink; g.fillRect(-90, -30, 180, 60); g.fillRect(-12, 30, 24, 130); g.restore(); cross(g, 540, 680, 110, up(c, tV, .5)); }
    T(g, c, 'v', 'TIDAK MEMVONIS', { x: X0, y: 830, w: WD, h: 60 }, th.label, up(c, tV), { size: 44, align: 'center', color: C.sig });
    const aD = up(c, wt(c, 'mendoakan') - .2, .5);
    [380, 540, 700].forEach((x, k) => fig(g, c, x, 1200, 230, C.ink, 80 + k, { aL: -2.55, aR: 2.55, look: 1 }, pop(c, wt(c, 'mendoakan') - .3 + k * .1)));
    T(g, c, 'md', 'KITA MENDOAKAN', { x: X0, y: 905, w: WD, h: 50 }, th.label, aD, { size: 40, align: 'center', color: C.ink });
    ground(g, 1204, a3);
  }
}

function janji(g, c) {
  const { K, t, lt } = c, th = c.theme;
  const tDan = wt(c, 'dan', 1), tQ = wt(c, "al-qur'an", 1, c.d - 5);
  const a1 = win(c, 0, tDan);
  if (a1 > 0) {
    T(g, c, 'k', 'JADI, KENAPA?', { x: X0, y: 240, w: WD, h: 110 }, th.title, a1, { size: 96, color: C.sig });
    const b1 = up(c, wt(c, 'bukan'));
    card(g, X0, 400, WD, 190, a1 * b1, { stroke: C.mute });
    T(g, c, 'j1', 'BUKAN JANJI', { x: X0 + 26, y: 418, w: WD - 52, h: 44 }, th.label, a1 * b1, { color: C.mute });
    T(g, c, 'j1b', 'tak seorang pun akan sakit atau remuk', { x: X0 + 26, y: 470, w: WD - 52, h: 100 }, th.body, a1 * b1, { size: 46, color: '#6d695f' });
    const b2 = up(c, wt(c, 'janji', 2));
    card(g, X0, 630, WD, 190, a1 * b2, { stroke: C.sig, lw: 7 });
    T(g, c, 'j2', 'TAPI JANJI KEADILAN', { x: X0 + 26, y: 648, w: WD - 52, h: 44 }, th.label, a1 * b2, { color: C.sig });
    T(g, c, 'j2b', 'tak dituntut di luar kemampuan', { x: X0 + 26, y: 700, w: WD - 120, h: 100 }, th.title, a1 * up(c, wt(c, 'menuntut')), { size: 54 });
    check(g, 895, 740, 70, a1 * up(c, wt(c, 'kemampuan'), .5));
    // a load inside the dashed outline of what the person can hold
    const gy = 1195, f = fig(g, c, 300, gy, 300, C.ink, 91, { aL: -2.75, aR: 2.75 }, a1 * pop(c, wt(c, 'janji', 2)));
    if (f) { const hx = (f.hands[0][0] + f.hands[1][0]) / 2, hy = Math.min(f.hands[0][1], f.hands[1][1]);
      g.save(); g.globalAlpha *= a1; g.setLineDash([14, 12]); g.strokeStyle = C.sig; g.lineWidth = 4; g.strokeRect(hx - 120, hy - 60 - 40, 240, 60 + 40); g.setLineDash([]);
      g.fillStyle = C.soft; g.fillRect(hx - 80, hy - 60, 160, 60); g.strokeStyle = C.ink; g.lineWidth = 5; g.strokeRect(hx - 80, hy - 60, 160, 60); g.restore(); }
    const pans = (() => { g.save(); g.globalAlpha *= a1 * up(c, wt(c, 'keadilan'), .6); const p = scale(g, 720, 900, 300, 0); g.restore(); return p; })();
    ground(g, gy + 4, a1);
  }
  // the du'a at the end of the same verse
  const a2 = win(c, tDan, tQ);
  if (a2 > 0) {
    T(g, c, 'ar', 'رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ', { x: X0, y: 250, w: WD, h: 190 }, th.arabic, a2 * up(c, wt(c, 'doa') - .2, .6), { size: 80, min: 46, lh: 1.6, align: 'center', valign: 'middle' });
    T(g, c, 'tr', '“Ya Tuhan kami, jangan pikulkan kepada kami apa yang tak sanggup kami pikul.”', { x: X0, y: 470, w: WD, h: 210 }, th.quote, a2 * up(c, wt(c, 'tuhan') - .3), { size: 50, align: 'center' });
    T(g, c, 'trr', 'QS. Al-Baqarah: 286', { x: X0, y: 700, w: WD, h: 44 }, th.label, a2 * up(c, wt(c, 'pikul', 2) + .2), { align: 'center', color: C.sig });
    const aD = up(c, wt(c, 'doa') - .3, .6);
    [330, 540, 750].forEach((x, k) => fig(g, c, x, 1195, 270, k === 1 ? C.sig : C.ink, 95 + k, { aL: -2.5, aR: 2.5, look: 1 }, a2 * pop(c, wt(c, 'doa') - .3 + k * .12)));
    if (aD > 0) { g.save(); g.globalAlpha *= a2 * aD; g.strokeStyle = C.sig; g.lineWidth = 5; g.lineCap = 'round'; for (let k = 0; k < 7; k++) { const x = 300 + k * 80, u = (lt * .6 + k * .17) % 1; g.globalAlpha = a2 * aD * (1 - u) * .8; g.beginPath(); g.moveTo(x, 860 - u * 60); g.lineTo(x, 830 - u * 60); g.stroke(); } g.restore(); }
    ground(g, 1199, a2);
  }
  // the Qur'an does not pretend we are always strong: it teaches us to ask for help
  const a3 = up(c, tQ - .15);
  if (a3 > 0) {
    T(g, c, 'q1', 'Al-Qur’an tidak berpura-pura kita selalu kuat', { x: X0, y: 250, w: WD, h: 260 }, th.title, a3, { size: 84 });
    const tT = wt(c, 'meminta'), reach = K.eio(K.seg(lt, tT - .6, tT + .4));
    T(g, c, 'q2', 'MEMINTA TOLONG', { x: X0, y: 560, w: WD, h: 70 }, th.title, up(c, tT), { size: 68, color: C.sig });
    const a = fig(g, c, 420, 1195, 300, C.sig, 97, { sit: true, dir: 1, aL: .4, aR: .8 + 1.1 * reach, bend: .2 }, a3);
    const b = fig(g, c, 720, 1195, 320, C.ink, 98, { dir: -1, bend: .25 * reach, aL: -.35 - 1.0 * reach, aR: .35 }, pop(c, tQ + 1));
    if (a && b) link(g, a.hands[1], b.hands[0], reach);
    ground(g, 1199, a3);
  }
}

function cta(g, c) {
  const { K, t, lt } = c, th = c.theme;
  T(g, c, 'tt', 'KAMU TIDAK', { x: X0, y: 240, w: WD, h: 120 }, th.title, up(c, 0, .4), { size: 112 });
  const r = T(g, c, 'tt2', 'SENDIRI', { x: X0, y: 360, w: WD, h: 120 }, th.title, up(c, .2, .4), { size: 112, color: C.sig });
  if (r) underline(g, r.x0, r.x1, r.y1 + 10, up(c, wt(c, 'ditemani'), .5));
  const gy = 1190, tTem = wt(c, 'ditemani'), stand = K.eio(K.seg(lt, wt(c, 'bicaralah') - .4, wt(c, 'bicaralah') + .3)), join = K.eio(K.seg(lt, wt(c, 'tanda', 2), tTem + .4));
  const xs = [190, 360, 720, 890], from = [-160, -40, 1120, 1240];
  const H = xs.map((x, k) => fig(g, c, K.lerp(from[k], x, join), gy, 270, C.ink, 101 + k, { dir: k < 2 ? 1 : -1, walk: join < 1 ? 2.4 : 0, aL: k === 2 ? -1.3 : -.9, aR: k === 1 ? 1.3 : .9, badge: k === 2 && lt > wt(c, 'tenaga') }, join > 0 ? 1 : 0));
  const me = stand < .5
    ? fig(g, c, 540, gy, 300, C.sig, 100, { sit: true, bend: .5 * (1 - stand * 2), aL: .55, aR: .95 }, 1)
    : fig(g, c, 540, gy, 300, C.sig, 100, { aL: -.9, aR: .9, look: 1 }, 1);
  if (me && stand >= .5) { link(g, H[1] && H[1].hands[1], me.hands[0], K.seg(lt, wt(c, 'bicaralah'), wt(c, 'bicaralah') + .6)); link(g, me.hands[1], H[2] && H[2].hands[0], K.seg(lt, wt(c, 'bicaralah') + .2, wt(c, 'bicaralah') + .8)); }
  for (let k = 0; k < 3; k += 2) link(g, H[k] && H[k].hands[1], H[k + 1] && H[k + 1].hands[0], K.seg(lt, tTem, tTem + .6));
  // talking: a speech bubble from the red figure
  const bu = up(c, wt(c, 'bicaralah'), .4) * (1 - K.seg(lt, wt(c, 'informasi') - .3, wt(c, 'informasi')));
  if (bu > 0) { g.save(); g.globalAlpha *= bu; g.strokeStyle = C.ink; g.lineWidth = 5; g.fillStyle = '#FBF9F4'; g.beginPath(); g.ellipse(640, 700, 170 * bu, 80 * bu, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = C.ink; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(590 + k * 50, 700, 11 * K.back(K.seg(lt, wt(c, 'bicaralah') + .3 + k * .15, wt(c, 'bicaralah') + .6 + k * .15), 2), 0, TAU); g.fill(); } g.restore(); }
  // the help line
  const aI = up(c, wt(c, 'informasi') - .2);
  if (aI > 0) { card(g, 150, 560, 780, 190, aI, { stroke: C.sig, lw: 7 });
    T(g, c, 'h1', 'Healing119.id', { x: 180, y: 580, w: 720, h: 80 }, th.title, aI, { size: 72, align: 'center', valign: 'middle', color: C.sig });
    T(g, c, 'h2', 'Telepon 119 ext. 8 · Kemenkes RI', { x: 180, y: 670, w: 720, h: 56 }, th.label, aI, { size: 32, align: 'center', color: C.ink }); }
  // send it: a paper plane crosses the page
  const tK = wt(c, 'kirimkan'), pl = K.seg(lt, tK, tK + 2.6);
  if (pl > 0 && pl < 1) { const x = K.lerp(150, 980, pl), y = 880 - Math.sin(pl * Math.PI) * 120 - pl * 60; g.save(); g.translate(x, y); g.rotate(-.25 + Math.cos(pl * Math.PI) * .2);
    g.fillStyle = '#FBF9F4'; g.strokeStyle = C.sig; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(50, 0); g.lineTo(-40, -28); g.lineTo(-20, 0); g.lineTo(-40, 28); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(50, 0); g.lineTo(-20, 0); g.stroke(); g.restore(); }
  T(g, c, 'kr', 'KIRIM KE SATU ORANG', { x: X0, y: 800, w: WD, h: 56 }, th.label, up(c, tK + .3), { size: 40, align: 'center', color: C.sig });
  ground(g, gy + 4, 1);
}

const BEATS = { hook, konteks, sakit, guru, depresi, pena, janji, cta };
export default function (g, c) { const f = BEATS[c.s.beat]; if (!f) throw new Error('taklif.js: unknown beat ' + c.s.beat); f(g, c); }
