/* explain-well.js — preset "well" for the kartun-cutaway page (EXPLAIN runtime, full-frame 1080×1920).
   Series "Ayat yang Sering Salah Dipahami" part 4 (QS. Hud 6, "rezeki nggak akan ke mana"). Same flat cartoon world as presets
   room/rain/lamp (night sky, warm walls, faceless silhouettes), but with a sky that runs through the day (night → dawn → day → dusk).
   One preset, several sets chosen per scene with "set":
     room    a cut-away bedroom: a faceless young man lies in bed scrolling his phone, a dusty job letter on the table, a calendar
             full of crosses, a clock, a window (a bird crosses it), the door (mother calls from it; at dawn he walks out of it)
     phone   the room dimmed + a screen-space chat; one phrase in a bubble is highlighted, struck through and stamped
     parade  a landscape of dābbah (ants, camel, a walking farmer, fish, a bird) that start to move on the word "bergerak"
     sky     timelapse night → dawn → day → dusk: a bird leaves the nest thin, pecks in the field, comes back round-bellied
     well    a cut-away well: water deep in the ground; A lowers and pulls the bucket and drinks; B lies beside it, thirsty
     path    a hill path to a fruit tree (Al-Mulk 15), then a mosque whose people spread out to work after Jumu'ah (Al-Jumu'ah 10)
     camel   a worker with a hoe, light from above; an anonymous companion lets his camel wander, ties it, raises his hands; two tags
             IKHTIAR / ALASAN swap and get stamped
   Scene fields are all fractions f of the scene (0..1); see the storyboard examples/rezeki-hud6.cutaway-well.storyboard.json.
   Common: cam [[f,x,y,z],..] (world point at screen 540,860), tod number or [[f,tod],..] (0 night · 1 dawn · 2 day · 3 dusk),
   iris {in:true, out:true} cartoon iris transitions, labels [{text,x,y,at,out,bg,size}], card / card2 (shared E.card),
   big {lines:[..], at, out, y, hl} outlined title words, flip f (flips card upside down).
   No faces anywhere; the Prophet ﷺ is never drawn (his words are cards). All motion = f(scene time). Original design. */
