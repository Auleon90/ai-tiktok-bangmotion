// "Fakta tentang Allah yang membuatku menangis" — a silent (no VO) paper-lantern video timed to a backsound.
// One module for every scene: a paper quote card hangs in the sky (the kit's moon burns behind it), and below it the
// moment is acted out in the lantern world by faceless backlit silhouettes. Field "motif" picks the moment.
// Deterministic: everything is a function of scene time (c.lt) and global time (c.t); randomness via K.hash.

const TAU = Math.PI * 2, GOLD = '#f2d394', WARM = '#ffcd82', INK = '#06070d', PAPER = '#efe0bf', CREAM = '#f6ead2', CORAL = '#ff8a66';
try { const f = new FontFace('Osw', 'url(fonts/lemo/oswald-700.woff2)', { weight: '700' }); await f.load(); document.fonts.add(f); } catch (e) { console.warn('font missing Osw'); }

let GR = null;
function grain(K) {
  if (GR) return GR; const n = 256, c = K.mk(n, n), x = c.getContext('2d'), R = K.mulberry(11), im = x.createImageData(n, n), d = im.data;
  for (let i = 0; i < n * n; i++) { const v = R(); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v < .5 ? 60 : 255; d[i * 4 + 3] = Math.abs(v - .5) * 46; }
  x.putImageData(im, 0, 0); return GR = c;
}
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
function glow(g, x, y, r, a, col = WARM) {
  if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba('#fffaf0', .95 * a)); gr.addColorStop(.25, rgba(col, .6 * a)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
}
function star(g, x, y, r, a, rot = 0) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.fillStyle = '#fff1c8'; g.shadowColor = WARM; g.shadowBlur = r * 1.6;
  g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * .38 : r, an = k * Math.PI / 4; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.restore();
}

// ---------------------------------------------------------------- the near hill (our own front sheet) and its ground line
const gy = x => 1352 + 12 * Math.sin(x * .006 + 1) - 26 * Math.exp(-(((x - 540) / 300) ** 2));
function hill(g, K) {
  g.save(); g.beginPath(); g.moveTo(-80, 1990); for (let x = -80; x <= 1160; x += 10) g.lineTo(x, gy(x)); g.lineTo(1160, 1990); g.closePath();
  const gr = g.createLinearGradient(0, 1230, 0, 1700); gr.addColorStop(0, '#16204a'); gr.addColorStop(1, '#04050c'); g.fillStyle = gr;
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = -6; g.fill(); g.shadowColor = 'transparent';
  g.save(); g.clip(); g.globalAlpha = .55; g.fillStyle = g.createPattern(grain(K), 'repeat'); g.fillRect(-80, 1200, 1240, 800); g.restore();
  g.strokeStyle = 'rgba(255,200,130,.55)'; g.lineWidth = 3; g.shadowColor = WARM; g.shadowBlur = 12; g.beginPath();
  for (let x = -80; x <= 1160; x += 10) x === -80 ? g.moveTo(x, gy(x) + 1) : g.lineTo(x, gy(x) + 1); g.stroke(); g.restore();
}

