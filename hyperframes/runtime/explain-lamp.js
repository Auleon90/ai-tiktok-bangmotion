/* explain-lamp.js — preset "lamp" for the kartun-cutaway page (EXPLAIN runtime, full-frame 1080×1920).
   Same night street as presets "room"/"rain" (series "Ayat yang Sering Salah Dipahami"). Two faceless men are each GIVEN a gold
   lantern from above: A aims his at the sidewalk so a neighbour sees the pothole and steps over it (MENERANGI); B lifts his to his
   own face and turns to show off — the glare blinds a second neighbour who stumbles into the other pothole (MENYILAUKAN).
   Extra rigs for the other scenes: a selfie phone with camera flashes, a screen-space phone of posts that gets struck through and
   stamped, a mocking bubble, three flip-card pairs (Ad-Duha 6–8 ↔ 9–11), arrows "to the Giver" vs "back to me", an empty golden
   throne with light rising (An-Naml 40, no prophet figure) vs a faceless Qarun with his treasure sinking into the ground
   (Al-Qashash 78–81). All motion = f(scene time) (HyperFrames-safe). Original design.

   Scene field "diagram": {preset:"lamp",
     cam:[[f,x,y,z],...]           world point at screen (540,860); wide street = [0,560,960,1.05]
     cast:{A:x|false, B:x|false}   figures (default A 200, B 780); N1/N2 neighbours appear with walk1/walk2
     give:f                        lanterns float down into A's and B's hands (omit = already holding them, lit)
     aim:f                         A aims his lantern at the pothole (cone of light on the sidewalk)     aimOn:true = from the start
     raise:f                       B lifts the lantern to his face, glare + turning                       raiseOn:true = from the start
     walk1:[f0,f1]                 neighbour N1 walks left→right over pothole 1 (hops it when it is lit)
     walk2:[f0,f1], trip:f         neighbour N2 walks right→left toward B, covers his eyes, trips into pothole 2
     selfie:{flash:[f..]}          B holds a phone up, camera flashes (thumbnail)
     phone:{comments,at,strike,stamp,eyebrow}   screen-space phone of posts
     taunt:{at,out,text}           two mocking silhouettes with a speech bubble
     pairs:{at:[6 f], hl:f, rows:[[l,ar,r],...], head, note:{text,at}}   flip-card pairs
     arrows:{up:f, back:f}         gold arrow from A up to the sky "PEMBERI", red arrow curling back into B "DIRIKU"
     throne:f, qarun:f, boast:f, sink:f   An-Naml 40 vs Al-Qashash 78–81
     labels:[{text,x,y,at,out?,bg?}]  world-space pills;  card:{...} shared card (E.card) }
   World: sidewalk top y 1250; pothole 1 x 400, pothole 2 x 980 (N2 trips there); A x 200, B x 780. */