(function () {
  const E = window.EXPLAIN, U = E.util, { clamp, lerp } = U;
  const el = (tag, a, p) => E.el(tag, a, p);
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const back = p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
  const K = { ink: '#1c232e', sil: '#2b3440', silA: '#3b4a63', silB: '#33405a', silM: '#5a4668', silC: '#3d3a52',
    wall: '#e3cfae', wall2: '#d2bb94', wood: '#8a5a3a', wood2: '#6b4229', gold: '#e9b23a', gold2: '#c48d1c', red: '#d62f1d',
    green: '#2fb36b', grass: '#6fbf5a', grass2: '#4f9c45', soil: '#8a5a33', soil2: '#6f4527', soil3: '#5a3720', water: '#3d9be0',
    water2: '#7cc8f2', stone: '#a7a39b', camel: '#c99a5c', camel2: '#a97c43', paper: '#fffaf0', blue: '#2f6db5' };
  const SKY = [['#0e1a33', '#26385c'], ['#3b3f7d', '#f6a86c'], ['#5fb8e6', '#d9f0f8'], ['#40306b', '#f08a5d']];
  const hex = c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16));
  const mixc = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, k) => Math.round(lerp(v, B[k], u)).toString(16).padStart(2, '0')).join(''); };
  const skyAt = tod => { tod = clamp(tod, 0, 3); const k = Math.min(2, Math.floor(tod)), u = tod - k; return [mixc(SKY[k][0], SKY[k + 1][0], u), mixc(SKY[k][1], SKY[k + 1][1], u)]; };
  const night = tod => tod <= 0 ? 1 : tod < 1 ? 1 - tod : tod > 2.6 ? clamp((tod - 2.6) / .4) * .35 : 0;
  const wrap = (s, n) => { const out = []; let cur = ''; String(s || '').split(/\s+/).forEach(w => { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  const T = (p, x, y, s, o = {}) => { const t = el('text', { x, y, 'text-anchor': o.anchor || 'middle', 'font-family': o.font || 'Fredoka', 'font-weight': o.w || 700, 'font-size': o.size || 36, fill: o.fill || K.ink, 'letter-spacing': o.ls || 0, direction: o.rtl ? 'rtl' : 'ltr' }, p);
    if (o.stroke) { t.setAttribute('stroke', o.stroke); t.setAttribute('stroke-width', o.sw || 12); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke-linejoin', 'round'); }
    t.textContent = s; return t; };
  function pill(p, text, bg = K.ink, fg = '#fff', size = 40) { const g = el('g', { opacity: 0 }, p), w = text.length * size * .66 + 48;
    el('rect', { x: -w / 2, y: -size * .9, width: w, height: size * 1.8, rx: 16, fill: bg, stroke: '#fff', 'stroke-width': 5 }, g);
    T(g, 0, size * .36, text, { size, fill: fg, ls: 1.5 }); return g; }
  const line = (p, w, c, extra = {}) => el('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra }, p);
  const M = pts => 'M' + pts.map(q => q.map(v => (+v).toFixed(1)).join(' ')).join(' L');
  const Q = (a, c, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const star = (p, r1, r2, n, fill, stroke) => el('path', { d: 'M' + U.star(0, 0, r1, r2, n).map(q => q.join(' ')).join(' L') + 'Z', fill, stroke: stroke || 'none', 'stroke-width': 4 }, p);
  const keyed = (keys, f, def) => { if (keys == null) return def; if (typeof keys === 'number') return keys; if (f <= keys[0][0]) return keys[0][1];
    for (let k = 1; k < keys.length; k++) if (f <= keys[k][0]) { const a = keys[k - 1], b = keys[k]; return lerp(a[1], b[1], ease((f - a[0]) / (b[0] - a[0] || 1))); } return keys[keys.length - 1][1]; };
  let UID = 0;
  // strata, stones and roots under a ground line so the lower screen is never a flat slab
  function soil(p, y, x0 = -1600, x1 = 3200, seed = 11) { const g = el('g', {}, p), r = E.rng(seed);
    [[0, K.soil], [70, K.soil2], [190, K.soil3]].forEach(([dy, c]) => el('path', { d: `M${x0} ${y + dy + 10} Q${(x0 + x1) / 2} ${y + dy - 12} ${x1} ${y + dy + 10} L${x1} ${y + 1400} L${x0} ${y + 1400} Z`, fill: c }, g));
    for (let k = 0; k < 70; k++) { const x = x0 + r() * (x1 - x0), yy = y + 30 + r() * 520; el('ellipse', { cx: x, cy: yy, rx: 8 + r() * 20, ry: 6 + r() * 11, fill: k % 3 ? '#7b6a58' : K.stone, opacity: .55 + r() * .3 }, g); }
    for (let k = 0; k < 16; k++) { const x = x0 + r() * (x1 - x0), L = 40 + r() * 90; el('path', { d: `M${x} ${y + 4} q${-14 + r() * 28} ${L * .5} ${-6 + r() * 12} ${L} m0 ${-L * .5} q12 10 22 26`, fill: 'none', stroke: '#c79a6a', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .6 }, g); }
    el('rect', { x: x0, y: y - 4, width: x1 - x0, height: 14, fill: K.grass2 }, g); return g; }

  // ------------------------------------------------------------------ sky (time of day)
  function sky(g, opt = {}) { const id = 'wsky' + (UID++), defs = el('defs', {}, g), lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    const s0 = el('stop', { offset: 0 }, lg), s1 = el('stop', { offset: 1 }, lg);
    el('rect', { x: -2000, y: -1600, width: 5200, height: 4000, fill: `url(#${id})` }, g);
    const stars = el('g', {}, g), r = E.rng(opt.seed || 7); for (let k = 0; k < 60; k++) el('circle', { cx: -900 + r() * 3200, cy: -400 + r() * 1300, r: 2 + r() * 3, fill: '#fff', opacity: .35 + r() * .5 }, stars);
    const moon = el('g', {}, g); el('circle', { cx: 0, cy: 0, r: 46, fill: '#f4f0d8' }, moon); const mcut = el('circle', { cx: 20, cy: -14, r: 42 }, moon);
    const sun = el('g', {}, g); el('circle', { r: 120, fill: '#ffe680', opacity: .25 }, sun); el('circle', { r: 64, fill: '#ffd23f', stroke: '#f2a71b', 'stroke-width': 8 }, sun);
    const clouds = [0, 1, 2].map(k => { const c = el('g', { opacity: .9 }, g); [[0, 0, 70], [60, 10, 55], [-60, 12, 50], [20, -30, 50]].forEach(([x, y, rr]) => el('circle', { cx: x, cy: y, r: rr, fill: '#ffffff' }, c)); return c; });
    const S = { s0, s1, stars, moon, mcut, sun, clouds, opt };
    S.update = (tod, lt) => { const [a, b] = skyAt(tod); s0.setAttribute('stop-color', a); s1.setAttribute('stop-color', b); mcut.setAttribute('fill', a);
      const n = night(tod); stars.setAttribute('opacity', n); moon.setAttribute('opacity', clamp(n * 1.4)); moon.setAttribute('transform', `translate(${opt.moon ? opt.moon[0] : 900} ${opt.moon ? opt.moon[1] : 430})`);
      const su = clamp((tod - .55) / 2.2), sx = lerp(-60, 1140, su), sy = (opt.sunY || 760) - Math.sin(su * Math.PI) * (opt.sunArc || 420);
      sun.setAttribute('opacity', tod > .55 && tod < 3.05 ? clamp((tod - .55) * 3) * clamp((3.05 - tod) * 3) : 0); sun.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
      clouds.forEach((c, k) => { c.setAttribute('opacity', (1 - n) * .85); const x = ((k * 430 + lt * 18 + 200) % 1500) - 200; c.setAttribute('transform', `translate(${x.toFixed(1)} ${(opt.cloudY || 520) + k * 70}) scale(${.8 + k * .15})`); }); };
    return S; }

  // ------------------------------------------------------------------ faceless figure rig (feet at 0, facing right)
  const POSE = {
    stand: { h: [0, -218], n: [0, -182], p: [0, -100], k1: [-6, -50], f1: [-10, 0], k2: [6, -50], f2: [10, 0], e1: [-16, -135], a1: [-14, -96], e2: [16, -135], a2: [14, -96] },
    lie: { h: [-196, -36], n: [-158, -30], p: [-64, -26], k1: [-14, -74], f1: [30, -22], k2: [-4, -70], f2: [44, -22], e1: [-150, -74], a1: [-150, -116], e2: [-128, -70], a2: [-138, -114] },
    sit: { h: [-8, -168], n: [-6, -132], p: [0, -52], k1: [52, -60], f1: [56, 0], k2: [62, -58], f2: [68, 0], e1: [6, -88], a1: [44, -78], e2: [16, -86], a2: [52, -74] },
    pray: { h: [0, -220], n: [0, -182], p: [0, -100], k1: [-6, -50], f1: [-10, 0], k2: [6, -50], f2: [10, 0], e1: [22, -150], a1: [40, -196], e2: [30, -148], a2: [50, -190] },
    reach: { h: [6, -214], n: [4, -180], p: [0, -100], k1: [-6, -50], f1: [-12, 0], k2: [8, -50], f2: [12, 0], e1: [40, -160], a1: [78, -160], e2: [44, -156], a2: [82, -150] },
    pullHi: { h: [-8, -214], n: [-6, -180], p: [0, -100], k1: [-10, -50], f1: [-20, 0], k2: [10, -50], f2: [16, 0], e1: [20, -196], a1: [30, -236], e2: [28, -192], a2: [38, -232] },
    pullLo: { h: [-14, -206], n: [-10, -172], p: [0, -96], k1: [-12, -48], f1: [-22, 0], k2: [10, -48], f2: [16, 0], e1: [14, -136], a1: [26, -110], e2: [20, -132], a2: [30, -108] },
    drink: { h: [-8, -214], n: [-2, -180], p: [0, -100], k1: [-6, -50], f1: [-10, 0], k2: [6, -50], f2: [10, 0], e1: [30, -168], a1: [26, -214], e2: [40, -164], a2: [36, -210] },
    hoeHi: { h: [-10, -212], n: [-8, -178], p: [0, -100], k1: [-10, -50], f1: [-20, 0], k2: [12, -50], f2: [22, 0], e1: [-4, -214], a1: [10, -252], e2: [4, -210], a2: [18, -248] },
    hoeLo: { h: [24, -190], n: [18, -158], p: [0, -92], k1: [-6, -48], f1: [-20, 0], k2: [16, -48], f2: [26, 0], e1: [48, -126], a1: [80, -94], e2: [54, -122], a2: [86, -90] },
    point: { h: [0, -218], n: [0, -182], p: [0, -100], k1: [-6, -50], f1: [-10, 0], k2: [6, -50], f2: [10, 0], e1: [-16, -135], a1: [-14, -96], e2: [38, -196], a2: [56, -238] },
    carry: { h: [0, -218], n: [0, -182], p: [0, -100], k1: [-6, -50], f1: [-10, 0], k2: [6, -50], f2: [10, 0], e1: [-16, -135], a1: [-14, -96], e2: [28, -142], a2: [52, -132] },
  };
  const blend = (A, B, u) => { const o = {}; for (const k in A) o[k] = [lerp(A[k][0], B[k][0], u), lerp(A[k][1], B[k][1], u)]; return o; };
  function fig(p, col, o = {}) { const g = el('g', {}, p), s = el('g', {}, g);
    const legs = [line(s, 22, col), line(s, 22, col)], dress = o.dress ? el('path', { fill: col }, s) : null, torso = line(s, 48, col);
    const arms = [line(s, 19, col), line(s, 19, col)], head = el('circle', { r: 31, fill: col }, s);
    const hood = o.hood ? el('path', { fill: col }, s) : null, turban = o.turban ? el('ellipse', { rx: 34, ry: 15, fill: o.turbanCol || '#e7e1d2' }, s) : null;
    const prop = el('g', {}, s);
    return { g, s, legs, dress, torso, arms, head, hood, turban, prop, col, o }; }
  function setFig(F, x, y, P, o = {}) { const sc = o.s || 1, fl = o.flip ? -1 : 1, ph = o.walk || 0, amp = o.walk != null && o.walk !== 0 ? 1 : 0;
    const p = {}; for (const k in P) p[k] = [P[k][0], P[k][1]];
    if (amp) { const sw = Math.sin(ph); p.k1[0] += sw * 16; p.f1[0] += sw * 30; p.k2[0] -= sw * 16; p.f2[0] -= sw * 30; p.f1[1] -= Math.max(0, -sw) * 10; p.f2[1] -= Math.max(0, sw) * 10;
      if (!o.keepArms) { p.a1[0] -= sw * 18; p.e1[0] -= sw * 8; p.a2[0] += sw * 18; p.e2[0] += sw * 8; } }
    const bob = amp ? Math.abs(Math.sin(ph)) * -6 : 0;
    F.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${(fl * sc).toFixed(3)} ${sc.toFixed(3)})${o.rot ? ` rotate(${o.rot.toFixed(1)})` : ''}`);
    F.g.setAttribute('opacity', o.a == null ? 1 : o.a);
    F.legs[0].setAttribute('d', M([p.p, p.k1, p.f1])); F.legs[1].setAttribute('d', M([p.p, p.k2, p.f2]));
    F.torso.setAttribute('d', M([p.n, p.p]));
    const sh = [p.n[0], p.n[1] + 10]; F.arms[0].setAttribute('d', M([sh, p.e1, p.a1])); F.arms[1].setAttribute('d', M([sh, p.e2, p.a2]));
    F.head.setAttribute('cx', p.h[0].toFixed(1)); F.head.setAttribute('cy', p.h[1].toFixed(1));
    if (F.dress) { const hx = p.p[0], hy = p.p[1], fy = Math.max(p.f1[1], p.f2[1]) - 14; F.dress.setAttribute('d', `M${p.n[0] - 24} ${p.n[1] + 6} L${p.n[0] + 24} ${p.n[1] + 6} L${hx + 54} ${fy} L${hx - 54} ${fy} Z`); }
    if (F.hood) F.hood.setAttribute('d', `M${p.h[0] - 38} ${p.h[1] + 4} Q${p.h[0]} ${p.h[1] - 62} ${p.h[0] + 38} ${p.h[1] + 4} L${p.h[0] + 44} ${p.h[1] + 52} L${p.h[0] - 44} ${p.h[1] + 52} Z`);
    if (F.turban) { F.turban.setAttribute('cx', p.h[0].toFixed(1)); F.turban.setAttribute('cy', (p.h[1] - 22).toFixed(1)); }
    F.prop.setAttribute('transform', `translate(${p.a2[0].toFixed(1)} ${p.a2[1].toFixed(1)})`);
    return p; }

  // ------------------------------------------------------------------ creatures
  function bird(p, col = '#3a3f52') { const g = el('g', {}, p), s = el('g', {}, g);
    const tail = el('path', { d: 'M-34 -4 L-70 -18 L-64 6 Z', fill: col }, s), body = el('ellipse', { cx: 0, cy: 0, rx: 40, ry: 22, fill: col }, s);
    const belly = el('ellipse', { cx: 4, cy: 10, rx: 26, ry: 10, fill: '#f2c58a' }, s), heart = el('path', { d: 'M0 6 C-10 -6 -22 4 0 18 C22 4 10 -6 0 6 Z', fill: '#ff5a6e', opacity: 0 }, s);
    const head = el('circle', { cx: 36, cy: -14, r: 17, fill: col }, s), beak = el('path', { d: 'M50 -18 L70 -12 L50 -6 Z', fill: '#f2a71b' }, s);
    const eye = el('circle', { cx: 41, cy: -18, r: 3.5, fill: '#fff' }, s), wing = el('path', { fill: mixc(col, '#000000', .25) }, s), wglow = el('path', { fill: '#ffe680', stroke: '#fff3a8', 'stroke-width': 6, opacity: 0 }, s);
    return { g, s, body, belly, heart, wing, wglow, head, beak }; }
  function setBird(Bd, x, y, o = {}) { const fl = o.flip ? -1 : 1, sc = o.s || 1, full = o.full || 0, fl2 = o.flap ?? 0;
    Bd.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(fl * sc).toFixed(3)} ${sc.toFixed(3)}) rotate(${(o.rot || 0).toFixed(1)})`); Bd.g.setAttribute('opacity', o.a == null ? 1 : o.a);
    Bd.body.setAttribute('ry', (20 + full * 12).toFixed(1)); Bd.body.setAttribute('rx', (40 + full * 6).toFixed(1)); Bd.belly.setAttribute('ry', (6 + full * 14).toFixed(1)); Bd.belly.setAttribute('rx', (20 + full * 14).toFixed(1)); Bd.belly.setAttribute('cy', (6 + full * 10).toFixed(1));
    const a = Math.sin(fl2) * 1, tipY = -6 - a * 60, tipX = -24 - Math.abs(a) * 6; const wd = `M-22 -4 Q${tipX - 18} ${tipY - 30 * Math.sign(a || 1)} ${tipX - 30} ${tipY} Q${tipX + 22} ${tipY + 26 * Math.sign(a || 1)} 22 2 Z`;
    Bd.wing.setAttribute('d', wd); Bd.wglow.setAttribute('d', wd); Bd.wglow.setAttribute('opacity', o.wglow || 0); Bd.heart.setAttribute('opacity', o.heart || 0);
    Bd.heart.setAttribute('transform', `scale(${(1 + .25 * Math.sin((o.lt || 0) * 8) * (o.heart || 0)).toFixed(3)})`);
    Bd.head.setAttribute('cy', (-14 + (o.peck || 0) * 22).toFixed(1)); Bd.head.setAttribute('cx', (36 + (o.peck || 0) * 8).toFixed(1)); Bd.beak.setAttribute('transform', `translate(${((o.peck || 0) * 8).toFixed(1)} ${((o.peck || 0) * 22).toFixed(1)})`); }
  function camel(p) { const g = el('g', {}, p), s = el('g', {}, g), legs = [0, 1, 2, 3].map(k => line(s, 18, k % 2 ? K.camel2 : K.camel));
    el('ellipse', { cx: 0, cy: -150, rx: 120, ry: 58, fill: K.camel }, s); el('path', { d: 'M-50 -190 Q-10 -290 40 -196 Z', fill: K.camel }, s);
    const neck = el('path', { d: 'M90 -170 Q150 -200 150 -270 L182 -270 Q186 -190 118 -130 Z', fill: K.camel }, s), head = el('ellipse', { cx: 186, cy: -280, rx: 40, ry: 20, fill: K.camel }, s);
    el('path', { d: 'M-116 -160 Q-150 -130 -140 -90', fill: 'none', stroke: K.camel2, 'stroke-width': 10, 'stroke-linecap': 'round' }, s);
    const halter = el('circle', { cx: 150, cy: -250, r: 7, fill: K.red }, s);
    return { g, s, legs }; }
  function setCamel(C, x, y, o = {}) { const fl = o.flip ? -1 : 1, sc = o.s || .9, ph = o.walk || 0, w = o.walk ? 1 : 0;
    C.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(fl * sc).toFixed(3)} ${sc.toFixed(3)})`); C.g.setAttribute('opacity', o.a == null ? 1 : o.a);
    [[-80, 0], [-50, Math.PI], [60, Math.PI], [90, 0]].forEach(([lx, off], k) => { const sw = w * Math.sin(ph + off) * 22; C.legs[k].setAttribute('d', M([[lx, -120], [lx + sw * .4, -60], [lx + sw, 0]])); }); }
  function fish(p, col) { const g = el('g', {}, p); el('ellipse', { cx: 0, cy: 0, rx: 34, ry: 16, fill: col }, g); el('path', { d: 'M-30 0 L-56 -16 L-56 16 Z', fill: col }, g); el('circle', { cx: 18, cy: -4, r: 3.5, fill: '#fff' }, g); return g; }
  function ant(p) { const g = el('g', {}, p); [[-14, 0, 6], [0, -1, 5], [12, -2, 6]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: K.ink }, g));
    [-6, 0, 6].forEach(x => el('path', { d: `M${x} 0 L${x - 5} 9 M${x} 0 L${x + 5} 9`, stroke: K.ink, 'stroke-width': 2 }, g)); return g; }
  function bubble(p, lines, o = {}) { const g = el('g', { opacity: 0 }, p), size = o.size || 40, w = Math.max(...lines.map(l => l.length)) * size * .58 + 70, h = lines.length * size * 1.18 + 44;
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 30, fill: '#fff', stroke: K.ink, 'stroke-width': 6 }, g);
    const tx = o.tail || 0, dir = o.tailUp ? -1 : 1; el('path', { d: `M${tx - 22} ${dir * h / 2 - dir * 4} L${tx + (o.tailX || 10)} ${dir * (h / 2 + 46)} L${tx + 26} ${dir * h / 2 - dir * 4} Z`, fill: '#fff', stroke: K.ink, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g);
    el('rect', { x: tx - 20, y: dir > 0 ? h / 2 - 9 : -h / 2 - 3, width: 44, height: 12, fill: '#fff' }, g);
    lines.forEach((ln, k) => T(g, 0, -h / 2 + 22 + size * .95 + k * size * 1.18, ln, { size, font: 'Jakarta', w: 800, fill: o.fill || K.ink }));
    return g; }
  const popIn = (g, x, y, a, s = 1) => { g.setAttribute('opacity', clamp(a * 3)); g.setAttribute('transform', `translate(${x} ${y}) scale(${(s * (a <= 0 ? .3 : back(clamp(a)))).toFixed(3)})`); };
  const win = (lt, t0, t1, fin = .3, fout = .3) => clamp((lt - t0) / fin) * (t1 == null ? 1 : 1 - clamp((lt - t1) / fout));

  // ------------------------------------------------------------------ sets
  const SETS = {};

  // ---- room: cut-away bedroom (scenes 1, 2, 8)
  SETS.room = function (B, sp, cam, F, out) {
    const S = sky(cam, { moon: [880, 760], sunY: 980, sunArc: 300, cloudY: 600 });
    // ground and house shell
    soil(cam, 1336, -2000, 3200, 5);
    el('path', { d: 'M20 712 L540 470 L1060 712 Z', fill: '#7a3b2e', stroke: K.ink, 'stroke-width': 8, 'stroke-linejoin': 'round' }, cam);
    el('rect', { x: 50, y: 700, width: 980, height: 640, fill: '#b98b5e', stroke: K.ink, 'stroke-width': 8 }, cam);
    const wallG = el('rect', { x: 84, y: 728, width: 912, height: 576, fill: K.wall }, cam);
    for (let k = 0; k < 9; k++) el('rect', { x: 84 + k * 102, y: 728, width: 4, height: 576, fill: K.wall2, opacity: .6 }, cam);
    el('rect', { x: 84, y: 1280, width: 912, height: 30, fill: K.wood }, cam); el('rect', { x: 84, y: 1300, width: 912, height: 12, fill: K.wood2 }, cam);
    // window (sky seen through it, bird crosses)
    const cid = 'wwin' + (UID++), cp = el('clipPath', { id: cid }, el('defs', {}, cam)); el('rect', { x: 400, y: 790, width: 200, height: 170 }, cp);
    const wv = el('g', { 'clip-path': `url(#${cid})` }, cam), WS = sky(wv, { moon: [560, 830], sunY: 990, sunArc: 120, cloudY: 840, seed: 3 });
    const wb = bird(wv); el('rect', { x: 400, y: 790, width: 200, height: 170, fill: 'none', stroke: K.wood2, 'stroke-width': 14 }, cam);
    el('path', { d: 'M500 790 L500 960 M400 875 L600 875', stroke: K.wood2, 'stroke-width': 8 }, cam); el('rect', { x: 386, y: 958, width: 228, height: 16, rx: 6, fill: K.wood }, cam);
    // clock
    const ck = el('g', { transform: 'translate(250 840)' }, cam); el('circle', { r: 44, fill: '#fff', stroke: K.ink, 'stroke-width': 7 }, ck);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; el('line', { x1: Math.cos(a) * 34, y1: Math.sin(a) * 34, x2: Math.cos(a) * 40, y2: Math.sin(a) * 40, stroke: K.ink, 'stroke-width': 3 }, ck); }
    const hh = line(ck, 7, K.ink), mh = line(ck, 5, K.red);
    // calendar full of crosses
    const cal = el('g', { transform: 'translate(820 850)' }, cam); el('rect', { x: 0, y: 0, width: 150, height: 150, rx: 8, fill: '#fff', stroke: K.ink, 'stroke-width': 5 }, cal);
    el('rect', { x: 0, y: 0, width: 150, height: 34, rx: 8, fill: K.red }, cal); T(cal, 75, 26, 'DES', { size: 24, fill: '#fff' });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 18 + c * 36, y = 50 + r * 32; el('path', { d: `M${x} ${y} L${x + 18} ${y + 18} M${x + 18} ${y} L${x} ${y + 18}`, stroke: K.red, 'stroke-width': 4, 'stroke-linecap': 'round' }, cal); }
    // door (hinge at x 110)
    const doorLight = el('path', { d: 'M110 1030 L250 1030 L560 1300 L110 1300 Z', fill: '#ffe9a8', opacity: 0 }, cam);
    el('rect', { x: 104, y: 1020, width: 150, height: 284, fill: '#2a1d14' }, cam); const dOpen = el('rect', { x: 110, y: 1026, width: 138, height: 274, fill: '#ffe9a8', opacity: 0 }, cam);
    const door = el('g', {}, cam); el('rect', { x: 110, y: 1026, width: 138, height: 274, fill: K.wood, stroke: K.ink, 'stroke-width': 6 }, door); el('circle', { cx: 230, cy: 1170, r: 8, fill: K.gold }, door);
    // table + letter + dust
    el('rect', { x: 300, y: 1176, width: 190, height: 18, rx: 4, fill: K.wood, stroke: K.ink, 'stroke-width': 5 }, cam); [312, 466].forEach(x => el('rect', { x, y: 1194, width: 14, height: 90, fill: K.wood2 }, cam));
    el('path', { d: 'M326 1284 Q360 1240 330 1200 M326 1250 L360 1226', stroke: '#ffffff', 'stroke-width': 2, opacity: .7, fill: 'none' }, cam);
    const letter = el('g', {}, cam); el('rect', { x: -60, y: -40, width: 120, height: 76, rx: 6, fill: '#f7f3e8', stroke: K.ink, 'stroke-width': 4 }, letter);
    el('path', { d: 'M-60 -40 L0 4 L60 -40', fill: 'none', stroke: K.ink, 'stroke-width': 4 }, letter); T(letter, 0, 28, 'LAMARAN', { size: 18, fill: K.red });
    const dust = el('g', {}, letter); const rd = E.rng(19); for (let k = 0; k < 18; k++) el('circle', { cx: -56 + rd() * 112, cy: -44 + rd() * 76, r: 2 + rd() * 2.5, fill: '#9b9486', opacity: .8 }, dust);
    const puff = el('g', { opacity: 0 }, cam); for (let k = 0; k < 8; k++) el('circle', { cx: Math.cos(k) * 50, cy: Math.sin(k * 1.7) * 30, r: 16 + (k % 3) * 6, fill: '#d8d2c4' }, puff);
    // bed
    el('rect', { x: 600, y: 1066, width: 22, height: 220, rx: 6, fill: K.wood2 }, cam); el('rect', { x: 950, y: 1120, width: 22, height: 166, rx: 6, fill: K.wood2 }, cam);
    el('rect', { x: 606, y: 1180, width: 360, height: 60, rx: 10, fill: '#5b7fb8', stroke: K.ink, 'stroke-width': 6 }, cam); el('rect', { x: 612, y: 1236, width: 350, height: 26, fill: K.wood }, cam);
    el('ellipse', { cx: 660, cy: 1166, rx: 48, ry: 20, fill: '#eef2f7', stroke: K.ink, 'stroke-width': 5 }, cam);
    // night dim for the room (lamp glow near the bed)
    const nightDim = el('rect', { x: 50, y: 700, width: 980, height: 640, fill: '#070b18', opacity: .3 }, cam);
    // people
    const son = fig(cam, K.silA), mom = sp.mom ? fig(cam, K.silM, { dress: true, hood: true }) : null;
    const phone = el('g', {}, son.prop); const glow = el('circle', { r: 70, fill: '#7fd0ff', opacity: .28 }, phone);
    el('rect', { x: -16, y: -26, width: 32, height: 52, rx: 6, fill: '#11151c', stroke: '#9ad8ff', 'stroke-width': 3 }, phone);
    const sunBeam = el('path', { d: 'M248 1030 L560 1300 L700 1300 L248 1100 Z', fill: '#ffe9a8', opacity: 0 }, cam);
    const bubs = (sp.bubbles || []).map(b => ({ b, g: bubble(cam, b.lines, { size: b.size || 38, tail: b.tail || 0, tailX: b.tailX, fill: b.fill }) }));
    // ------ update
    out.push(lt => { const f = lt / B.d, tod = keyed(sp.tod, f, 0);
      S.update(tod, lt); WS.update(tod, lt); nightDim.setAttribute('opacity', (.42 * night(tod)).toFixed(3));
      const hr = sp.clock ? keyed(sp.clock, f, 23.8) : 23.8; hh.setAttribute('d', M([[0, 0], [Math.sin(hr / 12 * Math.PI * 2) * 20, -Math.cos(hr / 12 * Math.PI * 2) * 20]])); mh.setAttribute('d', M([[0, 0], [Math.sin(hr * Math.PI * 2) * 32, -Math.cos(hr * Math.PI * 2) * 32]]));
      // bird crossing the window
      if (sp.birdWin) { const u = clamp((lt - F(sp.birdWin)) / 2.0); setBird(wb, lerp(360, 660, u), 870 - Math.sin(u * Math.PI) * 30, { s: .8, flap: lt * 14, a: u > 0 && u < 1 ? 1 : 0, flip: false }); } else wb.g.setAttribute('opacity', 0);
      // son: lie → sit → stand → walk to the door
      const up = sp.getUp != null ? clamp((lt - F(sp.getUp)) / .9) : 0, wk = sp.walkOut != null ? clamp((lt - F(sp.walkOut)) / 2.2) : 0;
      let P = POSE.lie, x = 846, y = 1180, walk = 0, flip = false;
      if (up > 0) { P = up < .5 ? blend(POSE.lie, POSE.sit, ease(up * 2)) : blend(POSE.sit, POSE.stand, ease(up * 2 - 1)); x = lerp(846, 700, ease(up)); y = lerp(1180, 1280, ease(clamp(up * 2 - 1))); }
      if (sp.grab != null && lt > F(sp.grab)) { const g2 = clamp((lt - F(sp.grab)) / .8); x = lerp(700, 520, ease(g2)); flip = true; walk = g2 < 1 ? lt * 9 : 0; P = POSE.stand; y = 1280; }
      if (wk > 0) { x = lerp(520, 150, ease(wk)); flip = true; walk = wk < 1 ? lt * 9 : 0; P = POSE.carry; }
      setFig(son, x, y, P, { walk, flip, a: wk > .92 ? 1 - clamp((wk - .92) / .08) : 1 });
      const ph = up > .3 ? 0 : 1; phone.setAttribute('opacity', ph); glow.setAttribute('opacity', (.22 + .08 * Math.sin(lt * 5)) * ph);
      // letter: on the table, then in his hand
      const hasL = sp.grab != null && lt > F(sp.grab) + .35;
      if (hasL) { const lx = x + (flip ? -1 : 1) * 52, ly = y - 132; letter.setAttribute('transform', `translate(${lx.toFixed(1)} ${ly.toFixed(1)}) scale(.55) rotate(-10)`); dust.setAttribute('opacity', 0); }
      else letter.setAttribute('transform', 'translate(395 1136)');
      if (sp.grab != null) { const pu = clamp((lt - F(sp.grab) - .3) / .7); puff.setAttribute('opacity', pu > 0 && pu < 1 ? (1 - pu) * .9 : 0); puff.setAttribute('transform', `translate(395 ${1120 - pu * 40}) scale(${.6 + pu * .9})`); }
      // door opens (dawn light floods in)
      const dr = sp.door != null ? ease(clamp((lt - F(sp.door)) / .8)) : 0; door.setAttribute('transform', `translate(110 0) scale(${(1 - .82 * dr).toFixed(3)} 1) translate(-110 0)`);
      dOpen.setAttribute('opacity', dr); doorLight.setAttribute('opacity', dr * .55); sunBeam.setAttribute('opacity', dr * .35);
      // mother at the door
      if (mom) { const ma = win(lt, F(sp.mom[0]), sp.mom[1] != null ? F(sp.mom[1]) : null, .4, .5), mx = lerp(60, 178, ease(clamp((lt - F(sp.mom[0])) / .8)));
        setFig(mom, mx, 1290, POSE.point, { a: ma, walk: ma < 1 && ma > 0 ? lt * 8 : 0, keepArms: true }); if (ma > 0) { door.setAttribute('transform', 'translate(110 0) scale(.2 1) translate(-110 0)'); dOpen.setAttribute('opacity', .35); } }
      bubs.forEach(({ b, g }) => { const a = win(lt, F(b.at), b.out != null ? F(b.out) : null, .3, .25); popIn(g, b.x, b.y, a); });
    });
  };

  // ---- phone chat (scene 2) — on top of the room
  SETS.phone = function (B, sp, cam, F, out) { SETS.room(B, Object.assign({ tod: 0 }, sp.roomSp || {}), cam, F, out);
    const ch = sp.chat, dim = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: .55 }, B.layer), g = el('g', {}, B.layer);
    el('rect', { x: 202, y: 288, width: 700, height: 1050, rx: 64, fill: 'rgba(0,0,0,.45)' }, g); el('rect', { x: 190, y: 270, width: 700, height: 1050, rx: 64, fill: '#11151c' }, g);
    el('rect', { x: 214, y: 310, width: 652, height: 980, rx: 44, fill: '#e9e3d8' }, g); el('rect', { x: 214, y: 310, width: 652, height: 110, rx: 44, fill: '#2f6d5e' }, g); el('rect', { x: 214, y: 380, width: 652, height: 40, fill: '#2f6d5e' }, g);
    el('circle', { cx: 280, cy: 366, r: 30, fill: '#cfd6dd' }, g); T(g, 330, 360, ch.name || 'Ibu', { anchor: 'start', size: 34, fill: '#fff' }); T(g, 330, 396, ch.status || 'online', { anchor: 'start', size: 22, w: 500, fill: '#cde8df' });
    let y = 460; const items = ch.msgs.map((m, k) => { const me = m.me, ls = m.lines, size = 34, w = Math.max(...ls.map(l => l.replace(/\*/g, '').length)) * size * .56 + 60, h = ls.length * size * 1.25 + 34;
      const x0 = me ? 846 - w : 234, ig = el('g', { opacity: 0 }, g);
      el('rect', { x: x0, y, width: w, height: h, rx: 22, fill: me ? '#dcf8c6' : '#ffffff', stroke: '#c9c2b5', 'stroke-width': 2 }, ig);
      const hls = []; ls.forEach((ln, j) => { const ty = y + 22 + size + j * size * 1.25, t = el('text', { x: x0 + 28, y: ty, 'font-family': 'Fredoka', 'font-weight': 600, 'font-size': size, fill: K.ink }, ig);
        String(ln).split(/(\*[^*]+\*)/).forEach(part => { if (!part) return; const ts = el('tspan', {}, t); const isHl = /^\*.*\*$/.test(part); ts.textContent = isHl ? part.slice(1, -1) : part;
          if (isHl) { ts.setAttribute('font-weight', 700); const pre = String(ln).split('*')[0].length, len = part.length - 2; hls.push({ x: x0 + 28 + pre * size * .54 - 6, y: ty - size * .86, w: len * size * .58 + 12, h: size * 1.12 }); } }); });
      const o = { ig, y, h, x0, w, hls, m }; y += h + 22; return o; });
    const marks = []; items.forEach(o => o.hls.forEach(hb => { const r = el('rect', { x: hb.x, y: hb.y, width: hb.w, height: hb.h, rx: 6, fill: '#ffd23f', opacity: 0 }, o.ig); o.ig.insertBefore(r, o.ig.childNodes[1]);
      const st = el('path', { d: `M${hb.x - 4} ${hb.y + hb.h * .56} L${hb.x + hb.w + 4} ${hb.y + hb.h * .5}`, stroke: K.red, 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none' }, o.ig); st.style.strokeDasharray = 900; st.style.strokeDashoffset = 900; marks.push({ r, st, hb }); }));
    const typing = el('g', { opacity: 0 }, g); el('rect', { x: 700, y: 0, width: 120, height: 56, rx: 22, fill: '#dcf8c6' }, typing); const dots = [0, 1, 2].map(k => el('circle', { cx: 730 + k * 30, cy: 28, r: 8, fill: '#6b8f6b' }, typing));
    const stamp = el('g', { opacity: 0 }, g), sx = 540, sY = Math.min(1210, y + 70); el('rect', { x: sx - 270, y: sY - 58, width: 540, height: 116, rx: 14, fill: 'rgba(255,255,255,.9)', stroke: K.red, 'stroke-width': 10, transform: `rotate(-8 ${sx} ${sY})` }, stamp);
    T(stamp, sx, sY + 20, ch.stamp || 'TIDAK ADA DI AYAT', { size: 50, fill: K.red, font: 'Jakarta', w: 800 }).setAttribute('transform', `rotate(-8 ${sx} ${sY})`);
    out.push(lt => { items.forEach((o, k) => { const a = clamp((lt - F(o.m.at)) / .3); o.ig.setAttribute('opacity', a); o.ig.setAttribute('transform', `translate(0 ${((1 - a) * 26).toFixed(1)})`); });
      // typing dots before each of my messages
      let ty = -1; items.forEach(o => { if (o.m.me && lt > F(o.m.at) - .9 && lt < F(o.m.at)) ty = o.y; }); typing.setAttribute('opacity', ty > 0 ? 1 : 0); typing.setAttribute('transform', `translate(0 ${ty})`); dots.forEach((dd, k) => dd.setAttribute('cy', 28 - 6 * Math.max(0, Math.sin(lt * 9 - k))));
      marks.forEach(({ r, st }) => { r.setAttribute('opacity', ch.hl != null ? clamp((lt - F(ch.hl)) / .25) * .9 : 0); if (ch.strike != null) st.style.strokeDashoffset = 900 - 900 * ease(clamp((lt - F(ch.strike)) / .4)); });
      if (ch.stampAt != null) { const u = clamp((lt - F(ch.stampAt)) / .22); stamp.setAttribute('opacity', u); stamp.setAttribute('transform', `translate(${sx} ${sY}) scale(${(1.5 - .5 * u).toFixed(3)}) translate(${-sx} ${-sY})`); }
      dim.setAttribute('opacity', .55); });
  };

  // ---- parade of dābbah (scene 3)
  SETS.parade = function (B, sp, cam, F, out) {
    const S = sky(cam, { sunY: 900, sunArc: 300, cloudY: 470 });
    el('path', { d: 'M-400 1110 Q200 1010 640 1090 Q760 1110 780 1130 L780 2400 L-400 2400 Z', fill: K.grass }, cam);
    el('path', { d: 'M-400 1180 Q240 1110 780 1170 L780 2400 L-400 2400 Z', fill: K.grass2, opacity: .5 }, cam);
    const sea = el('g', {}, cam); el('path', { d: 'M760 1120 Q900 1100 1500 1110 L1500 2400 L700 2400 Z', fill: K.water }, sea);
    const waves = [0, 1, 2].map(k => line(sea, 6, K.water2)); soil(cam, 1340, -600, 1800, 7);
    // tree with bird
    el('rect', { x: 128, y: 840, width: 34, height: 280, fill: K.wood2 }, cam); [[145, 820, 110], [80, 880, 80], [215, 880, 84]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: '#3f8f4e' }, cam));
    const bd = bird(cam), cm = camel(cam), farmer = fig(cam, K.silB), ants = [0, 1, 2, 3, 4, 5].map(() => ant(cam)), fishes = [fish(cam, '#f28b66'), fish(cam, '#ffd23f'), fish(cam, '#e9a0c0')];
    const hoe = el('g', {}, farmer.prop); line(hoe, 8, K.wood2).setAttribute('d', 'M0 0 L0 -90');
    const mag = el('g', { opacity: 0 }, cam); el('circle', { r: 70, fill: 'rgba(255,255,255,.25)', stroke: K.ink, 'stroke-width': 10 }, mag); line(mag, 16, K.ink).setAttribute('d', 'M50 50 L100 100');
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink, '#fff', l.size || 38) }));
    // dābbah word card (screen space)
    const DB = sp.dabba ? (() => { const g = el('g', { opacity: 0 }, B.layer); el('rect', { x: 170, y: 420, width: 740, height: 330, rx: 40, fill: K.paper, stroke: K.ink, 'stroke-width': 8 }, g);
      T(g, 540, 560, 'دَابَّة', { font: 'Amiri', size: 130, fill: '#a8740f', rtl: true }); const sub = el('g', { opacity: 0 }, g);
      T(sub, 540, 640, 'dari دَبَّ (dabba)', { size: 40, w: 600, fill: '#6b717b' }); T(sub, 540, 708, 'MERAYAP · BERGERAK', { size: 52, font: 'Jakarta', w: 800, fill: K.red }); return { g, sub }; })() : null;
    out.push(lt => { const f = lt / B.d; S.update(keyed(sp.tod, f, 2), lt);
      const go = sp.move != null ? clamp((lt - F(sp.move)) / .6) : 0, sp2 = .25 + .75 * go;   // idle → moving
      waves.forEach((w, k) => { const ph = lt * 2 + k * 2; w.setAttribute('d', `M780 ${1170 + k * 60} q40 ${-10 * Math.sin(ph)} 80 0 t80 0 t80 0 t80 0`); });
      const bt = lt * sp2; setBird(bd, 210 + Math.sin(bt * .8) * 30 * go + go * ((lt - F(sp.move || 0)) * 60), 770 - go * 120 + Math.sin(bt * 3) * 8 * go, { s: .9, flap: go ? lt * 14 : 0 });
      const cx = 480 - go * Math.min(160, (lt - F(sp.move || 0)) * 60); setCamel(cm, cx, 1150, { s: .82, walk: go ? lt * 5 : 0, flip: go > 0 });
      const fx = 650 + go * Math.min(90, (lt - F(sp.move || 0)) * 40); setFig(farmer, fx, 1170, POSE.carry, { s: .78, walk: go ? lt * 8 : 0 });
      ants.forEach((a, k) => { const x = ((k * 46 + lt * 30 * sp2) % 300) + 40; a.setAttribute('transform', `translate(${x.toFixed(1)} ${1262 + Math.sin(k) * 4}) scale(1.4)`); });
      fishes.forEach((fs, k) => { const x = 820 + ((k * 90 + lt * 40 * sp2) % 260), y = 1210 + k * 38 + Math.sin(lt * 3 + k) * 8; fs.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.9 + k * .1).toFixed(2)})`); });
      if (sp.mag) { const a = win(lt, F(sp.mag[0]), F(sp.mag[1]), .25, .25); mag.setAttribute('opacity', a); mag.setAttribute('transform', `translate(190 1258) scale(${(.6 + .4 * a).toFixed(3)})`); }
      labs.forEach(({ l, g }) => { const a = win(lt, F(l.at), l.out != null ? F(l.out) : null, .25, .25); popIn(g, l.x, l.y, a); });
      if (DB) { const a = win(lt, F(sp.dabba.at), sp.dabba.out != null ? F(sp.dabba.out) : null, .3, .3); DB.g.setAttribute('opacity', a); DB.g.setAttribute('transform', `translate(540 585) scale(${(.85 + .15 * back(clamp(a))).toFixed(3)}) translate(-540 -585)`); DB.sub.setAttribute('opacity', clamp((lt - F(sp.dabba.sub)) / .3)); }
    });
  };

  // ---- sky timelapse with the bird (scene 4)
  SETS.sky = function (B, sp, cam, F, out) {
    const S = sky(cam, { sunY: 1000, sunArc: 520, cloudY: 560, moon: [860, 560] });
    el('path', { d: 'M-600 1190 Q300 1150 1700 1196 L1700 2400 L-600 2400 Z', fill: K.grass }, cam); soil(cam, 1340, -800, 2000, 9);
    for (let k = 0; k < 14; k++) el('path', { d: `M${420 + k * 46} 1226 q8 -26 16 0`, stroke: K.grass2, 'stroke-width': 5, fill: 'none' }, cam);
    const seeds = [0, 1, 2, 3, 4].map(k => el('ellipse', { cx: 640 + k * 34, cy: 1232 + (k % 2) * 8, rx: 9, ry: 6, fill: '#c98c3a' }, cam));
    el('rect', { x: 120, y: 760, width: 46, height: 450, fill: K.wood2 }, cam); el('path', { d: 'M160 900 L300 860', stroke: K.wood2, 'stroke-width': 18, 'stroke-linecap': 'round' }, cam);
    [[140, 700, 130], [60, 780, 90], [240, 760, 100]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: '#3f8f4e' }, cam));
    el('path', { d: 'M220 862 Q262 900 304 862 Z', fill: '#8a6a3a', stroke: '#5a3e20', 'stroke-width': 5 }, cam);   // nest
    const ghost = bird(cam, '#6b7088'), bd = bird(cam);
    const xg = el('g', { opacity: 0 }, cam); el('path', { d: 'M-40 -40 L40 40 M40 -40 L-40 40', stroke: K.red, 'stroke-width': 16, 'stroke-linecap': 'round' }, xg);
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink, '#fff', l.size || 38) }));
    // morning → evening bar (screen space)
    const bar = sp.bar ? (() => { const g = el('g', { opacity: 0 }, B.layer); el('rect', { x: 150, y: 400, width: 780, height: 16, rx: 8, fill: 'rgba(255,255,255,.85)', stroke: K.ink, 'stroke-width': 4 }, g);
      T(g, 150, 380, 'PAGI', { anchor: 'start', size: 40, font: 'Jakarta', w: 800, fill: '#fff', stroke: K.ink, sw: 10 }); T(g, 930, 380, 'SORE', { anchor: 'end', size: 40, font: 'Jakarta', w: 800, fill: '#fff', stroke: K.ink, sw: 10 });
      const m = el('g', {}, g); el('circle', { r: 26, fill: '#ffd23f', stroke: '#f2a71b', 'stroke-width': 6 }, m); return { g, m }; })() : null;
    const N = [262, 850];
    out.push(lt => { const f = lt / B.d, tod = keyed(sp.tod, f, 0); S.update(tod, lt);
      const t0 = F(sp.out), t1 = F(sp.field), t2 = F(sp.home0), t3 = F(sp.home1), t4 = F(sp.fly);
      let x = N[0], y = N[1], flap = 0, flip = false, full = 0, peck = 0, rot = 0, s = 1;
      if (lt >= t0 && lt < t1) { const u = ease((lt - t0) / (t1 - t0)); x = lerp(N[0], 700, u); y = lerp(N[1], 1214, u) - Math.sin(u * Math.PI) * 220; flap = lt * 16; }
      else if (lt >= t1 && lt < t2) { x = 700; y = 1214; const u = (lt - t1) / (t2 - t1); peck = Math.max(0, Math.sin(lt * 14)); full = ease(u); }
      else if (lt >= t2 && lt < t3) { const u = ease((lt - t2) / (t3 - t2)); x = lerp(700, N[0], u); y = lerp(1214, N[1], u) - Math.sin(u * Math.PI) * 220; flap = lt * 14; flip = true; full = 1; }
      else if (lt >= t3) { full = 1; flip = true; }
      if (lt >= t4) { const u = clamp((lt - t4) / 1.4); x = lerp(N[0], 600, ease(u)); y = lerp(N[1], 760, ease(u)); flap = lt * 13; flip = false; full = lerp(1, .25, u); s = lerp(1, 1.9, ease(u)); }
      seeds.forEach((sd, k) => sd.setAttribute('opacity', lt < t1 + k * (t2 - t1) / 6 ? 1 : 0));
      const ht = sp.heart != null ? clamp((lt - F(sp.heart)) / .4) : 0, wg = sp.wings != null ? clamp((lt - F(sp.wings)) / .3) * (.6 + .4 * Math.sin(lt * 10)) : 0;
      if (lt >= t4 && lt > F(sp.heart || 1) - .2) flap = lt * (ht > 0 ? 10 : 13);
      setBird(bd, x, y, { flip, flap, full, peck, rot, s, heart: ht, wglow: wg, lt });
      // the "waiting" ghost in the nest
      const ga = sp.ghost ? win(lt, F(sp.ghost[0]), F(sp.ghost[1]), .3, .3) : 0; setBird(ghost, N[0] + 4, N[1] - 4, { a: ga * .55, s: .95, peck: -.25 + .1 * Math.sin(lt * 6) });
      if (sp.ghostX != null) { const u = clamp((lt - F(sp.ghostX)) / .25) * (ga > 0 ? 1 : 0); xg.setAttribute('opacity', u); xg.setAttribute('transform', `translate(${N[0]} ${N[1] - 10}) scale(${(1.4 - .4 * u).toFixed(3)})`); }
      labs.forEach(({ l, g }) => { const a = win(lt, F(l.at), l.out != null ? F(l.out) : null, .25, .25); const fx = l.follow ? x + (l.dx || 0) : l.x, fy = l.follow ? y + (l.dy || -120) : l.y; popIn(g, fx, fy, a); });
      if (bar) { const a = win(lt, F(sp.bar[0]), F(sp.bar[1]), .3, .3), u = clamp((lt - t0) / (t3 - t0)); bar.g.setAttribute('opacity', a); bar.m.setAttribute('transform', `translate(${lerp(150, 930, u).toFixed(1)} 408)`); }
    });
  };

  // ---- cut-away well (scene 5)
  SETS.well = function (B, sp, cam, F, out) {
    const S = sky(cam, { sunY: 760, sunArc: 240, cloudY: 420 });
    const GY = 900, WY = 1640, WX = 540;
    // soil layers with stones, water table at the bottom
    el('rect', { x: -800, y: GY, width: 2700, height: 1400, fill: K.soil }, cam); el('rect', { x: -800, y: GY + 180, width: 2700, height: 1400, fill: K.soil2 }, cam); el('rect', { x: -800, y: GY + 420, width: 2700, height: 1400, fill: K.soil3 }, cam);
    const rs = E.rng(23); for (let k = 0; k < 40; k++) el('ellipse', { cx: -600 + rs() * 2300, cy: GY + 40 + rs() * 650, rx: 10 + rs() * 22, ry: 7 + rs() * 12, fill: K.stone, opacity: .75 }, cam);
    const aq = el('g', {}, cam); el('rect', { x: -800, y: WY - 70, width: 2700, height: 260, fill: K.water }, aq); const ripples = [0, 1, 2, 3, 4].map(() => line(aq, 6, K.water2));
    const sparkle = [0, 1, 2, 3, 4, 5].map(() => { const s = el('g', {}, aq); star(s, 16, 6, 4, '#ffffff'); return s; });
    el('rect', { x: -800, y: GY - 14, width: 2700, height: 26, fill: K.grass2 }, cam); el('rect', { x: -800, y: GY - 30, width: 2700, height: 20, fill: K.grass }, cam);
    // shaft
    el('rect', { x: WX - 70, y: GY, width: 140, height: WY - GY - 40, fill: '#2a1c12' }, cam);
    for (let y = GY; y < WY - 60; y += 44) for (let s2 = 0; s2 < 2; s2++) { el('rect', { x: s2 ? WX + 56 : WX - 84, y: y + (s2 ? 22 : 0), width: 28, height: 40, rx: 4, fill: K.stone, stroke: '#6b665d', 'stroke-width': 3 }, cam); }
    // well ring + frame + pulley
    el('rect', { x: WX - 110, y: GY - 120, width: 220, height: 110, rx: 10, fill: '#b3aca0', stroke: K.ink, 'stroke-width': 7 }, cam);
    for (let k = 0; k < 4; k++) el('path', { d: `M${WX - 110} ${GY - 120 + k * 28} L${WX + 110} ${GY - 120 + k * 28}`, stroke: '#8e877b', 'stroke-width': 3 }, cam);
    el('rect', { x: WX - 100, y: GY - 330, width: 16, height: 220, fill: K.wood2 }, cam); el('rect', { x: WX + 84, y: GY - 330, width: 16, height: 220, fill: K.wood2 }, cam); el('rect', { x: WX - 120, y: GY - 344, width: 240, height: 22, rx: 6, fill: K.wood }, cam);
    const pul = el('g', { transform: `translate(${WX} ${GY - 300})` }, cam); el('circle', { r: 26, fill: '#9aa0a8', stroke: K.ink, 'stroke-width': 6 }, pul); const spoke = line(pul, 5, K.ink);
    const rope = line(cam, 5, '#e6d3a8'), rope2 = line(cam, 5, '#e6d3a8');
    const bucket = el('g', {}, cam); el('path', { d: 'M-30 -40 L30 -40 L24 10 L-24 10 Z', fill: '#7b8a99', stroke: K.ink, 'stroke-width': 5 }, bucket); el('path', { d: 'M-30 -40 Q0 -78 30 -40', fill: 'none', stroke: K.ink, 'stroke-width': 4 }, bucket);
    const bWater = el('rect', { x: -26, y: -36, width: 52, height: 10, fill: K.water2, opacity: 0 }, bucket);
    const drips = [0, 1, 2].map(() => el('circle', { r: 6, fill: K.water2, opacity: 0 }, cam)), splash = el('g', { opacity: 0 }, cam); for (let k = 0; k < 7; k++) { const a = -Math.PI * (k + 1) / 8; el('path', { d: `M0 0 L${Math.cos(a) * 60} ${Math.sin(a) * 60}`, stroke: K.water2, 'stroke-width': 8, 'stroke-linecap': 'round' }, splash); }
    // people: A (works) left, B (lies) right with an empty bucket and flies
    const A = fig(cam, K.silA), Bm = fig(cam, K.silB);
    const ebk = el('g', { transform: `translate(${WX + 250} ${GY - 30})` }, cam); el('path', { d: 'M-24 -30 L24 -30 L20 8 L-20 8 Z', fill: '#7b8a99', stroke: K.ink, 'stroke-width': 4, transform: 'rotate(80)' }, ebk);
    const flies = [0, 1, 2].map(() => el('circle', { r: 5, fill: K.ink }, cam));
    const sweat = [0, 1].map(() => el('path', { d: 'M0 -12 Q8 0 0 8 Q-8 0 0 -12 Z', fill: '#9ad8ff', opacity: 0 }, cam));
    const heat = [0, 1, 2].map(() => line(cam, 5, '#ffe680', { opacity: 0 }));
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink, '#fff', l.size || 40) }));
    const AX = WX - 190, BX = WX + 330;
    out.push(lt => { const f = lt / B.d; S.update(keyed(sp.tod, f, 2), lt);
      ripples.forEach((r, k) => { const ph = lt * 2 + k; r.setAttribute('d', `M${-600 + k * 420} ${WY - 40 + k * 26} q50 ${-10 * Math.sin(ph)} 100 0 t100 0 t100 0`); });
      sparkle.forEach((s, k) => { const ph = (lt * .6 + k / 6) % 1; s.setAttribute('opacity', Math.sin(ph * Math.PI) * .9); s.setAttribute('transform', `translate(${-300 + k * 260} ${WY - 30 + (k % 2) * 60}) rotate(${lt * 40})`); });
      // bucket: lower → dip → pull up → drink
      const lw = sp.lower != null ? clamp((lt - F(sp.lower[0])) / (F(sp.lower[1]) - F(sp.lower[0]))) : 0, pl = sp.pull != null ? clamp((lt - F(sp.pull[0])) / (F(sp.pull[1]) - F(sp.pull[0]))) : 0;
      const top = GY - 200, bottom = WY - 50; let by = lerp(top, bottom, ease(lw)); if (pl > 0) by = lerp(bottom, top, pl);
      const dk = sp.drink != null ? clamp((lt - F(sp.drink)) / .6) : 0, full = lw >= 1 || pl > 0;
      let bx = WX, brot = 0; if (dk > 0) { bx = lerp(WX, AX + 40, ease(dk)); by = lerp(top, GY - 250, ease(dk)); brot = -60 * ease(clamp((lt - F(sp.drink) - .6) / .5)); }
      bucket.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${brot.toFixed(1)})`); bWater.setAttribute('opacity', full ? 1 : 0);
      spoke.setAttribute('d', M([[-20 * Math.cos(by / 30), -20 * Math.sin(by / 30)], [20 * Math.cos(by / 30), 20 * Math.sin(by / 30)]]));
      const handA = [AX + 70, GY - 150 + (pl > 0 && pl < 1 ? Math.sin(lt * 9) * 40 : 0)];
      rope.setAttribute('d', dk > 0 ? '' : M([[WX + 26, GY - 300], [WX + 26, by - 60]])); rope2.setAttribute('d', dk > 0 ? '' : M([[WX - 26, GY - 300], handA]));
      const dipped = Math.abs(by - bottom) < 6 && lw > 0; splash.setAttribute('opacity', sp.lower != null ? win(lt, F(sp.lower[1]) - .05, F(sp.lower[1]) + .4, .08, .3) : 0); splash.setAttribute('transform', `translate(${WX} ${WY - 70})`);
      drips.forEach((dr, k) => { const on = pl > 0 && pl < 1; const ph = (lt * 1.6 + k / 3) % 1; dr.setAttribute('opacity', on ? 1 - ph : 0); dr.setAttribute('cx', WX - 14 + k * 14); dr.setAttribute('cy', (by + 14 + ph * 160).toFixed(1)); });
      // A: reach → alternate pull → drink
      let PA = POSE.stand; if (lw > 0 && pl === 0) PA = POSE.reach; if (pl > 0 && pl < 1) PA = blend(POSE.pullHi, POSE.pullLo, (Math.sin(lt * 9) + 1) / 2); if (pl >= 1) PA = POSE.reach; if (dk > 0) PA = blend(POSE.reach, POSE.drink, ease(dk));
      setFig(A, AX, GY - 20, PA, { s: 1.05 });
      // B: lies on the grass, phone up, flies around, sweat, heat waves
      setFig(Bm, BX, GY - 22, POSE.lie, { s: 1.0, flip: true });
      flies.forEach((fl, k) => { const a = lt * (3 + k) + k * 2; fl.setAttribute('cx', (WX + 250 + Math.cos(a) * 46).toFixed(1)); fl.setAttribute('cy', (GY - 80 + Math.sin(a * 1.3) * 26).toFixed(1)); });
      const th = sp.thirst != null ? clamp((lt - F(sp.thirst)) / .4) : 0;
      sweat.forEach((sw, k) => { const ph = (lt * .9 + k * .5) % 1; sw.setAttribute('opacity', th * (1 - ph)); sw.setAttribute('transform', `translate(${BX + 190 + k * 24} ${GY - 80 + ph * 50})`); });
      heat.forEach((h, k) => { h.setAttribute('opacity', th * .8); const x = BX + 120 + k * 60; h.setAttribute('d', `M${x} ${GY - 120} q12 -20 0 -40 q-12 -20 0 -40 q12 -20 0 -40`); h.setAttribute('transform', `translate(0 ${(-((lt * 30 + k * 20) % 40)).toFixed(1)})`); });
      labs.forEach(({ l, g }) => { const a = win(lt, F(l.at), l.out != null ? F(l.out) : null, .25, .25); popIn(g, l.x, l.y, a, l.scale || 1); });
    });
  };

  // ---- path to the fruit tree, then the mosque after Jumu'ah (scene 6)
  SETS.path = function (B, sp, cam, F, out) {
    const S = sky(cam, { sunY: 860, sunArc: 300, cloudY: 470 });
    el('path', { d: 'M-600 1010 Q100 860 520 960 Q860 1040 1100 980 Q1500 900 2900 1000 L2900 2600 L-600 2600 Z', fill: K.grass }, cam);
    el('path', { d: 'M-600 1160 Q600 1080 2900 1150 L2900 2600 L-600 2600 Z', fill: K.grass2, opacity: .45 }, cam); soil(cam, 1345, -800, 3100, 13);
    const PP = [[60, 1320], [260, 1260], [420, 1170], [380, 1090], [560, 1030], [760, 1000]];
    const path = el('path', { d: M(PP), fill: 'none', stroke: '#e8d2a0', 'stroke-width': 54, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cam);
    const trail = el('path', { d: M(PP), fill: 'none', stroke: '#ffffff', 'stroke-width': 8, 'stroke-dasharray': '4 22', 'stroke-linecap': 'round', opacity: 0 }, cam);
    // fruit tree
    el('rect', { x: 826, y: 820, width: 34, height: 190, fill: K.wood2 }, cam); [[843, 780, 110], [770, 840, 72], [920, 836, 76]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: '#3f8f4e' }, cam));
    const fruits = [[800, 760], [880, 790], [840, 850], [760, 830], [920, 760]].map(([x, y]) => el('circle', { cx: x, cy: y, r: 16, fill: '#e8553d', stroke: K.ink, 'stroke-width': 3 }, cam));
    // mosque + market at world x 1100..2200
    const MX = 1640; el('rect', { x: MX - 200, y: 960, width: 400, height: 250, fill: '#f2ead8', stroke: K.ink, 'stroke-width': 7 }, cam);
    el('path', { d: `M${MX - 120} 962 Q${MX} 790 ${MX + 120} 962 Z`, fill: '#2fa37a', stroke: K.ink, 'stroke-width': 7 }, cam); el('path', { d: `M${MX} 800 L${MX} 760`, stroke: K.gold, 'stroke-width': 6 }, cam);
    el('circle', { cx: MX, cy: 748, r: 14, fill: K.gold }, cam); el('circle', { cx: MX + 7, cy: 744, r: 12, fill: '#bfe3f4' }, cam);
    [MX - 250, MX + 230].forEach(x => { el('rect', { x, y: 800, width: 36, height: 410, fill: '#f2ead8', stroke: K.ink, 'stroke-width': 6 }, cam); el('path', { d: `M${x - 6} 802 L${x + 18} 750 L${x + 42} 802 Z`, fill: '#2fa37a', stroke: K.ink, 'stroke-width': 5 }, cam); });
    el('path', { d: `M${MX - 50} 1210 L${MX - 50} 1110 Q${MX} 1060 ${MX + 50} 1110 L${MX + 50} 1210 Z`, fill: '#6b4a32', stroke: K.ink, 'stroke-width': 6 }, cam);
    [[MX - 160, 1040], [MX + 110, 1040]].forEach(([x, y]) => el('path', { d: `M${x} ${y + 60} L${x} ${y + 20} Q${x + 25} ${y - 6} ${x + 50} ${y + 20} L${x + 50} ${y + 60} Z`, fill: '#3a4658', stroke: K.ink, 'stroke-width': 4 }, cam));
    const stall = (x, col, lbl) => { const g = el('g', {}, cam); el('rect', { x: x - 80, y: 1100, width: 160, height: 110, fill: '#f7f0e0', stroke: K.ink, 'stroke-width': 5 }, g);
      for (let k = 0; k < 4; k++) el('path', { d: `M${x - 90 + k * 45} 1060 L${x - 45 + k * 45} 1060 L${x - 45 + k * 45} 1100 Q${x - 67 + k * 45} 1120 ${x - 90 + k * 45} 1100 Z`, fill: k % 2 ? '#fff' : col, stroke: K.ink, 'stroke-width': 3 }, g);
      T(g, x, 1170, lbl, { size: 26, fill: K.ink }); return g; };
    stall(1180, '#e8553d', 'PASAR'); stall(2110, '#2f6db5', 'KANTOR'); el('rect', { x: 2240, y: 1110, width: 200, height: 100, fill: '#8fbf5a', stroke: K.ink, 'stroke-width': 5 }, cam); T(cam, 2340, 1170, 'SAWAH', { size: 26 });
    const walker = fig(cam, K.silA), crowd = [0, 1, 2, 3, 4, 5].map(k => fig(cam, [K.silA, K.silB, K.sil, K.silC][k % 4], { turban: k % 2 === 0, turbanCol: '#f2ead8' }));
    const badges = (sp.steps || []).map(st => { const g = el('g', { opacity: 0 }, B.layer); el('circle', { cx: 0, cy: 0, r: 52, fill: st.bg || K.gold, stroke: K.ink, 'stroke-width': 7 }, g); T(g, 0, 20, st.n, { size: 60, font: 'Jakarta', w: 800, fill: K.ink });
      T(g, 0, 118, st.text, { size: 54, font: 'Jakarta', w: 800, fill: '#fff', stroke: K.ink, sw: 14 }); return { st, g }; });
    const arrow = sp.steps ? el('path', { d: 'M420 700 Q540 650 660 700', fill: 'none', stroke: '#fff', 'stroke-width': 12, 'stroke-linecap': 'round', opacity: 0 }, B.layer) : null;
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink, '#fff', l.size || 38) }));
    out.push(lt => { const f = lt / B.d; S.update(keyed(sp.tod, f, 2), lt);
      const wu = sp.walk ? clamp((lt - F(sp.walk[0])) / (F(sp.walk[1]) - F(sp.walk[0]))) : 0, [wx, wy] = U.alongPath(PP, ease(wu) * .97);
      const eat = sp.eat != null ? clamp((lt - F(sp.eat)) / .8) : 0; trail.setAttribute('opacity', wu > 0 ? .8 : 0); trail.style.strokeDashoffset = -lt * 40;
      let P = wu > 0 && wu < 1 ? POSE.stand : POSE.stand; if (eat > 0) P = eat < .5 ? blend(POSE.stand, POSE.point, ease(eat * 2)) : blend(POSE.point, POSE.drink, ease(eat * 2 - 1));
      setFig(walker, wx, wy - 6, P, { s: .8, walk: wu > 0 && wu < 1 ? lt * 9 : 0 }); fruits[4].setAttribute('opacity', eat > .45 ? 0 : 1);
      // crowd leaves the mosque and spreads out
      const ex = sp.exit != null ? clamp((lt - F(sp.exit)) / .8) : 0, sp2 = sp.spread != null ? clamp((lt - F(sp.spread)) / 2.6) : 0;
      const dest = [1180, 1300, 1420, 1880, 2110, 2340];
      crowd.forEach((c, k) => { const x0 = MX - 30 + (k % 3) * 30, x1 = lerp(x0 + (k < 3 ? -60 - k * 40 : 60 + (k - 3) * 40), dest[k], ease(sp2)), x = lerp(MX, x1, ease(ex));
        setFig(c, x, 1212 + (k % 2) * 14, POSE.stand, { s: .62, flip: dest[k] < MX, a: ex, walk: (ex > 0 && ex < 1) || (sp2 > 0 && sp2 < 1) ? lt * 9 + k : 0 }); });
      badges.forEach(({ st, g }) => { const a = win(lt, F(st.at), st.out != null ? F(st.out) : null, .25, .3); popIn(g, st.x, st.y, a); });
      if (arrow) arrow.setAttribute('opacity', badges.length > 1 ? win(lt, F(badges[1].st.at), badges[1].st.out != null ? F(badges[1].st.out) : null, .25, .3) : 0);
      labs.forEach(({ l, g }) => { const a = win(lt, F(l.at), l.out != null ? F(l.out) : null, .25, .25); popIn(g, l.x, l.y, a); });
    });
  };

  // ---- worker, camel tied to a post, ikhtiar ⇄ alasan (scene 7)
  SETS.camel = function (B, sp, cam, F, out) {
    const S = sky(cam, { sunY: 880, sunArc: 320, cloudY: 470 });
    el('path', { d: 'M-600 1100 Q600 1050 2900 1110 L2900 2600 L-600 2600 Z', fill: '#e2c07f' }, cam); el('path', { d: 'M-600 1170 Q900 1120 2900 1180 L2900 2600 L-600 2600 Z', fill: '#d4ad68', opacity: .6 }, cam);
    soil(cam, 1345, -800, 3100, 13);
    // field for the worker (x 0..900)
    for (let k = 0; k < 8; k++) el('path', { d: `M${120 + k * 90} 1250 q20 -14 40 0`, stroke: '#8a5a33', 'stroke-width': 8, fill: 'none' }, cam);
    const worker = fig(cam, K.sil), hoe = el('g', {}, worker.prop); line(hoe, 9, K.wood2).setAttribute('d', 'M0 0 L60 60'); el('path', { d: 'M52 52 L90 40 L84 76 Z', fill: '#9aa0a8', stroke: K.ink, 'stroke-width': 3 }, hoe);
    const coins = [0, 1].map(() => { const c = el('g', { opacity: 0 }, cam); el('circle', { r: 20, fill: K.gold, stroke: K.gold2, 'stroke-width': 5 }, c); return c; });
    const dirt = [0, 1, 2, 3].map(() => el('circle', { r: 8, fill: '#8a5a33', opacity: 0 }, cam));
    // light from above
    const beam = el('path', { d: 'M260 1240 L120 -200 L700 -200 L560 1240 Z', fill: '#ffe680', opacity: 0 }, cam); cam.insertBefore(beam, worker.g);
    // camel area (x 1200..2200)
    const PX = 1840; el('rect', { x: PX - 14, y: 1030, width: 28, height: 200, rx: 6, fill: K.wood2, stroke: K.ink, 'stroke-width': 5 }, cam); el('rect', { x: PX - 24, y: 1022, width: 48, height: 18, rx: 6, fill: K.wood }, cam);
    const cm = camel(cam), sah = fig(cam, K.silC, { dress: true, turban: true }), rope = line(cam, 7, '#e6d3a8');
    const beam2 = el('path', { d: `M${PX - 260} 1240 L${PX - 380} -200 L${PX + 80} -200 L${PX - 40} 1240 Z`, fill: '#ffe680', opacity: 0 }, cam);
    cam.insertBefore(beam2, cm.g);
    const bubs = (sp.bubbles || []).map(b => ({ b, g: bubble(cam, b.lines, { size: b.size || 36, tail: b.tail || 0, tailX: b.tailX }) }));
    const labs = (sp.labels || []).map(l => ({ l, g: pill(cam, l.text, l.bg || K.ink, '#fff', l.size || 38) }));
    // swap tags (screen space)
    const SW = sp.swap ? (() => { const g = el('g', { opacity: 0 }, B.layer), mk = (txt, bg, fg) => { const t = el('g', {}, g); el('rect', { x: -170, y: -60, width: 340, height: 120, rx: 26, fill: bg, stroke: K.ink, 'stroke-width': 8 }, t); T(t, 0, 20, txt, { size: 56, font: 'Jakarta', w: 800, fill: fg }); return t; };
      const ar = el('g', {}, g); el('path', { d: 'M-80 -24 Q0 -80 80 -24', fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' }, ar); el('path', { d: 'M-80 24 Q0 80 80 24', fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round' }, ar);
      const a = mk('IKHTIAR', K.gold, K.ink), b = mk('ALASAN', '#9aa0a8', '#2a2f3a'); const st = el('g', { opacity: 0 }, g);
      el('rect', { x: -230, y: -64, width: 460, height: 128, rx: 14, fill: 'rgba(255,255,255,.92)', stroke: K.red, 'stroke-width': 10, transform: 'rotate(-8)' }, st); T(st, 0, 22, 'SALAH!', { size: 70, font: 'Jakarta', w: 800, fill: K.red }).setAttribute('transform', 'rotate(-8)');
      return { g, a, b, ar, st }; })() : null;
    out.push(lt => { const f = lt / B.d; S.update(keyed(sp.tod, f, 2), lt);
      // worker swings the hoe
      const sw = (Math.sin(lt * 5) + 1) / 2; setFig(worker, 330, 1250, blend(POSE.hoeHi, POSE.hoeLo, sw), { s: 1.0 });
      hoe.setAttribute('transform', `rotate(${lerp(-150, 10, sw).toFixed(1)})`);
      dirt.forEach((dd, k) => { const ph = (lt * 5 / (Math.PI * 2) + k / 4) % 1; dd.setAttribute('opacity', sw > .8 ? .9 * (1 - ph) : 0); dd.setAttribute('cx', (430 + k * 12 + ph * 30).toFixed(1)); dd.setAttribute('cy', (1240 - Math.sin(ph * Math.PI) * 60).toFixed(1)); });
      if (sp.coins) coins.forEach((c, k) => { const a = win(lt, F(sp.coins) + k * .4, null, .2); c.setAttribute('opacity', a); c.setAttribute('transform', `translate(${470 + k * 46} ${1230 - 30 * back(clamp(a))})`); });
      beam.setAttribute('opacity', sp.light != null ? win(lt, F(sp.light), sp.lightOut != null ? F(sp.lightOut) : null, .5, .5) * (.32 + .06 * Math.sin(lt * 3)) : 0);
      // camel wanders off, comes back, gets tied
      const wd = sp.wander ? clamp((lt - F(sp.wander[0])) / (F(sp.wander[1]) - F(sp.wander[0]))) : 0, bk = sp.lead ? clamp((lt - F(sp.lead[0])) / (F(sp.lead[1]) - F(sp.lead[0]))) : 0;
      let cx = PX + 170 + 320 * ease(wd) - 320 * ease(bk), sx = PX - 160 + 220 * ease(bk); const moving = (wd > 0 && wd < 1) || (bk > 0 && bk < 1);
      setCamel(cm, cx, 1240, { s: .9, walk: moving ? lt * 5 : 0, flip: bk > 0 && bk < 1 });
      const tie = sp.tie != null ? clamp((lt - F(sp.tie)) / .7) : 0, pray = sp.pray != null ? clamp((lt - F(sp.pray)) / .6) : 0;
      let P = POSE.stand; if (sp.ask != null && lt > F(sp.ask) && bk === 0) P = POSE.point; if (bk > 0 && bk < 1) P = POSE.reach; if (tie > 0 && tie < 1) P = blend(POSE.reach, POSE.pullLo, (Math.sin(lt * 10) + 1) / 2); if (pray > 0) P = blend(POSE.stand, POSE.pray, ease(pray));
      setFig(sah, sx, 1240, P, { s: 1.0, walk: bk > 0 && bk < 1 ? lt * 8 : 0, flip: false });
      const neck = [cx + 150 * .9, 1240 - 250 * .9]; rope.setAttribute('d', tie > 0 ? Q([PX, 1060], [(PX + neck[0]) / 2, 1160], [lerp(PX, neck[0], ease(tie)), lerp(1060, neck[1], ease(tie))]) : (bk > 0 && bk < 1 ? M([[sx + 70, 1060], neck]) : ''));
      beam2.setAttribute('opacity', pray * (.3 + .06 * Math.sin(lt * 3)));
      bubs.forEach(({ b, g }) => { const a = win(lt, F(b.at), b.out != null ? F(b.out) : null, .3, .25); popIn(g, b.x, b.y, a); });
      labs.forEach(({ l, g }) => { const a = win(lt, F(l.at), l.out != null ? F(l.out) : null, .25, .25); popIn(g, l.x, l.y, a); });
      if (SW) { const a = win(lt, F(sp.swap.at), null, .3), u = ease(clamp((lt - F(sp.swap.go)) / .8)); SW.g.setAttribute('opacity', a);
        SW.a.setAttribute('transform', `translate(${lerp(320, 760, u).toFixed(1)} ${(560 - Math.sin(u * Math.PI) * 90).toFixed(1)})`); SW.b.setAttribute('transform', `translate(${lerp(760, 320, u).toFixed(1)} ${(560 + Math.sin(u * Math.PI) * 90).toFixed(1)})`);
        SW.ar.setAttribute('transform', 'translate(540 560)'); SW.ar.setAttribute('opacity', u > 0 && u < 1 ? 1 : .5);
        const s2 = clamp((lt - F(sp.swap.stamp)) / .22); SW.st.setAttribute('opacity', s2); SW.st.setAttribute('transform', `translate(540 730) scale(${(1.6 - .6 * s2).toFixed(3)})`); }
    });
  };

  // ------------------------------------------------------------------ the preset
  E.presets.well = function (B, sp) {
    const d = B.d, F = f => f * d, ups = [];
    const cam = el('g', {}, B.layer);
    (SETS[sp.set] || SETS.room)(B, sp, cam, F, ups);
    const keys = sp.cam || [[0, 540, 860, 1]];
    const camAt = f => { if (f <= keys[0][0]) return keys[0]; for (let k = 1; k < keys.length; k++) if (f <= keys[k][0]) { const a = keys[k - 1], b = keys[k], u = ease((f - a[0]) / (b[0] - a[0] || 1)); return [f, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return keys[keys.length - 1]; };
    // cards (shared E.card), optional flip
    const cards = ['card', 'card2'].filter(k => sp[k]).map(k => { const C = E.card(B, sp[k]), wrapG = el('g', {}, B.layer); wrapG.appendChild(C.dim); wrapG.appendChild(C.g); return { C, wrapG, c: sp[k] }; });
    // big outlined words
    const BIG = (sp.big || []).map(bg => { const g = el('g', { opacity: 0 }, B.layer), size = bg.size || 92;
      bg.lines.forEach((ln, k) => { const t = el('text', { x: 540, y: (bg.y || 600) + k * size * 1.08, 'text-anchor': 'middle', 'font-family': 'Jakarta', 'font-weight': 800, 'font-size': size, fill: '#fff', stroke: K.ink, 'stroke-width': 16, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g);
        String(ln).split(/(\*[^*]+\*)/).forEach(part => { if (!part) return; const ts = el('tspan', {}, t); if (/^\*.*\*$/.test(part)) { ts.textContent = part.slice(1, -1); ts.setAttribute('fill', bg.hl || '#ffd23f'); } else ts.textContent = part; }); });
      return { bg, g }; });
    // teaser (part 5)
    const TZ = sp.teaser ? (() => { const tz = sp.teaser, g = el('g', { opacity: 0 }, B.layer); el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: .72 }, g);
      T(g, 540, 470, 'AYAT YANG SERING SALAH DIPAHAMI', { size: 34, fill: '#ffd23f', ls: 2 }); T(g, 540, 640, 'PART 5', { size: 170, font: 'Jakarta', w: 800, fill: '#fff', stroke: K.red, sw: 18 });
      const q = el('g', { opacity: 0 }, g); el('rect', { x: 100, y: 720, width: 880, height: 290, rx: 34, fill: K.paper, stroke: K.ink, 'stroke-width': 8 }, q);
      wrap(tz.quote, 24).forEach((ln, k) => T(q, 540, 812 + k * 66, ln, { size: 56, font: 'Jakarta', w: 800, fill: K.ink })); T(q, 540, 980, tz.ref || '', { size: 36, fill: '#6b717b' });
      const mau = el('g', { opacity: 0 }, g); el('rect', { x: -150, y: -78, width: 300, height: 156, rx: 40, fill: K.gold, stroke: K.ink, 'stroke-width': 9 }, mau); T(mau, 0, 30, 'MAU?', { size: 88, font: 'Jakarta', w: 800, fill: K.ink });
      return { tz, g, q, mau }; })() : null;
    // iris transitions
    const iris = sp.iris ? el('path', { fill: '#141a24', 'fill-rule': 'evenodd', opacity: 0 }, B.layer) : null;
    const ic = (sp.iris && sp.iris.at) || [540, 860];
    const irisD = r => `M-20 -20 H1100 V1940 H-20 Z M${ic[0] - r} ${ic[1]} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
    B.update(lt => { const f = clamp(lt / d), [, cx, cy, z] = camAt(f);
      cam.setAttribute('transform', `translate(${(540 - cx * z).toFixed(2)} ${(860 - cy * z).toFixed(2)}) scale(${z.toFixed(4)})`);
      ups.forEach(u => u(lt));
      cards.forEach(({ C, wrapG, c }) => { C.update(lt); let tr = '';
        if (c === sp.card && sp.flip != null) { const u = ease(clamp((lt - F(sp.flip)) / .55)), sy = Math.cos(u * Math.PI), cyy = C.top + C.h / 2; tr = `translate(540 ${cyy}) scale(1 ${(Math.abs(sy) < .04 ? .04 * Math.sign(sy || -1) : sy).toFixed(3)}) translate(-540 ${-cyy})`; }
        if (c.lift != null) { const u = ease(clamp((lt - F(c.lift)) / .5)); tr = `translate(0 ${(-u * (c.liftBy || 0)).toFixed(1)}) ` + tr; }
        wrapG.setAttribute('transform', tr); });
      BIG.forEach(({ bg, g }) => { const a = win(lt, F(bg.at), bg.out != null ? F(bg.out) : null, .22, .3); g.setAttribute('opacity', a); const s = .7 + .3 * back(clamp(a * 1.2)); g.setAttribute('transform', `translate(540 ${bg.y || 600}) scale(${s.toFixed(3)}) translate(-540 ${-(bg.y || 600)})`); });
      if (TZ) { const a = clamp((lt - F(TZ.tz.at)) / .35); TZ.g.setAttribute('opacity', a); TZ.q.setAttribute('opacity', clamp((lt - F(TZ.tz.q)) / .3));
        const m = clamp((lt - F(TZ.tz.mau)) / .25); TZ.mau.setAttribute('opacity', m); TZ.mau.setAttribute('transform', `translate(540 1180) scale(${(m <= 0 ? .3 : back(m) * (1 + .05 * Math.sin(lt * 7))).toFixed(3)})`); }
      if (iris) { let r = 2000; if (sp.iris.in && lt < .45) r = lerp(0, 1300, ease(clamp(lt / .45))); if (sp.iris.out && lt > d - .32) r = Math.min(r, lerp(1300, 0, ease(clamp((lt - (d - .32)) / .3))));
        iris.setAttribute('opacity', r < 1300 ? 1 : 0); iris.setAttribute('d', irisD(Math.max(.1, r))); }
    });
  };
})();
