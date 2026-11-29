/* explain-room.js — preset "room" for the kartun-cutaway page (EXPLAIN runtime, full-frame 1080×1920).
   A cut-open house at night: a PLN pole outside, the service wire to the kWh meter, a room with a lamp on a table, a faceless
   reader, and a wall socket with the lamp's plug. Everything lives in ONE world (coordinates below), the camera moves over it,
   and the X-ray is a torn hole IN THE WALL (world space): it zooms with the camera and shows exactly what is behind that patch
   of plaster — the conduit coming down from the wire route hidden in the wall, the phase/neutral/earth wires, the back box and the
   brass contacts gripping the plug pins. Current = glowing dots that only show where the wire is visible (outside, inside the hole,
   along the lamp cord). Pull the plug: the cord and lamp go dark, but the supply still arrives at the contacts.
   All motion = f(scene time) (HyperFrames-safe). Original design.

   Scene field "diagram": {preset:"room",
     cam:[[f,x,y,z],...]   camera keys (world point at screen (540,860), zoom). Wide room = [0,560,900,1]; with pole = [0,240,880,.6]
     plugged:true|false    state at scene start (default true)
     unplug:f  replug:f    moments (0..1) the POV hand pulls / pushes the plug
     xray:{at:f (0 = already open), cx, cy, rx, ry}   torn hole in the wall (default around the socket)
     flow:true             current dots (default true)
     labels:[{text, x, y, tx?, ty?, at, bg?}]   world-space callouts (stay readable at any zoom)
     card:{top, at, out?, dim?, eyebrow, arabic ("|" = line break), text, ref, items:[..], strike:f, stamp, note}  screen-space card }
   World: room x 60..1060, y 380..1400; wall section x 20..60; pole x -400; socket (760,1200); lamp bulb (488,1022). */