(function () {
  const E = window.EXPLAIN, U = E.util, { clamp, lerp } = U;
  const el = (tag, a, p) => E.el(tag, a, p);
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const K = { sky1: '#0e1a33', sky2: '#26385c', ink: '#1c232e', sil: '#2b3440', silA: '#3b4a63', silN: '#4a3f5c', silQ: '#24292f',
    wall: ['#e9d6b4', '#d7c3a0', '#e3cfae', '#cdb894'], roof: '#7a3b2e', win: '#ffd877', side: '#9aa0a8', road: '#3c414a',
    gold: '#e9b23a', gold2: '#c48d1c', flame: '#fff3a8', red: '#d62f1d', green: '#2fb36b' };
  const H1 = 400, H2 = 980, GY = 1250;
  const wrap = (s, n) => { const out = []; let cur = ''; String(s || '').split(/\s+/).forEach(w => { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const T = (p, x, y, s, o = {}) => { const t = el('text', { x, y, 'text-anchor': o.anchor || 'middle', 'font-family': o.font || 'Fredoka', 'font-weight': o.w || 700, 'font-size': o.size || 36, fill: o.fill || K.ink, 'letter-spacing': o.ls || 0, direction: o.rtl ? 'rtl' : 'ltr' }, p); t.textContent = s; return t; };
  function pill(p, text, bg = K.ink, fg = '#fff', size = 40) { const g = el('g', { opacity: 0 }, p), w = text.length * size * .62 + 40;
    el('rect', { x: -w / 2, y: -size * .9, width: w, height: size * 1.8, rx: 14, fill: bg, stroke: '#fff', 'stroke-width': 4 }, g);
    T(g, 0, size * .36, text, { size, fill: fg, ls: 1.5 }); return g; }
  const line = (p, w, c) => el('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
  const M = pts => 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L');
  const star = (p, r1, r2, n, fill, stroke) => el('path', { d: 'M' + U.star(0, 0, r1, r2, n).map(q => q.join(' ')).join(' L') + 'Z', fill, stroke: stroke || 'none', 'stroke-width': 4 }, p);

  function street(g, i) {
    const defs = el('defs', {}, g), sky = el('linearGradient', { id: 'lsky' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': K.sky1 }, sky); el('stop', { offset: 1, 'stop-color': K.sky2 }, sky);
    const gl = el('radialGradient', { id: 'lglow' + i }, defs); el('stop', { offset: 0, 'stop-color': '#ffd75a', 'stop-opacity': .75 }, gl); el('stop', { offset: 1, 'stop-color': '#ffd75a', 'stop-opacity': 0 }, gl);
    const gw = el('radialGradient', { id: 'lglare' + i }, defs); el('stop', { offset: 0, 'stop-color': '#ffffff', 'stop-opacity': .95 }, gw); el('stop', { offset: .35, 'stop-color': '#fff3a8', 'stop-opacity': .55 }, gw); el('stop', { offset: 1, 'stop-color': '#ffd75a', 'stop-opacity': 0 }, gw);
    const cn = el('linearGradient', { id: 'lcone' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); el('stop', { offset: 0, 'stop-color': '#ffe680', 'stop-opacity': .55 }, cn); el('stop', { offset: 1, 'stop-color': '#ffe680', 'stop-opacity': .12 }, cn);
    const bm = el('linearGradient', { id: 'lbeam' + i, x1: 0, y1: 1, x2: 0, y2: 0 }, defs); el('stop', { offset: 0, 'stop-color': '#ffe680', 'stop-opacity': .7 }, bm); el('stop', { offset: 1, 'stop-color': '#ffe680', 'stop-opacity': 0 }, bm);
    const cp = el('clipPath', { id: 'lclip' + i, clipPathUnits: 'userSpaceOnUse' }, defs); el('rect', { x: -1600, y: -1400, width: 4300, height: 1400 + GY + 14 }, cp);
    el('rect', { x: -1600, y: -1400, width: 4300, height: 2700, fill: `url(#lsky${i})` }, g);
    const r = E.rng(5); for (let k = 0; k < 50; k++) el('circle', { cx: -800 + r() * 2700, cy: -600 + r() * 1100, r: 2 + r() * 3, fill: '#fff', opacity: .35 + r() * .5 }, g);
    el('circle', { cx: 1000, cy: 520, r: 50, fill: '#f4f0d8' }, g); el('circle', { cx: 1022, cy: 505, r: 45, fill: K.sky1 }, g);
    for (let k = 0; k < 7; k++) { const x = -420 + k * 270, w = 250, h = 300 + (k * 53) % 110, top = 1240 - h;
      el('path', { d: `M${x - 14} ${top} L${x + w / 2} ${top - 120} L${x + w + 14} ${top} Z`, fill: K.roof }, g);
      el('rect', { x, y: top, width: w, height: h, fill: K.wall[k % 4], opacity: .82 }, g);
      for (let q = 0; q < 2; q++) el('rect', { x: x + 40 + q * 100, y: top + 60, width: 66, height: 84, rx: 6, fill: (k + q) % 3 ? '#3a4658' : K.win, opacity: .95 }, g);
      el('rect', { x: x + 96, y: top + h - 120, width: 60, height: 120, rx: 6, fill: '#6b4a32' }, g); }
    el('rect', { x: -1600, y: 1240, width: 4300, height: 50, fill: K.side }, g);
    el('rect', { x: -1600, y: 1290, width: 4300, height: 1400, fill: K.road }, g);
    for (let k = 0; k < 24; k++) el('rect', { x: -1600 + k * 180, y: 1470, width: 100, height: 14, rx: 7, fill: '#e9ebee', opacity: .8 }, g);
    // a dark night: a thin dim layer so the lanterns read
    el('rect', { x: -1600, y: -1400, width: 4300, height: 4200, fill: '#070b18', opacity: .28 }, g);
    [H1, H2].forEach(x => { el('ellipse', { cx: x, cy: GY + 12, rx: 66, ry: 15, fill: '#0b0e14' }, g); el('path', { d: `M${x - 66} ${GY + 12} Q${x} ${GY + 34} ${x + 66} ${GY + 12}`, fill: 'none', stroke: '#6b717b', 'stroke-width': 4 }, g); });
  }

  function man(g, col, w = 1) { const s = el('g', {}, g), head = el('circle', { r: 38, fill: col }, s), torso = line(s, 64 * w, col), l1 = line(s, 28, col), l2 = line(s, 28, col), arm = line(s, 22, col), arm2 = line(s, 22, col);
    return { s, head, torso, l1, l2, arm, arm2, col }; }
  function poseMan(F, x, o = {}) { const lean = o.lean || 0, bow = o.bow || 0, walk = o.walk || 0, hx = x + lean * 60, hy = 1000 + bow * 16;
    F.head.setAttribute('cx', hx.toFixed(1)); F.head.setAttribute('cy', hy.toFixed(1));
    F.torso.setAttribute('d', M([[x + lean * 40, 1058 + bow * 10], [x, 1160]]));
    const sw = Math.sin(walk) * 22; F.l1.setAttribute('d', M([[x - 12, 1160], [x - 16 + sw, 1250]])); F.l2.setAttribute('d', M([[x + 12, 1160], [x + 16 - sw, 1250]]));
    const sh = [x - 18 + lean * 40, 1068 + bow * 10]; F.arm.setAttribute('d', M([sh, o.elbow || [sh[0] - 6, 1130], o.hand || [sh[0] - 4, 1170]]));
    const sh2 = [x + 18 + lean * 40, 1068 + bow * 10]; F.arm2.setAttribute('d', M([sh2, o.elbow2 || [sh2[0] + 6, 1130], o.hand2 || [sh2[0] + 4, 1170]])); }

  function lantern(g, i) { const L = el('g', { opacity: 0 }, g), glow = el('ellipse', { cx: 0, cy: 20, rx: 120, ry: 120, fill: `url(#lglow${i})` }, L);
    el('path', { d: 'M-14 -46 Q0 -66 14 -46', fill: 'none', stroke: K.ink, 'stroke-width': 6 }, L);
    el('path', { d: 'M-26 -24 L-16 -44 L16 -44 L26 -24 Z', fill: K.gold2, stroke: K.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, L);
    const glass = el('rect', { x: -24, y: -24, width: 48, height: 62, rx: 8, fill: '#fff8d0', stroke: K.ink, 'stroke-width': 5 }, L);
    const flame = el('path', { d: 'M0 -12 Q12 8 0 22 Q-12 8 0 -12 Z', fill: '#ff9a2e' }, L);
    [-10, 10].forEach(x => el('line', { x1: x, y1: -24, x2: x, y2: 38, stroke: K.gold2, 'stroke-width': 4 }, L));
    el('rect', { x: -30, y: 36, width: 60, height: 14, rx: 5, fill: K.gold, stroke: K.ink, 'stroke-width': 5 }, L);
    return { L, glow, glass, flame }; }
  function setLantern(Ln, x, y, a, lit, t, big = 1) { Ln.L.setAttribute('opacity', a); Ln.L.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + 56).toFixed(1)})`);
    const fl = 1 + .08 * Math.sin(t * 11) + .05 * Math.sin(t * 17); Ln.glow.setAttribute('opacity', lit); Ln.glow.setAttribute('transform', `scale(${(fl * big).toFixed(3)})`);
    Ln.glass.setAttribute('fill', lit > .5 ? '#fff8d0' : '#8f98a6'); Ln.flame.setAttribute('opacity', lit); Ln.flame.setAttribute('transform', `scale(${(.9 + .12 * Math.sin(t * 13)).toFixed(3)})`); }

  E.presets.lamp = function (B, sp) {
    const i = B.i, d = B.d;
    const cam = el('g', {}, B.layer); street(cam, i);
    const keys = sp.cam || [[0, 560, 960, 1.05]];
    const camAt = f => { if (f <= keys[0][0]) return keys[0]; for (let k = 1; k < keys.length; k++) if (f <= keys[k][0]) { const a = keys[k - 1], b = keys[k], u = ease((f - a[0]) / (b[0] - a[0] || 1)); return [f, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return keys[keys.length - 1]; };
    const cast = Object.assign({ A: 200, B: 780 }, sp.cast || {});
    const F = f => f * d;

    // --- throne (An-Naml 40) and Qarun (Al-Qashash 78–81)
    let TH = null; if (sp.throne != null) { const g = el('g', { opacity: 0 }, cam), x = 300;
      const beam = el('path', { d: `M${x - 120} ${GY - 20} L${x - 220} 300 L${x + 220} 300 L${x + 120} ${GY - 20} Z`, fill: `url(#lbeam${i})` }, g);
      el('rect', { x: x - 95, y: 920, width: 190, height: 230, rx: 26, fill: K.gold, stroke: K.ink, 'stroke-width': 7 }, g);
      el('path', { d: `M${x - 95} 940 Q${x} 860 ${x + 95} 940`, fill: K.gold, stroke: K.ink, 'stroke-width': 7 }, g);
      el('circle', { cx: x, cy: 1010, r: 26, fill: '#d62f1d', stroke: K.ink, 'stroke-width': 5 }, g);
      el('rect', { x: x - 130, y: 1140, width: 260, height: 44, rx: 12, fill: K.gold2, stroke: K.ink, 'stroke-width': 7 }, g);
      [x - 112, x + 92].forEach(lx => el('rect', { x: lx, y: 1180, width: 20, height: 70, fill: K.gold2, stroke: K.ink, 'stroke-width': 5 }, g));
      el('rect', { x: x - 150, y: 1060, width: 34, height: 90, rx: 10, fill: K.gold, stroke: K.ink, 'stroke-width': 5 }, g);
      el('rect', { x: x + 116, y: 1060, width: 34, height: 90, rx: 10, fill: K.gold, stroke: K.ink, 'stroke-width': 5 }, g);
      const sp2 = [0, 1, 2, 3, 4, 5].map(k => { const s = el('g', {}, g); star(s, 16, 6, 4, '#fff3a8'); return { s, k }; });
      TH = { g, beam, sp2, x }; }
    let QA = null; if (sp.qarun != null) { const clip = el('g', { 'clip-path': `url(#lclip${i})` }, cam), crack = el('g', { opacity: 0 }, cam), x0 = 1260, x1 = 790;
      cam.insertBefore(crack, clip);
      el('path', { d: `M${x1 - 190} ${GY + 6} L${x1 - 120} ${GY - 4} L${x1 - 60} ${GY + 14} L${x1} ${GY - 2} L${x1 + 70} ${GY + 12} L${x1 + 150} ${GY} L${x1 + 190} ${GY + 8} L${x1 + 150} ${GY + 40} L${x1} ${GY + 30} L${x1 - 150} ${GY + 42} Z`, fill: '#0b0e14', stroke: '#6b717b', 'stroke-width': 4 }, crack);
      const g = el('g', {}, clip), Q = man(g, K.silQ, 1.25);
      const chests = [-150, 140].map(dx => { const c = el('g', {}, g); el('rect', { x: -60, y: -70, width: 120, height: 70, rx: 8, fill: '#7b4f31', stroke: K.ink, 'stroke-width': 6 }, c);
        el('path', { d: 'M-60 -70 Q0 -120 60 -70 Z', fill: '#5e3a22', stroke: K.ink, 'stroke-width': 6 }, c); el('rect', { x: -10, y: -64, width: 20, height: 22, fill: K.gold }, c);
        for (let k = 0; k < 5; k++) el('circle', { cx: -40 + k * 20, cy: -82 - (k % 2) * 10, r: 11, fill: K.gold, stroke: K.gold2, 'stroke-width': 3 }, c); return { c, dx }; });
      const bling = el('g', {}, g); el('path', { d: 'M-36 1080 Q0 1130 36 1080', fill: 'none', stroke: K.gold, 'stroke-width': 9 }, bling); el('circle', { cx: 0, cy: 1122, r: 12, fill: K.gold }, bling);
      const sparks = [0, 1, 2].map(() => { const s = el('g', {}, g); star(s, 18, 7, 4, '#fff3a8'); return s; });
      const bub = el('g', { opacity: 0 }, cam); el('rect', { x: -230, y: -60, width: 460, height: 110, rx: 30, fill: '#fff', stroke: K.ink, 'stroke-width': 6 }, bub);
      el('path', { d: 'M40 48 L80 100 L90 48 Z', fill: '#fff', stroke: K.ink, 'stroke-width': 6 }, bub); el('rect', { x: 34, y: 40, width: 60, height: 12, fill: '#fff' }, bub);
      T(bub, 0, 14, '"KARENA ILMUKU!"', { size: 44, font: 'Jakarta', w: 800, fill: K.red });
      QA = { g, Q, chests, bling, sparks, bub, crack, x0, x1 }; }

    // --- taunt: two mocking silhouettes + bubble
    let TA = null; if (sp.taunt) { const g = el('g', { opacity: 0 }, cam), m1 = man(g, K.silN), m2 = man(g, K.sil);
      const bub = el('g', {}, g); el('rect', { x: -300, y: -70, width: 600, height: 130, rx: 34, fill: '#fff', stroke: K.ink, 'stroke-width': 6 }, bub);
      el('path', { d: 'M60 58 L120 118 L130 58 Z', fill: '#fff', stroke: K.ink, 'stroke-width': 6 }, bub); el('rect', { x: 54, y: 50, width: 80, height: 12, fill: '#fff' }, bub);
      wrap(sp.taunt.text || '"DITINGGALKAN TUHANNYA!"', 22).forEach((ln, k, a) => T(bub, 0, 16 + (k - (a.length - 1) / 2) * 50, ln, { size: 44, font: 'Jakarta', w: 800, fill: K.red }));
      TA = { g, m1, m2, bub }; }

    // --- figures with lanterns
    const A = cast.A !== false ? man(cam, K.silA) : null, Bf = cast.B !== false ? man(cam, K.sil) : null;
    const cone = el('path', { fill: `url(#lcone${i})`, opacity: 0 }, cam); cam.insertBefore(cone, A ? A.s : null);
    const spot = el('ellipse', { cx: H1, cy: GY + 12, rx: 120, ry: 26, fill: '#ffe680', opacity: 0 }, cam); cam.insertBefore(spot, cone);
    const glare = el('g', { opacity: 0 }, cam), rays = el('g', {}, glare);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; el('path', { d: `M${Math.cos(a) * 70} ${Math.sin(a) * 70} L${Math.cos(a - .07) * 340} ${Math.sin(a - .07) * 340} L${Math.cos(a + .07) * 340} ${Math.sin(a + .07) * 340} Z`, fill: '#fff3a8', opacity: .45 }, rays); }
    el('circle', { r: 230, fill: `url(#lglare${i})` }, glare);
    const LA = lantern(cam, i), LB = lantern(cam, i);
    const N1 = sp.walk1 ? man(cam, K.silN) : null, N2 = sp.walk2 ? man(cam, K.silN) : null;
    const pow = el('g', { opacity: 0 }, cam); star(pow, 70, 28, 9, '#ffe066', K.ink); T(pow, 0, 14, 'GUBRAK!', { size: 30, font: 'Jakarta', w: 800 });
    const hop = el('g', { opacity: 0 }, cam); star(hop, 30, 12, 4, '#fff3a8');
    // selfie phone + flash
    const SF = sp.selfie ? (() => { const g = el('g', {}, cam); el('rect', { x: -26, y: -46, width: 52, height: 92, rx: 10, fill: '#11151c', stroke: '#fff', 'stroke-width': 4 }, g);
      const fl = el('g', { opacity: 0 }, cam); el('circle', { r: 260, fill: `url(#lglare${i})` }, fl); star(fl, 90, 26, 8, '#ffffff'); return { g, fl }; })() : null;
    // arrows
    let AR = null; if (sp.arrows) { const up = line(cam, 16, K.gold), upH = el('path', { d: 'M-34 30 L0 -26 L34 30 Z', fill: K.gold, opacity: 0 }, cam), back = line(cam, 16, K.red), backH = el('path', { d: 'M-30 26 L0 -24 L30 26 Z', fill: K.red, opacity: 0 }, cam);
      const upP = [[cast.A + 60, 1000], [cast.A + 80, 820], [cast.A + 120, 600], [cast.A + 160, 430]], ax = cast.B;
      const bkP = []; for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + k / 24 * Math.PI * 1.75; bkP.push([ax + 60 + Math.cos(a) * 150, 880 + Math.sin(a) * 150 + k * 6]); }
      [up, back].forEach(p => { p.style.strokeDasharray = 2000; p.style.strokeDashoffset = 2000; });
      up.setAttribute('d', M(upP)); back.setAttribute('d', M(bkP));
      AR = { up, upH, back, backH, upP, bkP }; }
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink) }));

    // --- screen-space phone of posts
    let P = null;
    if (sp.phone) { const ph = sp.phone, dim = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: .5 }, B.layer), g = el('g', {}, B.layer);
      el('rect', { x: 202, y: 268, width: 700, height: 1060, rx: 64, fill: 'rgba(0,0,0,.45)' }, g);
      el('rect', { x: 190, y: 250, width: 700, height: 1060, rx: 64, fill: '#11151c' }, g);
      el('rect', { x: 214, y: 290, width: 652, height: 990, rx: 44, fill: '#f4f6f9' }, g);
      el('rect', { x: 470, y: 262, width: 140, height: 18, rx: 9, fill: '#2a2f3a' }, g);
      if (ph.eyebrow) T(g, 540, 352, ph.eyebrow, { size: 28, fill: '#e8553d', ls: 1.5 });
      T(g, 540, 400, 'Beranda', { size: 34, fill: K.ink }); el('line', { x1: 234, y1: 424, x2: 846, y2: 424, stroke: '#d5dae1', 'stroke-width': 3 }, g);
      const icons = ['car', 'plane', 'money', 'plane'];
      let y = 456; const items = ph.comments.map((c, k) => { const ig = el('g', { opacity: 0 }, g), ls = wrap(c, 24), h = 70 + ls.length * 42 + 20;
        el('rect', { x: 234, y, width: 612, height: h, rx: 18, fill: '#ffffff', stroke: '#dde2e8', 'stroke-width': 3 }, ig);
        el('circle', { cx: 278, cy: y + 36, r: 22, fill: ['#9aa3ad', '#b7a28c', '#8fa6c4', '#a99bbd'][k % 4] }, ig);
        el('rect', { x: 312, y: y + 26, width: 110 + (k * 37) % 80, height: 16, rx: 8, fill: '#c3c9d1' }, ig);
        // tiny picture of what is shown off
        const px = 790, py = y + 38, ic = el('g', { transform: `translate(${px} ${py})` }, ig); const kind = icons[k % 4];
        if (kind === 'car') { el('rect', { x: -38, y: -6, width: 76, height: 22, rx: 8, fill: '#d62f1d' }, ic); el('path', { d: 'M-24 -6 L-14 -22 L16 -22 L26 -6 Z', fill: '#d62f1d' }, ic); [-20, 20].forEach(cx => el('circle', { cx, cy: 18, r: 8, fill: K.ink }, ic)); }
        else if (kind === 'plane') { el('path', { d: 'M-36 4 L36 -4 L40 2 L-30 12 Z M-6 0 L8 -26 L16 -26 L10 0 Z M-28 6 L-34 -10 L-26 -10 L-18 4 Z', fill: '#2f6db5' }, ic); }
        else { el('rect', { x: -34, y: -18, width: 68, height: 38, rx: 6, fill: '#2fb36b' }, ic); el('circle', { cx: 0, cy: 1, r: 11, fill: '#bdf0cf' }, ic); }
        const t0 = y + 96; ls.forEach((ln, j) => T(ig, 256, t0 + j * 42, ln, { size: 32, w: 500, anchor: 'start' }));
        const o = { ig, y, h, t0, n: ls.length }; y += h + 18; return o; });
      const lastC = items[items.length - 1];
      const strikes = items.map(o => { const s = el('path', { d: `M250 ${o.y + o.h / 2 + 10} L830 ${o.y + o.h / 2 - 6}`, fill: 'none', stroke: K.red, 'stroke-width': 10, 'stroke-linecap': 'round' }, g); s.style.strokeDasharray = 620; s.style.strokeDashoffset = 620; return s; });
      const stamp = el('g', { opacity: 0 }, g), sx = 560, sY = Math.min(1200, lastC.y + lastC.h + 70);
      el('rect', { x: sx - 230, y: sY - 56, width: 460, height: 112, rx: 14, fill: 'rgba(255,255,255,.88)', stroke: K.red, 'stroke-width': 10, transform: `rotate(-9 ${sx} ${sY})` }, stamp);
      T(stamp, sx, sY + 20, ph.stamp || 'KURANG TEPAT', { size: 56, fill: K.red, font: 'Jakarta', w: 800 }).setAttribute('transform', `rotate(-9 ${sx} ${sY})`);
      P = { ph, dim, items, strikes, stamp, sx, sY }; }

    // --- screen-space flip-card pairs
    let PR = null;
    if (sp.pairs) { const pr = sp.pairs, dim = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: 0 }, B.layer), g = el('g', {}, B.layer);
      const head = el('g', { opacity: 0 }, g); T(head, 540, 330, pr.head || 'QS. AD-DUHA: 6–11', { size: 38, fill: '#ffd23f', font: 'Jakarta', w: 800, ls: 2 });
      T(head, 290, 410, 'DULU ENGKAU…', { size: 34, fill: '#fff', ls: 1.5 }); T(head, 800, 410, 'MAKA…', { size: 34, fill: '#fff', ls: 1.5 });
      const cards = []; pr.rows.forEach((row, r) => { const y = 450 + r * 250;
        [0, 1].forEach(side => { const cx = side ? 800 : 290, w = side ? 440 : 440, c = el('g', { opacity: 0 }, g), inn = el('g', {}, c);
          el('rect', { x: cx - w / 2 + 8, y: y + 10, width: w, height: 210, rx: 24, fill: 'rgba(0,0,0,.45)' }, inn);
          el('rect', { x: cx - w / 2, y, width: w, height: 210, rx: 24, fill: side ? '#fffaf0' : '#e9f2ff', stroke: K.ink, 'stroke-width': 7 }, inn);
          const txt = side ? row[2] : row[0];
          if (side && row[1]) T(inn, cx, y + 64, row[1], { size: 50, font: 'Amiri', fill: '#a8740f', rtl: true });
          const ls = wrap(txt, 17), y0 = side && row[1] ? y + 124 : y + 105 - (ls.length - 1) * 21;
          ls.forEach((ln, j) => T(inn, cx, y0 + j * 44, ln, { size: 38, w: 700 }));
          cards.push({ c, inn, cx, y, side, r }); });
        const arr = el('g', { opacity: 0 }, g); el('path', { d: `M520 ${y + 105} L560 ${y + 105}`, stroke: '#ffd23f', 'stroke-width': 12, 'stroke-linecap': 'round' }, arr); el('path', { d: `M556 ${y + 88} L580 ${y + 105} L556 ${y + 122} Z`, fill: '#ffd23f' }, arr);
        cards.push({ arr, r }); });
      const hl = el('rect', { x: 44, y: 450 + 2 * 250 - 20, width: 992, height: 250, rx: 32, fill: 'none', stroke: '#ffd23f', 'stroke-width': 10, opacity: 0 }, g);
      let note = null; if (pr.note) { note = pill(g, pr.note.text, K.red, '#fff', 40); }
      PR = { pr, dim, head, cards, hl, note }; }

    const CARD = sp.card ? E.card(B, sp.card) : null;

    B.update(lt => {
      const f = clamp(lt / d), [, cx, cy, z] = camAt(f);
      cam.setAttribute('transform', `translate(${(540 - cx * z).toFixed(2)} ${(860 - cy * z).toFixed(2)}) scale(${z.toFixed(4)})`);
      // ---- lanterns given from above
      const gv = sp.give != null ? clamp((lt - F(sp.give)) / 1.3) : 1, lit = sp.give != null ? ease(clamp((lt - F(sp.give) - 1.0) / .4)) : 1;
      const drop = ease(clamp(gv / .75)), showL = sp.lanterns === false ? 0 : 1;
      // ---- A
      if (A) { const ax = cast.A, aimU = sp.aimOn ? 1 : sp.aim != null ? ease(clamp((lt - F(sp.aim)) / .6)) : 0;
        const handRest = [ax + 30, 1120], handAim = [ax + 92, 1112], hand = [lerp(handRest[0], handAim[0], aimU), lerp(handRest[1], handAim[1], aimU)];
        let up = null; if (AR && sp.arrows.up != null) up = ease(clamp((lt - F(sp.arrows.up)) / .5));
        const h = up ? [lerp(hand[0], ax + 50, up), lerp(hand[1], 980, up)] : hand;
        poseMan(A, ax, { hand2: h, elbow2: [lerp(ax + 34, ax + 60, aimU), lerp(1130, 1100, aimU)] });
        setLantern(LA, lerp(ax + 150, h[0], drop), lerp(-200, h[1], drop), gv > 0 ? showL : 0, lit, lt);
        const cu = aimU * lit * showL; cone.setAttribute('opacity', cu); spot.setAttribute('opacity', cu * .55);
        cone.setAttribute('d', `M${h[0] - 18} ${h[1] + 70} L${H1 - 130} ${GY + 18} L${H1 + 140} ${GY + 18} L${h[0] + 22} ${h[1] + 70} Z`); }
      else setLantern(LA, 0, 0, 0, 0, lt);
      // ---- B: holds lantern low, then lifts it to his face and turns to show off
      let bRaise = 0, bx = cast.B;
      if (Bf) { bRaise = sp.raiseOn ? 1 : sp.raise != null ? ease(clamp((lt - F(sp.raise)) / .7)) : 0;
        const handLow = [bx - 40, 1118], handFace = [bx - 62, 952];
        let hand = [lerp(handLow[0], handFace[0], bRaise), lerp(handLow[1], handFace[1], bRaise)];
        let hand2 = null, elbow2 = null;
        if (SF) { hand2 = [bx + 70, 930]; elbow2 = [bx + 60, 1020]; }
        if (AR && sp.arrows.back != null) { const u = ease(clamp((lt - F(sp.arrows.back)) / .5)); hand2 = [lerp(bx + 22, bx + 10, u), lerp(1170, 1090, u)]; elbow2 = [bx + 50, 1110]; }
        poseMan(Bf, bx, { hand, elbow: [lerp(bx - 30, bx - 80, bRaise), lerp(1130, 1040, bRaise)], hand2, elbow2, lean: -.12 * bRaise });
        const spin = bRaise > .95 ? Math.cos((lt - (sp.raise != null ? F(sp.raise) : 0)) * 2.4) : 1;
        Bf.s.setAttribute('transform', `translate(${bx} 0) scale(${(Math.abs(spin) < .15 ? .15 * Math.sign(spin || 1) : spin).toFixed(3)} 1) translate(${-bx} 0)`);
        const lx = bx + (hand[0] - bx) * spin;
        setLantern(LB, lerp(bx - 150, lx, drop), lerp(-200, hand[1], drop), gv > 0 ? showL : 0, lit, lt, 1 + bRaise * .6);
        glare.setAttribute('opacity', showL * bRaise * lit * (.85 + .15 * Math.sin(lt * 7)));
        glare.setAttribute('transform', `translate(${lx.toFixed(1)} ${(hand[1] + 70).toFixed(1)}) scale(${(1 + .06 * Math.sin(lt * 5)).toFixed(3)})`);
        rays.setAttribute('transform', `rotate(${(lt * 25).toFixed(1)})`);
        if (SF) { const hx = hand2[0], hy = hand2[1] - 40; SF.g.setAttribute('transform', `translate(${hx} ${hy})`);
          let fa = 0; (sp.selfie.flash || []).forEach(t0 => { const u = lt - F(t0); if (u >= -0.0001 && u < .5) fa = Math.max(fa, 1 - u / .5); });
          SF.fl.setAttribute('opacity', fa); SF.fl.setAttribute('transform', `translate(${hx} ${hy}) scale(${(.6 + fa * .6).toFixed(3)})`); } }
      else { setLantern(LB, 0, 0, 0, 0, lt); glare.setAttribute('opacity', 0); }
      // ---- neighbour 1: walks over pothole 1, hops it when lit
      if (N1) { const [a0, a1] = sp.walk1, u = clamp((lt - F(a0)) / (F(a1) - F(a0))), x = lerp(-120, 640, u);
        const dh = Math.abs(x - H1) < 75 ? Math.sin((x - H1 + 75) / 150 * Math.PI) : 0;
        poseMan(N1, x, { walk: u > 0 && u < 1 ? lt * 9 : 0 }); N1.s.setAttribute('transform', `translate(0 ${(-46 * dh).toFixed(1)})`);
        hop.setAttribute('opacity', dh > .2 ? dh : 0); hop.setAttribute('transform', `translate(${x} ${GY - 10}) scale(${.6 + dh * .6})`); }
      // ---- neighbour 2: walks toward B, blinded, trips into pothole 2
      if (N2) { const [a0, a1] = sp.walk2, tr = sp.trip != null ? F(sp.trip) : 1e9, tend = Math.min(F(a1), tr);
        const u = clamp((lt - F(a0)) / (F(a1) - F(a0))), x = lt < tr ? lerp(1360, H2 - 10, u) : lerp(1360, H2 - 10, clamp((tr - F(a0)) / (F(a1) - F(a0))));
        const blind = clamp((1 - Math.abs(x - bx) / 600) * 2) * bRaise, fall = ease(clamp((lt - tr) / .45));
        poseMan(N2, x, { walk: lt < tend ? lt * 9 : 0, hand: blind > .2 ? [x - 30, 996] : null, elbow: blind > .2 ? [x - 50, 1050] : null, hand2: blind > .2 ? [x + 26, 996] : null, elbow2: blind > .2 ? [x + 50, 1050] : null, bow: blind * .6 });
        N2.s.setAttribute('transform', `rotate(${(-62 * fall).toFixed(1)} ${x - 10} ${GY}) translate(0 ${(fall * 40).toFixed(1)})`);
        const pa = clamp((lt - tr - .25) / .1) * (1 - clamp((lt - tr - 1.4) / .3)); pow.setAttribute('opacity', pa); pow.setAttribute('transform', `translate(${H2 - 120} 1150) scale(${.7 + pa * .4})`); }
      // ---- taunt
      if (TA) { const ta = sp.taunt, a = clamp((lt - F(ta.at)) / .35) * (ta.out != null ? 1 - clamp((lt - F(ta.out)) / .35) : 1);
        TA.g.setAttribute('opacity', a); const jig = Math.sin(lt * 8) * .5 + .5;
        poseMan(TA.m1, 700, { lean: .1 * jig, hand: [650, 1000 - 20 * jig], elbow: [660, 1060] }); poseMan(TA.m2, 860, { lean: -.08 * jig, hand2: [900, 1040 - 30 * jig], elbow2: [900, 1090] });
        TA.bub.setAttribute('transform', `translate(760 780) scale(${(.85 + .15 * a).toFixed(3)})`); }
      // ---- throne
      if (TH) { const a = clamp((lt - F(sp.throne)) / .5); TH.g.setAttribute('opacity', a); TH.beam.setAttribute('opacity', a * (.75 + .25 * Math.sin(lt * 3)));
        TH.sp2.forEach(({ s, k }) => { const ph = (lt * .35 + k / 6) % 1; s.setAttribute('opacity', a * Math.sin(ph * Math.PI)); s.setAttribute('transform', `translate(${TH.x - 120 + (k * 53) % 240} ${1150 - ph * 700}) rotate(${lt * 60})`); }); }
      // ---- Qarun walks out with his treasure, boasts, the earth swallows him
      if (QA) { const w = clamp((lt - F(sp.qarun)) / 3.2), x = lerp(QA.x0, QA.x1, ease(w)), sk = sp.sink != null ? clamp((lt - F(sp.sink)) / 2.2) : 0, dy = ease(sk) * 420;
        poseMan(QA.Q, x, { walk: w > 0 && w < 1 ? lt * 7 : 0, hand: [x - 70, 1150], hand2: [x + 70, 1150] });
        QA.chests.forEach(({ c, dx }) => c.setAttribute('transform', `translate(${x + dx} ${GY})`));
        QA.bling.setAttribute('transform', `translate(${x} 0)`);
        QA.sparks.forEach((s, k) => { const ph = (lt * 1.3 + k / 3) % 1; s.setAttribute('opacity', (1 - sk) * Math.sin(ph * Math.PI)); s.setAttribute('transform', `translate(${x - 120 + k * 120} ${1080 - k * 40}) scale(${.6 + ph * .6})`); });
        const shake = sk > 0 && sk < 1 ? Math.sin(lt * 60) * 6 : 0;
        QA.g.setAttribute('transform', `translate(${shake.toFixed(1)} ${dy.toFixed(1)})`);
        QA.crack.setAttribute('opacity', clamp(sk * 4)); QA.crack.setAttribute('transform', `translate(${QA.x1} ${GY}) scale(${(.3 + .7 * ease(clamp(sk * 2))).toFixed(3)} 1) translate(${-QA.x1} ${-GY})`);
        const ba = sp.boast != null ? clamp((lt - F(sp.boast)) / .3) * (1 - clamp((lt - F(sp.sink || 1)) / .3)) : 0;
        QA.bub.setAttribute('opacity', ba); QA.bub.setAttribute('transform', `translate(${x - 80} 820) scale(${(.85 + .15 * ba).toFixed(3)})`); }
      // ---- arrows
      if (AR) { const ua = sp.arrows.up != null ? clamp((lt - F(sp.arrows.up)) / .7) : 0, ub = sp.arrows.back != null ? clamp((lt - F(sp.arrows.back)) / .8) : 0;
        AR.up.style.strokeDashoffset = 2000 - ease(ua) * 700; AR.back.style.strokeDashoffset = 2000 - ease(ub) * 1400;
        const e1 = AR.upP[AR.upP.length - 1]; AR.upH.setAttribute('opacity', ua > .95 ? 1 : 0); AR.upH.setAttribute('transform', `translate(${e1[0]} ${e1[1] - 20}) rotate(14)`);
        const e2 = AR.bkP[AR.bkP.length - 1], e2b = AR.bkP[AR.bkP.length - 3], ang = Math.atan2(e2[1] - e2b[1], e2[0] - e2b[0]) * 180 / Math.PI + 90;
        AR.backH.setAttribute('opacity', ub > .95 ? 1 : 0); AR.backH.setAttribute('transform', `translate(${e2[0]} ${e2[1]}) rotate(${ang.toFixed(1)})`); }
      // ---- labels
      labs.forEach(({ l, g }) => { const a = clamp((lt - (l.at || 0) * d) / .3) * (l.out != null ? 1 - clamp((lt - l.out * d) / .3) : 1); g.setAttribute('opacity', a); g.setAttribute('transform', `translate(${l.x} ${l.y}) scale(${((1 / z) * (.9 + .1 * a)).toFixed(4)})`); });
      // ---- phone
      if (P) { const ph = P.ph; P.items.forEach((o, k) => { const a = clamp((lt - ((ph.at || [])[k] ?? (.05 + k * .2)) * d) / .3); o.ig.setAttribute('opacity', a); o.ig.setAttribute('transform', `translate(0 ${(1 - a) * 30})`); });
        if (ph.strike != null) { P.strikes.forEach((s, k) => { const u = clamp((lt - ph.strike * d - k * .18) / .3); s.style.strokeDashoffset = 620 * (1 - u); });
          const u = clamp((lt - ph.strike * d - P.strikes.length * .18 - .1) / .2);
          P.stamp.setAttribute('opacity', u); P.stamp.setAttribute('transform', `translate(${P.sx} ${P.sY}) scale(${1.5 - .5 * u}) translate(${-P.sx} ${-P.sY})`); } }
      // ---- pairs
      if (PR) { const pr = PR.pr, at = pr.at || [], first = Math.min(...at);
        PR.dim.setAttribute('opacity', .62 * clamp((lt - F(first) + .3) / .4)); PR.head.setAttribute('opacity', clamp((lt - F(first) + .3) / .4));
        PR.cards.forEach(o => { if (o.arr) { const ri = 3 + o.r, a = clamp((lt - F(at[ri] ?? 1) + .1) / .3); o.arr.setAttribute('opacity', a); return; }
          const idx = o.side ? 3 + o.r : o.r, t0 = F(at[idx] ?? 1), u = clamp((lt - t0) / .45), sx = Math.abs(Math.cos((1 - u) * Math.PI / 2));
          o.c.setAttribute('opacity', u > 0 ? 1 : 0); o.c.setAttribute('transform', `translate(${o.cx} 0) scale(${Math.max(.02, sx).toFixed(3)} 1) translate(${-o.cx} 0)`); });
        if (pr.hl != null) { const a = clamp((lt - F(pr.hl)) / .3); PR.hl.setAttribute('opacity', a * (.75 + .25 * Math.sin(lt * 6))); }
        if (PR.note) { const a = clamp((lt - F(pr.note.at)) / .3); PR.note.setAttribute('opacity', a); PR.note.setAttribute('transform', `translate(540 ${450 + 3 * 250 + 40}) scale(${(1.2 - .2 * a).toFixed(3)})`); } }
      if (CARD) CARD.update(lt);
    });
  };
})();
