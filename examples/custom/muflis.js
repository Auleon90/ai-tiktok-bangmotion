// "Orang Paling Bangkrut" (HR. Muslim 2581) — konten rumpang in Gilded Illumination.
// One module for every scene; field "motif" picks the moment. The kit paints the lapis/gold world behind and the banderole captions;
// this module lays vellum plaques, gold lettering and faceless manuscript figures (robe + plain head, never a face) on top.
// Deterministic: a pure function of scene time; words synced to the VO through K.WORDS.

const TAU = Math.PI * 2;
const C = { VELL: '#efe2c4', VELL2: '#e4d3ac', INK: '#2a1a10', GALL: '#3b2416', VERM: '#c8321f', VERM_D: '#8e1e12', ULTRA: '#22379a',
  OCHRE: '#c99a3e', GOLD: '#e8bd5a', GOLDL: '#ffe3a0', VERD: '#2f6b3a', SKIN: '#e2c39c', STONE: '#1d1712', ROSE: '#b5566a' };
const ROBES = [C.ULTRA, C.VERD, '#7a3b8a', C.OCHRE, C.ROSE, '#3d6f8f'];
const F = { T: 'Fell', I: 'FellI', A: 'Amiri' };

// ---------------------------------------------------------------- word sync
function wt(c, word, n = 0, fb = null) {   // scene-local time of the n-th spoken word starting with `word`
  const t0 = c.s.t0, t1 = c.s.t1, w = word.toLowerCase(); let k = 0;
  for (const x of c.K.WORDS) {
    if (x.t0 < t0 - .01 || x.t0 >= t1) continue;
    if (x.text.toLowerCase().replace(/[^a-z\-]/g, '').startsWith(w)) { if (k === n) return x.t0 - t0; k++; }
  }
  return fb == null ? c.d * .5 : fb;
}
const A = (c, a, b) => c.K.eo(c.K.seg(c.lt, a, b));

// ---------------------------------------------------------------- drawing helpers
function rgba(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function glow(g, x, y, r, a, col = C.GOLDL) {
  if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba('#fff6dc', .8 * a)); gr.addColorStop(.3, rgba(col, .45 * a)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
}
function speck(g, x, y, w, h) {
  try { if (typeof SPKC !== 'undefined' && SPKC) { g.save(); g.globalAlpha *= .5; g.fillStyle = g.createPattern(SPKC, 'repeat'); g.fillRect(x, y, w, h); g.restore(); } } catch (e) { }
}
function goldFill(g) { try { if (typeof GOLDC !== 'undefined' && GOLDC) return g.createPattern(GOLDC, 'repeat'); } catch (e) { } return C.GOLD; }
// vellum plaque with cut corners, ink rim and a gold fillet (after the kit's own cartouche)
function plaque(g, x, y, w, h, u, o = {}) {
  if (u <= 0) return; const n = o.n ?? 22;
  g.save(); g.globalAlpha *= Math.min(1, u * 1.4); g.translate(x + w / 2, y + h / 2); g.scale(1, .86 + .14 * u); g.translate(-x - w / 2, -y - h / 2);
  const p = new Path2D(); p.moveTo(x + n, y); p.lineTo(x + w - n, y); p.lineTo(x + w, y + n); p.lineTo(x + w, y + h - n); p.lineTo(x + w - n, y + h); p.lineTo(x + n, y + h); p.lineTo(x, y + h - n); p.lineTo(x, y + n); p.closePath();
  g.save(); g.shadowColor = 'rgba(30,15,5,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = o.fill || C.VELL; g.fill(p); g.restore();
  g.save(); g.clip(p); speck(g, x, y, w, h); const rg = g.createLinearGradient(0, y, 0, y + h); rg.addColorStop(0, 'rgba(255,250,235,.25)'); rg.addColorStop(1, 'rgba(150,110,60,.18)'); g.fillStyle = rg; g.fillRect(x, y, w, h); g.restore();
  g.strokeStyle = C.INK; g.lineWidth = 2.6; g.stroke(p);
  g.strokeStyle = goldFill(g); g.lineWidth = 5; g.strokeRect(x + 14, y + 14, w - 28, h - 28);
  g.strokeStyle = rgba(C.INK, .6); g.lineWidth = 1.2; g.strokeRect(x + 11, y + 11, w - 22, h - 22);
  g.restore();
}
function diamondRule(g, cx, y, hw, a, col = C.VERM) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = col; g.fillRect(cx - hw * a, y - 1.5, hw * 2 * a, 3);
  g.beginPath(); g.moveTo(cx, y - 9); g.lineTo(cx + 9, y); g.lineTo(cx, y + 9); g.lineTo(cx - 9, y); g.fill(); g.restore();
}
// gold letters (the kit's gold leaf pattern) with an ink edge
const goldPaint = (g, ln, x, y) => { g.save(); g.fillStyle = goldFill(g); g.fillText(ln, x, y); g.globalAlpha = .45; g.fillStyle = C.GOLDL; g.fillText(ln, x, y); g.restore(); };

// words of one line, each in its own colour, centred at cx (all drawn through K.text so the layout check sees them)
function wordsLine(g, c, id, parts, cx, base, size, o = {}) {
  const K = c.K, fo = { family: o.family || F.T, weight: 400, ls: o.ls ?? .02 }; K.font(g, size, fo);
  let sp = g.measureText(' ').width, tw = parts.reduce((a, p) => a + g.measureText(p[0]).width, 0) + sp * (parts.length - 1);
  if (o.maxW && tw > o.maxW) { size = Math.floor(size * o.maxW / tw); K.font(g, size, fo); sp = g.measureText(' ').width; tw = parts.reduce((a, p) => a + g.measureText(p[0]).width, 0) + sp * (parts.length - 1); }
  if (o.dx) cx += o.dx(tw);
  let x = cx - tw / 2;
  parts.forEach(([w, col], k) => {
    g.save(); if (o.shadow !== false) { g.shadowColor = 'rgba(20,10,0,.35)'; g.shadowBlur = 6; g.shadowOffsetY = 3; }
    const ww = K.text(g, id + k, w, x, base, { ...fo, size, color: col, alpha: o.alpha ?? 1 }); g.restore(); x += ww + sp;
  });
  return { x0: cx - tw / 2, x1: cx + tw / 2 };
}