// ---------------------------------------------------------------- faceless backlit silhouettes (feet at x,y; S = height in px)
function fig(g, x, y, S, pose, t, o = {}) {
  S *= 1.3; const ph = o.walk ? Math.sin(t * (o.speed || 7)) : 0, dir = o.dir || 1;
  g.save(); g.translate(x, y); g.scale(dir, 1);
  g.shadowColor = o.rim || 'rgba(255,196,120,.95)'; g.shadowBlur = o.blur ?? 18;
  g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = S * .085;
  const L = (...p) => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (const q of p.slice(1)) g.lineTo(q[0], q[1]); g.stroke(); };
  const head = (hx, hy, r = S * .08) => { g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.fill(); };
  const torso = (sy, hy, w) => { g.beginPath(); g.moveTo(-w * .5, sy + w * .1); g.quadraticCurveTo(0, sy - w * .28, w * .5, sy + w * .1); g.lineTo(w * .36, hy); g.lineTo(-w * .36, hy); g.closePath(); g.fill(); };
  let hand = null;
  if (pose === 'sit' || pose === 'sitbow') {
    g.beginPath(); g.ellipse(0, -S * .07, S * .24, S * .075, 0, 0, TAU); g.fill();
    if (pose === 'sitbow') { g.translate(0, -S * .12); g.rotate(.32); g.translate(0, S * .12); }
    torso(-S * .48, -S * .1, S * .28); head(0, -S * .61);
    if (o.hands) { L([-S * .12, -S * .44], [-S * .19, -S * .3], [-S * .11, -S * .52]); L([S * .12, -S * .44], [S * .19, -S * .3], [S * .11, -S * .52]); hand = [x, y - S * .52]; }
    else { L([-S * .12, -S * .44], [-S * .18, -S * .26], [-S * .06, -S * .15]); L([S * .12, -S * .44], [S * .18, -S * .26], [S * .06, -S * .15]); }
  } else if (pose === 'bow') {   // kneeling, forehead low (repentance)
    g.beginPath(); g.ellipse(-S * .04, -S * .17, S * .27, S * .16, -.25, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-S * .16, -S * .06, S * .14, S * .07, 0, 0, TAU); g.fill();
    head(S * .27, -S * .08, S * .078); L([S * .12, -S * .2], [S * .32, -S * .02]);
  } else {
    const hip = -S * .47, sh = -S * .8;
    L([-S * .035, hip], [S * .17 * ph - S * .03, -S * .02]); L([S * .035, hip], [-S * .17 * ph + S * .03, -S * .02]);
    torso(sh, hip + S * .04, S * .27); head(0, sh - S * .13);
    if (pose === 'hands') { L([-S * .11, sh + S * .04], [-S * .19, sh + S * .2], [-S * .15, sh - S * .03]); L([S * .11, sh + S * .04], [S * .19, sh + S * .2], [S * .15, sh - S * .03]); hand = [x, y + sh - S * .05]; }
    else if (pose === 'mother') {
      g.beginPath(); g.ellipse(S * .1, sh + S * .15, S * .09, S * .15, -.2, 0, TAU); g.fill(); head(S * .13, sh - S * .02, S * .058);
      L([-S * .11, sh + S * .04], [-S * .02, sh + S * .27], [S * .19, sh + S * .22]); L([S * .11, sh + S * .04], [S * .2, sh + S * .14], [S * .15, sh + S * .02]);
    } else if (pose === 'lantern') {
      L([-S * .1, sh + S * .04], [-S * .12 + S * .1 * ph, sh + S * .33]); L([S * .1, sh + S * .04], [S * .25, sh + S * .2]);
      g.lineWidth = S * .015; L([S * .25, sh + S * .2], [S * .25, sh + S * .27]); hand = [x + dir * S * .25, y + sh + S * .31];
    } else { L([-S * .11, sh + S * .04], [-S * .13 - S * .09 * ph, sh + S * .34]); L([S * .11, sh + S * .04], [S * .13 + S * .09 * ph, sh + S * .34]); }
  }
  g.restore(); return hand;
}

// ---------------------------------------------------------------- paper quote card hanging in the sky
function card(g, c) {
  const { K, s, lt } = c, x = 110, y = 252, w = 830, h = 420, sway = Math.sin(c.t * 1.3) * .004;
  g.save(); g.translate(x + w / 2, y - 60); g.rotate(sway); g.translate(-(x + w / 2), -(y - 60));
  g.strokeStyle = 'rgba(240,220,180,.55)'; g.lineWidth = 2; for (const sx of [x + 90, x + w - 90]) { g.beginPath(); g.moveTo(sx, 150); g.lineTo(sx, y); g.stroke(); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = PAPER; g.fillRect(x, y, w, h); g.restore();
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = .9; g.fillStyle = g.createPattern(grain(K), 'repeat'); g.fillRect(x, y, w, h);
  const lg = g.createRadialGradient(x + w * .72, y + 110, 20, x + w * .72, y + 110, 520); lg.addColorStop(0, 'rgba(255,214,150,.45)'); lg.addColorStop(1, 'rgba(255,214,150,0)');
  g.globalAlpha = 1; g.fillStyle = lg; g.fillRect(x, y, w, h); g.restore();   // the moon glowing through the pulp
  g.fillStyle = 'rgba(255,236,200,.6)'; g.fillRect(x, y, w, 3); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, y + h - 4, w, 4);
  g.strokeStyle = 'rgba(138,42,26,.35)'; g.lineWidth = 1.5; g.strokeRect(x + 16, y + 16, w - 32, h - 32);
  K.block(g, 'quote', `“${s.quote}”`, { x: x + 56, y: y + 40, w: w - 112, h: h - 140 }, { family: 'Corm', weight: 500, italic: true, size: 60, min: 34, lh: 1.18, color: '#2a1a10',
    align: 'center', valign: 'middle', reveal: k => { const u = K.eo(K.seg(lt, .1 + k * .09, .45 + k * .09)); return { a: u, dy: (1 - u) * 12 }; } });
  const ua = K.eo(K.seg(lt, .5, .9)), ry = y + h - 66;
  g.save(); g.globalAlpha = ua; g.strokeStyle = '#8a2a1a'; g.lineWidth = 2; g.fillStyle = '#8a2a1a';
  for (const [a0, a1] of [[x + 120, x + 250], [x + w - 250, x + w - 120]]) { g.beginPath(); g.moveTo(a0, ry); g.lineTo(a1, ry); g.stroke(); }
  for (const dx of [x + 112, x + w - 112]) { g.beginPath(); g.moveTo(dx, ry - 6); g.lineTo(dx + 6, ry); g.lineTo(dx, ry + 6); g.lineTo(dx - 6, ry); g.fill(); }
  K.block(g, 'src', s.source, { x: x + 260, y: ry - 26, w: w - 520, h: 52 }, { family: 'Corm', weight: 500, size: 36, min: 22, ls: .1, upper: true, color: '#8a2a1a', align: 'center', valign: 'middle', alpha: ua });
  g.restore();
}

