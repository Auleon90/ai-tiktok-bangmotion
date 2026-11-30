/* explain-rain.js — preset "rain" for the kartun-cutaway page (EXPLAIN runtime, full-frame 1080×1920).
   A night street (same night world as preset "room"): A = a faceless woman in a long dress and khimar, B = a faceless man (the accuser),
   Rain made of accusation words falls; a gold umbrella ("AN-NUR 26") is given from above to shelter A; B snatches it, folds it and
   hits A with it. Thrown accusation bubbles fly from B, hit a gold shield in front of A (the verse's acquittal), bounce back along a
   dotted trail and stick on B's own chest. Plus a screen-space phone
   full of comments and a "rapor" sheet that gets crossed out. All motion = f(scene time) (HyperFrames-safe). Original design.

   Scene field "diagram": {preset:"rain",
     cam:[[f,x,y,z],...]      world point at screen (540,860); wide street = [0,560,960,1.05]
     rain:0..1                intensity (words + streaks)
     point:"up"|"A"|null      B's arm: up (toward the card), at A, or down;  cover:f  B covers his mouth and bows
     umb:{give:f, take:f, hit:f}   umbrella story (A and B only);  state:"after" = after it (B holds the folded umbrella, A hurt);  regive:f  a new umbrella over A
     words:{at:[f,..], list:[..], shield:f, back:{text,at}, clean:{text,at}}  thrown bubbles → shield → back onto B (one start per word)
     phone:{comments:[..], at:[..], strike:f, stamp:"..", eyebrow:".."}   screen-space phone
     rapor:{at:f, strike:f}   screen-space report sheet that gets an X
     labels:[{text,x,y,at,out?,bg?}]  world-space pills;  card:{...} shared card (E.card) }
   World: ground y 1250; A x 330, B x 700 (moves); umbrella canopy ~95 above its origin, shaft 150 below. */