(function () {
  const E = window.EXPLAIN, U = E.util, { clamp, lerp, alongPath, smooth } = U;
  const el = (tag, a, p) => E.el(tag, a, p);
  const ease = p => p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  const K = { sky1: '#0e1a33', sky2: '#26385c', ground: '#1f3b2c', brick: '#b5603e', brick2: '#8f4a30', plaster: '#e9dcc4',
    wall: '#f3e3c3', wall2: '#ead6b0', floor: '#a8714a', floor2: '#8d5d3b', ceil: '#d9c9a8', roof: '#7a3b2e', ink: '#1c232e',
    sil: '#2b3440', wood: '#7b4f31', wood2: '#5e3a22', lamp: '#2f6db5', bulbOn: '#fff3a8', bulbOff: '#9aa3ad', glow: '#ffd75a',
    plate: '#f7f7f2', plug: '#2a2f3a', pin: '#c9d0d8', brass: '#d9a441', phase: '#8b4a1c', neutral: '#2f6db5', earth: '#3fa34d',
    conduit: '#9aa3ad', cavity: '#3a2a22', spark: '#ffe066', cur: '#ffe680', pole: '#6b717b', meter: '#d6dbe0' };
  const SOCK = [760, 1200], PULL = [-130, 55];

  function pill(p, text, bg = K.ink, fg = '#fff', size = 40) { const g = el('g', { opacity: 0 }, p), w = text.length * size * .62 + 40;
    el('rect', { x: -w / 2, y: -size * .9, width: w, height: size * 1.8, rx: 14, fill: bg, stroke: '#fff', 'stroke-width': 4 }, g);
    const t = el('text', { x: 0, y: size * .36, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': size, fill: fg, 'letter-spacing': 1.5 }, g); t.textContent = text; return g; }
  const wrap = (s, n) => { const out = []; let cur = ''; String(s || '').split(/\s+/).forEach(w => { if ((cur + ' ' + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) out.push(cur); return out; };
  function jagged(cx, cy, rx, ry, seed) { const r = E.rng(seed), pts = []; const n = 34;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, j = 1 + (r() - .5) * .16; pts.push([cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]); } return pts; }
  const ptsStr = (pts, s = 1, cx = 0, cy = 0) => pts.map(([x, y]) => [(cx + (x - cx) * s).toFixed(1), (cy + (y - cy) * s).toFixed(1)].join(',')).join(' ');
  const sag = (a, b, h, n = 12) => { const out = []; for (let k = 0; k <= n; k++) { const t = k / n; out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(Math.PI * t) * h]); } return out; };
  const polyLen = P => { let L = 0; for (let q = 1; q < P.length; q++) L += Math.hypot(P[q][0] - P[q - 1][0], P[q][1] - P[q - 1][1]); return L; };

  function house(g, i) {
    const defs = el('defs', {}, g);
    const sky = el('linearGradient', { id: 'rsky' + i, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); el('stop', { offset: 0, 'stop-color': K.sky1 }, sky); el('stop', { offset: 1, 'stop-color': K.sky2 }, sky);
    const gl = el('radialGradient', { id: 'rglow' + i }, defs); el('stop', { offset: 0, 'stop-color': K.glow, 'stop-opacity': .85 }, gl); el('stop', { offset: 1, 'stop-color': K.glow, 'stop-opacity': 0 }, gl);
    el('rect', { x: -2200, y: -1600, width: 5200, height: 3400, fill: `url(#rsky${i})` }, g);
    const rs = E.rng(7); for (let k = 0; k < 60; k++) el('circle', { cx: -1600 + rs() * 2400, cy: -900 + rs() * 1250, r: 2 + rs() * 3, fill: '#fff', opacity: .4 + rs() * .5 }, g);
    el('circle', { cx: -760, cy: 120, r: 70, fill: '#f4f0d8' }, g); el('circle', { cx: -730, cy: 100, r: 64, fill: K.sky1 }, g);
    el('rect', { x: -2200, y: 1400, width: 5200, height: 2400, fill: K.ground }, g);
    // pole + crossarm + insulators
    el('rect', { x: -412, y: 300, width: 24, height: 1100, fill: K.pole }, g);
    el('rect', { x: -480, y: 352, width: 160, height: 16, rx: 6, fill: K.pole }, g);
    [-460, -340].forEach(x => el('rect', { x: x - 8, y: 330, width: 16, height: 24, rx: 4, fill: '#e6e9ec' }, g));
    el('path', { d: 'M-2200 345 Q-1300 420 -460 340', fill: 'none', stroke: '#111', 'stroke-width': 5 }, g);
    // roof, ceiling, floor, walls
    el('path', { d: 'M-40 384 L570 110 L1180 384 Z', fill: K.roof }, g);
    el('rect', { x: 20, y: 356, width: 1080, height: 30, fill: K.ceil }, g);
    el('rect', { x: 60, y: 386, width: 1000, height: 1014, fill: K.wall }, g);
    for (let k = 0; k < 9; k++) el('rect', { x: 60 + k * 125, y: 386, width: 60, height: 1014, fill: K.wall2, opacity: .35 }, g);
    el('rect', { x: 60, y: 1340, width: 1000, height: 60, fill: '#d8c29a' }, g);
    el('rect', { x: 20, y: 1400, width: 1080, height: 50, fill: K.floor2 }, g);
    for (const x0 of [20, 1060]) { el('rect', { x: x0, y: 386, width: 40, height: 1014, fill: K.brick }, g);
      for (let y = 396; y < 1400; y += 34) el('line', { x1: x0, y1: y, x2: x0 + 40, y2: y, stroke: K.brick2, 'stroke-width': 3 }, g); }
    // window with the night outside
    el('rect', { x: 836, y: 470, width: 180, height: 250, rx: 8, fill: K.sky1, stroke: K.wood, 'stroke-width': 14 }, g);
    el('line', { x1: 926, y1: 470, x2: 926, y2: 720, stroke: K.wood, 'stroke-width': 10 }, g);
    el('circle', { cx: 975, cy: 530, r: 22, fill: '#f4f0d8' }, g);
    // kWh meter on the outside face + service wire
    el('rect', { x: -44, y: 596, width: 58, height: 92, rx: 8, fill: K.meter, stroke: K.ink, 'stroke-width': 5 }, g);
    el('rect', { x: -34, y: 612, width: 38, height: 22, rx: 3, fill: '#22303f' }, g);
    el('circle', { cx: -15, cy: 662, r: 10, fill: '#ff5a3c' }, g);
    // table, book, lamp, reader (faceless), chair
    el('rect', { x: 260, y: 1150, width: 310, height: 22, rx: 6, fill: K.wood }, g);
    [282, 540].forEach(x => el('rect', { x, y: 1170, width: 18, height: 230, fill: K.wood2 }, g));
    el('path', { d: 'M352 1150 L392 1132 L432 1150 Z', fill: '#fdfaf2', stroke: K.ink, 'stroke-width': 3 }, g);
    el('rect', { x: 410, y: 1136, width: 70, height: 14, rx: 6, fill: K.lamp }, g);
    el('path', { d: 'M444 1138 L452 1040 L480 1000', fill: 'none', stroke: K.lamp, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    el('path', { d: 'M446 1010 L520 968 L540 1012 Z', fill: K.lamp, stroke: K.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    const glow = el('ellipse', { cx: 470, cy: 1090, rx: 330, ry: 240, fill: `url(#rglow${i})` }, g);
    const bulb = el('circle', { cx: 506, cy: 1022, r: 15, fill: K.bulbOn }, g);
    el('rect', { x: 168, y: 1048, width: 18, height: 190, rx: 6, fill: K.wood2 }, g); el('rect', { x: 168, y: 1212, width: 100, height: 20, rx: 6, fill: K.wood }, g);
    [176, 254].forEach(x => el('rect', { x, y: 1230, width: 12, height: 170, fill: K.wood2 }, g));
    const L = (pts, w) => el('path', { d: 'M' + pts.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: K.sil, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    L([[226, 1206], [326, 1214], [334, 1390]], 42); L([[220, 1196], [240, 1048]], 76);
    el('circle', { cx: 252, cy: 972, r: 44, fill: K.sil }, g);
    L([[252, 1058], [318, 1118], [372, 1140]], 24);
    return { glow, bulb };
  }

  E.card = function (B, c) {
    {
      const top = c.top ?? 330, W = 940, x0 = 70;
      const dim = el('rect', { x: 0, y: 0, width: 1080, height: 1920, fill: '#050812', opacity: 0 }, B.layer);
      const g = el('g', {}, B.layer), shadow = el('rect', { x: x0 + 12, y: top + 16, width: W, height: 10, rx: 30, fill: 'rgba(0,0,0,.45)' }, g),
        box = el('rect', { x: x0, y: top, width: W, height: 10, rx: 30, fill: '#fffaf0', stroke: K.ink, 'stroke-width': 8 }, g);
      let y = top + 70; const T = (s, o) => { const t = el('text', { x: o.x ?? 540, y, 'text-anchor': o.anchor || 'middle', 'font-family': o.font || 'Fredoka', 'font-weight': o.w || 700, 'font-size': o.size, fill: o.fill || K.ink, 'letter-spacing': o.ls || 0, direction: o.rtl ? 'rtl' : 'ltr' }, o.p || g); t.textContent = s; return t; };
      if (c.eyebrow) { T(c.eyebrow, { size: 30, fill: '#e8553d', ls: 2 }); y += 70; }
      if (c.arabic) { y += (c.arabicSize || 70) * .55; c.arabic.split('|').forEach(ln => { y += 18; T(ln.trim(), { size: c.arabicSize || 70, font: 'Amiri', fill: '#a8740f', rtl: true }); y += (c.arabicSize || 70) * 1.25; }); y += 4; }
      let strikeY0 = y, strikeY1 = y;
      if (c.text) { strikeY0 = y - 10; wrap(c.text, c.wrap || 30).forEach(ln => { T(ln, { size: c.size || 50, w: 500 }); y += (c.size || 50) * 1.22; }); strikeY1 = y - (c.size || 50) * 1.22; }
      const items = (c.items || []).map((it, k) => { const ig = el('g', { opacity: 0 }, g), yy = y + 10;
        el('circle', { cx: 140, cy: yy - 14, r: 32, fill: '#e8553d' }, ig); const n = el('text', { x: 140, y: yy, 'text-anchor': 'middle', 'font-family': 'Fredoka', 'font-weight': 700, 'font-size': 38, fill: '#fff' }, ig); n.textContent = k + 1;
        wrap(it, 30).forEach((ln, j) => { const t = el('text', { x: 196, y: yy + j * 50, 'font-family': 'Fredoka', 'font-weight': 500, 'font-size': 42, fill: K.ink }, ig); t.textContent = ln; y = yy + j * 50; });
        y += 82; return ig; });
      if (c.ref) { y += 12; T('— ' + c.ref, { size: 38, fill: '#6b717b' }); y += 40; }
      let note = null; if (c.note) { y += 20; note = T(c.note, { size: 38, fill: '#d62f1d' }); note.setAttribute('opacity', 0); y += 30; }
      const h = y - top + 30; box.setAttribute('height', h); shadow.setAttribute('height', h);
      let strike = null, stamp = null;
      if (c.strike != null) { strike = el('path', { d: `M110 ${(strikeY0 + strikeY1) / 2 - 10} L970 ${(strikeY0 + strikeY1) / 2 + 6}`, fill: 'none', stroke: '#d62f1d', 'stroke-width': 12, 'stroke-linecap': 'round' }, g);
        const L = 900; strike.style.strokeDasharray = L; strike.style.strokeDashoffset = L;
        if (c.stamp) { stamp = el('g', { opacity: 0 }, g); const sx = 760, sy = top + h - 40;
          el('rect', { x: sx - 190, y: sy - 46, width: 380, height: 92, rx: 12, fill: 'none', stroke: '#d62f1d', 'stroke-width': 8, transform: `rotate(-8 ${sx} ${sy})` }, stamp);
          const t = el('text', { x: sx, y: sy + 16, 'text-anchor': 'middle', 'font-family': 'Jakarta', 'font-weight': 800, 'font-size': 46, fill: '#d62f1d', transform: `rotate(-8 ${sx} ${sy})` }, stamp); t.textContent = c.stamp; } }
      let badge = null; if (c.badge) { const b = c.badge, bx = b.x ?? 540, by = top + h + (b.dy ?? -10), col = b.color || '#2fb36b'; badge = el('g', { opacity: 0 }, g);
        el('rect', { x: bx - b.text.length * 16 - 40, y: by - 50, width: b.text.length * 32 + 80, height: 100, rx: 14, fill: '#fffaf0', stroke: col, 'stroke-width': 9, transform: `rotate(-6 ${bx} ${by})` }, badge);
        const bt = el('text', { x: bx, y: by + 18, 'text-anchor': 'middle', 'font-family': 'Jakarta', 'font-weight': 800, 'font-size': 52, fill: col, transform: `rotate(-6 ${bx} ${by})` }, badge); bt.textContent = b.text; }
      const CARD = { c, g, dim, items, strike, stamp, note, badge, top, h };
      CARD.update = lt => { const d = B.d;
        { const c = CARD.c, ta = (c.at || 0) * d, a = (c.at ? clamp((lt - ta) / .4) : 1) * (c.out != null ? 1 - clamp((lt - c.out * d) / .4) : 1);
        CARD.g.setAttribute('opacity', a); CARD.g.setAttribute('transform', `translate(540 ${CARD.top + CARD.h / 2}) scale(${.92 + .08 * a}) translate(-540 ${-(CARD.top + CARD.h / 2)})`);
        CARD.dim.setAttribute('opacity', a * (c.dim ?? .4));
        CARD.items.forEach((ig, k) => ig.setAttribute('opacity', clamp((lt - ((c.items_at || [])[k] ?? (.08 + k * .22)) * d) / .35)));
        if (CARD.strike) { const s = clamp((lt - c.strike * d) / .5); CARD.strike.style.strokeDashoffset = 900 * (1 - s); if (CARD.stamp) { const u = clamp((lt - c.strike * d - .5) / .2); CARD.stamp.setAttribute('opacity', u); } }
        if (CARD.note) CARD.note.setAttribute('opacity', (c.note_at === 0 ? 1 : clamp((lt - (c.note_at ?? .3) * d) / .3)) * 1); }
        if (CARD.badge) { const u = clamp((lt - c.badge.at * d) / .25); CARD.badge.setAttribute('opacity', u); CARD.badge.setAttribute('transform', `translate(${c.badge.x ?? 540} ${CARD.top + CARD.h + (c.badge.dy ?? -10)}) scale(${1.6 - .6 * u}) translate(${-(c.badge.x ?? 540)} ${-(CARD.top + CARD.h + (c.badge.dy ?? -10))})`); }
      };
      return CARD;
    }
  };


  E.presets.room = function (B, sp) {
    const i = B.i, d = B.d;
    const cam = el('g', {}, B.layer), H = house(cam, i);
    const keys = sp.cam || [[0, 560, 900, 1]];
    const camAt = f => { if (f <= keys[0][0]) return keys[0]; for (let k = 1; k < keys.length; k++) if (f <= keys[k][0]) { const a = keys[k - 1], b = keys[k], u = ease((f - a[0]) / (b[0] - a[0] || 1)); return [f, lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; } return keys[keys.length - 1]; };

    // ---- visible wire outside: pole → meter → into the wall at (20,700)
    const outWire = sag([-340, 352], [-20, 596], 70).concat([[-15, 690], [20, 700]]);
    el('path', { d: 'M' + outWire.map(p => p.join(' ')).join(' L'), fill: 'none', stroke: '#111', 'stroke-width': 6, 'stroke-linejoin': 'round' }, cam);
    // hidden route inside the back wall (only the X-ray shows it)
    const inRoute = [[20, 700], [748, 700], [748, 1150], [735, 1196]];

    // ---- socket plate (on the wall) + plug + cord (in front of the wall)
    const plate = el('g', {}, cam);
    el('rect', { x: SOCK[0] - 72, y: SOCK[1] - 72, width: 144, height: 144, rx: 26, fill: K.plate, stroke: K.ink, 'stroke-width': 5 }, plate);
    el('circle', { cx: SOCK[0], cy: SOCK[1], r: 52, fill: '#e6e6df', stroke: '#b9b9b0', 'stroke-width': 4 }, plate);
    [-25, 25].forEach(dx => el('circle', { cx: SOCK[0] + dx, cy: SOCK[1], r: 9, fill: K.ink }, plate));
    const cord = el('path', { fill: 'none', stroke: K.plug, 'stroke-width': 11, 'stroke-linecap': 'round' }, cam);
    const pins = el('g', {}, cam), plugG = el('g', {}, cam);
    const pinR = [-25, 25].map(() => el('path', { fill: 'none', stroke: K.pin, 'stroke-width': 11, 'stroke-linecap': 'round' }, pins));
    el('circle', { cx: 0, cy: 0, r: 50, fill: K.plug, stroke: '#11151c', 'stroke-width': 5 }, plugG);
    el('path', { d: 'M-30 -18 Q0 -34 30 -18', fill: 'none', stroke: '#4a5262', 'stroke-width': 6, 'stroke-linecap': 'round' }, plugG);
    el('rect', { x: -12, y: 40, width: 24, height: 24, rx: 6, fill: K.plug }, plugG);
    // POV hand ("kamu") from the bottom right
    const hand = el('g', { opacity: 0 }, cam);
    const arm = el('path', { fill: 'none', stroke: K.sil, 'stroke-width': 58, 'stroke-linecap': 'round' }, hand);
    const fist = el('circle', { r: 40, fill: K.sil }, hand);

    // ---- darkness (lamp off) over the room only
    const dark = el('rect', { x: 60, y: 386, width: 1000, height: 1014, fill: '#060a14', opacity: 0 }, cam);

    // ---- X-ray hole in the wall (world space)
    const xr = sp.xray || null; let X = null;
    if (xr) {
      const cx = xr.cx ?? 752, cy = xr.cy ?? 1060, rx = xr.rx ?? 150, ry = xr.ry ?? 230, pts = jagged(cx, cy, rx, ry, 11 + i);
      const defs = el('defs', {}, cam), clip = el('clipPath', { id: 'rh' + i }, defs), cpoly = el('polygon', { points: ptsStr(pts) }, clip);
      const win = el('g', {}, cam);
      const rimB = el('polygon', { points: ptsStr(pts), fill: K.brick2 }, win);           // plaster thickness → brick layer → cavity
      const rimP = el('polygon', { points: ptsStr(pts), fill: K.plaster }, win);
      const ins = el('g', { 'clip-path': `url(#rh${i})` }, win);
      el('rect', { x: cx - rx - 40, y: cy - ry - 40, width: rx * 2 + 80, height: ry * 2 + 80, fill: K.cavity }, ins);
      for (let y = cy - ry - 40, r = 0; y < cy + ry + 40; y += 46, r++) for (let x = cx - rx - 80 + (r % 2) * 50; x < cx + rx + 60; x += 100)
        el('rect', { x, y, width: 94, height: 40, rx: 4, fill: K.brick, opacity: .55 }, ins);
      // conduit from the hidden route down to the back box, wires inside it
      el('rect', { x: 724, y: 640, width: 48, height: 470, rx: 10, fill: K.conduit, opacity: .9 }, ins);
      el('rect', { x: 668, y: 1104, width: 184, height: 190, rx: 14, fill: '#6d7782', stroke: '#2b3138', 'stroke-width': 6 }, ins);   // back box
      const wire = (pts, c) => el('path', { d: smooth(pts), fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' }, ins);
      wire([[736, 640], [736, 1150], [735, 1188]], K.phase);
      wire([[760, 640], [760, 1140], [785, 1188]], K.neutral);
      wire([[748, 640], [748, 1130], [708, 1150], [700, 1260]], K.earth);
      // brass contacts (clips) at the two holes; they close a little when the pin leaves
      const clips = [-25, 25].map(dx => { const g = el('g', {}, ins); const a = el('path', { fill: 'none', stroke: K.brass, 'stroke-width': 9, 'stroke-linecap': 'round' }, g), b = el('path', { fill: 'none', stroke: K.brass, 'stroke-width': 9, 'stroke-linecap': 'round' }, g); return { a, b, x: SOCK[0] + dx }; });
      // ghost (cut) of plate + plug drawn over the cavity so the section reads
      el('rect', { x: SOCK[0] - 72, y: SOCK[1] - 72, width: 144, height: 144, rx: 26, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-dasharray': '10 8', opacity: .7 }, ins);
      const gPins = [-25, 25].map(() => el('circle', { r: 10, fill: K.pin, stroke: '#fff', 'stroke-width': 3 }, ins));
      const gPlug = el('circle', { r: 50, fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-dasharray': '8 8', opacity: .6 }, ins);
      const spark = el('path', { d: U.star ? 'M' + U.star(0, 0, 34, 12, 7).map(p => p.join(' ')).join(' L') + 'Z' : '', fill: K.spark, opacity: 0 }, ins);
      const rimLine = el('polygon', { points: ptsStr(pts), fill: 'none', stroke: K.ink, 'stroke-width': 7, 'stroke-linejoin': 'round' }, win);
      X = { cx, cy, pts, cpoly, rimB, rimP, rimLine, win, ins, clips, gPins, gPlug, spark };
    }

    // ---- current dots
    const flowOn = sp.flow !== false, dots = { out: [], hid: [], cord: [] };
    if (flowOn) {
      const mk = (n, parent) => { const a = []; for (let k = 0; k < n; k++) a.push(el('circle', { r: 8, fill: K.cur, stroke: '#fff', 'stroke-width': 2 }, parent)); return a; };
      dots.out = mk(10, cam); dots.cord = mk(9, cam); if (X) dots.hid = mk(26, X.ins);
    }
    // ---- labels (world space, counter-scaled)
    const labs = (sp.labels || []).map(l => { const ln = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 4, opacity: 0 }, cam); const g = pill(cam, l.text, l.bg || K.ink); return { l, ln, g }; });

    // ---- screen-space card (text scenes) — shared helper E.card (also used by preset rain)
    const CARD = sp.card ? E.card(B, sp.card) : null;

    const st = sp.plugged === false ? 0 : 1;
    B.update(lt => {
      const f = clamp(lt / d), [, cx, cy, z] = camAt(f);
      cam.setAttribute('transform', `translate(${(540 - cx * z).toFixed(2)} ${(860 - cy * z).toFixed(2)}) scale(${z.toFixed(4)})`);
      // plug state: 1 = in, 0 = out; hand reaches 0.6 s before the pull
      let pullU = st ? 0 : 1, handA = 0, handP = 0;
      if (sp.unplug != null) { const t = sp.unplug * d; handA = clamp((lt - t + .8) / .35) * (1 - clamp((lt - t - 1.1) / .4)); pullU = ease(clamp((lt - t) / .45)); handP = clamp((lt - t + .8) / .7); }
      if (sp.replug != null) { const t = sp.replug * d; const u = ease(clamp((lt - t) / .45)); pullU = 1 - u; handA = clamp((lt - t + .8) / .35) * (1 - clamp((lt - t - 1.1) / .4)); handP = clamp((lt - t + .8) / .7); }
      const pc = [SOCK[0] + PULL[0] * pullU, SOCK[1] + PULL[1] * pullU], on = pullU < .5;
      plugG.setAttribute('transform', `translate(${pc[0].toFixed(1)} ${pc[1].toFixed(1)}) scale(${1 + .08 * Math.sin(Math.PI * pullU)})`);
      // pins: from the back of the plug toward the socket (visible only once out)
      const vx = SOCK[0] - pc[0], vy = SOCK[1] - pc[1], vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl, len = Math.min(vl, 46);
      pinR.forEach((p, k) => { const ox = (k ? 25 : -25), oy = 0; p.setAttribute('d', `M${pc[0] + ox} ${pc[1] + oy} L${pc[0] + ox + ux * len} ${pc[1] + oy + uy * len}`); });
      pins.setAttribute('opacity', pullU > .05 ? 1 : 0);
      const cordPts = [[pc[0], pc[1] + 60], [pc[0] - 40, 1338], [548, 1392], [549, 1170], [470, 1146]];
      cord.setAttribute('d', smooth(cordPts));
      // hand follows the plug
      const hx = lerp(1180, pc[0] + 26, ease(handP)), hy = lerp(1700, pc[1] + 22, ease(handP));
      hand.setAttribute('opacity', handA); fist.setAttribute('cx', hx); fist.setAttribute('cy', hy); arm.setAttribute('d', `M1250 1760 L${hx + 20} ${hy + 18}`);
      // lamp + darkness
      const lit = on ? 1 : 0, flick = sp.replug != null && on ? clamp((lt - sp.replug * d - .45) / .25) : 1;
      H.glow.setAttribute('opacity', lit * flick); H.bulb.setAttribute('fill', lit * flick > .5 ? K.bulbOn : K.bulbOff);
      dark.setAttribute('opacity', (1 - lit * flick) * .62);
      // X-ray hole opens with the camera push (scale from the centre of the hole)
      if (X) {
        const ta = (xr.at || 0) * d, open = xr.at ? clamp((lt - ta) / .6) : 1, s = Math.max(.001, ease(open));
        X.cpoly.setAttribute('points', ptsStr(X.pts, s, X.cx, X.cy));
        X.rimB.setAttribute('points', ptsStr(X.pts, s * 1.07, X.cx, X.cy)); X.rimP.setAttribute('points', ptsStr(X.pts, s * 1.035, X.cx, X.cy));
        X.rimLine.setAttribute('points', ptsStr(X.pts, s * 1.07, X.cx, X.cy)); X.win.setAttribute('opacity', open > 0 ? 1 : 0);
        X.clips.forEach((c, k) => { const g = on ? 15 : 9; c.a.setAttribute('d', `M${c.x - g} ${SOCK[1] - 34} Q${c.x - g - 6} ${SOCK[1]} ${c.x - g} ${SOCK[1] + 30}`); c.b.setAttribute('d', `M${c.x + g} ${SOCK[1] - 34} Q${c.x + g + 6} ${SOCK[1]} ${c.x + g} ${SOCK[1] + 30}`); });
        X.gPins.forEach((p, k) => { p.setAttribute('cx', pc[0] + (k ? 25 : -25) + ux * len * (pullU > .05 ? 1 : 0)); p.setAttribute('cy', pc[1] + uy * len * (pullU > .05 ? 1 : 0)); });
        X.gPlug.setAttribute('cx', pc[0]); X.gPlug.setAttribute('cy', pc[1]);
        let sp_ = 0; if (sp.unplug != null) { const t = sp.unplug * d; sp_ = clamp((lt - t - .15) / .12) * (1 - clamp((lt - t - .35) / .25)); }
        if (sp.replug != null) { const t = sp.replug * d; sp_ = Math.max(sp_, clamp((lt - t - .35) / .1) * (1 - clamp((lt - t - .5) / .25))); }
        X.spark.setAttribute('transform', `translate(${SOCK[0] - 25} ${SOCK[1]}) scale(${.6 + sp_ * .6})`); X.spark.setAttribute('opacity', sp_);
      }
      // current: supply always reaches the contacts; cord + lamp only while plugged
      if (flowOn) {
        const run = (arr, P, speed, show) => { const L = polyLen(P); arr.forEach((c, k) => { const u = ((lt * speed / L) + k / arr.length) % 1, p = alongPath(P, u); c.setAttribute('cx', p[0].toFixed(1)); c.setAttribute('cy', p[1].toFixed(1)); c.setAttribute('opacity', show ? .95 : 0); c.setAttribute('r', 8 / Math.max(.7, Math.min(z, 1.6)) * (z > 1.5 ? .8 : 1)); }); };
        run(dots.out, outWire, 260, true);
        run(dots.hid, inRoute, 260, true);
        run(dots.cord, cordPts, 220, on);
      }
      // labels
      labs.forEach(({ l, ln, g }) => { const a = clamp((lt - (l.at || 0) * d) / .3) * (l.out != null ? 1 - clamp((lt - l.out * d) / .3) : 1);
        g.setAttribute('opacity', a); g.setAttribute('transform', `translate(${l.x} ${l.y}) scale(${(1 / z).toFixed(4)})`);
        if (l.tx != null) { ln.setAttribute('d', `M${l.x} ${l.y} L${l.tx} ${l.ty}`); ln.setAttribute('stroke-width', 4 / z); ln.setAttribute('opacity', a); } });
      if (CARD) CARD.update(lt);
    });
  };
})();