// ---------------------------------------------------------------- scene 1: the thumbnail, fully drawn at t = 0
function thumb(g, c, onPhoto) {
  const { K, t, lt } = c;
  if (!onPhoto) { g.save(); g.fillStyle = 'rgba(4,5,12,.35)'; g.fillRect(0, 0, 1080, 1920); g.restore(); }   // dim the sky so the title pops
  const lines = [[['FAKTA', CREAM], ['TENTANG', CREAM], ['ALLAH', GOLD]], [['YANG', CREAM], ['MEMBUATKU', CREAM], ['MENANGIS', CORAL]]];
  let y = 268;
  lines.forEach((ln, li) => {
    const str = ln.map(w => w[0]).join(' '), o = { family: 'Osw', weight: 700, ls: .03 };
    let size = 140; K.font(g, size, o); const wd = g.measureText(str).width; size = Math.min(130, Math.floor(size * 800 / wd)); K.font(g, size, o);
    const sp = g.measureText(' ').width, tw = ln.reduce((a, w) => a + g.measureText(w[0]).width, 0) + sp * (ln.length - 1);
    let x = 540 - tw / 2; const base = y + size * .9;
    for (const [w, col] of ln) { g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 22; g.shadowOffsetY = 6;
      const ww = K.text(g, 'th' + li + w, w, x, base, { ...o, size, color: col, stroke: 'rgba(10,8,14,.9)', strokeW: size * .07 }); g.restore(); x += ww + sp; }
    y += size * 1.08;
  });
  K.block(g, 'thsub', '14 fakta · dengan dalil sahih', { x: 160, y: y + 4, w: 760, h: 56 }, { family: 'Corm', weight: 500, italic: true, size: 46, min: 30, color: '#f0dcb4', align: 'center', valign: 'middle' });
}
function thumbIcon(g, c) {   // central icon: the Name in gold above an open mushaf on a rehal; a tear keeps falling onto the page
  const { K, t, lt } = c, br = 1 + .06 * Math.sin(t * 2.2);
  glow(g, 540, 800, 330 * br, .7); glow(g, 540, 1090, 260, .4);
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 18; g.shadowOffsetY = 8;
  K.block(g, 'name', 'الله', { x: 330, y: 650, w: 420, h: 270 }, { family: 'Amiri', weight: 700, size: 220, min: 120, lh: 1.25, color: GOLD, align: 'center', valign: 'middle' }); g.restore();
  mushaf(g, c, 540, 1140, 1);
  const per = 1.7, u = ((lt + 1.0) % per) / per, fall = K.seg(u, 0, .55), ty = 960 + 150 * fall * fall, ta = fall < 1 ? 1 : 0;
  if (ta) { g.save(); g.translate(600, ty); g.fillStyle = 'rgba(215,235,255,.95)'; g.shadowColor = '#bfe0ff'; g.shadowBlur = 16;
    g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(10, -4, 12, 6, 0, 12); g.bezierCurveTo(-12, 6, -10, -4, 0, -20); g.fill(); g.restore(); }
  const rp = K.seg(u, .55, 1); if (rp > 0) { g.save(); g.globalAlpha = 1 - rp; g.strokeStyle = '#d8ecff'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(600, 1118, 10 + rp * 70, 3 + rp * 14, 0, 0, TAU); g.stroke(); g.restore(); }
}
function mushaf(g, c, cx, cy, a) {   // open book on a rehal; page "script" is abstract lines, never letters
  g.save(); g.globalAlpha = a;
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round'; g.shadowColor = 'rgba(255,190,110,.8)'; g.shadowBlur = 14;
  g.beginPath(); g.moveTo(cx - 120, cy + 10); g.lineTo(cx + 110, gy(cx + 110) - 4); g.moveTo(cx + 120, cy + 10); g.lineTo(cx - 110, gy(cx - 110) - 4); g.stroke();
  g.shadowBlur = 0;
  for (const sd of [-1, 1]) {
    const P = (u, v) => [cx + sd * (8 + u * 230), cy - 70 + v * 90 + Math.sin(u * Math.PI) * -16 * (1 - v) + u * 22];
    g.fillStyle = '#1d3a2c'; g.beginPath(); const q = [P(0, 0), P(1.04, -.04), P(1.04, 1.06), P(0, 1.06)]; g.moveTo(q[0][0], q[0][1] - 4); q.forEach(p => g.lineTo(p[0], p[1] + 6)); g.fill();
    const pg = g.createLinearGradient(cx, 0, cx + sd * 240, 0); pg.addColorStop(0, '#cdb88f'); pg.addColorStop(.25, '#f3e6c8'); pg.addColorStop(1, '#efe0bf');
    g.fillStyle = pg; g.beginPath(); for (let k = 0; k <= 20; k++) { const p = P(k / 20, 0); k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let k = 20; k >= 0; k--) { const p = P(k / 20, 1); g.lineTo(p[0], p[1]); } g.fill();
    g.strokeStyle = 'rgba(90,70,40,.55)'; g.lineWidth = 2.2;
    for (let r = 0; r < 7; r++) { g.beginPath(); for (let k = 2; k <= 18; k++) { const p = P(k / 20, .14 + r * .12); const wob = Math.sin(k * 2.7 + r * 5 + sd) * 1.6; k === 2 ? g.moveTo(p[0], p[1] + wob) : g.lineTo(p[0], p[1] + wob); } g.stroke(); }
  }
  g.restore();
}