(function () {
  const E = window.EXPLAIN, U = E.util, { clamp, lerp } = U;
  const el = (tag, a, p) => E.el(tag, a, p);
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const K = { sky1: '#0e1a33', sky2: '#26385c', ink: '#1c232e', sil: '#2b3440', silA: '#3b4a63', silC: '#34404f',
    wall: ['#e9d6b4', '#d7c3a0', '#e3cfae', '#cdb894'], roof: '#7a3b2e', win: '#ffd877', side: '#9aa0a8', road: '#3c414a',
    gold: '#e9b23a', gold2: '#c48d1c', rain: '#cfd8ff', red: '#d62f1d' };
  const WORDS = ['KEJI', 'PANTAS', 'AIB', 'FITNAH', 'CERMINAN', 'MURAHAN', 'KUALAT', 'DOSA'];
  const wrap = (s, n) => { const out = []; let cur = ''; String(s || '').split(/\s+/).forEach(w => { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const T = (p, x, y, s, o = {}) => { const t = el('text', { x, y, 'text-anchor': o.anchor || 'middle', 'font-family': o.font || 'Fredoka', 'font-weight': o.w || 700, 'font-size': o.size || 36, fill: o.fill || K.ink, 'letter-spacing': o.ls || 0 }, p); t.textContent = s; return t; };
  function pill(p, text, bg = K.ink, fg = '#fff', size = 40) { const g = el('g', { opacity: 0 }, p), w = text.length * size * .62 + 40;
    el('rect', { x: -w / 2, y: -size * .9, width: w, height: size * 1.8, rx: 14, fill: bg, stroke: '#fff', 'stroke-width': 4 }, g);
    T(g, 0, size * .36, text, { size, fill: fg, ls: 1.5 }); return g; }
  const line = (p, w, c) => el('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, p);
  const M = pts => 'M' + pts.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L');

  function street(g, i) {
    const defs = el('defs', {}, g), sky = el('linearGradient', { id: 'nsky' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el('stop', { offset: 0, 'stop-color': K.sky1 }, sky); el('stop', { offset: 1, 'stop-color': K.sky2 }, sky);
    const gl = el('radialGradient', { id: 'nlamp' + i }, defs); el('stop', { offset: 0, 'stop-color': '#ffd75a', 'stop-opacity': .55 }, gl); el('stop', { offset: 1, 'stop-color': '#ffd75a', 'stop-opacity': 0 }, gl);
    el('rect', { x: -1600, y: -1400, width: 4300, height: 2700, fill: `url(#nsky${i})` }, g);
    const r = E.rng(5); for (let k = 0; k < 50; k++) el('circle', { cx: -800 + r() * 2700, cy: -600 + r() * 1100, r: 2 + r() * 3, fill: '#fff', opacity: .35 + r() * .5 }, g);
    el('circle', { cx: 1000, cy: 520, r: 50, fill: '#f4f0d8' }, g); el('circle', { cx: 1022, cy: 505, r: 45, fill: K.sky1 }, g);
    for (let k = 0; k < 7; k++) { const x = -420 + k * 270, w = 250, h = 300 + (k * 53) % 110, top = 1240 - h;
      el('path', { d: `M${x - 14} ${top} L${x + w / 2} ${top - 120} L${x + w + 14} ${top} Z`, fill: K.roof }, g);
      el('rect', { x, y: top, width: w, height: h, fill: K.wall[k % 4] }, g);
      for (let q = 0; q < 2; q++) el('rect', { x: x + 40 + q * 100, y: top + 60, width: 66, height: 84, rx: 6, fill: (k + q) % 3 ? K.win : '#3a4658', opacity: .95 }, g);
      el('rect', { x: x + 96, y: top + h - 120, width: 60, height: 120, rx: 6, fill: '#6b4a32' }, g); }
    el('rect', { x: 128, y: 700, width: 14, height: 550, fill: '#555c66' }, g); el('path', { d: 'M135 700 q0 -40 50 -40 l20 0', fill: 'none', stroke: '#555c66', 'stroke-width': 12 }, g);
    el('rect', { x: 190, y: 652, width: 44, height: 22, rx: 6, fill: '#fff3a8' }, g);
    el('ellipse', { cx: 212, cy: 1010, rx: 260, ry: 330, fill: `url(#nlamp${i})` }, g);
    el('rect', { x: -1600, y: 1240, width: 4300, height: 50, fill: K.side }, g);
    el('rect', { x: -1600, y: 1290, width: 4300, height: 1400, fill: K.road }, g);
    for (let k = 0; k < 24; k++) el('rect', { x: -1600 + k * 180, y: 1470, width: 100, height: 14, rx: 7, fill: '#e9ebee', opacity: .8 }, g);
  }

  // faceless figures
  function woman(g, x) { const s = el('g', {}, g);
    el('path', { d: `M${x - 34} 1068 L${x + 34} 1068 L${x + 72} 1250 L${x - 72} 1250 Z`, fill: K.silA }, s);
    el('path', { d: `M${x - 40} 1012 A40 40 0 0 1 ${x + 40} 1012 L${x + 50} 1090 Q${x} 1104 ${x - 50} 1090 Z`, fill: K.silA }, s);
    el('circle', { cx: x, cy: 1012, r: 36, fill: K.silA }, s); return s; }
  function man(g, col) { const s = el('g', {}, g), head = el('circle', { r: 38, fill: col }, s), torso = line(s, 64, col), l1 = line(s, 28, col), l2 = line(s, 28, col), arm = line(s, 22, col), arm2 = line(s, 22, col);
    return { s, head, torso, l1, l2, arm, arm2, col }; }
  function poseMan(F, x, o = {}) { const lean = o.lean || 0, bow = o.bow || 0, walk = o.walk || 0, hx = x + lean * 60, hy = 1000 + bow * 16;
    F.head.setAttribute('cx', hx.toFixed(1)); F.head.setAttribute('cy', hy.toFixed(1));
    F.torso.setAttribute('d', M([[x + lean * 40, 1058 + bow * 10], [x, 1160]]));
    const sw = Math.sin(walk) * 22; F.l1.setAttribute('d', M([[x - 12, 1160], [x - 16 + sw, 1250]])); F.l2.setAttribute('d', M([[x + 12, 1160], [x + 16 - sw, 1250]]));
    const sh = [x - 18 + lean * 40, 1068 + bow * 10]; F.arm.setAttribute('d', M([sh, o.elbow || [sh[0] - 6, 1130], o.hand || [sh[0] - 4, 1170]]));
    const sh2 = [x + 18 + lean * 40, 1068 + bow * 10]; F.arm2.setAttribute('d', M([sh2, [sh2[0] + 6, 1130], [sh2[0] + 4, 1170]])); }

  function umbrella(g) { const u = el('g', { opacity: 0 }, g), body = el('g', {}, u);
    const can = el('g', {}, body);
    el('path', { d: 'M-130 0 Q-128 -96 0 -100 Q128 -96 130 0 Q98 -18 65 0 Q32 -18 0 0 Q-32 -18 -65 0 Q-98 -18 -130 0 Z', fill: K.gold, stroke: K.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, can);
    [-65, 0, 65].forEach(x => el('path', { d: `M${x} 0 Q${x * .55} -60 0 -100`, fill: 'none', stroke: K.gold2, 'stroke-width': 4 }, can));
    T(can, 0, -34, 'AN-NUR 26', { size: 24, fill: K.ink, ls: 1 });
    el('path', { d: 'M0 -112 L0 150 q0 26 -22 26 q-18 0 -18 -16', fill: 'none', stroke: K.ink, 'stroke-width': 8, 'stroke-linecap': 'round' }, body);
    return { u, body, can }; }
  function setUmb(Um, x, y, open, rot = 0, a = 1) { Um.u.setAttribute('opacity', a); Um.u.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)} 0 150)`);
    const o = clamp(open); Um.can.setAttribute('transform', `translate(0 ${(1 - o) * 30}) scale(${lerp(.13, 1, o).toFixed(3)} ${lerp(1.5, 1, o).toFixed(3)})`); }

  E.presets.rain = function (B, sp) {
    const i = B.i, d = B.d;
    const cam = el('g', {}, B.layer); street(cam, i);
    const keys = sp.cam || [[0, 560, 960, 1.05]];
    const camAt = f => { if (f <= keys[0][0]) return keys[0]; for (let k = 1; k < keys.length; k++) if (f <= keys[k][0]) { const a = keys[k - 1], b = keys[k], u = ease((f - a[0]) / (b[0] - a[0] || 1)); return [f, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return keys[keys.length - 1]; };
    const AX = 330, CX = 930;
    const Wg = woman(cam, AX);
    const Bm = man(cam, K.sil);
    // shield (the verse's acquittal) in front of A
    const SH = el('g', { opacity: 0 }, cam);
    el('path', { d: `M${AX + 70} 860 Q${AX + 150} 1050 ${AX + 70} 1240`, fill: 'rgba(233,178,58,.18)', stroke: K.gold, 'stroke-width': 12, 'stroke-linecap': 'round' }, SH);
    el('path', { d: `M${AX + 70} 860 Q${AX + 150} 1050 ${AX + 70} 1240 L${AX + 30} 1240 Q${AX + 100} 1050 ${AX + 30} 860 Z`, fill: 'rgba(255,224,102,.22)' }, SH);
    const Ua = umbrella(cam), Uc = umbrella(cam);
    const sparks = [0, 1, 2, 3].map(() => { const g = el('g', { opacity: 0 }, cam); el('path', { d: 'M' + U.star(0, 0, 40, 14, 8).map(p => p.join(' ')).join(' L') + 'Z', fill: '#fff3a8', stroke: K.gold, 'stroke-width': 4 }, g); return g; });
    const pow = el('g', { opacity: 0 }, cam); el('path', { d: 'M' + U.star(0, 0, 54, 22, 9).map(p => p.join(' ')).join(' L') + 'Z', fill: '#ffe066', stroke: K.ink, 'stroke-width': 5 }, pow); T(pow, 0, 12, 'BUK!', { size: 30, font: 'Jakarta', w: 800 });
    // rain
    const R = E.rng(21 + i), drops = [], streaks = [];
    const rainG = el('g', {}, cam);
    for (let k = 0; k < 22; k++) drops.push({ t: T(rainG, 0, 0, WORDS[k % WORDS.length], { size: 26 + (k % 3) * 6, fill: K.rain }), x: -60 + R() * 1240, ph: R(), sp: 260 + R() * 160 });
    for (let k = 0; k < 70; k++) streaks.push({ l: el('path', { stroke: K.rain, 'stroke-width': 3, opacity: .5 }, rainG), x: -60 + R() * 1240, ph: R(), sp: 700 + R() * 300 });
    // words boomerang
    const W = sp.words ? sp.words.list.map((w, k) => { const trail = [], tg = el('g', {}, cam);
      for (let q = 0; q < 28; q++) trail.push(el('circle', { r: 5, fill: q < 14 ? '#ff8a7a' : '#ffe066', opacity: 0 }, tg));
      const g = el('g', { opacity: 0 }, cam), wd = w.length * 26 + 50;
      el('rect', { x: -wd / 2, y: -36, width: wd, height: 72, rx: 20, fill: '#fff', stroke: K.red, 'stroke-width': 6 }, g);
      T(g, 0, 14, w, { size: 40, fill: K.red, font: 'Jakarta', w: 800 }); return { g, k, trail }; }) : [];
    // labels
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink) }));
    // screen-space phone
    let P = null;
    if (sp.phone) { const ph = sp.phone, dim = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: .45 }, B.layer), g = el('g', {}, B.layer);
      el('rect', { x: 202, y: 268, width: 700, height: 1060, rx: 64, fill: 'rgba(0,0,0,.45)' }, g);
      el('rect', { x: 190, y: 250, width: 700, height: 1060, rx: 64, fill: '#11151c' }, g);
      el('rect', { x: 214, y: 290, width: 652, height: 990, rx: 44, fill: '#f4f6f9' }, g);
      el('rect', { x: 470, y: 262, width: 140, height: 18, rx: 9, fill: '#2a2f3a' }, g);
      if (ph.eyebrow) T(g, 540, 352, ph.eyebrow, { size: 28, fill: '#e8553d', ls: 1.5 });
      T(g, 540, 400, 'Komentar', { size: 34, fill: K.ink }); el('line', { x1: 234, y1: 424, x2: 846, y2: 424, stroke: '#d5dae1', 'stroke-width': 3 }, g);
      let y = 470; const items = ph.comments.map((c, k) => { const ig = el('g', { opacity: 0 }, g), ls = wrap(c, 25), h = ls.length * 44 + 56, last = k === ph.comments.length - 1;
        if (last) el('rect', { x: 230, y: y - 20, width: 620, height: h + 10, rx: 18, fill: '#fff4c2' }, ig);
        el('circle', { cx: 278, cy: y + 18, r: 28, fill: ['#9aa3ad', '#b7a28c', '#8fa6c4', '#a99bbd'][k % 4] }, ig);
        el('rect', { x: 322, y: y - 2, width: 120 + (k * 37) % 80, height: 16, rx: 8, fill: '#c3c9d1' }, ig);
        const t0 = y + 52; ls.forEach((ln, j) => T(ig, 322, t0 + j * 44, ln, { size: 34, w: 500, anchor: 'start' }));
        const o = { ig, y, h, t0, n: ls.length }; y += h + 26; return o; });
      const lastC = items[items.length - 1], sy = lastC.t0 + (lastC.n - 1) * 22 - 12;
      const strike = el('path', { d: `M300 ${sy} L840 ${sy + 8}`, fill: 'none', stroke: K.red, 'stroke-width': 12, 'stroke-linecap': 'round' }, g); strike.style.strokeDasharray = 600; strike.style.strokeDashoffset = 600;
      const stamp = el('g', { opacity: 0 }, g), sx = 560, sY = Math.min(1180, lastC.y + lastC.h + 90);
      el('rect', { x: sx - 230, y: sY - 56, width: 460, height: 112, rx: 14, fill: 'rgba(255,255,255,.85)', stroke: K.red, 'stroke-width': 10, transform: `rotate(-9 ${sx} ${sY})` }, stamp);
      T(stamp, sx, sY + 20, ph.stamp || 'KURANG TEPAT', { size: 56, fill: K.red, font: 'Jakarta', w: 800 }).setAttribute('transform', `rotate(-9 ${sx} ${sY})`);
      P = { ph, dim, items, strike, stamp, sx, sY }; }
    // screen-space rapor
    let RP = null;
    if (sp.rapor) { const g = el('g', { opacity: 0 }, B.layer), x = 360, y = 1125;
      el('rect', { x: x + 10, y: y + 12, width: 360, height: 240, rx: 14, fill: 'rgba(0,0,0,.4)' }, g);
      el('rect', { x, y, width: 360, height: 240, rx: 14, fill: '#fffdf5', stroke: K.ink, 'stroke-width': 6 }, g);
      T(g, x + 180, y + 46, 'RAPOR KESALEHAN', { size: 30, font: 'Jakarta', w: 800 });
      [['Pasangan', 'kasar'], ['Status', 'belum menikah'], ['Nilai', '???']].forEach(([a, b], k) => { T(g, x + 30, y + 98 + k * 50, a + ':', { size: 28, anchor: 'start', fill: '#6b717b' }); T(g, x + 170, y + 98 + k * 50, b, { size: 28, anchor: 'start', w: 500 }); });
      const x1 = line(g, 16, K.red), x2 = line(g, 16, K.red);
      RP = { g, x1, x2, x, y }; }
    const CARD = sp.card ? E.card(B, sp.card) : null;

    const after = sp.state === 'after', um = sp.umb || {};
    B.update(lt => {
      const f = clamp(lt / d), [, cx, cy, z] = camAt(f);
      cam.setAttribute('transform', `translate(${(540 - cx * z).toFixed(2)} ${(860 - cy * z).toFixed(2)}) scale(${z.toFixed(4)})`);
      // ---- umbrella story (A and B only): give → B snatches → folds → hits A
      let bx = 700, walk = 0, uaX = AX, uaY = 880, uaOpen = 1, uaRot = 0, uaA = 0, hold = false, hurt = 0, powA = 0;
      const gv = um.give != null ? um.give * d : null, tk = um.take != null ? um.take * d : null, ht = um.hit != null ? um.hit * d : null;
      if (gv != null) { const u = clamp((lt - gv) / 1.1); uaA = u > 0 ? 1 : 0; uaY = lerp(250, 880, ease(clamp(u / .7))); uaOpen = ease(clamp((u - .65) / .35)); }
      if (tk != null) { const w1 = clamp((lt - tk + 1.3) / 1.3); bx = lerp(700, 470, ease(w1)); walk = w1 > 0 && w1 < 1 ? lt * 9 : 0;
        const tug = clamp((lt - tk) / .35), fold = clamp((lt - tk - .3) / .5);
        if (lt >= tk) { hold = true; uaOpen = 1 - ease(fold); uaX = lerp(AX, bx - 30, ease(tug)); uaY = lerp(880, 900, ease(tug)); uaRot = 18 * Math.sin(Math.PI * tug); } }
      if (after) { uaA = 1; bx = 470; uaOpen = 0; hold = true; uaX = bx - 30; uaY = 900; hurt = sp.regive != null ? 1 - ease(clamp((lt - sp.regive * d - .9) / .5)) : 1; }
      if (ht != null) { const up = clamp((lt - ht + .55) / .4), sw = clamp((lt - ht) / .18), back = clamp((lt - ht - 1.4) / .6);
        uaRot = lerp(lerp(uaRot, 30, ease(up)), -56, ease(sw)) * (1 - back) + 0 * back;
        hurt = Math.max(hurt, ease(clamp((lt - ht - .1) / .25)));
        powA = clamp((lt - ht - .1) / .08) * (1 - clamp((lt - ht - 1.1) / .3)); }
      setUmb(Ua, uaX, uaY, uaOpen, uaRot, uaA);
      pow.setAttribute('opacity', powA); pow.setAttribute('transform', `translate(${AX + 10} 950) scale(${.7 + powA * .5})`);
      // A recoils (leans away from B, crouches) while hurt
      Wg.setAttribute('transform', `rotate(${(-13 * hurt).toFixed(2)} ${AX - 60} 1250) translate(0 ${(hurt * 18).toFixed(1)})`);
      // regive: a new umbrella over A
      let ucOpen = 0, ucA = 0; if (sp.regive != null) { const u = clamp((lt - sp.regive * d) / 1.1); ucA = u > 0 ? 1 : 0; ucOpen = ease(clamp((u - .65) / .35)); setUmb(Uc, AX, lerp(250, 880, ease(clamp(u / .7))), ucOpen, 0, ucA); } else setUmb(Uc, AX, 880, 0, 0, 0);
      // ---- B pose
      const cov = sp.cover != null ? ease(clamp((lt - sp.cover * d) / .5)) : 0;
      let hand = null, elbow = null, lean = 0; const shx = bx - 18;
      let point = sp.point || null;
      if (hold) { elbow = [bx - 20, 1110]; hand = [bx - 30, 1052]; }
      else if (point === 'A') { elbow = [shx - 60, 1060]; hand = [shx - 120, 1046]; }
      else if (point === 'up') { elbow = [shx - 40, 1020]; hand = [shx - 70, 960]; }
      // throwing arm + recoil when a bubble comes back
      if (sp.words) { (sp.words.at || []).forEach((f0, k) => { const t0 = f0 * d, wnd = clamp((lt - t0 + .35) / .35), thr = clamp((lt - t0) / .2);
          if (lt > t0 - .35 && lt < t0 + .5) { hand = [lerp(bx + 40, bx - 120, ease(thr)), lerp(940, 1030, ease(thr))]; elbow = [lerp(bx + 30, bx - 60, ease(thr)), lerp(1040, 1050, ease(thr))]; }
          const hitBack = t0 + 2.0; lean += .22 * clamp((lt - hitBack) / .12) * (1 - clamp((lt - hitBack - .25) / .5)); }); }
      if (cov > 0) { const h0 = hand || [shx - 4, 1170], e0 = elbow || [shx - 6, 1130]; hand = [lerp(h0[0], bx - 30, cov), lerp(h0[1], 1010, cov)]; elbow = [lerp(e0[0], bx - 46, cov), lerp(e0[1], 1100, cov)]; }
      poseMan(Bm, bx, { walk, bow: cov, hand, elbow, lean });
      // ---- rain (blocked under an open umbrella)
      const inten = sp.rain || 0, shelters = [];
      if (uaA && uaOpen > .6 && !hold) shelters.push([uaX, uaY]); if (ucA && ucOpen > .6) shelters.push([AX, 880]);
      const blocked = (x, y) => shelters.some(([sx, sy]) => Math.abs(x - sx) < 135 && y > sy - 70);
      drops.forEach((p, k) => { const H = 1000, y = 240 + ((lt * p.sp + p.ph * H) % H), x = p.x - (y - 240) * .12, show = k < inten * drops.length && !blocked(x, y);
        p.t.setAttribute('x', x.toFixed(1)); p.t.setAttribute('y', y.toFixed(1)); p.t.setAttribute('opacity', show ? .85 * clamp((1250 - y) / 60) : 0); });
      streaks.forEach((s, k) => { const H = 1000, y = 240 + ((lt * s.sp + s.ph * H) % H), x = s.x - (y - 240) * .12, show = k < inten * streaks.length && !blocked(x, y);
        s.l.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} l-5 38`); s.l.setAttribute('opacity', show ? .5 : 0); });
      // ---- words: thrown from B → hit the shield in front of A → bounce back along a dotted trail → stick on B's chest
      if (sp.words) { const ws = sp.words, shA = ws.shield != null ? ease(clamp((lt - ws.shield * d) / .4)) : 0;
        SH.setAttribute('opacity', shA * (.85 + .15 * Math.sin(lt * 5)));
        const q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
        W.forEach(({ g, k, trail }) => { const t0 = (ws.at || [])[k] * d, out = clamp((lt - t0 - .1) / .9), bk = clamp((lt - t0 - 1.1) / .9), stick = lt >= t0 + 2.0;
          const S0 = [bx - 70, 960], HIT = [AX + 112, 930 + k * 50], C1 = [(S0[0] + HIT[0]) / 2, 820 + k * 20], SL = [bx + (k % 2 ? 14 : -14), 1070 + k * 52], C2 = [(HIT[0] + SL[0]) / 2, 1150 + k * 30];
          let p, sc = 1;
          if (lt < t0 + 1.0) p = q(S0, C1, HIT, ease(out)); else if (!stick) p = q(HIT, C2, SL, ease(bk)); else { p = SL; sc = .78; }
          const vis = lt >= t0 + .05 ? 1 : 0;
          g.setAttribute('opacity', vis); g.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${sc}) rotate(${stick ? (k % 2 ? 7 : -7) : 0})`);
          const fade = 1 - clamp((lt - t0 - 3.4) / .8);
          trail.forEach((c, j) => { const leg = j < 14, u = (j % 14 + .5) / 14, pt = leg ? q(S0, C1, HIT, u) : q(HIT, C2, SL, u), seen = leg ? ease(out) >= u : ease(bk) >= u;
            c.setAttribute('cx', pt[0].toFixed(1)); c.setAttribute('cy', pt[1].toFixed(1)); c.setAttribute('opacity', vis && seen ? .9 * fade : 0); });
          const spk = sparks[k % 4], sa = clamp((lt - t0 - 1.0) / .08) * (1 - clamp((lt - t0 - 1.25) / .3));
          spk.setAttribute('opacity', sa); spk.setAttribute('transform', `translate(${HIT[0] - 10} ${HIT[1]}) scale(${.8 + sa * .6})`); }); }
      // ---- labels
      labs.forEach(({ l, g }) => { const a = clamp((lt - (l.at || 0) * d) / .3) * (l.out != null ? 1 - clamp((lt - l.out * d) / .3) : 1); g.setAttribute('opacity', a); g.setAttribute('transform', `translate(${l.x} ${l.y}) scale(${(1 / z).toFixed(4)})`); });
      // ---- phone
      if (P) { const ph = P.ph; P.items.forEach((o, k) => { const a = clamp((lt - ((ph.at || [])[k] ?? (.05 + k * .2)) * d) / .3); o.ig.setAttribute('opacity', a); o.ig.setAttribute('transform', `translate(0 ${(1 - a) * 30})`); });
        if (ph.strike != null) { const s = clamp((lt - ph.strike * d) / .45); P.strike.style.strokeDashoffset = 600 * (1 - s); const u = clamp((lt - ph.strike * d - .5) / .2);
          P.stamp.setAttribute('opacity', u); P.stamp.setAttribute('transform', `translate(${P.sx} ${P.sY}) scale(${1.5 - .5 * u}) translate(${-P.sx} ${-P.sY})`); } }
      // ---- rapor
      if (RP) { const a = clamp((lt - sp.rapor.at * d) / .35), s = clamp((lt - sp.rapor.strike * d) / .5), x = RP.x, y = RP.y;
        RP.g.setAttribute('opacity', a); const L = 1 - s;
        RP.x1.setAttribute('d', M([[x + 30, y + 24], [lerp(x + 30, x + 330, Math.min(1, s * 2)), lerp(y + 24, y + 216, Math.min(1, s * 2))]])); RP.x1.setAttribute('opacity', s > 0 ? 1 : 0);
        const s2 = clamp(s * 2 - 1); RP.x2.setAttribute('d', M([[x + 330, y + 24], [lerp(x + 330, x + 30, s2), lerp(y + 24, y + 216, s2)]])); RP.x2.setAttribute('opacity', s2 > 0 ? 1 : 0); }
      if (CARD) CARD.update(lt);
    });
  };
})();