// ---------------------------------------------------------------- faceless manuscript figure: feet at (x, y), height S
// o: pose stand|walk|carry|sujud|sit|give|point|hands|reach|bent|turned, col (robe), dir (1 faces right), ph (walk phase), bend 0..1, a alpha
function fig(g, x, y, S, o = {}) {
  const pose = o.pose || 'stand', dir = o.dir || 1, col = o.col || C.ULTRA, ph = o.ph || 0;
  g.save(); g.globalAlpha *= o.a ?? 1; g.translate(x, y); g.scale(dir, 1);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = C.INK;
  const lw = Math.max(2, S * .012), limb = S * .05;
  const robe = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = lw; g.stroke(); };
  const arm = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.lineWidth = limb + lw * 2; g.strokeStyle = C.INK; g.stroke(); g.lineWidth = limb; g.strokeStyle = col; g.stroke(); g.strokeStyle = C.INK; };
  const head = (hx, hy, r = S * .072) => { g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.fillStyle = C.SKIN; g.fill(); g.lineWidth = lw; g.stroke();
    g.beginPath(); g.arc(hx, hy, r * 1.06, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = r * .32; g.strokeStyle = rgba(C.INK, .85); g.stroke(); g.strokeStyle = C.INK; };   // a cap, no face
  let hand = null;
  if (pose === 'sujud') {
    robe([[-S * .3, 0], [-S * .34, -S * .2], [-S * .18, -S * .34], [S * .06, -S * .3], [S * .24, -S * .12], [S * .28, 0]]);
    head(S * .32, -S * .07, S * .07); arm([[S * .1, -S * .24], [S * .3, -S * .03], [S * .42, -S * .01]]);
  } else if (pose === 'sit') {
    robe([[-S * .26, 0], [S * .26, 0], [S * .16, -S * .16], [S * .1, -S * .5], [-S * .1, -S * .5], [-S * .16, -S * .16]]);
    head(0, -S * .59); arm([[S * .08, -S * .44], [S * .2, -S * .3], [S * .3, -S * .34]]); arm([[-S * .08, -S * .44], [-S * .16, -S * .28], [-S * .06, -S * .22]]);
    hand = [x + dir * S * .3, y - S * .34];
  } else {
    const bend = o.bend || (pose === 'bent' ? .55 : 0);
    // legs (walk phase swings them)
    const sw = pose === 'walk' ? Math.sin(ph) * S * .09 : 0;
    g.lineWidth = limb * 1.1; g.beginPath(); g.moveTo(-S * .04, -S * .3); g.lineTo(-S * .05 + sw, 0); g.moveTo(S * .04, -S * .3); g.lineTo(S * .05 - sw, 0); g.stroke();
    g.save(); g.translate(0, -S * .3); g.rotate(bend * .55); g.translate(0, S * .3);
    robe([[-S * .17, -S * .2], [S * .17, -S * .2], [S * .1, -S * .74], [-S * .1, -S * .74]]);
    g.fillStyle = rgba(C.INK, .18); g.fillRect(-S * .16, -S * .3, S * .32, S * .04);   // belt
    const sh = [-S * .02, -S * .7];
    if (pose === 'give' || pose === 'reach') { const e = o.arm ?? 1; arm([sh, [S * (.14 + .1 * e), -S * (.6 - .02 * e)], [S * (.18 + .18 * e), -S * (.58 + (pose === 'give' ? .02 : -.04))]]); hand = [S * (.18 + .18 * e), -S * .58]; arm([[-S * .04, -S * .7], [-S * .12, -S * .5], [-S * .08, -S * .38]]); }
    else if (pose === 'point') { arm([sh, [S * .2, -S * .7], [S * .38, -S * .78]]); hand = [S * .38, -S * .78]; arm([[-S * .04, -S * .7], [-S * .1, -S * .5], [-S * .05, -S * .4]]); }
    else if (pose === 'hands') { arm([sh, [S * .12, -S * .6], [S * .14, -S * .8]]); arm([[-S * .04, -S * .7], [-S * .1, -S * .6], [-S * .08, -S * .8]]); }
    else if (pose === 'carry' || pose === 'bent') { arm([sh, [-S * .08, -S * .82], [-S * .16, -S * .86]]); arm([[-S * .04, -S * .7], [-S * .16, -S * .66], [-S * .2, -S * .78]]); hand = [-S * .2, -S * .82]; }
    else if (pose === 'turned') { arm([sh, [-S * .06, -S * .55], [S * .06, -S * .5]]); arm([[-S * .04, -S * .7], [S * .08, -S * .56], [-S * .04, -S * .52]]); }   // arms folded
    else { const s2 = pose === 'walk' ? Math.sin(ph) * S * .06 : 0; arm([sh, [S * .06 - s2, -S * .5], [S * .05 - s2, -S * .38]]); arm([[-S * .04, -S * .7], [-S * .08 + s2, -S * .5], [-S * .06 + s2, -S * .38]]); }
    head(S * .01, -S * .82);
    g.restore();
    if (hand && bend) { const a = bend * .55, hx = hand[0], hy = hand[1] + S * .3; hand = [hx * Math.cos(a) - hy * Math.sin(a), hx * Math.sin(a) + hy * Math.cos(a) - S * .3]; }
    if (hand) hand = [x + dir * hand[0], y + hand[1]];
  }
  g.restore(); return hand;
}
// the sack of deeds: gold glowing (pahala) or emptied; rip leaks coins
function sack(g, x, y, r, o = {}) {
  const lit = o.lit ?? 1, t = o.t || 0;
  if (lit > 0) glow(g, x, y, r * 2.6, .55 * lit);
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  const p = new Path2D(); p.moveTo(-r * .18, -r * .8); p.bezierCurveTo(-r * .5, -r * .55, -r * 1.05, -r * .1, -r * .95, r * .5); p.bezierCurveTo(-r * .85, r * 1.0, r * .85, r * 1.0, r * .95, r * .5);
  p.bezierCurveTo(r * 1.05, -r * .1, r * .5, -r * .55, r * .18, -r * .8); p.closePath();
  // the gathered cloth above the tie
  const top = new Path2D(); top.moveTo(-r * .2, -r * .78); top.lineTo(-r * .42, -r * 1.15); top.lineTo(-r * .12, -r * 1.02); top.lineTo(0, -r * 1.22); top.lineTo(r * .12, -r * 1.02); top.lineTo(r * .42, -r * 1.15); top.lineTo(r * .2, -r * .78); top.closePath();
  g.fillStyle = o.dark ? '#4a3a2a' : '#c9a05a'; g.fill(top); g.strokeStyle = C.INK; g.lineWidth = 2.5; g.stroke(top);
  g.fillStyle = o.dark ? '#4a3a2a' : '#d6b06a'; g.fill(p);
  if (!o.dark) { g.save(); g.clip(p); g.globalAlpha = .55 * lit; g.fillStyle = goldFill(g); g.fillRect(-r * 1.2, -r, r * 2.4, r * 2); g.restore(); }
  g.strokeStyle = C.INK; g.lineWidth = 3; g.stroke(p);
  g.beginPath(); g.moveTo(-r * .26, -r * .8); g.quadraticCurveTo(0, -r * .72, r * .26, -r * .8); g.lineWidth = 7; g.strokeStyle = C.VERM_D; g.stroke();
  g.strokeStyle = rgba(C.INK, .45); g.lineWidth = 1.6; for (const dx of [-.35, 0, .35]) { g.beginPath(); g.moveTo(dx * r * .5, -r * .7); g.quadraticCurveTo(dx * r * 1.3, r * .1, dx * r * .9, r * .8); g.stroke(); }
  if (lit > .2) for (let k = 0; k < 5; k++) { const a = k * 1.3 + t * .8, rr = r * (.3 + .35 * ((k * .37) % 1)); g.globalAlpha = .6 * lit * (.5 + .5 * Math.sin(t * 3 + k)); g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr * .7 + r * .1, r * .06, 0, TAU); g.fill(); }
  g.restore();
}
function coin(g, x, y, r, a = 1) { if (a <= 0) return; glow(g, x, y, r * 3, .7 * a); g.save(); g.globalAlpha *= a; g.fillStyle = goldFill(g); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = C.INK; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .28, 0, TAU); g.fill(); g.restore(); }
function stone(g, x, y, r, a = 1, rot = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.beginPath(); const n = 7; for (let k = 0; k < n; k++) { const an = k / n * TAU, rr = r * (.78 + .22 * Math.sin(k * 2.3)); g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fillStyle = C.STONE; g.fill(); g.strokeStyle = '#5a4630'; g.lineWidth = 2; g.stroke(); g.restore(); }
const arc = (a, b, h, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - h * Math.sin(Math.PI * u)];
// a small vellum tag with text (label on the stage)
function tag(g, c, id, s, cx, cy, u, o = {}) {
  if (u <= .02) return; const K = c.K, size = o.size || 34, fo = { family: o.family || F.T, weight: 400, ls: .08 };
  K.font(g, size, fo); const w = g.measureText(s.toUpperCase ? s : s).width + 44, h = size + 26;
  g.save(); g.globalAlpha *= Math.min(1, u * 1.5); g.translate(cx, cy); g.scale(.7 + .3 * K.back(u), .7 + .3 * K.back(u)); g.translate(-cx, -cy);
  g.fillStyle = o.fill || C.VELL; g.strokeStyle = C.INK; g.lineWidth = 2.4; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, 8); g.fill(); g.stroke();
  K.text(g, id, s, cx, cy + size * .34, { ...fo, size, color: o.color || C.INK, align: 'center', alpha: u });
  if (o.strike) { const sk = o.strike; g.strokeStyle = C.VERM; g.lineWidth = 7; g.beginPath(); g.moveTo(cx - w / 2 + 6, cy + h * .25); g.lineTo(cx - w / 2 + 6 + (w - 12) * sk, cy + h * .25 - (h * .5) * sk); g.stroke(); }
  g.restore();
}
function ground(g, y, x0 = 90, x1 = 990, a = 1) {   // a painted strip of earth for the figures to stand on
  g.save(); g.globalAlpha *= a; const p = new Path2D(); p.moveTo(x0, y + 4); for (let x = x0; x <= x1; x += 20) p.lineTo(x, y + 2 * Math.sin(x * .05)); p.lineTo(x1, y + 40); p.lineTo(x0, y + 40); p.closePath();
  const gr = g.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, '#6f8a3a'); gr.addColorStop(1, 'rgba(70,90,30,0)'); g.fillStyle = gr; g.fill(p);
  g.strokeStyle = C.INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, y + 4); for (let x = x0; x <= x1; x += 20) g.lineTo(x, y + 2 * Math.sin(x * .05)); g.stroke(); g.restore();
}
function veil(g, a) { if (a <= 0) return; g.save(); g.fillStyle = `rgba(20,14,30,${a})`; g.fillRect(0, 0, 1080, 1920); g.restore(); }