// ---------------------------------------------------------------- the acted moments (world space; ground = gy)
const M = {
  door(g, c) {   // a door of light opens on the hill; a small figure walks toward it
    const { K, lt, t } = c, u = K.eo(K.seg(lt, .1, 1.3)), dx = 640, dy = gy(dx), dw = 120, dh = 230;
    glow(g, dx, dy - dh / 2, 260 + 80 * u, .5 * u + .2);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,180,${.18 * u})`; g.beginPath(); g.moveTo(dx - dw / 2, dy); g.lineTo(dx + dw / 2, dy); g.lineTo(dx + dw * 1.8, dy + 140); g.lineTo(dx - dw * 1.8, dy + 140); g.fill(); g.restore();
    g.fillStyle = '#fff3d6'; g.shadowColor = WARM; g.shadowBlur = 40; g.fillRect(dx - dw / 2, dy - dh, dw, dh); g.shadowBlur = 0;
    g.fillStyle = INK; g.beginPath(); g.moveTo(dx - dw / 2, dy - dh); g.lineTo(dx - dw / 2 + dw * (1 - u), dy - dh - 14 * (1 - u)); g.lineTo(dx - dw / 2 + dw * (1 - u), dy + 8 * (1 - u)); g.lineTo(dx - dw / 2, dy); g.fill();
    g.strokeStyle = '#0a0c18'; g.lineWidth = 12; g.strokeRect(dx - dw / 2 - 6, dy - dh - 6, dw + 12, dh + 6);
    const fx = K.lerp(300, 500, K.seg(lt, 0, c.d)); fig(g, fx, gy(fx) + 2, 190, 'walk', t, { walk: 1, speed: 6 });
  },
  shelter(g, c) {   // rain falls and slides off a dome of light over a sitting figure
    const { K, lt, t } = c, u = K.eo(K.seg(lt, .15, 1.1)), cx = 540, cy = gy(540), R = 250 * u;
    for (let i = 0; i < 90; i++) { const x = 140 + K.hash(i, 1) * 800, sp = 700 + K.hash(i, 2) * 300, y0 = 700 + ((t * sp + K.hash(i, 3) * 900) % 620);
      const dd = Math.hypot(x - cx, y0 - cy); if (dd < R + 6 && y0 < cy) continue;
      g.strokeStyle = 'rgba(170,190,240,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 4, y0 + 22); g.stroke(); }
    if (R > 4) { glow(g, cx, cy - 60, R * 1.1, .45);
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,214,150,.9)'; g.lineWidth = 5; g.shadowColor = WARM; g.shadowBlur = 24;
      g.beginPath(); g.arc(cx, cy, R, Math.PI, TAU); g.stroke(); g.fillStyle = 'rgba(255,214,150,.08)'; g.fill(); g.restore();
      for (let i = 0; i < 8; i++) { const an = Math.PI + ((i / 8 + t * .12) % 1) * Math.PI; glow(g, cx + Math.cos(an) * R, cy + Math.sin(an) * R, 18, .7); } }
    fig(g, cx, cy + 2, 150, 'sit', t);
  },
  dhikr(g, c) {   // rings rise from a remembering heart; light comes back down onto it
    const { K, lt, t } = c, cx = 540, cy = gy(540);
    for (let k = 0; k < 4; k++) { const u = ((lt * .55 + k / 4) % 1); g.save(); g.globalAlpha = (1 - u) * .8; g.strokeStyle = GOLD; g.lineWidth = 3; g.shadowColor = WARM; g.shadowBlur = 12;
      g.beginPath(); g.ellipse(cx, cy - 110 - u * 380, 40 + u * 170, 12 + u * 40, 0, 0, TAU); g.stroke(); g.restore(); }
    for (let i = 0; i < 26; i++) { const u = (lt * .5 + K.hash(i, 4)) % 1, x = cx + (K.hash(i, 5) - .5) * 300 * (1 - u); glow(g, x, 700 + u * (cy - 790), 14, .8 * Math.sin(u * Math.PI)); }
    glow(g, cx, cy - 85, 90 + 14 * Math.sin(t * 3), .8); fig(g, cx, cy + 2, 160, 'sit', t, { hands: 1 });
  },
  walk(g, c) {   // small steps toward Him; a light comes RUNNING
    const { K, lt, t, d } = c, fx = K.lerp(220, 380, K.seg(lt, 0, d * .8));
    for (let k = 0; k < 7; k++) { const px = 200 + k * 28; if (px > fx - 20) break; g.fillStyle = `rgba(255,214,150,${.25 + .08 * k})`; g.beginPath(); g.ellipse(px, gy(px) + 6 + (k % 2) * 6, 9, 4, 0, 0, TAU); g.fill(); }
    fig(g, fx, gy(fx) + 2, 180, 'walk', t, { walk: 1, speed: 5 });
    const u = K.ei(K.seg(lt, .5, 1.6)), ox = K.lerp(1020, fx + 80, u), oy = gy(ox) - 120;
    for (let k = 1; k <= 8; k++) glow(g, ox + k * 26 * (1 - K.seg(lt, 1.6, 2)), oy, 70 - k * 6, .18);
    glow(g, ox, oy, 120, .95); if (lt > 1.6) glow(g, fx + 40, oy, 330 * K.eo(K.seg(lt, 1.6, 2.2)), .45);
  },
  mother(g, c) {   // a mother holds her child; a far greater warmth surrounds them both
    const { K, lt, t } = c, u = K.eo(K.seg(lt, .3, 2)), cx = 540, cy = gy(540);
    glow(g, cx, cy - 120, 120 + 420 * u, .35 + .3 * u);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,214,150,${.5 * u})`; g.lineWidth = 3;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx, cy - 120, (140 + k * 90) * u, 0, TAU); g.stroke(); } g.restore();
    fig(g, cx, cy + 2, 220, 'mother', t);
  },
  pulse(g, c) {   // a heartbeat of light runs through the sitting figure: nearer than the neck vein
    const { K, lt, t } = c, cx = 540, cy = gy(540), yl = cy - 95, head = (lt * 420) % 1400 - 200;
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,224,170,1)'; g.lineWidth = 6; g.shadowColor = WARM; g.shadowBlur = 24; g.beginPath();
    for (let x = 80; x <= 1000; x += 4) { const ph = ((x - 80) % 300) / 300, y = ph > .42 && ph < .58 ? yl - Math.sin((ph - .42) / .16 * TAU) * 60 * Math.exp(-(((ph - .5) / .05) ** 2)) : yl;
      const a = Math.max(0, 1 - Math.abs(x - head) / 380); g.globalAlpha = .35 + .65 * a; x === 80 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke(); g.restore();
    const beat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8); glow(g, cx, cy - 100, 70 + 70 * beat, .9);
    fig(g, cx, cy + 2, 160, 'sit', t);
  },
  forgive(g, c) {   // dark blots above a kneeling figure dissolve into rising light — again and again
    const { K, lt, t } = c, cx = 540, cy = gy(540);
    for (let i = 0; i < 22; i++) { const cyc = (lt * .8 + K.hash(i, 6)) % 1, x = cx + (K.hash(i, 7) - .5) * 360, y = cy - 200 - K.hash(i, 8) * 300 - cyc * 160;
      const dark = 1 - K.seg(cyc, .2, .6); g.fillStyle = `rgba(8,9,18,${.85 * dark})`; g.beginPath(); g.arc(x, y, 16 + K.hash(i, 9) * 16, 0, TAU); g.fill(); glow(g, x, y, 30, (1 - dark) * (1 - K.seg(cyc, .8, 1)) * .9); }
    glow(g, cx, cy - 40, 160, .5); fig(g, cx - 20, cy + 2, 170, 'bow', t);
  },
  onesin(g, c) { ledger(g, c, 'one'); },
  turnstar(g, c) { ledger(g, c, 'star'); },
  multiply(g, c) {   // one good deed, then 10, then 700 lights
    const { K, lt, t } = c, n = Math.floor(K.lerp(1, 700, K.ei(K.seg(lt, .4, 2)))), cx = 540, cy = gy(540);
    for (let i = 0; i < n; i++) { const a = K.hash(i, 10) * TAU, r = (i === 0 ? 0 : 60 + K.hash(i, 11) * 520) * K.eo(K.seg(lt, .4, 2.1)); const x = cx + Math.cos(a) * r * 1.0, y = 1010 + Math.sin(a) * r * .5;
      if (i < 12) star(g, x, y, i === 0 ? 34 : 16, 1, t * .5 + i); else { g.fillStyle = `rgba(255,236,190,${.5 + .5 * K.hash(i, 12)})`; g.fillRect(x, y, 3, 3); } }
    glow(g, cx, 1010, 200, .4);
    const v = lt < .8 ? '×1' : lt < 1.3 ? '×10' : '×' + K.countUp('700', K.seg(lt, 1.1, 2.1));
    g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 16; K.block(g, 'mult', v, { x: 290, y: 1080, w: 500, h: 150 }, { family: 'Corm', weight: 500, size: 140, min: 80, lh: 1, color: GOLD, align: 'center', valign: 'middle' }); g.restore();
    fig(g, 180, gy(180) + 2, 130, 'hands', t);
  },
  seed(g, c) {   // a seed of light already grows before the hand has done anything
    const { K, lt, t } = c, cx = 560, cy = gy(cx), u = K.eo(K.seg(lt, .3, 2.2)), hh = 300 * u;
    glow(g, cx, cy - 6, 60 + 120 * u, .8);
    g.save(); g.strokeStyle = '#ffe3a8'; g.lineCap = 'round'; g.shadowColor = WARM; g.shadowBlur = 18; g.lineWidth = 7; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx - 20, cy - hh * .5, cx + 6, cy - hh); g.stroke();
    for (let k = 0; k < 6; k++) { const lu = K.seg(u, .15 + k * .13, .35 + k * .13); if (lu <= 0) continue; const yy = cy - hh * (.25 + k * .13), sd = k % 2 ? 1 : -1, ln = 70 * lu * (1 - k * .08);
      g.fillStyle = '#ffd98a'; g.beginPath(); g.moveTo(cx - 8 * (yy - cy) / hh, yy); g.quadraticCurveTo(cx + sd * ln * .6, yy - ln * .5, cx + sd * ln, yy - ln * .15); g.quadraticCurveTo(cx + sd * ln * .5, yy + 6, cx, yy); g.fill(); }
    g.restore(); if (u > .9) star(g, cx + 6, cy - hh - 20, 22 * K.seg(lt, 2, 2.4), 1, t);
    fig(g, 400, gy(400) + 2, 150, 'sitbow', t);
  },
  night(g, c) {   // the last third of the night: light comes down, prayers rise to meet it
    const { K, lt, t } = c, cx = 540, cy = gy(540);
    for (let i = 0; i < 60; i++) { const x = 100 + K.hash(i, 13) * 880, y = 700 + K.hash(i, 14) * 420, tw = .4 + .6 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,240,200,${tw * .8})`; g.beginPath(); g.arc(x, y, 1.5 + K.hash(i, 15) * 2, 0, TAU); g.fill(); }
    if (!c.K.MOON) { const m = K.mk(200, 200), x = m.getContext('2d'); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(100, 100, 60, 0, TAU); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(128, 84, 52, 0, TAU); x.fill(); c.K.MOON = m; }
    glow(g, 800, 800, 160, .45); g.save(); g.shadowColor = WARM; g.shadowBlur = 40; g.drawImage(c.K.MOON, 720, 700); g.restore();
    const u = K.eo(K.seg(lt, .2, 1.2)), yb = 690 + (cy - 160 - 690) * u;
    g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(0, 690, 0, yb); gr.addColorStop(0, 'rgba(255,225,170,0)'); gr.addColorStop(1, 'rgba(255,232,185,.6)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(cx - 14, 690); g.lineTo(cx + 14, 690); g.lineTo(cx + 110, yb); g.lineTo(cx - 110, yb); g.fill(); g.restore();
    const hand = fig(g, cx, cy + 2, 190, 'hands', t);
    for (let i = 0; i < 10; i++) { const v = (lt * .6 + i / 10) % 1; glow(g, hand[0] + Math.sin(i * 3 + v * 6) * 30, hand[1] - v * 380, 16, Math.sin(v * Math.PI) * .9); }
  },
  lantern(g, c) {   // in the dark, the lamp is lit in the walker's hand — the way ahead appears
    const { K, lt, t, d } = c, on = K.eo(K.seg(lt, .5, 1.2)), fx = K.lerp(250, 520, K.seg(lt, 0, d));
    g.save(); g.fillStyle = `rgba(2,3,8,${.45 * (1 - on * .6)})`; g.fillRect(0, 600, 1080, 1320); g.restore();
    for (let k = 0; k < 9; k++) { const px = fx + 60 + k * 55, a = on * Math.max(0, 1 - k / 9); g.fillStyle = `rgba(255,214,150,${.7 * a})`; g.beginPath(); g.ellipse(px, gy(px) + 10, 16, 5, 0, 0, TAU); g.fill(); }
    const hand = fig(g, fx, gy(fx) + 2, 190, 'lantern', t, { walk: 1, speed: 5 });
    glow(g, hand[0], hand[1], 60 + 240 * on, .25 + .6 * on);
    g.save(); g.fillStyle = on > .1 ? '#ffe9b8' : '#3a3020'; g.shadowColor = WARM; g.shadowBlur = 30 * on; g.fillRect(hand[0] - 10, hand[1] - 14, 20, 26); g.restore();
  },
  love(g, c) {   // light comes down on one person; countless lights gather round; the whole world warms
    const { K, lt, t, d } = c, cx = 540, cy = gy(540), u = K.eo(K.seg(lt, .2, d * .8));
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,190,110,${.16 * u})`; g.fillRect(0, 0, 1080, 1920); g.restore();
    glow(g, cx, cy - 140, 200 + 300 * u, .6);
    for (let i = 0; i < 70; i++) { const a = K.hash(i, 16) * TAU + t * (.3 + K.hash(i, 17) * .5), r = (520 - 330 * u) * (.6 + .4 * K.hash(i, 18));
      glow(g, cx + Math.cos(a) * r, cy - 160 + Math.sin(a) * r * .55, 12 + 8 * K.hash(i, 19), .55 + .45 * Math.sin(t * 3 + i)); }
    fig(g, cx, cy + 2, 200, 'hands', t);
  },
};
function counter(g, c) {
  const { K, lt } = c, v = lt < .8 ? '×1' : lt < 1.3 ? '×10' : '×' + K.countUp('700', K.seg(lt, 1.1, 2.1));
  g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 24; K.block(g, 'mult', v, { x: 240, y: 1040, w: 600, h: 190 }, { family: 'Corm', weight: 500, size: 180, min: 90, lh: 1, color: GOLD, align: 'center', valign: 'middle' }); g.restore();
}
function ledger(g, c, mode) {   // the record: one sin stays one dot; an abandoned bad intention turns into a whole star
  const { K, lt, t } = c, x = 250, y = 800, w = 580, h = 380;
  g.save(); g.translate(540, y + h / 2); g.rotate(-.03); g.translate(-540, -(y + h / 2));
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#e8d6b0'; g.fillRect(x, y, w, h); g.restore();
  g.save(); g.globalAlpha = .8; g.fillStyle = g.createPattern(grain(K), 'repeat'); g.fillRect(x, y, w, h); g.restore();
  g.strokeStyle = 'rgba(120,90,60,.35)'; g.lineWidth = 1.5; for (let r = 1; r < 7; r++) { g.beginPath(); g.moveTo(x + 30, y + r * 52); g.lineTo(x + w - 30, y + r * 52); g.stroke(); }
  g.strokeStyle = 'rgba(138,42,26,.5)'; g.beginPath(); g.moveTo(x + w / 2, y + 20); g.lineTo(x + w / 2, y + h - 20); g.stroke();
  K.text(g, 'lgL', 'KEBAIKAN', x + w * .25, y + 44, { family: 'Corm', weight: 500, size: 30, ls: .12, color: '#7a4a24', align: 'center' });
  K.text(g, 'lgR', 'KEBURUKAN', x + w * .75, y + 44, { family: 'Corm', weight: 500, size: 30, ls: .12, color: '#7a4a24', align: 'center' });
  if (mode === 'one') {
    const f = K.seg(lt, .3, .9), dy = K.lerp(y - 120, y + 190, f * f);
    g.fillStyle = '#14101a'; g.beginPath(); g.arc(x + w * .75, dy, f < 1 ? 14 : 18, 0, TAU); g.fill();
    if (f >= 1) { const a = K.eo(K.seg(lt, 1, 1.4)); g.save(); g.globalAlpha = a; K.text(g, 'one', '1', x + w * .75, y + 300, { family: 'Corm', weight: 500, size: 84, color: '#2a1a10', align: 'center' }); g.restore();
      g.save(); g.globalAlpha = .55 * a; g.strokeStyle = '#7a4a24'; g.setLineDash([6, 8]); g.beginPath(); g.moveTo(x + w * .55, y + 250); g.lineTo(x + w * .95, y + 250); g.stroke(); g.restore(); }
  } else {
    const m = K.eo(K.seg(lt, .6, 1.3)), sx = K.lerp(x + w * .75, x + w * .25, m), sy = y + 190 - Math.sin(m * Math.PI) * 120;
    if (m < .5) { g.fillStyle = `rgba(20,16,26,${1 - m * 2})`; g.beginPath(); g.arc(sx, sy, 18, 0, TAU); g.fill(); }
    star(g, sx, sy, 34 * K.seg(m, .3, 1), 1, t); if (m > .3) glow(g, sx, sy, 90, .6 * m);
    if (m >= 1) { const a = K.eo(K.seg(lt, 1.3, 1.7)); g.save(); g.globalAlpha = a; K.text(g, 'plus', '+1', x + w * .25, y + 320, { family: 'Corm', weight: 500, size: 72, color: '#8a2a1a', align: 'center' }); g.restore(); }
  }
  g.restore();
  fig(g, 180, gy(180) + 2, 130, mode === 'one' ? 'sitbow' : 'sit', t);
}


// ---------------------------------------------------------------- photo version (owner asked for emotional AI images, 2026-12-05):
// the FLUX picture fills the frame with a slow push (Ken Burns), graded dark + warm with film grain; the paper card stays.
function photo(g, c) {
  const { K, lt, d, s, t } = c, u = K.ss(K.seg(lt, 0, d)), z = 1.07 + .08 * u, fx = .5 + (s.i % 2 ? 1 : -1) * .03 * (u - .5);
  const dy = s.motif === 'thumb' ? 190 : 0; if (dy) { g.fillStyle = '#030306'; g.fillRect(0, 0, 1080, dy + 4); }
  K.cover(g, c.img, 0, dy, 1080, 1920, z, fx, .5 + .02 * Math.sin(t * .3));
  const top = g.createLinearGradient(0, 0, 0, 1920); top.addColorStop(0, 'rgba(4,5,12,.62)'); top.addColorStop(.4, 'rgba(4,5,12,.12)'); top.addColorStop(.7, 'rgba(4,5,12,.1)'); top.addColorStop(1, 'rgba(4,5,12,.7)');
  g.fillStyle = top; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,170,90,.18)'; g.fillRect(0, 0, 1080, 1920); g.restore();
  g.save(); g.globalAlpha = .35; g.translate((Math.floor(t * 12) * 37) % 256, (Math.floor(t * 12) * 91) % 256); g.fillStyle = g.createPattern(grain(K), 'repeat'); g.fillRect(-256, -256, 1080 + 512, 1920 + 512); g.restore();
  for (let i = 0; i < 40; i++) { const v = (t * (.02 + K.hash(i, 21) * .03) + K.hash(i, 22)) % 1; glow(g, 80 + K.hash(i, 23) * 920, 1500 - v * 1300, 3 + K.hash(i, 24) * 5, .5 * Math.sin(v * Math.PI)); }   // dust in the light
}
function thumbPhoto(g, c) {
  const { K, t } = c, br = 1 + .05 * Math.sin(t * 2.2);
  glow(g, 540, 1090, 360 * br, .5);
  g.save(); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 22; g.shadowOffsetY = 8;
  K.block(g, 'name', 'الله', { x: 270, y: 900, w: 540, h: 340 }, { family: 'Amiri', weight: 700, size: 300, min: 160, lh: 1.25, color: GOLD, align: 'center', valign: 'middle' }); g.restore();
  thumb(g, c, true);
}

export default function (g, c) {
  const { s, lt, d, t } = c, i = s.i;
  if (c.img) { photo(g, c); if (s.motif === 'thumb') return thumbPhoto(g, c); if (s.motif === 'multiply') counter(g, c); card(g, c); return; }
  // follow the kit's camera (dolly + travel of the near sheets) so the acted moment sits in the paper world
  const dz = 1 + .05 * c.K.ss(c.K.seg(lt, 0, d)), travel = (i % 2 ? 1 : -1) * (lt / d - .5) * 60 * .8 + Math.sin(t * .9) * 1.6;
  g.fillStyle = 'rgba(3,5,14,.4)'; g.fillRect(0, 0, 1080, 1920);   // deeper night for the mood
  g.save(); g.translate(540, 960); g.scale(dz, dz); g.translate(-540, -960); g.translate(travel, 0);
  hill(g, c.K);
  if (s.motif === 'thumb') { thumbIcon(g, c); g.restore(); thumb(g, c); return; }
  (M[s.motif] || (() => {}))(g, c);
  g.restore();
  card(g, c);
}