// the hook title (frame 0 complete): two lines, keyword in vermilion, the blank in gold
function hookTitle(g, c, y, u, o = {}) {
  const K = c.K; plaque(g, 96, y, 888, o.h || 500, u, { n: 28 });
  wordsLine(g, c, 'h1', [['ORANG', C.INK], ['PALING', C.INK]], 540, y + 112, 92, { alpha: u, maxW: 760 });
  g.save(); g.shadowColor = 'rgba(120,20,10,.35)'; g.shadowBlur = 14;
  wordsLine(g, c, 'h1b', [['BANGKRUT', C.VERM]], 540, y + 250, 150, { alpha: u, maxW: 780, ls: .04 }); g.restore();
  const bw = 230, r = wordsLine(g, c, 'h2', [['DATANG', C.INK], ['MEMBAWA', C.INK]], 540, y + 356, 70, { alpha: u, maxW: 760 - bw - 24, dx: tw => -(bw + 24) / 2 });
  // the blank box
  const bx = r.x1 + 24, by = y + 290, bh = 88, pulse = o.pulse || 0, fill = o.fill || 0;
  g.save(); g.globalAlpha *= u; glow(g, bx + bw / 2, by + bh / 2, 150, .35 + .4 * pulse);
  g.fillStyle = fill > 0 ? C.VERM_D : rgba(C.GOLD, .22); g.strokeStyle = C.VERM; g.lineWidth = 4; g.setLineDash(fill > 0 ? [] : [16, 10]); g.beginPath(); g.roundRect(bx, by, bw, bh, 10); g.fill(); g.stroke(); g.setLineDash([]);
  if (fill <= 0) K.text(g, 'blank', '?', bx + bw / 2, by + bh * .78, { family: F.T, size: 80, color: C.VERM, align: 'center' });
  else { g.save(); g.globalAlpha *= fill; K.block(g, 'fillw', 'PAHALA', { x: bx + 8, y: by + 6, w: bw - 16, h: bh - 12 }, { family: F.T, size: 70, min: 40, align: 'center', valign: 'middle', paint: goldPaint, stroke: C.INK, strokeW: 4 }); g.restore(); }
  g.restore();
  diamondRule(g, 540, y + 402, 220, u);
  if (o.sub) K.block(g, 'hsub', o.sub, { x: 160, y: y + 416, w: 760, h: 60 }, { family: F.I, italic: true, size: 50, min: 30, color: C.GALL, align: 'center', valign: 'middle', alpha: u });
}

// ================================================================= scenes
const M = {
  // 1 — hook: the thumbnail is whole at t = 0; "bukan dosa", "bukan utang" get struck out
  hook(g, c) {
    const { K, lt, t } = c, tDosa = wt(c, 'dosa', 0, 6), tUtang = wt(c, 'utang', 0, 7.1), tTebak = wt(c, 'tebak', 0, 9.7);
    veil(g, .18);
    const pulse = .5 + .5 * Math.sin(t * 5);
    hookTitle(g, c, 236, 1, { sub: 'Hampir semua salah tebak', pulse: lt > tTebak ? 1 : pulse * .6 });
    // stage: a faceless traveller under a great glowing sack — the sack is torn, light leaks out
    const gyy = 1215; ground(g, gyy, 160, 920);
    glow(g, 540, 930, 360, .55);
    const sway = Math.sin(t * 1.6) * .03, step = Math.sin(t * 2.2);
    sack(g, 488, 905 + step * 3, 96, { lit: 1, t, rot: -.35 + sway });
    for (let k = 0; k < 6; k++) { const u = ((lt * .55 + k / 6) % 1); coin(g, 430 - u * 50 - k * 4, 960 + u * 230, 9, (1 - u) * .9); }   // light leaking from the rip
    fig(g, 570, gyy, 330, { pose: 'carry', col: C.ULTRA, dir: 1, bend: .22 + .03 * step });
    // the wrong guesses, struck out on the word
    tag(g, c, 'gDosa', 'DOSA', 230, 795, A(c, tDosa - .25, tDosa + .15), { size: 46, strike: A(c, tDosa + .3, tDosa + .6) });
    tag(g, c, 'gUtang', 'UTANG', 850, 795, A(c, tUtang - .25, tUtang + .15), { size: 46, strike: A(c, tUtang + .3, tUtang + .6) });
    // hourglass on "tebak"
    const hu = A(c, tTebak - .2, tTebak + .3);
    if (hu > 0) { g.save(); g.globalAlpha *= hu; g.translate(860, 1060); g.rotate(Math.PI * K.eo(K.seg((lt - tTebak) % 1.2, .8, 1.2)));
      g.fillStyle = C.VELL; g.strokeStyle = C.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -50); g.lineTo(34, -50); g.lineTo(0, 0); g.lineTo(34, 50); g.lineTo(-34, 50); g.lineTo(0, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = C.OCHRE; g.beginPath(); g.moveTo(-18, 34); g.lineTo(18, 34); g.lineTo(0, 12); g.fill(); g.restore(); }
  },

  // 2 — hint: shalat, puasa, zakat acted out; each becomes a coin of light that flies into the sack; 3-2-1
  ibadah(g, c) {
    const { K, lt, t } = c, u = A(c, 0, .5);
    plaque(g, 96, 236, 888, 200, u);
    K.block(g, 'lbl', 'PETUNJUK', { x: 140, y: 262, w: 800, h: 46 }, { family: F.T, size: 34, ls: .2, color: C.VERM_D, align: 'center', valign: 'middle', alpha: u });
    wordsLine(g, c, 'hd', [['Dia', C.INK], ['rajin', C.VERM], ['ibadah', C.INK]], 540, 392, 76, { family: F.T, alpha: u });
    const gyy = 1150; ground(g, gyy, 110, 970);
    const T = [wt(c, 'shalat', 0, 3.1), wt(c, 'puasa', 0, 4.6), wt(c, 'zakat', 0, 6)], X = [230, 540, 850], L = ['SHALAT', 'PUASA', 'ZAKAT'];
    const sx = 540, sy = 560; let got = 0;
    T.forEach((tk, k) => {
      const a = A(c, tk - .35, tk + .2); if (a <= 0) return;
      g.save(); g.globalAlpha *= a; glow(g, X[k], gyy - 120, 170, .35);
      if (k === 0) { // prayer mat + sujud
        g.fillStyle = C.VERM_D; g.beginPath(); g.moveTo(X[k] - 130, gyy); g.lineTo(X[k] + 130, gyy); g.lineTo(X[k] + 110, gyy - 16); g.lineTo(X[k] - 110, gyy - 16); g.fill(); g.strokeStyle = C.GOLD; g.lineWidth = 2; g.stroke();
        const ph = K.seg(lt, tk, tk + 1.2); fig(g, X[k], gyy - 12, 250, { pose: ph < .5 ? 'hands' : 'sujud', col: C.VERD });
      } else if (k === 1) { // sitting at iftar: a crescent above, dates in a bowl
        fig(g, X[k] - 30, gyy, 250, { pose: 'sit', col: ROBES[2] });
        g.fillStyle = '#8a5a2a'; g.strokeStyle = C.INK; g.lineWidth = 2; g.beginPath(); g.ellipse(X[k] + 70, gyy - 8, 40, 14, 0, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = '#4a2410'; for (let d = 0; d < 3; d++) { g.beginPath(); g.ellipse(X[k] + 55 + d * 15, gyy - 20, 7, 11, .4, 0, TAU); g.fill(); }
        g.save(); g.translate(X[k] + 110, gyy - 250); g.fillStyle = goldFill(g); g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(14, -8, 30, 0, TAU); g.fill(); g.restore();
      } else { // zakat: giving a small bag to a seated poor man
        const e = A(c, tk, tk + 1); const hd = fig(g, X[k] - 50, gyy, 260, { pose: 'give', arm: e, col: C.OCHRE });
        fig(g, X[k] + 80, gyy, 200, { pose: 'sit', col: '#6a6a6a', dir: -1 });
        if (hd) sack(g, hd[0] + 10, hd[1] + 18, 22, { lit: .8, t });
      }
      g.restore();
      tag(g, c, 'L' + k, L[k], X[k], gyy + 48, a, { size: 32 });
      // the deed becomes light and flies to the sack (center top of the stage)
      const f = K.seg(lt, tk + .6, tk + 1.5);
      if (f > 0 && f < 1) { const p = arc([X[k], gyy - 200], [sx, sy + 80], 160, K.eio(f)); coin(g, p[0], p[1], 14, 1); }
      if (f >= 1) got++;
    });
    sack(g, sx, sy + 90, 46 + got * 10, { lit: .4 + got * .2, t });
    tag(g, c, 'amal', 'AMALNYA', sx, sy + 190, A(c, T[0] + .4, T[0] + .9), { size: 26 });
    // 3-2-1 on "Tiga detik lagi"
    const t3 = wt(c, 'tiga', 0, 8.1), cd = lt - t3;
    if (cd > -.1) { const n = Math.max(1, 3 - Math.floor(cd / .5)), k = (cd % .5) / .5, a = A(c, t3 - .1, t3 + .15);
      g.save(); g.globalAlpha *= a; glow(g, 850, 600, 130, .5); g.fillStyle = C.VELL; g.strokeStyle = C.INK; g.lineWidth = 3; g.beginPath(); g.arc(850, 600, 78, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = C.VERM; g.lineWidth = 8; g.beginPath(); g.arc(850, 600, 66, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); g.stroke();
      K.text(g, 'cd', String(n), 850, 632, { family: F.T, size: 96, color: C.VERM, align: 'center' }); g.restore(); }
  },

  // 3 — the answer: PAHALA fills the blank; three deeds circle the sack; then BANGKRUT is stamped; "Kok bisa?"
  reveal(g, c) {
    const { K, lt, t } = c, tP = wt(c, 'pahala', 0, 1), tB = wt(c, 'bangkrut', 0, 6.9), tK = wt(c, 'kok', 0, 7.9);
    const fill = A(c, tP - .1, tP + .35), shake = lt > tB ? Math.sin((lt - tB) * 40) * 10 * Math.max(0, 1 - (lt - tB) * 2) : 0;
    g.save(); g.translate(shake, 0);
    hookTitle(g, c, 236, 1, { fill, pulse: fill, h: 420 });
    const gyy = 1215; ground(g, gyy, 160, 920);
    glow(g, 540, 930, 420, .45 + .4 * fill);
    sack(g, 515, 905, 92 + 12 * fill, { lit: 1, t, rot: -.3 });
    fig(g, 600, gyy, 320, { pose: 'carry', col: C.ULTRA, bend: .18 });
    const items = [['SHALAT', wt(c, 'shalat', 0, 3.6)], ['PUASA', wt(c, 'puasa', 0, 4.4)], ['ZAKAT', wt(c, 'zakat', 0, 5.5)]];
    items.forEach(([s, tk], k) => { const a = A(c, tk - .2, tk + .3); const an = -Math.PI / 2 + (k - 1) * 1.05 + Math.sin(t * .6) * .08;
      tag(g, c, 'it' + k, s, 515 + Math.cos(an) * 280, 930 + Math.sin(an) * 150, a * (1 - A(c, tK - .5, tK - .1)), { size: 34, fill: '#f6e6b8' }); });
    // the stamp
    const st = A(c, tB - .05, tB + .2);
    if (st > 0) { g.save(); g.translate(540, 1040); g.rotate(-.16); const sc = 1 + 1.2 * (1 - st); g.scale(sc, sc); g.globalAlpha *= st;
      g.strokeStyle = C.VERM; g.lineWidth = 8; g.strokeRect(-280, -62, 560, 124); g.lineWidth = 3; g.strokeRect(-268, -50, 536, 100);
      K.font(g, 70, { family: F.T, ls: .06 }); g.fillStyle = C.VERM; g.textAlign = 'center'; g.fillText('BANGKRUT', 0, 25); g.textAlign = 'left'; g.restore();
      K.reg('stampR', 'BANGKRUT', { x0: 260, y0: 978, x1: 820, y1: 1102 }); }
    g.restore();
    const ka = A(c, tK - .2, tK + .3);
    if (ka > 0) { plaque(g, 300, 690, 480, 110, ka); K.block(g, 'kok', 'Kok bisa?', { x: 330, y: 705, w: 420, h: 80 }, { family: F.I, italic: true, size: 70, color: C.VERM_D, align: 'center', valign: 'middle', alpha: ka }); }
  },

  // 4 — the hadith: gold Arabic on the sky; the dialogue; then the claimants come one by one, each with their claim in the ledger
  muflis(g, c) {
    const { K, lt, t, s } = c, u = A(c, 0, .8);
    // Arabic in gold leaf straight on the sky, between two gold rules (no dark plate)
    g.save(); g.globalAlpha *= .8 * u; const hz = g.createRadialGradient(540, 375, 80, 540, 375, 640); hz.addColorStop(0, 'rgba(16,24,72,.95)'); hz.addColorStop(.6, 'rgba(16,24,72,.8)'); hz.addColorStop(1, 'rgba(18,28,80,0)');
    g.fillStyle = hz; g.fillRect(0, 140, 1080, 480); g.restore();
    diamondRule(g, 540, 236, 380, u, C.GOLD);
    g.save(); g.shadowColor = 'rgba(10,5,0,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
    K.block(g, 'ar', s.arabic, { x: 110, y: 250, w: 860, h: 250 }, { family: F.A, weight: 700, size: 70, min: 40, lh: 1.6, align: 'center', valign: 'middle', paint: goldPaint, stroke: C.INK, strokeW: 5, alpha: u }); g.restore();
    diamondRule(g, 540, 512, 380, u, C.GOLD);
    tag(g, c, 'ref', s.ref || 'HR. Muslim no. 2581', 540, 556, u, { size: 30 });
    // phase A: the question and the answer (two plaques)
    const tQ = wt(c, 'tahukah', 0, 2.7), tJ = wt(c, 'menjawab', 0, 5.6), tS = wt(c, 'bersabda', 0, 9.2), tC = wt(c, 'mencaci', 0, 16.7);
    const qa = A(c, tQ - .2, tQ + .3) * (1 - A(c, tS + .6, tS + 1.1)), ja = A(c, tJ - .1, tJ + .4) * (1 - A(c, tS + .6, tS + 1.1));
    if (qa > .02) { plaque(g, 110, 620, 860, 150, qa); K.block(g, 'q', '“Tahukah kalian, siapa orang yang bangkrut?”', { x: 150, y: 640, w: 780, h: 110 }, { family: F.I, italic: true, size: 50, min: 30, color: C.INK, align: 'center', valign: 'middle', alpha: qa }); }
    if (ja > .02) { plaque(g, 170, 810, 740, 130, ja, { fill: '#e9dcc0' }); K.block(g, 'j', 'Yang tak punya uang dan harta.', { x: 200, y: 830, w: 680, h: 90 }, { family: F.I, italic: true, size: 46, min: 28, color: C.GALL, align: 'center', valign: 'middle', alpha: ja });
      // an empty purse, turned out
      g.save(); g.globalAlpha *= ja; g.translate(540, 1080); g.fillStyle = '#9a7a4a'; g.strokeStyle = C.INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, -40); g.quadraticCurveTo(-70, 40, 0, 50); g.quadraticCurveTo(70, 40, 50, -40); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    // phase B: the man arrives with his sack of shalat, puasa, zakat
    const gyy = 1215, ba = A(c, tS + .9, tS + 1.6);
    if (ba > 0) {
      ground(g, gyy, 100, 980, ba);
      const walk = K.seg(lt, tS + .9, tS + 3.2), fx = K.lerp(120, 250, K.eo(walk));
      const left = 1 - K.seg(lt, tC + .3, tC + 7.5) * .55;
      g.save(); g.globalAlpha *= ba; sack(g, fx - 72, 948, 78 * left, { lit: left * ba, t, rot: -.3 }); g.restore();
      fig(g, fx, gyy, 300, { pose: walk < 1 ? 'walk' : 'carry', ph: lt * 7, col: C.ULTRA, a: ba, bend: .15 });
      const tags = [['shalat', 0], ['puasa', 0], ['zakat', 0]];
      tags.forEach(([w], k) => { const tk = wt(c, w, k === 2 ? 0 : 0, 12.9 + k); const a = A(c, tk - .2, tk + .3) * (1 - A(c, tC - .4, tC)); tag(g, c, 'd' + k, w.toUpperCase(), 250 + k * 0, 640 + k * 74, a, { size: 32, fill: '#f6e6b8' }); });
    }
    // phase C: the ledger of claims and the queue of the wronged
    const claims = [['mencaci', 'Dicaci'], ['menuduh', 'Dituduh'], ['memakan', 'Hartanya dimakan'], ['menumpahkan', 'Darahnya ditumpahkan'], ['memukul', 'Dipukul']];
    const la = A(c, tC - .5, tC);
    if (la > 0) {
      plaque(g, 470, 620, 500, 380, la);
      K.block(g, 'ltl', 'TUNTUTAN', { x: 500, y: 640, w: 440, h: 44 }, { family: F.T, size: 34, ls: .2, color: C.VERM_D, align: 'center', valign: 'middle', alpha: la });
      diamondRule(g, 720, 694, 150, la);
      claims.forEach(([w, lab], k) => {
        const tk = wt(c, w, 0, 16.7 + k * 1.6), a = A(c, tk - .15, tk + .3); if (a <= .02) return;
        K.block(g, 'cl' + k, `${k + 1}. ${lab}`, { x: 510, y: 712 + k * 54, w: 430, h: 50 }, { family: F.I, italic: true, size: 40, min: 26, color: C.INK, align: 'left', valign: 'middle', alpha: a,
          reveal: () => ({ a, dx: (1 - a) * 30 }) });
        // a claimant steps into the queue
        const qx = 520 + k * 92; fig(g, qx, gyy, 210, { pose: k % 2 ? 'point' : 'stand', dir: -1, col: ROBES[(k + 1) % ROBES.length], a });
      });
    }
  },

  // 5 — pahala given away, sins carried: the balance drains to zero then into the red; stones move onto his back
  saldo(g, c) {
    const { K, lt, t } = c, u = A(c, 0, .5);
    plaque(g, 96, 236, 888, 150, u);
    wordsLine(g, c, 'hd', [['Pahala', C.INK], ['dibagi,', C.VERD], ['dosa', C.INK], ['dipikul', C.VERM]], 540, 336, 66, { alpha: u });
    const tHabis = wt(c, 'habis', 0, 5.2), tDosa = wt(c, 'dosa', 0, 7.7), tLempar = wt(c, 'dilemparkan', 0, 10.2), tRek = wt(c, 'rekening', 0, 12.4), tMin = wt(c, 'minus', 0, 15.2);
    // balance: 1.000 → 0 (in five takings) → −480
    const take = K.seg(lt, .5, tHabis + .6), neg = K.seg(lt, tDosa, tDosa + 2.2) + .6 * K.seg(lt, tRek, tMin);
    const steps = Math.floor(take * 5 + 1e-6), val = take < 1 ? Math.round(1000 * (1 - (steps + K.eo((take * 5) % 1)) / 5)) : -Math.round(300 * neg);
    const red = val < 0;
    plaque(g, 160, 412, 760, 260, u, { fill: red ? '#f0d6c8' : C.VELL });
    K.block(g, 'sl', lt > tRek - .3 ? 'REKENING AMAL' : 'SALDO PAHALA', { x: 200, y: 432, w: 680, h: 46 }, { family: F.T, size: 34, ls: .2, color: C.VERM_D, align: 'center', valign: 'middle', alpha: u });
    const num = (val < 0 ? '- ' : '') + Math.abs(val).toLocaleString('id-ID');
    K.block(g, 'num', num, { x: 200, y: 484, w: 680, h: 130 }, { family: F.T, size: 130, min: 70, color: red ? C.VERM : C.INK, align: 'center', valign: 'middle', alpha: u,
      paint: red ? null : goldPaint, stroke: red ? null : C.INK, strokeW: 4 });
    // the drain bar
    const bw = 600, fillW = red ? 0 : bw * Math.max(0, val) / 1000; g.save(); g.globalAlpha *= u; g.strokeStyle = C.INK; g.lineWidth = 2.4; g.strokeRect(240, 626, bw, 22); g.fillStyle = goldFill(g); g.fillRect(240, 626, fillW, 22);
    if (red) { g.fillStyle = C.VERM; g.fillRect(240, 626, Math.min(bw, bw * neg / 1.6) * .5, 22); } g.restore();
    if (lt > tMin - .1) { const st = A(c, tMin - .1, tMin + .2); g.save(); g.translate(800, 470); g.rotate(.18); g.scale(1 + (1 - st), 1 + (1 - st)); g.globalAlpha *= st; g.strokeStyle = C.VERM; g.lineWidth = 6; g.strokeRect(-110, -36, 220, 72);
      K.font(g, 52, { family: F.T, ls: .1 }); g.fillStyle = C.VERM; g.textAlign = 'center'; g.fillText('MINUS', 0, 18); g.textAlign = 'left'; g.restore(); K.reg('minusR', 'MINUS', { x0: 680, y0: 410, x1: 920, y1: 530 }, { over: true }); }
    // stage
    const gyy = 1215; ground(g, gyy, 100, 980);
    const burden = K.seg(lt, tDosa, tDosa + 2.2), sink = K.eo(K.seg(lt, tLempar, tLempar + 1.4));
    if (sink > 0) { glow(g, 250, gyy + 10, 260 * sink, .6 * sink, '#ff5a2a'); }
    const hx = 250;
    const sackLit = Math.max(0, val) / 1000;
    sack(g, hx - 72, 948 + 40 * burden, 55 + 30 * sackLit, { lit: sackLit, t, dark: sackLit <= 0, rot: -.3 });
    fig(g, hx, gyy, 300, { pose: burden > 0 ? 'bent' : 'carry', col: C.ULTRA, bend: .15 + .5 * burden, a: 1 - .35 * sink });
    // the claimants
    for (let k = 0; k < 5; k++) fig(g, 560 + k * 92, gyy, 210, { pose: 'stand', dir: -1, col: ROBES[(k + 1) % ROBES.length] });
    // coins fly from the sack to each claimant, one by one
    for (let k = 0; k < 5; k++) { const f = K.seg(take * 5, k, k + 1); if (f > 0 && f < 1) coin(g, ...arc([hx - 70, 900], [560 + k * 92, 1010], 200, K.eio(f)), 13, 1); }
    // stones fly back onto his back
    for (let k = 0; k < 5; k++) { const f = K.seg(lt, tDosa + k * .35, tDosa + k * .35 + .8); if (f <= 0) continue; const p = arc([560 + k * 92, 1000], [hx - 30 + (k % 3) * 22, 880 - Math.floor(k / 3) * 34 + 60 * burden], 220, K.eio(f)); stone(g, p[0], p[1], 26, 1, k + lt * (1 - f)); }
  },

  // 6 — Baumeister et al. 2001: many feathers of kindness vs one stone of hurt; the scale slams; then the Mizan glows
  timbangan(g, c) {
    const { K, lt, t } = c, u = A(c, 0, .5);
    plaque(g, 96, 236, 888, 210, u);
    wordsLine(g, c, 'hd', [['Satu', C.INK], ['luka', C.VERM], ['lebih', C.INK], ['berat', C.INK]], 540, 328, 70, { alpha: u });
    const tR = wt(c, 'roy', 0, 2.2), ra = A(c, tR - .2, tR + .4);
    K.block(g, 'cite', 'Baumeister dkk. (2001) · Review of General Psychology', { x: 140, y: 356, w: 800, h: 60 }, { family: F.I, italic: true, size: 34, min: 24, color: C.GALL, align: 'center', valign: 'middle', alpha: ra });
    const tL = wt(c, 'luka', 0, 9.6), tD = wt(c, 'di', 0, 15.6), tH = wt(c, 'ditimbang', 0, 19.2);
    const feathers = Math.min(9, Math.floor(K.seg(lt, 1, tL - .4) * 9 + (lt > 1 ? 1 : 0)));
    const drop = K.seg(lt, tL - .2, tL + .35), slam = K.back(K.seg(lt, tL + .25, tL + 1.1), 2.2);
    const tilt = -.06 * Math.min(feathers, 9) / 9 + (drop >= 1 ? .06 + .3 * slam : 0) + Math.sin(t * 1.3) * .008;
    const px = 540, py = 640, arm = 300, sun = A(c, tD - .3, tD + 1.2);
    glow(g, px, py + 200, 460, .25 + .5 * sun);
    // post and base
    g.save(); g.strokeStyle = C.INK; g.lineWidth = 4; g.fillStyle = goldFill(g);
    g.beginPath(); g.moveTo(px - 18, py); g.lineTo(px + 18, py); g.lineTo(px + 26, 1180); g.lineTo(px - 26, 1180); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(px - 140, 1215); g.lineTo(px + 140, 1215); g.lineTo(px + 90, 1180); g.lineTo(px - 90, 1180); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(px, py - 26, 24, 0, TAU); g.fill(); g.stroke(); g.restore();
    // beam
    const ex = Math.cos(tilt) * arm, ey = Math.sin(tilt) * arm, L = [px - ex, py - ey], R = [px + ex, py + ey];
    g.save(); g.strokeStyle = C.INK; g.lineWidth = 16; g.beginPath(); g.moveTo(...L); g.lineTo(...R); g.stroke(); g.strokeStyle = goldFill(g); g.lineWidth = 10; g.stroke(); g.restore();
    const pan = (P, col) => { const cy = P[1] + 250; g.save(); g.strokeStyle = C.INK; g.lineWidth = 2.4; for (const dx of [-110, 0, 110]) { g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(P[0] + dx, cy); g.stroke(); }
      g.fillStyle = col; g.beginPath(); g.moveTo(P[0] - 130, cy); g.quadraticCurveTo(P[0], cy + 70, P[0] + 130, cy); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); g.restore(); return [P[0], cy]; };
    const pl = pan(L, goldFill(g)), pr = pan(R, goldFill(g));
    // feathers of light in the left pan
    for (let k = 0; k < feathers; k++) { const fx = pl[0] - 90 + (k % 5) * 45, fy = pl[1] - 12 - Math.floor(k / 5) * 26, sw = Math.sin(t * 2 + k) * .2;
      g.save(); g.translate(fx, fy); g.rotate(-.9 + sw); glow(g, 0, 0, 40, .4); g.fillStyle = '#fff6dc'; g.strokeStyle = C.OCHRE; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 30, 9, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke(); g.restore(); }
    // one black stone drops into the right pan
    if (drop > 0) { const sy = drop < 1 ? K.lerp(380, pr[1] - 30, K.ei(drop)) : pr[1] - 30; stone(g, pr[0], sy, 44, 1, .3); }
    tag(g, c, 'tl', 'BANYAK KEBAIKAN', pl[0], pl[1] + 80, A(c, 1, 1.5), { size: 28 });
    tag(g, c, 'tr', 'SATU LUKA', pr[0], pr[1] + 80, A(c, tL, tL + .4), { size: 28, color: C.VERM });
    const ka = A(c, tD - .2, tD + .5);
    if (ka > 0) { K.block(g, 'mz', 'Apalagi di hari semuanya ditimbang', { x: 120, y: 1240 - 1240 + 470, w: 840, h: 70 }, { family: F.I, italic: true, size: 50, min: 30, color: C.GOLDL, align: 'center', valign: 'middle', alpha: ka, stroke: C.INK, strokeW: 6 }); }
  },

  // 7 — CTA: the man turns back to one he wronged, offers his hand; the queue thins; the sack is lit again
  damai(g, c) {
    const { K, lt, t } = c, u = A(c, 0, .5);
    plaque(g, 96, 236, 888, 230, u);
    K.block(g, 'q1', 'Siapa yang perlu kamu', { x: 140, y: 262, w: 800, h: 80 }, { family: F.T, size: 64, min: 40, color: C.INK, align: 'center', valign: 'middle', alpha: u });
    wordsLine(g, c, 'q2', [['minta', C.VERM], ['maafkan', C.VERM], ['hari', C.INK], ['ini?', C.INK]], 540, 420, 66, { alpha: u });
    const tJ = wt(c, 'jujur', 0, 5.8), tT = wt(c, 'tulis', 0, 7.8), tDan = wt(c, 'simpan', 0, 9.9), tM = wt(c, 'minta', 0, 11.6), tS = wt(c, 'sebelum', 0, 13.7);
    const ba = A(c, tJ - .2, tJ + .3) * (1 - A(c, tDan - .3, tDan)), bb = A(c, tDan - .1, tDan + .4);
    if (ba > .02) { plaque(g, 160, 500, 760, 120, ba, { fill: '#f6e6b8' }); K.block(g, 'b1', 'Tadi tebakanmu apa? Tulis di komentar', { x: 190, y: 515, w: 700, h: 90 }, { family: F.I, italic: true, size: 44, min: 28, color: C.INK, align: 'center', valign: 'middle', alpha: ba }); }
    if (bb > .02) { plaque(g, 160, 500, 760, 120, bb, { fill: '#f6e6b8' }); K.block(g, 'b2', 'Simpan, lalu minta maaf ke satu orang', { x: 190, y: 515, w: 700, h: 90 }, { family: F.I, italic: true, size: 44, min: 28, color: C.INK, align: 'center', valign: 'middle', alpha: bb }); }
    const gyy = 1215; ground(g, gyy, 100, 980);
    const shake = A(c, tM, tM + 1.2), heal = A(c, tM + .6, tS + 1.5);
    glow(g, 560, 980, 300, .2 + .6 * shake);
    // the wronged one: arms folded, turned away; turns on "minta maaf" and takes the hand
    const turned = shake < .5;
    fig(g, 640, gyy, 300, { pose: turned ? 'turned' : 'reach', arm: shake, dir: turned ? 1 : -1, col: C.VERD });
    fig(g, 430, gyy, 310, { pose: 'reach', arm: .2 + .8 * shake, col: C.ULTRA });
    sack(g, 330, 960, 60 + 30 * heal, { lit: .2 + .8 * heal, t });
    if (shake > .6) { glow(g, 540, 1040, 120, shake); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t, r = 60 + 80 * K.seg(lt, tM + .6, tM + 2); coin(g, 540 + Math.cos(a) * r, 1040 + Math.sin(a) * r * .6, 6, 1 - K.seg(lt, tM + 1.4, tM + 2.4)); } }
    // the queue thins
    for (let k = 0; k < 3; k++) fig(g, 790 + k * 70, gyy, 190, { pose: 'stand', dir: -1, col: ROBES[(k + 3) % ROBES.length], a: (1 - A(c, tM + .8 + k * .5, tM + 1.6 + k * .5)) * A(c, 1, 2) });
  },
};

export default function (g, c) {
  const m = M[c.s.motif]; if (!m) throw new Error('muflis.js: unknown motif ' + c.s.motif);
  m(g, c);
}
