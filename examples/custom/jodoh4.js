// Jodoh Part 4 — main drawing script (2D canvas, pure function of time) — inlined into the page at build time.
(function () {
  const P = window.PROPS, W = 1080, H = 1920;
  const cv = document.getElementById("cv"), G = cv.getContext("2d");
  const buf = document.createElement("canvas"); buf.width = W; buf.height = H; const GB = buf.getContext("2d");
  const tl = gsap.timeline({ paused: true });
  const TOT = P.totalMs / 1000;

  // ---------------- utils ----------------
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const eo = (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
  const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const eb = (u) => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  const win = (t, a, d = 0.5) => ss((t - a) / d);           // 0→1 from a over d
  const wino = (t, a, d = 0.5) => eo((t - a) / d);
  const winb = (t, a, d = 0.5) => eb((t - a) / d);
  const band = (t, a, b, f = 0.4) => Math.min(win(t, a, f), 1 - win(t, b - f, f));  // in at a, out at b
  const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const TAU = Math.PI * 2;
  const C = { n0: "#070b1d", n1: "#121a3d", n2: "#26305f", paper: "#efe3c8", paper2: "#dccba6", ink: "#14121c", gold: "#f3c56c", amber: "#f0a248", red: "#d9473b", cream: "#f6efe2", sil: "#0d1128", rim: "#f6c77a", teal: "#6fb3b0", dim: "#9aa3c9" };

  // ---------------- scenes & word cues ----------------
  const SC = P.scenes.map((s) => ({ ...s, s0: s.startMs / 1000, d: s.durationMs / 1000, words: [] }));
  P.words.forEach((w) => { const t = w.startMs / 1000; const sc = SC.find((s) => t >= s.s0 - 0.01 && t < s.s0 + s.d); if (sc) sc.words.push({ t: t - sc.s0, e: w.endMs / 1000 - sc.s0, w: w.text.toLowerCase().replace(/[^a-z0-9@\-]/g, "") }); });
  function cue(i, key, n = 0) { const L = SC[i].words; let k = 0; for (const w of L) if (w.w.startsWith(key)) { if (k === n) return w.t; k++; } console.warn("cue missing", i, key, n); return 0; }

  // ---------------- precomputed textures ----------------
  function mk(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), c); return c; }
  const PAPER = mk(384, 384, (g) => { const r = mul(5); const im = g.createImageData(384, 384), d = im.data;
    for (let k = 0; k < d.length; k += 4) { const v = 200 + (r() - 0.5) * 70; d[k] = v; d[k + 1] = v * 0.97; d[k + 2] = v * 0.9; d[k + 3] = 255; }
    g.putImageData(im, 0, 0); g.globalAlpha = 0.25; g.strokeStyle = "#5a4a30";
    for (let k = 0; k < 90; k++) { g.lineWidth = 0.5 + r(); g.beginPath(); const x = r() * 384, y = r() * 384; g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 50, y + (r() - .5) * 50, x + (r() - .5) * 90, y + (r() - .5) * 90); g.stroke(); } });
  const PAT = G.createPattern(PAPER, "repeat"), PATB = GB.createPattern(PAPER, "repeat");
  const GRAIN = [0, 1, 2, 3].map((s) => mk(540, 960, (g) => { const r = mul(77 + s); const im = g.createImageData(540, 960), d = im.data;
    for (let k = 0; k < d.length; k += 4) { const v = r() * 255; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; } g.putImageData(im, 0, 0); }));
  const VIG = mk(W, H, (g) => { const r = g.createRadialGradient(540, 860, 300, 540, 900, 1250); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(0.6, "rgba(0,0,0,.18)"); r.addColorStop(1, "rgba(0,0,0,.78)"); g.fillStyle = r; g.fillRect(0, 0, W, H); });
  const STARS = mk(W, H, (g) => { const r = mul(9); for (let k = 0; k < 420; k++) { const x = r() * W, y = r() * H * 0.75, s = r() * r() * 2.6 + 0.4; g.globalAlpha = 0.25 + r() * 0.75; g.fillStyle = r() < 0.15 ? "#ffe9c2" : "#dfe6ff"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } });
  const GLOWC = mk(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,226,170,1)"); r.addColorStop(0.3, "rgba(255,200,120,.45)"); r.addColorStop(1, "rgba(255,180,90,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });

  // ---------------- drawing primitives ----------------
  function paperFill(c, path, fill, tex = 0.3) {
    c.fillStyle = fill; c.fill(path);
    if (tex > 0) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha *= tex; c.fillStyle = c === GB ? PATB : PAT; c.fill(path); c.restore(); }
  }
  function rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
  function shadowOn(c, b = 26, oy = 14, a = 0.5) { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = b; c.shadowOffsetY = oy; c.shadowOffsetX = 0; }
  function shadowOff(c) { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; }
  function card(c, x, y, w, h, o = {}) {   // paper card centred at x,y
    c.save(); c.translate(x, y); c.rotate(o.rot || 0); const s = o.scale ?? 1; c.scale(s, s);
    const p = rr(-w / 2, -h / 2, w, h, o.r ?? 18);
    if (o.shadow !== false) shadowOn(c, o.blur ?? 30, o.oy ?? 16, o.sa ?? 0.55);
    c.fillStyle = o.fill || C.paper; c.fill(p); shadowOff(c);
    paperFill(c, p, "rgba(0,0,0,0)", o.tex ?? 0.35);
    if (o.edge) { c.strokeStyle = o.edge; c.lineWidth = o.ew || 4; c.stroke(p); }
    if (o.draw) o.draw(c, w, h);
    c.restore();
  }
  function font(c, w, px, fam) { c.font = `${w} ${px}px ${fam}`; }
  function txt(c, s, x, y, o = {}) {
    c.save(); font(c, o.w || 800, o.px || 48, o.fam || "Inter"); c.textAlign = o.align || "center"; c.textBaseline = o.base || "alphabetic";
    if (o.ls) c.letterSpacing = o.ls + "px";
    if (o.alpha != null) c.globalAlpha *= o.alpha;
    if (o.shadow) { shadowOn(c, o.shadow, o.shadow / 3, o.sa ?? 0.6); }
    if (o.stroke) { c.lineJoin = "round"; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 10; c.strokeText(s, x, y); }
    c.fillStyle = o.color || C.cream; c.fillText(s, x, y); c.restore();
  }
  function wrap(c, s, maxW, w, px, fam) { font(c, w, px, fam); const words = s.split(" "), L = []; let cur = "";
    for (const wd of words) { const tt = cur ? cur + " " + wd : wd; if (c.measureText(tt).width > maxW && cur) { L.push(cur); cur = wd; } else cur = tt; } if (cur) L.push(cur); return L; }
  function para(c, s, x, y, maxW, o = {}) { const px = o.px || 44, lh = o.lh || px * 1.22; const L = wrap(c, s, maxW, o.w || 700, px, o.fam || "Inter");
    L.forEach((l, k) => txt(c, l, x, y + k * lh, o)); return L.length * lh; }
  function fitPx(c, s, maxW, w, px, fam) { font(c, w, px, fam); const m = c.measureText(s).width; return m > maxW ? Math.floor(px * maxW / m) : px; }
  // multi-colour line: parts [[text, color], ...]
  function line(c, parts, x, y, o = {}) {
    c.save(); font(c, o.w || 700, o.px || 100, o.fam || "Oswald"); if (o.ls) c.letterSpacing = o.ls + "px";
    const ws = parts.map((p) => c.measureText(p[0]).width), tw = ws.reduce((a, b) => a + b, 0); let xx = x - tw / 2;
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    parts.forEach((p, k) => { if (o.stroke) { c.lineJoin = "round"; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 14; c.strokeText(p[0], xx, y); }
      if (o.shadow) shadowOn(c, o.shadow, o.shadow / 3, 0.7); c.fillStyle = p[1]; c.fillText(p[0], xx, y); shadowOff(c); xx += ws[k]; });
    c.restore(); return tw;
  }
  function glow(c, x, y, r, a = 1, col) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = clamp(a); c.drawImage(GLOWC, x - r, y - r, r * 2, r * 2); c.restore(); }
  function rays(c, x, y, r, t, a, n = 12, col = "255,226,170") {
    if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(t * 0.08); c.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) { const an = (k / n) * TAU; const g = c.createLinearGradient(0, 0, Math.cos(an) * r, Math.sin(an) * r);
      g.addColorStop(0, `rgba(${col},${0.22 * a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0);
      c.arc(0, 0, r, an - 0.07, an + 0.07); c.closePath(); c.fill(); }
    c.restore();
  }
  function dust(c, t, seed, n = 40, a = 0.5, area = [0, 0, W, H]) {
    const r = mul(seed); c.save(); c.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) { const x0 = r() * area[2], y0 = r() * area[3], sp = 6 + r() * 18, ph = r() * TAU, s = 1 + r() * 3;
      const x = area[0] + ((x0 + Math.sin(t * 0.3 + ph) * 30) % area[2]), y = area[1] + ((y0 - t * sp) % area[3] + area[3]) % area[3];
      c.globalAlpha = a * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph))); c.fillStyle = "#ffe2b0"; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
    c.restore();
  }
  function sky(c, t, o = {}) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || C.n0); g.addColorStop(0.55, o.mid || C.n1); g.addColorStop(1, o.bot || C.n2);
    c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400);
    if (o.stars !== false) { c.save(); c.globalAlpha = (o.stars ?? 1) * (0.75 + 0.25 * Math.sin(t * 0.7)); c.drawImage(STARS, 0, (o.sy || 0)); c.restore(); }
  }
  function moon(c, x, y, r, a = 1) { glow(c, x, y, r * 4.2, 0.55 * a); c.save(); c.globalAlpha = a; c.fillStyle = "#fff1cf"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.25 * a; c.fillStyle = PAT; c.fill(); c.restore(); }
  // layered cut-paper hills (seeded) — y0 = base, amp, colour
  function hills(c, seed, y0, amp, col, t = 0, par = 0, tex = 0.25, rim = null) {
    const r = mul(seed), f1 = 0.002 + r() * 0.003, f2 = 0.006 + r() * 0.006, p1 = r() * 10, p2 = r() * 10; const p = new Path2D(); p.moveTo(-60, H + 60);
    for (let x = -60; x <= W + 60; x += 20) { const xx = x + par; p.lineTo(x, y0 - amp * (0.6 * Math.sin(xx * f1 + p1) + 0.4 * Math.sin(xx * f2 + p2))); }
    p.lineTo(W + 60, H + 60); p.closePath();
    shadowOn(c, 30, -6, 0.45); c.fillStyle = col; c.fill(p); shadowOff(c); paperFill(c, p, "rgba(0,0,0,0)", tex);
    if (rim) { c.save(); c.clip(p); c.strokeStyle = rim; c.lineWidth = 3; c.globalAlpha = 0.6; c.stroke(p); c.restore(); }
  }
  function grainVig(c, t, a = 0.09) {
    c.save(); c.globalCompositeOperation = "overlay"; c.globalAlpha = a; c.drawImage(GRAIN[Math.floor(t * 15) % 4], 0, 0, W, H); c.restore();
    c.drawImage(VIG, 0, 0);
  }

  // ---------------- faceless paper figure ----------------
  const POSES = {
    stand: { hip: [0, -0.47], lean: 0, legs: [[0.05, -0.01], [-0.05, 0.01]], arms: [[0.1, 0.03], [-0.08, -0.02]] },
    sit: { hip: [-0.02, -0.27], lean: -0.05, legs: [[1.5, 0.05], [1.42, 0.0]], arms: [[0.45, 1.05], [0.35, 0.95]] },
    sitg: { hip: [0, -0.06], lean: 0.02, legs: [[1.42, -1.95], [1.32, -1.85]], arms: [[0.35, 1.0], [0.25, 0.9]] },
    kneel: { hip: [0, -0.17], lean: 0.0, legs: [[1.45, -1.62], [1.38, -1.55]], arms: [[0.3, 0.8], [0.2, 0.7]] },
    pray: { hip: [0, -0.17], lean: -0.03, legs: [[1.45, -1.62], [1.38, -1.55]], arms: [[0.85, 2.7], [0.75, 2.6]] },
    praystand: { hip: [0, -0.47], lean: -0.02, legs: [[0.05, -0.01], [-0.05, 0.01]], arms: [[0.85, 2.7], [0.75, 2.6]] },
    point: { hip: [0, -0.47], lean: 0.02, legs: [[0.05, -0.01], [-0.05, 0.01]], arms: [[1.4, 1.5], [-0.05, 0.0]] },
    bent: { hip: [0.02, -0.44], lean: 0.38, legs: [[0.12, -0.08], [-0.06, 0.02]], arms: [[0.55, 0.35], [0.2, 0.1]] },
    hoe: { hip: [0, -0.46], lean: 0.25, legs: [[0.25, -0.05], [-0.2, 0.05]], arms: [[1.1, 1.3], [0.9, 1.2]] },
    carry: { hip: [0, -0.47], lean: 0.05, legs: [[0.18, 0.0], [-0.15, 0.0]], arms: [[2.6, 2.2], [0.2, 0.6]] },
    think: { hip: [0, -0.47], lean: 0, legs: [[0.05, -0.01], [-0.05, 0.01]], arms: [[0.35, 2.5], [-0.08, -0.02]] },
  };
  function walkPose(ph) { const s = Math.sin(ph); return { hip: [0, -0.47 + 0.012 * Math.cos(2 * ph)], lean: 0.05, legs: [[0.42 * s, 0.42 * s - 0.5 * clamp(-Math.cos(ph))], [-0.42 * s, -0.42 * s - 0.5 * clamp(Math.cos(ph))]], arms: [[-0.38 * s, -0.38 * s + 0.3], [0.38 * s, 0.38 * s + 0.3]] }; }
  function lerpPose(a, b, u) { const L = (x, y) => x + (y - x) * u; return { hip: [L(a.hip[0], b.hip[0]), L(a.hip[1], b.hip[1])], lean: L(a.lean, b.lean), legs: a.legs.map((l, k) => [L(l[0], b.legs[k][0]), L(l[1], b.legs[k][1])]), arms: a.arms.map((l, k) => [L(l[0], b.arms[k][0]), L(l[1], b.arms[k][1])]) }; }
  // x,y = feet; s = scale (1 → 300 px tall); o: dir, pose (name|object), ph (walk), head: peci|hijab|turban|none, robe, col, rim, alpha, prop
  function fig(c, x, y, s, o = {}) {
    const Hh = 300 * s, J = typeof o.pose === "object" ? o.pose : o.pose === "walk" ? walkPose(o.ph || 0) : POSES[o.pose || "stand"];
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale((o.dir || 1) * Hh, Hh); if (o.alpha != null) c.globalAlpha *= o.alpha;
    const hip = J.hip, lean = J.lean, sh = [hip[0] + Math.sin(lean) * 0.31, hip[1] - Math.cos(lean) * 0.31], hd = [sh[0] + Math.sin(lean) * 0.13, sh[1] - Math.cos(lean) * 0.13];
    const lw = 0.068, thigh = 0.245, shin = 0.235, ua = 0.165, fa = 0.155;
    const limb = (o0, a1, a2, L1, L2, w) => { const k = [o0[0] + Math.sin(a1) * L1, o0[1] + Math.cos(a1) * L1], e = [k[0] + Math.sin(a2) * L2, k[1] + Math.cos(a2) * L2];
      c.lineWidth = w; c.beginPath(); c.moveTo(o0[0], o0[1]); c.lineTo(k[0], k[1]); c.lineTo(e[0], e[1]); c.stroke(); return e; };
    const body = (col) => {
      c.strokeStyle = col; c.fillStyle = col; c.lineCap = "round"; c.lineJoin = "round";
      limb(sh, J.arms[1][0] + lean, J.arms[1][1] + lean, ua, fa, lw * 0.82);
      if (!o.robe) limb(hip, J.legs[1][0], J.legs[1][1], thigh, shin, lw);
      if (o.robe) { // long dress / thobe: from shoulders to the knees-ankles, following the front leg
        const k0 = [hip[0] + Math.sin(J.legs[0][0]) * thigh, hip[1] + Math.cos(J.legs[0][0]) * thigh];
        const kne = [k0[0] + Math.sin(J.legs[0][1]) * shin * 0.85, k0[1] + Math.cos(J.legs[0][1]) * shin * 0.85];
        const k1 = [hip[0] + Math.sin(J.legs[1][0]) * thigh, hip[1] + Math.cos(J.legs[1][0]) * thigh];
        const kn1 = [k1[0] + Math.sin(J.legs[1][1]) * shin * 0.85, k1[1] + Math.cos(J.legs[1][1]) * shin * 0.85];
        c.beginPath(); c.moveTo(sh[0] - 0.075, sh[1]); c.lineTo(sh[0] + 0.075, sh[1]); c.lineTo(hip[0] + 0.1, hip[1]);
        c.lineTo(Math.max(kne[0], kn1[0]) + 0.06, Math.max(kne[1], kn1[1])); c.lineTo(Math.min(kne[0], kn1[0]) - 0.07, Math.max(kne[1], kn1[1])); c.lineTo(hip[0] - 0.1, hip[1]); c.closePath(); c.fill();
        limb(hip, J.legs[1][0], J.legs[1][1], thigh, shin, lw * 0.8); limb(hip, J.legs[0][0], J.legs[0][1], thigh, shin, lw * 0.8);
      }
      c.lineWidth = 0.15; c.beginPath(); c.moveTo(hip[0], hip[1]); c.lineTo(sh[0], sh[1] + 0.02); c.stroke();
      c.beginPath(); c.arc(hd[0], hd[1], 0.072, 0, TAU); c.fill();
      if (o.head === "peci") { c.beginPath(); c.roundRect(hd[0] - 0.062, hd[1] - 0.105, 0.124, 0.06, 0.01); c.fill(); }
      if (o.head === "turban") { c.beginPath(); c.ellipse(hd[0], hd[1] - 0.045, 0.088, 0.05, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(hd[0] - 0.06, hd[1] - 0.02); c.quadraticCurveTo(hd[0] - 0.13, hd[1] + 0.06, hd[0] - 0.1, hd[1] + 0.12); c.lineWidth = 0.03; c.stroke(); }
      if (o.head === "hijab") { c.beginPath(); c.arc(hd[0], hd[1] - 0.005, 0.083, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(sh[0] + 0.11, sh[1] + 0.07); c.quadraticCurveTo(sh[0], sh[1] + 0.12, sh[0] - 0.11, sh[1] + 0.07); c.closePath(); c.fill(); }
      if (!o.robe) limb(hip, J.legs[0][0], J.legs[0][1], thigh, shin, lw);
      const hand = limb(sh, J.arms[0][0] + lean, J.arms[0][1] + lean, ua, fa, lw * 0.82);
      if (o.prop) o.prop(c, hand, col);
    };
    if (o.rim !== false) { c.save(); c.translate(0.012, -0.008); body(o.rim || "rgba(246,199,122,.75)"); c.restore(); }
    body(o.col || C.sil);
    c.restore();
  }
  // speech bubble (paper) with tail toward (tx,ty)
  function bubble(c, x, y, w, h, tx, ty, a, s, o = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); const sc = 0.6 + 0.4 * eb(a); c.scale(sc, sc);
    const p = rr(-w / 2, -h / 2, w, h, 34); const tp = new Path2D(); const bx = clamp(tx - x, -w / 2 + 50, w / 2 - 50);
    tp.moveTo(bx - 26, h / 2 - 4); tp.lineTo((tx - x) / sc, (ty - y) / sc); tp.lineTo(bx + 26, h / 2 - 4); tp.closePath();
    shadowOn(c, 24, 10, 0.5); c.fillStyle = o.fill || C.paper; c.fill(p); c.fill(tp); shadowOff(c); paperFill(c, p, "rgba(0,0,0,0)", 0.3);
    const px = o.px || 46, L = wrap(c, s, w - 70, o.w || 700, px, o.fam || "Caveat"), lh = px * 1.12;
    L.forEach((l, k) => txt(c, l, 0, -((L.length - 1) * lh) / 2 + k * lh + px * 0.35, { px, w: o.w || 700, fam: o.fam || "Caveat", color: o.color || C.ink }));
    c.restore();
  }
  function stamp(c, s, x, y, px, rot, p, col = C.red, o = {}) {
    if (p <= 0) return; const sc = lerp(2.6, 1, eo(p * 1.4)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha *= clamp(p * 3);
    font(c, 700, px, "Oswald"); if (o.ls) c.letterSpacing = o.ls + "px"; const w = c.measureText(s).width + px * 0.7, h = px * 1.25;
    c.strokeStyle = col; c.lineWidth = px * 0.09; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, px * 0.12); c.stroke();
    c.lineWidth = px * 0.03; c.beginPath(); c.roundRect(-w / 2 + px * 0.12, -h / 2 + px * 0.12, w - px * 0.24, h - px * 0.24, px * 0.08); c.stroke();
    c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 0, px * 0.05);
    c.globalCompositeOperation = "destination-out"; c.globalAlpha = 0.35; c.drawImage(GRAIN[1], -w / 2, -h / 2, w * 2, h * 2); c.restore();
  }
  function hangBoard(c, x, y, w, h, t, a, draw, o = {}) {   // board hanging on two strings from above
    if (a <= 0) return; const drop = (1 - eb(a)) * -(y + h); const sw = Math.sin(t * 1.1 + (o.ph || 0)) * 0.012 * (o.sw ?? 1);
    c.save(); c.translate(x, y + drop); c.rotate(sw);
    c.strokeStyle = "rgba(230,210,170,.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-w * 0.32, -h / 2); c.lineTo(-w * 0.22, -h / 2 - 2000); c.moveTo(w * 0.32, -h / 2); c.lineTo(w * 0.22, -h / 2 - 2000); c.stroke();
    card(c, 0, 0, w, h, { fill: o.fill || C.paper, r: 14, draw });
    c.fillStyle = "#7a6648"; [-w * 0.32, w * 0.32].forEach((xx) => { c.beginPath(); c.arc(xx, -h / 2 + 18, 7, 0, TAU); c.fill(); });
    c.restore();
  }
  function arabic(c, s, x, y, px, a = 1, col = C.gold) {
    c.save(); c.globalAlpha *= a; font(c, 700, px, "Amiri"); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.direction = "rtl";
    c.fillStyle = "rgba(0,0,0,.55)"; c.fillText(s, x + 3, y + 8); shadowOn(c, 18, 6, 0.6); c.fillStyle = col; c.fillText(s, x, y); shadowOff(c); c.restore();
  }
  function goldRules(c, x, y, w, a) { c.save(); c.globalAlpha *= a; c.strokeStyle = C.gold; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - 22, y); c.moveTo(x + 22, y); c.lineTo(x + w / 2, y); c.stroke();
    c.fillStyle = C.gold; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.fill(); c.restore(); }
  function chapter(c, t, t0, num, title) {   // "1/3" chapter slam, then a small corner tag
    const a = band(t, t0, t0 + 2.4, 0.25); if (a > 0) {
      c.save(); c.fillStyle = `rgba(5,7,18,${0.55 * a})`; c.fillRect(0, 0, W, H); c.restore();
      const s = lerp(1.4, 1, eo((t - t0) / 0.45)); c.save(); c.translate(540, 820); c.scale(s, s); c.globalAlpha = a;
      txt(c, num, 0, 0, { px: 260, w: 700, fam: "Oswald", color: C.gold, shadow: 30 }); txt(c, title, 0, 110, { px: 62, w: 700, fam: "Oswald", color: C.cream, ls: 4, shadow: 20 }); c.restore();
    }
    const b = win(t, t0 + 2.2, 0.4); if (b > 0) { c.save(); c.globalAlpha = b * 0.92; card(c, 905, 252, 150, 64, { fill: C.gold, r: 10, shadow: true, blur: 12, oy: 6, draw: (g) => txt(g, num, 0, 18, { px: 46, w: 700, fam: "Oswald", color: C.ink }) }); c.restore(); }
  }
  function ayatBlock(c, t, a, ar, tr, ref, y = 520, o = {}) {   // owner's look: gold Arabic on the sky with a soft drop shadow, gold rules, translation card below
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const px = o.px || 78;
    const L = Array.isArray(ar) ? ar : [ar]; goldRules(c, 540, y - px * 1.1, 760, wino(t, o.t0 || 0, 0.8));
    L.forEach((l, k) => arabic(c, l, 540, y + k * px * 1.45, px, 1));
    const yb = y + (L.length - 1) * px * 1.45 + px * 0.65; goldRules(c, 540, yb, 760, wino(t, (o.t0 || 0) + 0.2, 0.8));
    const tl2 = wrap(c, tr, 760, 600, 40, "Playfair Display"), hh = tl2.length * 50 + 90;
    card(c, 540, yb + 40 + hh / 2, 860, hh, { fill: C.paper, r: 16, draw: (g, w, h) => { tl2.forEach((l, k) => txt(g, l, 0, -h / 2 + 62 + k * 50, { px: 40, w: 600, fam: "Playfair Display", color: C.ink }));
      txt(g, ref, 0, h / 2 - 24, { px: 30, w: 700, fam: "Inter", color: "#8a5a1a", ls: 2 }); } });
    c.restore();
  }
  // icons (drawn at x,y, size s)
  const ICON = {
    hourglass(c, x, y, s, t, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; const w = s * 0.62, h = s;
      c.fillStyle = "#6b4a2a"; c.fillRect(-w / 2 - 12, -h / 2 - 16, w + 24, 18); c.fillRect(-w / 2 - 12, h / 2 - 2, w + 24, 18);
      c.strokeStyle = "rgba(230,230,255,.75)"; c.lineWidth = 6; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.quadraticCurveTo(-w / 2, -h * 0.05, -6, 0); c.quadraticCurveTo(-w / 2, h * 0.05, -w / 2, h / 2);
      c.moveTo(w / 2, -h / 2); c.quadraticCurveTo(w / 2, -h * 0.05, 6, 0); c.quadraticCurveTo(w / 2, h * 0.05, w / 2, h / 2); c.stroke();
      const k = (t * 0.06) % 1, top = 0.85 - k * 0.7; c.fillStyle = C.gold;
      c.beginPath(); c.moveTo(-w / 2 * top + 4, -h * 0.42 * top + 2); c.lineTo(w / 2 * top - 4, -h * 0.42 * top + 2); c.lineTo(0, -4); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-w / 2 + 6, h / 2 - 4); c.lineTo(w / 2 - 6, h / 2 - 4); c.lineTo(0, h / 2 - 4 - h * 0.12 - k * h * 0.25); c.closePath(); c.fill();
      c.fillRect(-2, 0, 4, h / 2 - 8); c.restore(); },
    rings(c, x, y, s, t, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.lineWidth = s * 0.09; glow(c, 0, 0, s * 0.9, 0.35 * a);
      c.strokeStyle = C.gold; c.beginPath(); c.arc(-s * 0.18, s * 0.05, s * 0.3, 0, TAU); c.stroke(); c.strokeStyle = "#ffe7a8"; c.beginPath(); c.arc(s * 0.18, -s * 0.05, s * 0.3, 0, TAU); c.stroke();
      c.fillStyle = "#bfefff"; c.beginPath(); c.moveTo(s * 0.18, -s * 0.42); c.lineTo(s * 0.26, -s * 0.33); c.lineTo(s * 0.18, -s * 0.27); c.lineTo(s * 0.1, -s * 0.33); c.closePath(); c.fill(); c.restore(); },
    heart(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = "#e0645a"; c.beginPath(); c.moveTo(0, s * 0.35); c.bezierCurveTo(-s * 0.6, -s * 0.05, -s * 0.35, -s * 0.5, 0, -s * 0.2); c.bezierCurveTo(s * 0.35, -s * 0.5, s * 0.6, -s * 0.05, 0, s * 0.35); c.fill();
      c.fillStyle = C.cream; c.fillRect(-s * 0.05, -s * 0.2, s * 0.1, s * 0.3); c.fillRect(-s * 0.15, -s * 0.1, s * 0.3, s * 0.1); c.restore(); },
    coin(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = C.gold; c.beginPath(); c.arc(0, 0, s * 0.36, 0, TAU); c.fill(); c.strokeStyle = "#a8782a"; c.lineWidth = s * 0.04; c.beginPath(); c.arc(0, 0, s * 0.28, 0, TAU); c.stroke();
      c.strokeStyle = "#2f7d4f"; c.lineWidth = s * 0.08; c.lineCap = "round"; c.beginPath(); c.moveTo(-s * 0.14, 0); c.lineTo(-s * 0.03, s * 0.12); c.lineTo(s * 0.17, -s * 0.12); c.stroke(); c.restore(); },
    house(c, x, y, s, a = 1, lit = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = "#c98c5a"; c.beginPath(); c.moveTo(-s * 0.42, -s * 0.05); c.lineTo(0, -s * 0.42); c.lineTo(s * 0.42, -s * 0.05); c.closePath(); c.fill();
      c.fillStyle = C.paper; c.fillRect(-s * 0.32, -s * 0.06, s * 0.64, s * 0.42); c.fillStyle = `rgba(255,200,110,${lit})`; c.fillRect(-s * 0.08, s * 0.08, s * 0.16, s * 0.28); c.restore(); },
    briefcase(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = "#7a5534"; c.beginPath(); c.roundRect(-s * 0.4, -s * 0.18, s * 0.8, s * 0.5, s * 0.06); c.fill();
      c.strokeStyle = "#7a5534"; c.lineWidth = s * 0.06; c.beginPath(); c.roundRect(-s * 0.13, -s * 0.33, s * 0.26, s * 0.17, s * 0.04); c.stroke(); c.fillStyle = C.gold; c.fillRect(-s * 0.06, -s * 0.02, s * 0.12, s * 0.08); c.restore(); },
    bottle(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = "#9fd3c7"; c.beginPath(); c.roundRect(-s * 0.2, -s * 0.2, s * 0.4, s * 0.55, s * 0.06); c.fill(); c.fillStyle = "#e9eef2"; c.fillRect(-s * 0.12, -s * 0.36, s * 0.24, s * 0.16);
      c.fillStyle = C.paper; c.fillRect(-s * 0.16, -s * 0.05, s * 0.32, s * 0.24); c.fillStyle = C.red; c.fillRect(-s * 0.03, -s * 0.01, s * 0.06, s * 0.16); c.fillRect(-s * 0.08, s * 0.04, s * 0.16, s * 0.06); c.restore(); },
    book(c, x, y, s, a = 1, open = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = "#8a4b2d"; c.beginPath(); c.moveTo(-s * 0.48, -s * 0.22); c.lineTo(0, -s * 0.16 + (1 - open) * 0); c.lineTo(s * 0.48, -s * 0.22); c.lineTo(s * 0.48, s * 0.26); c.lineTo(0, s * 0.32); c.lineTo(-s * 0.48, s * 0.26); c.closePath(); c.fill();
      c.fillStyle = C.paper; c.beginPath(); c.moveTo(-s * 0.43, -s * 0.24); c.quadraticCurveTo(-s * 0.2, -s * 0.3, 0, -s * 0.2); c.lineTo(0, s * 0.27); c.quadraticCurveTo(-s * 0.2, s * 0.18, -s * 0.43, s * 0.22); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(s * 0.43, -s * 0.24); c.quadraticCurveTo(s * 0.2, -s * 0.3, 0, -s * 0.2); c.lineTo(0, s * 0.27); c.quadraticCurveTo(s * 0.2, s * 0.18, s * 0.43, s * 0.22); c.closePath(); c.fill();
      c.strokeStyle = "rgba(60,40,20,.35)"; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-s * 0.36, -s * 0.12 + k * s * 0.08); c.lineTo(-s * 0.07, -s * 0.1 + k * s * 0.08); c.moveTo(s * 0.07, -s * 0.1 + k * s * 0.08); c.lineTo(s * 0.36, -s * 0.12 + k * s * 0.08); c.stroke(); } c.restore(); },
    bulb(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; glow(c, 0, -s * 0.08, s * 0.9, 0.6 * a); c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(0, -s * 0.1, s * 0.26, 0, TAU); c.fill(); c.fillStyle = "#b9a98f"; c.fillRect(-s * 0.12, s * 0.14, s * 0.24, s * 0.16); c.restore(); },
    hands(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; c.fillStyle = C.sil; c.strokeStyle = "rgba(246,199,122,.85)"; c.lineWidth = 4;
      [-1, 1].forEach((sd) => { c.save(); c.scale(sd, 1); c.beginPath(); c.moveTo(s * 0.04, s * 0.5); c.quadraticCurveTo(s * 0.06, s * 0.05, s * 0.06, -s * 0.12); c.quadraticCurveTo(s * 0.1, -s * 0.34, s * 0.22, -s * 0.36);
        c.quadraticCurveTo(s * 0.32, -s * 0.34, s * 0.3, -s * 0.18); c.quadraticCurveTo(s * 0.34, s * 0.05, s * 0.2, s * 0.5); c.closePath(); c.fill(); c.stroke(); c.restore(); }); c.restore(); },
    clock(c, x, y, s, t, spin = 1, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; shadowOn(c, 16, 8, 0.5); c.fillStyle = C.paper; c.beginPath(); c.arc(0, 0, s * 0.5, 0, TAU); c.fill(); shadowOff(c);
      c.strokeStyle = "#5a4630"; c.lineWidth = s * 0.04; c.stroke(); c.lineCap = "round";
      const a1 = t * spin * 0.6, a2 = t * spin * 7.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a1) * s * 0.24, -Math.cos(a1) * s * 0.24); c.stroke();
      c.lineWidth = s * 0.025; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a2) * s * 0.38, -Math.cos(a2) * s * 0.38); c.stroke(); c.restore(); },
    phone(c, x, y, s, a = 1) { c.save(); c.translate(x, y); c.globalAlpha *= a; shadowOn(c, 30, 14, 0.6); c.fillStyle = "#1b1f33"; c.beginPath(); c.roundRect(-s * 0.3, -s * 0.55, s * 0.6, s * 1.1, s * 0.08); c.fill(); shadowOff(c);
      c.fillStyle = "#273056"; c.beginPath(); c.roundRect(-s * 0.27, -s * 0.5, s * 0.54, s * 1.0, s * 0.05); c.fill(); c.restore(); },
  };

  // ---------------- transitions ----------------
  // draws scene A (already on c) then B through a page wipe: a paper edge sweeping right→left with a curl shadow
  function pageWipe(c, drawB, u) {
    const x = lerp(W + 120, -260, eio(u)), sl = 260;
    GB.setTransform(1, 0, 0, 1, 0, 0); GB.globalAlpha = 1; GB.globalCompositeOperation = "source-over"; drawB(GB);
    c.save(); c.beginPath(); c.moveTo(x, 0); c.lineTo(W + 10, 0); c.lineTo(W + 10, H); c.lineTo(x - sl, H); c.closePath(); c.clip(); c.drawImage(buf, 0, 0); c.restore();
    // curl: a bright paper strip + shadow along the edge
    c.save(); const g = c.createLinearGradient(x - 70, 0, x + 40, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.55, "rgba(0,0,0,.45)"); g.addColorStop(0.7, "rgba(246,236,214,.9)"); g.addColorStop(1, "rgba(246,236,214,0)");
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 70, 0); c.lineTo(x + 40, 0); c.lineTo(x + 40 - sl, H); c.lineTo(x - 70 - sl, H); c.closePath(); c.fill(); c.restore();
  }
  function lightDip(c, drawB, u) {   // warm flash: A brightens to light, B comes out of it
    if (u >= 0.5) { drawB(c); }
    const a = 1 - Math.abs(u - 0.5) * 2; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = clamp(a * 1.1); c.fillStyle = "#ffe2b0"; c.fillRect(0, 0, W, H); c.restore();
  }

  // =====================================================================
  // SCENE 1 — Hook / thumbnail (frame 0 complete)
  // =====================================================================
  function bedroom(c, t, o = {}) {
    sky(c, t, { top: "#0a0f26", mid: "#151c40", bot: "#232a52", stars: 0 });
    // back wall paper panels
    c.save(); c.globalAlpha = 0.5; for (let k = 0; k < 6; k++) { const p = rr(-20 + k * 190, 640, 176, 1000, 6); paperFill(c, p, k % 2 ? "#1b2349" : "#18204a", 0.12); } c.restore();
    // window with moon (top-right)
    if (o.window !== false && (o.wa ?? 1) > 0) { const wx = o.wx ?? 760, wy = o.wy ?? 700; c.save(); c.globalAlpha *= (o.wa ?? 1); shadowOn(c, 30, 10, 0.5); c.fillStyle = "#3b2c22"; c.fillRect(wx - 150, wy - 170, 300, 340); shadowOff(c);
      const g = c.createLinearGradient(0, wy - 150, 0, wy + 150); g.addColorStop(0, o.daylight ? "#9fc6ff" : "#18245a"); g.addColorStop(1, o.daylight ? "#ffe3b0" : "#2b3a7a"); c.fillStyle = g; c.fillRect(wx - 130, wy - 150, 260, 300);
      if (!o.daylight) { c.save(); c.beginPath(); c.rect(wx - 130, wy - 150, 260, 300); c.clip(); moon(c, wx + 40, wy - 60, 38); c.drawImage(STARS, wx - 130, wy - 150, 260, 300, wx - 130, wy - 150, 260, 300); c.restore(); }
      c.fillStyle = "#3b2c22"; c.fillRect(wx - 6, wy - 150, 12, 300); c.fillRect(wx - 130, wy - 6, 260, 12); c.restore(); }
    // floor
    const fp = new Path2D(); fp.rect(-50, 1180, W + 100, 900); paperFill(c, fp, "#2a2130", 0.3);
    c.save(); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const y = 1180 + Math.pow(k / 8, 1.6) * 740; c.beginPath(); c.moveTo(-50, y); c.lineTo(W + 50, y); c.stroke(); } c.restore();
    c.save(); c.globalAlpha = 0.85; const rug = new Path2D(); rug.ellipse(560, 1470, 470, 120, 0, 0, TAU); paperFill(c, rug, "#5a2f3a", 0.35); c.strokeStyle = "rgba(243,197,108,.45)"; c.lineWidth = 6; c.beginPath(); c.ellipse(560, 1470, 420, 98, 0, 0, TAU); c.stroke(); c.restore();
    // lamp glow
    glow(c, o.lx ?? 250, o.ly ?? 1000, 520, 0.55);
  }
  function bed(c, x, y, s) {   // bed with a mattress, pillow, blanket (x,y = left bottom)
    c.save(); c.translate(x, y); c.scale(s, s);
    shadowOn(c, 30, 12, 0.55); c.fillStyle = "#5b3b28"; c.fillRect(0, -150, 30, 150); c.fillRect(560, -110, 26, 110); c.fillRect(0, -70, 586, 40); shadowOff(c);
    paperFill(c, rr(20, -112, 560, 50, 14), "#e9dcc2", 0.3); paperFill(c, rr(36, -150, 130, 46, 20), "#f4ead6", 0.3); c.restore();
  }
  function blanket(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const p = new Path2D(); p.moveTo(170, -118); p.quadraticCurveTo(330, -170, 575, -120); p.lineTo(585, -60); p.lineTo(170, -62); p.closePath(); shadowOn(c, 14, 6, 0.4); paperFill(c, p, "#c0584a", 0.35); shadowOff(c); c.restore(); }
  function commentCard(c, x, y, a, rot, s = 1, o = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    card(c, x, y, 860, 236, { rot, scale: s, fill: "#f6efe2", r: 26, draw: (g, w, h) => {
      g.fillStyle = "#3b4a8a"; g.beginPath(); g.arc(-w / 2 + 70, -h / 2 + 70, 38, 0, TAU); g.fill(); g.fillStyle = "#cdd6ff"; g.beginPath(); g.arc(-w / 2 + 70, -h / 2 + 60, 14, 0, TAU); g.fill(); g.beginPath(); g.arc(-w / 2 + 70, -h / 2 + 96, 22, Math.PI, TAU); g.fill();
      txt(g, "@dhulko", -w / 2 + 128, -h / 2 + 62, { px: 34, w: 800, color: "#2b2a3a", align: "left" }); txt(g, "komentar", -w / 2 + 128, -h / 2 + 98, { px: 26, w: 400, color: "#8a879a", align: "left" });
      const L = ["usaha gak usaha kalo waktunya berjodoh,", "tetap saja dapet jodoh?"]; L.forEach((l, k) => txt(g, l, -w / 2 + 50, -h / 2 + 156 + k * 44, { px: 36, w: 700, color: "#1d1c28", align: "left" }));
      g.fillStyle = "#e0645a"; g.beginPath(); const hx = w / 2 - 58, hy = -h / 2 + 64; g.moveTo(hx, hy + 14); g.bezierCurveTo(hx - 24, hy - 2, hx - 14, hy - 20, hx, hy - 8); g.bezierCurveTo(hx + 14, hy - 20, hx + 24, hy - 2, hx, hy + 14); g.fill(); } });
    c.restore();
  }
  function scene1(c, t, d) {
    const zoomBed = eio((t - 16.0) / 1.6);          // camera moves to the bed at "Dan logika ini"
    bedroom(c, t, { wx: 800, wy: 760, wa: win(t, 16.2, 0.8) });
    c.save();
    // camera: slow push, then a crane down to the bed
    const cz = lerp(1 + t * 0.004, 1.55, zoomBed), fx = lerp(540, 420, zoomBed), fy = lerp(900, 1130, zoomBed);
    c.translate(540, 900); c.scale(cz, cz); c.translate(-fx, -fy);
    dust(c, t, 3, 26, 0.35);
    // bed + lying man (always there; the hook is "rebahan")
    bed(c, 90, 1270, 1.05);
    const lie = { hip: [0, -0.47], lean: 0, legs: [[0.05, 0.0], [-0.03, 0.03]], arms: [[0.4, 2.6], [0.1, 0.4]] };
    fig(c, 330, 1180, 0.7, { pose: lie, head: "peci", rot: -Math.PI / 2, dir: -1, rim: "rgba(246,199,122,.6)" });
    blanket(c, 90, 1270, 1.05);
    // wall clock + calendar (appear for the time-lapse)
    const tl = win(t, 18.6, 0.6); const spin = 1 + 40 * win(t, 19.0, 1.2);
    ICON.clock(c, 620, 900, 150, t * spin * 0.2 + t, 1, tl);
    if (tl > 0) { c.save(); c.globalAlpha = tl; card(c, 240, 880, 150, 170, { fill: C.paper, r: 8, draw: (g, w, h) => { g.fillStyle = C.red; g.fillRect(-w / 2, -h / 2, w, 40); const n = 1 + Math.floor(clamp((t - 19.2) * 9, 0, 365)); txt(g, String(n), 0, 50, { px: 70, w: 700, fam: "Oswald", color: C.ink }); } });
      const r = mul(Math.floor(t * 9)); for (let k = 0; k < 3; k++) { const ph = ((t - 19.2) * 2.2 + k / 3) % 1; if (t > 19.2) { c.save(); c.globalAlpha = tl * (1 - ph); c.translate(240 + ph * 380, 880 - ph * 200 + ph * ph * 400); c.rotate(ph * 4); c.fillStyle = C.paper; c.fillRect(-60, -55, 120, 110); c.restore(); } } c.restore(); }
    c.restore();
    // ---- top block (thumbnail): title + comment card + hourglass = rings
    const up = eio((t - 16.0) / 1.2);
    c.save(); c.translate(0, -up * 900); c.globalAlpha = 1 - up;
    // title
    const tpx = fitPx(c, "JODOH TETAP DATANG?", 960, 700, 116, "Oswald"); line(c, [["USAHA GAK USAHA,", C.cream]], 540, 330, { px: tpx, fam: "Oswald", w: 700, stroke: "rgba(6,8,20,.9)", sw: 16, shadow: 26 });
    line(c, [["JODOH ", C.cream], ["TETAP DATANG?", C.gold]], 540, 462, { px: tpx, fam: "Oswald", w: 700, stroke: "rgba(6,8,20,.9)", sw: 16, shadow: 26 });
    txt(c, "PART 4  ·  BALAS KOMENTAR @dhulko", 540, 528, { px: 32, w: 800, color: "#c9cfee", ls: 3, stroke: "rgba(6,8,20,.8)", sw: 6 });
    // comment card
    const cw = 1 + 0.03 * Math.sin(t * 2) * win(t, 1.2, 0.3) * (1 - win(t, 2.6, 0.3));
    commentCard(c, 540, 700, 1, -0.02 + 0.008 * Math.sin(t * 0.9), cw);
    // hourglass = rings
    const hgA = 0.7 + 0.3 * band(t, 2.6, 8.6, 0.3), rgA = 0.7 + 0.3 * band(t, 8.8, 14.2, 0.3);
    glow(c, 300, 950, 190, 0.35 * band(t, 2.6, 8.6, 0.3)); glow(c, 780, 950, 190, 0.45 * band(t, 8.8, 14.2, 0.3));
    ICON.hourglass(c, 300, 955, 175, t, hgA); txt(c, "MAUT", 300, 1092, { px: 40, w: 700, fam: "Oswald", color: C.dim, ls: 4 });
    ICON.rings(c, 780, 955, 190, t, rgA); txt(c, "JODOH", 780, 1092, { px: 40, w: 700, fam: "Oswald", color: C.dim, ls: 4 });
    const eqs = 1 + 0.12 * Math.sin(t * 6) * band(t, 9.6, 14.2, 0.2);
    c.save(); c.translate(540, 955); c.scale(eqs, eqs); txt(c, "=", 0, 40, { px: 170, w: 700, fam: "Oswald", color: C.cream, shadow: 20 }); c.restore();
    // "Jawabannya: tidak." — red stamp slams over the "="
    const sp = win(t, cue(0, "tidak") - 0.05, 0.25);
    stamp(c, "TIDAK", 540, 955, 120, -0.12, sp);
    c.restore();
    if (sp > 0 && t < cue(0, "tidak") + 0.3) { const k = 1 - clamp((t - cue(0, "tidak")) / 0.3); c.save(); c.globalAlpha = 0.25 * k; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.restore(); }
    // bubble from the man (appears with the crane)
    bubble(c, 650, 760, 560, 150, 470, 930, win(t, 17.0, 0.5), "Nunggu aja, nanti juga datang…", { px: 52 });
    // label once the crane lands
    const lab = win(t, cue(0, "duduk") - 0.2, 0.5); if (lab > 0) { txt(c, "MENUNGGU SEUMUR HIDUP?", 540, 1265, { px: 56, w: 700, fam: "Oswald", color: C.gold, alpha: lab, stroke: "rgba(6,8,20,.85)", sw: 12, ls: 2 }); }
  }

  // =====================================================================
  // SCENE 2 — The companions asked the same question (Bukhari 4949, Muslim 2647)
  // =====================================================================
  function palm(c, x, y, s, t, col) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = col; c.fillStyle = col; c.lineCap = "round";
    c.lineWidth = 18; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -160, 6, -330); c.stroke();
    for (let k = 0; k < 7; k++) { const an = -Math.PI / 2 + (k - 3) * 0.48 + Math.sin(t * 0.8 + k) * 0.03; c.save(); c.translate(6, -330); c.rotate(an); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(70, -30, 150, 30); c.quadraticCurveTo(70, 0, 0, 12); c.closePath(); c.fill(); c.restore(); }
    c.restore(); }
  function desert(c, t, par = 0) {
    sky(c, t, { top: "#08091c", mid: "#1b1a43", bot: "#4a3550" });
    moon(c, 820, 330, 46, 0.95);
    hills(c, 21, 1000, 70, "#2a2550", t, par * 0.3, 0.22);
    palm(c, 120 - par * 0.4, 1080, 1.35, t, "#07061a"); palm(c, 975 - par * 0.4, 1100, 1.15, t + 2, "#07061a");
    hills(c, 22, 1120, 50, "#3b2c4a", t, par * 0.6, 0.25);
    hills(c, 23, 1260, 40, "#5a3f4a", t, par, 0.28, "#f0b27a");
  }
  function scene2(c, t, d) {
    const cam = t * 4;
    desert(c, t, cam);
    // time-travel eyebrow
    const ey = band(t, 0.3, 6.0, 0.4); if (ey > 0) { c.save(); c.globalAlpha = ey; card(c, 540, 268, 520, 74, { fill: "rgba(20,16,40,.85)", r: 37, shadow: false, tex: 0, edge: C.gold, ew: 2, draw: (g) => txt(g, "± 14 ABAD YANG LALU", 0, 14, { px: 36, w: 700, fam: "Oswald", color: C.gold, ls: 4 }) }); c.restore(); }
    // the comment card flies in from the previous scene and shrinks into a scroll that rolls away
    const cc = win(t, 0.2, 1.6); if (cc < 1) commentCard(c, 540, lerp(700, -300, eio(cc)), 1 - cc * 0.6, lerp(-0.02, -0.25, cc), lerp(1, 0.7, eio(cc)));
    // light where the Prophet ﷺ speaks (never drawn: light only)
    const L = win(t, 3.4, 1.4); const lx = 540, ly = 1060;
    glow(c, lx, ly, 330, 0.75 * L); rays(c, lx, ly, 560, t, 0.8 * L, 14);
    // four companions seated (faceless, turbans) — they stand at "beramallah" and go to work
    const stand = win(t, cue(1, "beramallah") + 0.2, 0.7), work = win(t, cue(1, "beramallah") + 1.0, 0.8);
    const comp = [[170, 1270, 1.08, 1, "hoe"], [355, 1300, 1.15, 1, "carry"], [725, 1300, 1.15, -1, "praystand"], [910, 1270, 1.08, -1, "scale"]];
    comp.forEach(([x, y, s, dir, job], k) => {
      const pin = win(t, 3.8 + k * 0.25, 0.6); if (pin <= 0) return;
      let ps = lerpPose(POSES.sitg, POSES.stand, stand);
      if (work > 0) { const jp = job === "hoe" ? lerpPose(POSES.hoe, { ...POSES.hoe, arms: [[1.6, 1.9], [1.4, 1.8]] }, 0.5 + 0.5 * Math.sin(t * 5 + k)) : job === "carry" ? POSES.carry : job === "praystand" ? POSES.praystand : POSES.point;
        ps = lerpPose(ps, jp, work); }
      const dx = work * (dir * -60 + (job === "carry" ? Math.sin(t * 2) * 10 : 0));
      fig(c, x + dx, y + (1 - pin) * 60, s, { pose: ps, dir, head: "turban", robe: true, alpha: pin, prop: job === "hoe" && work > 0.5 ? (g, h, col) => { g.lineWidth = 0.025; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(h[0] + 0.2, h[1] + 0.25); g.stroke(); g.beginPath(); g.moveTo(h[0] + 0.2, h[1] + 0.25); g.lineTo(h[0] + 0.28, h[1] + 0.2); g.stroke(); }
        : job === "carry" && work > 0.5 ? (g, h) => { g.beginPath(); g.ellipse(h[0], h[1] - 0.05, 0.06, 0.07, 0, 0, TAU); g.fill(); }
        : job === "scale" && work > 0.5 ? (g, h) => { g.lineWidth = 0.012; g.beginPath(); g.moveTo(h[0] - 0.1, h[1] + 0.02); g.lineTo(h[0] + 0.1, h[1] + 0.02 + Math.sin(t * 2) * 0.02); g.stroke(); [-0.1, 0.1].forEach((xx, i) => { g.beginPath(); g.arc(h[0] + xx, h[1] + 0.07 + (i ? Math.sin(t * 2) * 0.02 : 0), 0.035, 0, Math.PI); g.fill(); }); } : null });
    });
    // the sabda board
    const bA = win(t, cue(1, "bersabda") - 0.3, 0.8), flip = win(t, cue(1, "beramallah") - 0.15, 0.35);
    const thA = win(t, cue(1, "tiga") - 0.15, 0.4), qmA = band(t, cue(1, "lalu") - 0.1, cue(1, "ada", 0) + 0.2, 0.3);
    hangBoard(c, 540, 600, 860, 360, t, bA * (1 - Math.max(thA, qmA)), (g, w, h) => {
      if (flip < 0.5) { g.save(); g.scale(1, 1 - flip * 2);
        txt(g, "RASULULLAH ﷺ BERSABDA", 0, -h / 2 + 62, { px: 30, w: 800, color: "#8a5a1a", ls: 3 });
        const tt = "“Tidak seorang pun dari kalian, kecuali sudah ditulis tempatnya di surga atau di neraka.”";
        const ww = win(t, cue(1, "tidak") - 0.1, 4.8); const Ls = wrap(g, tt, w - 100, 700, 44, "Playfair Display");
        Ls.forEach((l, k) => txt(g, l, 0, -h / 2 + 132 + k * 58, { px: 44, w: 700, fam: "Playfair Display", color: C.ink, alpha: clamp(ww * Ls.length - k) }));
        txt(g, "HR. Bukhari 4949 · Muslim 2647", 0, h / 2 - 30, { px: 28, w: 700, color: "#7a6a52", alpha: ww });
        g.restore(); }
      else { g.save(); g.scale(1, (flip - 0.5) * 2); arabic(g, "اعْمَلُوا", 0, 10, 150, 1, "#9a5a12");
        txt(g, "BERAMALLAH", 0, 120, { px: 64, w: 700, fam: "Oswald", color: C.red, ls: 6 }); g.restore(); }
    }, { sw: 0.8 });
    if (flip > 0.5) { const fl = 1 - win(t, cue(1, "beramallah") + 0.25, 1.4); rays(c, 540, 600, 700, t, fl * 1.2, 18); }
    // the companions' question
    const qA = band(t, cue(1, "bertanya") - 0.2, cue(1, "jawaban") - 0.1, 0.35);
    bubble(c, 520, 905, 760, 170, 360, 1110, qA, "“Kalau begitu, kenapa kita tidak bersandar saja pada catatan itu, dan meninggalkan amal?”", { px: 44 });
    // "apalagi urusan jodoh" — rings pop beside the board
    const jA = band(t, cue(1, "apalagi") - 0.1, cue(1, "lalu") - 0.1, 0.3); if (jA > 0) { ICON.rings(c, 540, 960, 150 * eb(jA), t, jA); txt(c, "APALAGI JODOH", 540, 1085, { px: 50, w: 700, fam: "Oswald", color: C.gold, alpha: jA, ls: 3, stroke: "rgba(6,8,20,.8)", sw: 10 }); }
    // "kenapa jodoh tidak bisa disamakan dengan maut?" → hourglass ≠ rings, then "3 hal"
    const qm = band(t, cue(1, "lalu") - 0.1, cue(1, "ada", 0) + 0.2, 0.3);
    if (qm > 0) { c.save(); c.globalAlpha = qm; c.fillStyle = "rgba(5,7,18,.55)"; c.fillRect(0, 0, W, H); ICON.hourglass(c, 330, 900, 170, t); ICON.rings(c, 750, 900, 180, t); txt(c, "?", 540, 950, { px: 190, w: 700, fam: "Oswald", color: C.gold, shadow: 20 }); c.restore(); }
    const th = win(t, cue(1, "tiga") - 0.15, 0.4);
    if (th > 0) { c.save(); c.fillStyle = `rgba(5,7,18,${0.6 * th})`; c.fillRect(0, 0, W, H);
      ["1", "2", "3"].forEach((n, k) => { const a = winb(t, cue(1, "tiga") - 0.1 + k * 0.22, 0.45); card(c, 300 + k * 240, 900 - (1 - a) * 400, 190, 230, { fill: k === 2 ? C.gold : C.paper, rot: (k - 1) * 0.06, r: 18, draw: (g) => txt(g, n, 0, 52, { px: 150, w: 700, fam: "Oswald", color: C.ink }) }); });
      txt(c, "TIGA HAL", 540, 1140, { px: 64, w: 700, fam: "Oswald", color: C.cream, alpha: th, ls: 6 }); c.restore(); }
  }

  // =====================================================================
  // SCENE 3 — 1/3 Maut ≠ Nikah (Al-Munafiqun 11; Abu Dawud 3855)
  // =====================================================================
  function scene3(c, t, d) {
    sky(c, t, { top: "#090d22", mid: "#141b3e", bot: "#1f2550", stars: 0.5 });
    dust(c, t, 8, 24, 0.3);
    const split = wino(t, 2.4, 0.9);
    // two paper panels
    const panel = (x, w, col, lab, a, draw) => { c.save(); c.globalAlpha = a; card(c, x, 900, w, 820, { fill: col, r: 22, tex: 0.2, edge: "rgba(243,197,108,.35)", ew: 3, draw: (g, ww, hh) => { const gr = g.createRadialGradient(0, -60, 20, 0, -60, 520); gr.addColorStop(0, "rgba(255,214,150,.22)"); gr.addColorStop(1, "rgba(255,214,150,0)"); g.fillStyle = gr; g.fillRect(-ww / 2, -hh / 2, ww, hh); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-ww / 2 + 20, 250, ww - 40, 6); draw(g, ww, hh); } }); txt(c, lab, x, 540, { px: 58, w: 700, fam: "Oswald", color: C.gold, ls: 6, alpha: a, shadow: 16 }); c.restore(); };
    const lw = lerp(980, 470, split);
    // LEFT: MAUT — hourglass, the figure sits still and the sand keeps running; then takes medicine
    panel(lerp(540, 285, split), lw, "#1a2146", "MAUT", 1, (g, w, h) => {
      const hgk = 1 - win(t, 8.6, 0.4) * 0.3; glow(g, 0, -150, 200, 0.4); ICON.hourglass(g, 0, -150, 250 * hgk, t * 3);
      const med = win(t, cue(2, "berobat") - 0.6, 0.6);
      fig(g, -40, 300, 0.8, { pose: med > 0 ? lerpPose(POSES.sit, { ...POSES.sit, arms: [[1.9, 2.9], [0.35, 0.95]] }, med) : "sit", head: "peci", rim: "rgba(246,199,122,.55)" });
      g.fillStyle = "#4a3a30"; g.fillRect(-150, 205, 200, 22);
      if (med > 0) { ICON.bottle(g, 90, 180, 110, med); }
      const q = band(t, cue(2, "tapi") - 0.1, cue(2, "dan") , 0.3); if (q > 0) { g.save(); g.globalAlpha = q; card(g, 0, 380, 380, 92, { fill: C.paper, r: 12, draw: (gg) => { txt(gg, "“Berobatlah…”", 0, 4, { px: 40, w: 700, fam: "Playfair Display", color: C.ink }); txt(gg, "HR. Abu Dawud 3855", 0, 34, { px: 20, w: 700, color: "#7a6a52" }); } }); g.restore(); }
      const pasti = win(t, cue(2, "pasti") - 0.1, 0.4); if (pasti > 0) stamp(g, "PASTI DATANG", 0, 30, 46, -0.08, pasti, C.gold);
    });
    // RIGHT: NIKAH — akad table; people pop in on each word, vanish at "tidak pernah dilakukan"
    if (split > 0.02) {
      const vanish = win(t, cue(2, "dilakukan", 1) - 0.4, 0.6);
      const pops = [["melamar", "PELAMAR", -120, 160, "peci", 1], ["wali", "WALI", 120, 160, "peci", -1], ["saksi", "SAKSI", -150, 330, "peci", 1], ["saksi", "SAKSI", 150, 330, "peci", -1]];
      panel(lerp(800, 795, split), 470, "#2a2140", "NIKAH", split, (g, w, h) => {
        g.fillStyle = "#6b4a32"; g.fillRect(-150, 120, 300, 26); g.fillRect(-130, 146, 18, 90); g.fillRect(112, 146, 18, 90);   // table
        g.fillStyle = "#4a3428"; [-200, 200].forEach((x) => { g.fillRect(x - 30, 60, 60, 120); });                          // chairs
        const hs = win(t, cue(2, "ijab") - 0.1, 0.5) * (1 - vanish);
        pops.forEach(([w0, lab, x, y, hd, dir], k) => { const a = winb(t, cue(2, w0, w0 === "saksi" ? 0 : 0) - 0.1 + (k === 3 ? 0.25 : 0), 0.45) * (1 - vanish);
          if (a <= 0.01) return; fig(g, x, y - 50 * (1 - a) + (k < 2 ? 0 : 0), 0.62, { pose: k < 2 && hs > 0 ? lerpPose(POSES.stand, { ...POSES.stand, arms: [[1.35, 1.45], [-0.05, 0]] }, hs) : "stand", dir, head: hd, alpha: a, rim: "rgba(246,199,122,.6)" });
          txt(g, lab, x, y + 40, { px: 26, w: 800, color: C.gold, alpha: a, ls: 2 }); });
        if (hs > 0) { glow(g, 0, -10, 90, hs * 0.8); txt(g, "IJAB · KABUL", 0, -150, { px: 34, w: 700, fam: "Oswald", color: C.gold, alpha: hs, ls: 3 }); }
        const must = band(t, cue(2, "sedangkan") - 0.1, cue(2, "harus", 0) + 0.3, 0.3); if (must > 0) stamp(g, "HARUS DILAKUKAN", 0, -255, 40, 0.06, must, C.gold);
        if (vanish > 0) { g.save(); g.globalAlpha = vanish; txt(g, "KOSONG", 0, 20, { px: 70, w: 700, fam: "Oswald", color: "rgba(246,239,226,.5)", ls: 10 }); dust(g, t, 5, 18, 0.5 * vanish, [-200, -200, 400, 400]); g.restore(); }
      });
    }
    // ayat strip at the top: Al-Munafiqun 11 (fades out when the split happens)
    const ay = band(t, cue(2, "allah") - 0.2, cue(2, "tapi") - 0.2, 0.4);
    if (ay > 0) { c.save(); c.globalAlpha = ay; c.fillStyle = "rgba(5,7,18,.86)"; c.fillRect(0, 0, W, H); c.restore();
      ayatBlock(c, t, ay, "وَلَن يُؤَخِّرَ اللَّهُ نَفْسًا إِذَا جَاءَ أَجَلُهَا", "“Allah tidak akan menunda (kematian) seseorang apabila ajalnya telah datang.”", "QS. AL-MUNAFIQUN: 11", 720, { px: 68, t0: cue(2, "allah") - 0.2 }); }
    // final: "=" cracks into "≠"
    const fin = win(t, cue(2, "jadi") - 0.1, 0.4);
    if (fin > 0) { c.save(); c.fillStyle = `rgba(5,7,18,${0.5 * fin})`; c.fillRect(0, 0, W, H); c.globalAlpha = fin; const cr = win(t, cue(2, "disamakan") - 0.1, 0.25);
      card(c, 540, 900, 300, 300, { fill: C.paper, r: 150, draw: (g) => { txt(g, "=", 0, 62, { px: 230, w: 700, fam: "Oswald", color: C.ink });
        if (cr > 0) { g.strokeStyle = C.red; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(60 * cr, -100 * cr); g.lineTo(-60 * cr, 100 * cr); g.stroke(); } } });
      ICON.hourglass(c, 200, 900, 150, t, fin); ICON.rings(c, 880, 900, 160, t, fin);
      if (cr > 0 && t < cue(2, "disamakan") + 0.3) { c.globalAlpha = 0.3 * (1 - clamp((t - cue(2, "disamakan")) / 0.3)); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); }
      c.restore(); }
    chapter(c, t, 0, "1/3", "MAUT ≠ JODOH");
  }

  // =====================================================================
  // SCENE 4 — 2/3 Two branches, both written (fog, sealed book, coin)
  // =====================================================================
  function scene4(c, t, d) {
    sky(c, t, { top: "#070b1e", mid: "#151d45", bot: "#2b2f5c" });
    moon(c, 540, 300, 34, 0.8);
    // crane: start close at the fork, rise and widen
    const cr = eio(t / 9), sc = lerp(1.7, 1.4, cr), oy = lerp(160, 234, cr);
    c.save(); c.translate(540, 1000); c.scale(sc, sc); c.translate(-540, -1000 - oy);
    // ground
    const gp = new Path2D(); gp.rect(-200, 880, W + 400, 1400); paperFill(c, gp, "#1c2140", 0.3);
    hills(c, 41, 900, 40, "#232850", t, 0, 0.22, null);
    { const r = mul(44); c.save(); for (let k = 0; k < 70; k++) { const x = r() * W, y = 930 + r() * 600, s2 = 0.6 + (y - 930) / 600; c.strokeStyle = r() < 0.5 ? "#3c4a6e" : "#2f3a62"; c.lineWidth = 3 * s2; c.lineCap = "round";
      for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + j * 6 * s2, y - 12 * s2, x + j * 10 * s2 + Math.sin(t * 1.2 + k) * 2, y - 22 * s2); c.stroke(); } } c.restore(); }
    // road: from bottom centre to a fork, then two branches
    const road = (pts, w0, w1, col) => { const p = new Path2D(); const n = pts.length; const L = [], R = [];
      pts.forEach((pt, k) => { const u = k / (n - 1), w = lerp(w0, w1, u); const a = pts[Math.min(n - 1, k + 1)], b = pts[Math.max(0, k - 1)]; const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; L.push([pt[0] - dy / l * w, pt[1] + dx / l * w]); R.push([pt[0] + dy / l * w, pt[1] - dx / l * w]); });
      p.moveTo(L[0][0], L[0][1]); L.forEach((q) => p.lineTo(q[0], q[1])); R.reverse().forEach((q) => p.lineTo(q[0], q[1])); p.closePath(); shadowOn(c, 18, 6, 0.4); paperFill(c, p, col, 0.3); shadowOff(c); };
    const bez = (a, b, cc, n = 20) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * cc[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * cc[1] + u * u * b[1]]; });
    road(bez([540, 1520], [540, 1200], [540, 1360]), 66, 44, "#c9b48c");
    road(bez([540, 1200], [300, 1030], [470, 1110]), 44, 22, "#bba57c");
    road(bez([540, 1200], [780, 1030], [610, 1110]), 44, 22, "#bba57c");
    // LEFT end: a bench, the man ages there alone (calendar pages fly)
    const L1 = win(t, cue(3, "kalau", 0) - 0.1, 0.6), age = win(t, cue(3, "menikah", 0) - 0.3, 1.6);
    if (L1 > 0) { c.save(); c.globalAlpha = L1; c.fillStyle = "#4a3428"; c.fillRect(210, 950, 170, 14); c.fillRect(220, 964, 12, 40); c.fillRect(358, 964, 12, 40);
      fig(c, 290, 1002, 0.55, { pose: age < 0.5 ? "sit" : lerpPose(POSES.sit, { ...POSES.sit, lean: 0.3 }, (age - 0.5) * 2), head: "peci", col: age > 0.6 ? "#2a2c3e" : C.sil });
      if (age > 0 && age < 1) { for (let k = 0; k < 4; k++) { const ph = ((t * 1.5) + k / 4) % 1; c.save(); c.globalAlpha = L1 * (1 - ph) * 0.9; c.translate(290 + ph * 120 - 60, 850 - ph * 160); c.rotate(ph * 5 + k); c.fillStyle = C.paper; c.fillRect(-22, -26, 44, 52); c.fillStyle = C.red; c.fillRect(-22, -26, 44, 12); c.restore(); } }
      c.restore(); }
    // RIGHT end: a lit house, the man walks the road and arrives; a woman (hijab) waits at the door
    const R1 = win(t, cue(3, "kalau", 1) - 0.1, 0.6);
    if (R1 > 0) { c.save(); c.globalAlpha = R1; glow(c, 790, 940, 200, 0.6 * R1); ICON.house(c, 790, 950, 160, 1, 1);
      const wu = clamp((t - cue(3, "kalau", 1)) / 2.4); const pp = bez([560, 1200], [760, 1045], [650, 1110], 30)[Math.floor(wu * 30)];
      fig(c, pp[0], pp[1], lerp(0.66, 0.46, wu), { pose: wu < 1 ? "walk" : "stand", ph: t * 7, head: "peci" });
      if (wu >= 1) fig(c, 855, 1030, 0.46, { pose: "stand", dir: -1, head: "hijab", robe: true });
      c.restore(); }
    // both stamped TAKDIR
    stamp(c, "TAKDIR", 295, 830, 54, -0.12, win(t, cue(3, "takdir", 0) - 0.05, 0.3));
    stamp(c, "TAKDIR", 790, 800, 54, 0.1, win(t, cue(3, "takdir", 1) - 0.05, 0.3));
    const both = band(t, cue(3, "dua-duanya") - 0.1, cue(3, "masalahnya") - 0.2, 0.3); if (both > 0) { glow(c, 295, 830, 160, both * 0.6); glow(c, 790, 800, 160, both * 0.6); }
    // the man at the fork, looking left / right
    const atFork = win(t, cue(3, "masalahnya") - 0.3, 0.6);
    if (atFork > 0) fig(c, 540, 1230, 0.78, { pose: "think", dir: Math.sin(t * 1.4) > 0 ? 1 : -1, head: "peci", alpha: atFork });
    c.restore();
    // fog rolls over both ends
    const fog = win(t, cue(3, "masalahnya") - 0.2, 1.4);
    if (fog > 0) { c.save(); for (let k = 0; k < 9; k++) { const x = (k * 160 + t * 22 * (k % 2 ? 1 : -1)) % 1400 - 160, y = 590 + (k % 3) * 60; const g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, `rgba(200,205,235,${0.42 * fog})`); g.addColorStop(1, "rgba(200,205,235,0)"); c.fillStyle = g; c.fillRect(x - 260, y - 260, 520, 520); } c.restore(); }
    // sealed book of decree: nobody has peeked
    const bk = band(t, cue(3, "tidak", 3) - 0.2, cue(3, "jadi") - 0.1, 0.4);
    if (bk > 0) { c.save(); c.globalAlpha = bk; glow(c, 540, 520, 260, 0.8 * bk); c.translate(540, 520); c.scale(0.8 + 0.2 * eb(bk), 0.8 + 0.2 * eb(bk));
      shadowOn(c, 30, 14, 0.6); c.fillStyle = "#6b3a24"; c.beginPath(); c.roundRect(-150, -110, 300, 220, 16); c.fill(); shadowOff(c); c.fillStyle = C.gold; c.fillRect(-150, -12, 300, 24);
      c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill(); c.fillStyle = "#6b3a24"; c.fillRect(-8, -14, 16, 26); c.restore();
      // crossed eye
      c.save(); c.globalAlpha = bk; c.translate(760, 420); c.strokeStyle = C.cream; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 60, 34, 0, 0, TAU); c.stroke(); c.fillStyle = C.cream; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.strokeStyle = C.red; c.lineWidth = 12; c.beginPath(); c.moveTo(-64, 46); c.lineTo(64, -46); c.stroke(); c.restore(); }
    // "nggak usaha juga pasti dapat" → crossed → coin flip "bertaruh"
    const q = band(t, cue(3, "jadi") - 0.1, cue(3, "itu", 3) - 0.1, 0.3);
    if (q > 0) { c.save(); c.globalAlpha = q; c.fillStyle = "rgba(5,7,18,.5)"; c.fillRect(0, 0, W, H); c.restore();
      bubble(c, 540, 700, 760, 150, 540, 900, q, "“Nggak usaha juga pasti dapat.”", { px: 56 });
      const x = win(t, cue(3, "bukan", 0) - 0.1, 0.3); stamp(c, "BUKAN IMAN KEPADA TAKDIR", 540, 900, 46, -0.05, x); }
    const coin = win(t, cue(3, "itu", 3) - 0.1, 0.4);
    if (coin > 0) { c.save(); c.fillStyle = `rgba(5,7,18,${0.55 * coin})`; c.fillRect(0, 0, W, H); const ct = t - cue(3, "itu", 3) + 0.1; const y = 760 - Math.sin(clamp(ct / 2.4) * Math.PI) * 260;
      c.translate(540, y); c.scale(Math.cos(ct * 11), 1); c.globalAlpha = coin; glow(c, 0, 0, 160, 0.5); c.fillStyle = C.gold; c.beginPath(); c.arc(0, 0, 110, 0, TAU); c.fill(); c.strokeStyle = "#a8782a"; c.lineWidth = 10; c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.stroke();
      txt(c, "?", 0, 48, { px: 140, w: 700, fam: "Oswald", color: "#7a5020" }); c.restore();
      txt(c, "MENEBAK TAKDIR = BERTARUH", 540, 1120, { px: 56, w: 700, fam: "Oswald", color: C.cream, alpha: coin, stroke: "rgba(6,8,20,.85)", sw: 10, ls: 2 });
      txt(c, "dengan hidupmu sendiri", 540, 1185, { px: 44, w: 700, fam: "Caveat", color: C.gold, alpha: win(t, cue(3, "hidupmu") - 0.1, 0.4) }); }
    chapter(c, t, 0, "2/3", "DUA CABANG, DUA-DUANYA TAKDIR");
  }

  // =====================================================================
  // 3D MAZE scenes (5, 6, part of 7, end of 8)
  // =====================================================================
  const V3 = (v) => [v.x, v.y, v.z];
  function smoothAt(M, u, r) { let x = 0, z = 0; for (let k = -3; k <= 3; k++) { const p = M.routeAt(u + k * r / 3); x += p.x; z += p.z; } return [x / 7, 0, z / 7]; }
  function topShade(c, h, a) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(5,7,18,${a})`); g.addColorStop(0.7, `rgba(5,7,18,${a * 0.6})`); g.addColorStop(1, "rgba(5,7,18,0)"); c.fillStyle = g; c.fillRect(0, 0, W, h); }
  function mazeShot(sid, t) {   // returns the state for MAZE.draw
    const M = window.MAZE; if (!M) return null;
    const E = M.ENTP, X = M.EXP, top = (h, z = -1, x = 0) => [x, h, z + h * 0.12];
    const st = { fov: 50, Aon: true, Apose: "sit", Bon: false, route: 0, foot: 0, sky: 0, exit: 1, fog: 0.012, expo: 1.05 };
    if (sid === 5) {
      const c1 = cue(4, "tapi", 0), c2 = cue(4, "ada", 1), c3 = cue(4, "ada", 3), c4 = cue(4, "jalan", 2), c5 = cue(4, "begitulah");
      if (t < c1) {   // helicopter: high, slowly descending and turning
        const u = t / c1; const h = lerp(70, 52, eio(u)), an = lerp(-0.25, 0.12, u);
        st.cam = [Math.sin(an) * 18, h, 22 + Math.cos(an) * 4]; st.look = [0, 0, -2]; st.fov = 46; st.exit = 0.6 + 0.6 * win(t, cue(4, "termasuk"), 0.6); st.fog = 0.004;
      } else if (t < c2) {   // dive: from the sky down into the first corridor, then POV looking at the walls
        const u = eio((t - c1) / 1.7); const p0 = [Math.sin(0.12) * 18, 52, 26], p1 = [E.x, 1.55, E.z - 1.4];
        st.cam = [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], Math.pow(u, 0.7)), lerp(p0[2], p1[2], u)];
        const look0 = [0, 0, -2], look1 = [E.x + Math.sin((t - c1 - 1.7) * 0.9) * 2.5 * win(t, c1 + 1.7, 0.6), 1.5, E.z - 10];
        st.look = [lerp(look0[0], look1[0], u), lerp(look0[1], look1[1], u), lerp(look0[2], look1[2], u)];
        if (t > c1 + 1.7) st.cam[2] -= (t - c1 - 1.7) * 0.6; st.fov = lerp(46, 62, u); st.fog = lerp(0.004, 0.05, u); st.Aon = false;
      } else if (t < c3) {   // the one who sits at the entrance — slow orbit, then pull away, he stays
        const u = (t - c2) / (c3 - c2); const an = lerp(-0.9, -0.3, u), r = lerp(5.5, 7, u), hh = lerp(1.6, 2.6, u) + 9 * eio((t - cue(4, "ia")) / 2.2);
        st.cam = [E.x - 0.9 + Math.sin(an) * r, hh, E.z + Math.cos(an) * r]; st.look = [E.x - 0.9, 0.9, E.z - 0.3]; st.fov = 48; st.fog = 0.03;
        st.expo = 1.05 - 0.35 * win(t, cue(4, "ia"), 1.5);
      } else if (t < c4) {   // tracking the one who walks: wrong turn, dead end, back, exit
        const t0 = c3 + 0.3, tD = cue(4, "belok") + 0.2, tB = cue(4, "putar") + 0.5, t1 = cue(4, "keluar", 3) + 0.1;
        let u; if (t < tD) u = lerp(0, M.U_DEAD, eio((t - t0) / (tD - t0))); else if (t < tB) u = M.U_DEAD; else u = lerp(M.U_DEAD, 1, ss((t - tB) / (t1 - tB)));
        u = clamp(u, 0, 1); st.Bon = true; st.Bu = u; st.Bph = t * 9; st.Bpose = t >= tD && t < tB ? "stand" : "walk";
        const p = M.routeAt(u), dir = M.routeDir(u); const back = 6.5, hgt = 6.5;
        st.cam = [p.x - dir.x * back, hgt, p.z - dir.z * back]; st.look = [p.x + dir.x * 2, 0.8, p.z + dir.z * 2]; st.fov = 55; st.fog = 0.02;
        if (t >= tD && t < tD + 0.35) st.roll = Math.sin((t - tD) * 60) * 0.02 * (1 - (t - tD) / 0.35);
        st.route = u; st.exit = 1 + 0.8 * win(t, t1 - 0.4, 0.4);
      } else if (t < c5) {   // crane up to the top: the whole route glows; footsteps light one by one
        const u = eio((t - c4) / 2.6); const h = lerp(8, 58, u);
        st.cam = [lerp(0, 2, u), h, lerp(X.z + 10, 20, u)]; st.look = [0, 0, lerp(X.z, -2, u)]; st.fov = 48; st.fog = lerp(0.02, 0.004, u);
        st.route = 1; st.foot = win(t, cue(4, "tapi", 1), 3.0); st.Bon = true; st.Bu = 1; st.Bpose = "stand"; st.exit = 1.4;
      } else {   // Allah knows the whole maze: very high, light from above
        const u = eio((t - c5) / 4); st.cam = [Math.sin(t * 0.05) * 6, lerp(58, 86, u), lerp(20, 14, u)]; st.look = [0, 0, -3]; st.fov = 44; st.fog = 0.002;
        st.route = 1; st.foot = 1; st.sky = win(t, cue(4, "allah"), 2.0); st.expo = 1.05 + 0.25 * st.sky; st.exit = 1.2;
        const k = win(t, cue(4, "kamu", 3) - 0.2, 0.4); st.Bon = k > 0; st.Bu = clamp(0.15 + (t - cue(4, "kamu", 3)) * 0.06, 0, 1); st.Bph = t * 9; st.Bpose = "walk";
      }
    } else if (sid === 6) {   // ayat over the maze: low angle from behind the entrance, sky in the upper half, footsteps light
      st.cam = [Math.sin(t * 0.08) * 3, 15 + t * 0.15, E.z + 13 - t * 0.3]; st.look = [0, 0, -6]; st.fov = 58; st.fog = 0.012;
      st.route = 0; st.foot = clamp(t / 8.6); st.Bon = true; st.Bu = clamp(t / 8.6); st.Bph = t * 9; st.exit = 1.3;
    } else if (sid === 7) {   // POV at a crossroads: the man kneels and prays, a light answers down one corridor
      const u0 = 0.42, p = M.routeAt(u0), dir = M.routeDir(u0);
      const k = eo(t / 6); const bk = lerp(4.6, 3.2, k); st.cam = [p.x + dir.x * bk + dir.z * 0.8, lerp(7.5, 4.8, k), p.z + dir.z * bk - dir.x * 0.8]; st.lamp = [p.x + dir.x * 0.8, 2.2, p.z + dir.z * 0.8, 14]; st.look = [p.x + dir.x * 0.8, 0.7, p.z + dir.z * 0.8];
      st.fov = 56; st.fog = 0.035; st.Bon = true; st.Bpos = [p.x, 0, p.z]; st.Bface = Math.atan2(-dir.x, -dir.z); st.Bpose = "pray"; st.Aon = false;
      const sp = win(t, cue(6, "kabulkan") - 0.3, 0.9); st.spot = { k: sp, u: Math.min(1, u0 + 0.06) }; st.expo = 1.0 + 0.2 * sp;
    } else if (sid === 8) {   // final: walking (POV) down a lantern-lit corridor toward the light
      const u = clamp(0.80 + t * 0.016, 0, 0.97); const cp = smoothAt(M, u, 0.012), la = smoothAt(M, u + 0.05, 0.02);
      st.cam = [cp[0], 1.7 + Math.sin(t * 6) * 0.03, cp[2]]; st.look = [la[0], 1.45, la[2]]; st.fov = 64; st.fog = 0.03;
      st.lant = 1; st.Aon = false; st.exit = 1.6; st.expo = 1.1;
    }
    st.cam = st.cam.map((v) => v); return st;
  }
  function draw3D(c, sid, t) {
    const st = mazeShot(sid, t); if (!st) { sky(c, t, {}); return false; }
    const cv3 = window.MAZE.draw(st); c.save(); c.imageSmoothingQuality = "high"; c.drawImage(cv3, 0, 0, W, H); c.restore(); return true;
  }
  function scene5(c, t, d) {
    draw3D(c, 5, t);
    // light from above (god rays) in the last shot
    const sk = win(t, cue(4, "allah"), 2.0); if (sk > 0) { rays(c, 540, -120, 1700, t, sk * 0.9, 16); }
    // title tag at start
    const tg = band(t, 0.2, cue(4, "tapi", 0) - 0.3, 0.4);
    if (tg > 0) { txt(c, "LABIRIN", 540, 330, { px: 120, w: 700, fam: "Oswald", color: C.cream, alpha: tg, ls: 18, stroke: "rgba(6,8,20,.8)", sw: 12, shadow: 30 });
      txt(c, "dilihat dari atas", 540, 400, { px: 52, w: 700, fam: "Caveat", color: C.gold, alpha: tg }); }
    const ex = band(t, cue(4, "termasuk") - 0.1, cue(4, "tapi", 0) - 0.2, 0.3); if (ex > 0) { txt(c, "JALAN KELUAR ↓", 540, 560, { px: 46, w: 700, fam: "Oswald", color: C.gold, alpha: ex, ls: 4, stroke: "rgba(6,8,20,.8)", sw: 8 }); }
    const wl = band(t, cue(4, "yang", 0) - 0.1, cue(4, "ada", 1) - 0.1, 0.3); if (wl > 0) txt(c, "cuma dinding…", 540, 380, { px: 70, w: 700, fam: "Caveat", color: C.cream, alpha: wl, shadow: 20 });
    // bubble of the one who sits
    bubble(c, 540, 470, 780, 170, 470, 780, band(t, cue(4, "jalan", 1) - 0.2, cue(4, "ia") + 0.4, 0.3), "“Jalan keluarnya kan sudah ada, nanti juga sampai.”", { px: 50 });
    const nv = band(t, cue(4, "ia") - 0.1, cue(4, "ada", 3) - 0.2, 0.3); if (nv > 0) stamp(c, "TIDAK PERNAH KELUAR", 540, 420, 52, -0.06, nv);
    // walker labels
    const lb = (w0, s, x, y, end) => { const a = band(t, cue(4, w0) - 0.05, end, 0.2); if (a > 0) txt(c, s, x, y, { px: 64, w: 700, fam: "Caveat", color: C.gold, alpha: a, stroke: "rgba(6,8,20,.85)", sw: 10 }); };
    lb("salah", "salah belok…", 540, 360, cue(4, "putar"));
    lb("putar", "putar balik", 540, 360, cue(4, "mencoba"));
    lb("mencoba", "coba lagi →", 540, 360, cue(4, "sampai", 1));
    const out = band(t, cue(4, "keluar", 3) - 0.1, cue(4, "jalan", 2) + 0.2, 0.2); if (out > 0) { glow(c, 540, 700, 500, out * 0.6); txt(c, "KELUAR!", 540, 380, { px: 96, w: 700, fam: "Oswald", color: C.gold, alpha: out, stroke: "rgba(6,8,20,.85)", sw: 12, ls: 6 }); }
    const al = band(t, cue(4, "jalan", 2), cue(4, "begitulah") - 0.2, 0.4);
    if (al > 0 || win(t, cue(4, "begitulah") - 0.1, 0.3) > 0) topShade(c, 620, 0.6);
    if (al > 0) { txt(c, "Sudah ada sejak awal.", 540, 315, { px: 66, w: 700, fam: "Playfair Display", color: C.cream, alpha: al, stroke: "rgba(6,8,20,.8)", sw: 10 });
      txt(c, "Tapi harus kamu langkahi.", 540, 420, { px: 58, w: 700, fam: "Playfair Display", color: C.gold, alpha: win(t, cue(4, "tapi", 1), 0.5) * al, stroke: "rgba(6,8,20,.8)", sw: 10 }); }
    // At-Takwir 29 at the end
    const tk = win(t, cue(4, "kamu", 3) - 0.3, 0.6);
    if (tk > 0) { c.save(); c.globalAlpha = tk; const g = c.createLinearGradient(0, 180, 0, 760); g.addColorStop(0, "rgba(5,7,18,.0)"); g.addColorStop(0.2, "rgba(5,7,18,.55)"); g.addColorStop(0.9, "rgba(5,7,18,.55)"); g.addColorStop(1, "rgba(5,7,18,0)"); c.fillStyle = g; c.fillRect(0, 180, W, 600); c.restore();
      ayatBlock(c, t, tk, "وَمَا تَشَاءُونَ إِلَّا أَن يَشَاءَ اللَّهُ", "“Dan kamu tidak dapat menghendaki, kecuali apabila dikehendaki Allah.”", "QS. AT-TAKWIR: 28–29", 360, { px: 64, t0: cue(4, "kamu", 3) }); }
    const kn = band(t, cue(4, "begitulah") - 0.1, cue(4, "kamu", 3) - 0.4, 0.3); if (kn > 0) { txt(c, "Allah mengetahui", 540, 310, { px: 70, w: 700, fam: "Playfair Display", color: C.cream, alpha: kn, stroke: "rgba(6,8,20,.7)", sw: 10 }); txt(c, "seluruh labirin hidupmu", 540, 420, { px: 60, w: 700, fam: "Playfair Display", color: C.gold, alpha: win(t, cue(4, "seluruh"), 0.5) * kn, stroke: "rgba(6,8,20,.7)", sw: 10 }); }
  }
  function scene6(c, t, d) {
    draw3D(c, 6, t);
    const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, "rgba(5,7,18,.7)"); g.addColorStop(1, "rgba(5,7,18,0)"); c.fillStyle = g; c.fillRect(0, 0, W, 1000);
    ayatBlock(c, t, win(t, 0, 0.6), "وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ", "Dan katakanlah: bekerjalah kamu, maka Allah akan melihat pekerjaanmu, …", "QS. AT-TAUBAH: 105", 380, { px: 76 });
  }

  // =====================================================================
  // SCENE 7 — 3/3 Doa (Ghafir 60; Ahmad 11133)
  // =====================================================================
  function town(c, t, lit) {
    sky(c, t, { top: "#060a1c", mid: "#121a40", bot: "#262a58" }); moon(c, 860, 300, 40, 0.9);
    const r = mul(71); const rows = [[1040, 0.62, "#141a3a"], [1200, 0.82, "#1b2148"], [1340, 1.0, "#232858"]];
    rows.forEach(([base, s, col], ri) => { for (let k = 0; k < 6; k++) { const w = (150 + r() * 80) * s, h = (220 + r() * 220) * s, x = k * 200 - 40 + ri * 60 + r() * 30;
      const p = new Path2D(); p.moveTo(x, base); p.lineTo(x, base - h); p.lineTo(x + w / 2, base - h - 60 * s); p.lineTo(x + w, base - h); p.lineTo(x + w, base); p.closePath(); shadowOn(c, 20, 8, 0.4); paperFill(c, p, col, 0.25); shadowOff(c);
      const wx = x + w * 0.3, wy = base - h * 0.65, ww = w * 0.4, wh = h * 0.35; const on = lit(ri * 6 + k);
      c.fillStyle = on > 0 ? `rgba(255,${190 + 30 * on},${110 + 40 * on},${0.35 + 0.65 * on})` : "#0c0f22"; c.fillRect(wx, wy, ww, wh);
      if (on > 0) { glow(c, wx + ww / 2, wy + wh / 2, ww * 1.4, 0.5 * on); c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); fig(c, wx + ww / 2, wy + wh + 8 * s, 0.32 * s, { pose: "pray", head: (ri * 6 + k) % 3 === 1 ? "hijab" : "peci", robe: (ri * 6 + k) % 3 === 1, rim: false, col: "#2a1a10" }); c.restore(); }
      c.strokeStyle = "#0c0f22"; c.lineWidth = 4 * s; c.strokeRect(wx, wy, ww, wh); } });
  }
  function scene7(c, t, d) {
    const t2D = cue(6, "allah", 1) - 0.25;     // "Allah menetapkan…" → 2D world
    if (t < t2D + 0.6) { draw3D(c, 7, t); if (t < t2D) {
        const gg = c.createLinearGradient(0, 0, 0, 900); gg.addColorStop(0, "rgba(5,7,18,.75)"); gg.addColorStop(1, "rgba(5,7,18,0)"); c.fillStyle = gg; c.fillRect(0, 0, W, 900);
        const q = band(t, cue(6, "lalu") - 0.1, cue(6, "karena") - 0.1, 0.3); if (q > 0) bubble(c, 540, 420, 780, 150, 600, 640, q, "“Untuk apa berdoa, kalau sudah ditakdirkan?”", { px: 50 });
        const ay = win(t, cue(6, "berdoalah") - 0.3, 0.6); if (ay > 0) ayatBlock(c, t, ay, "ادْعُونِي أَسْتَجِبْ لَكُمْ", "“Berdoalah kepada-Ku, niscaya Aku kabulkan.”", "QS. GHAFIR: 60", 340, { px: 92, t0: cue(6, "berdoalah") - 0.3 });
        chapter(c, t, 0, "3/3", "DOA");
      } }
    if (t < t2D) return;
    const draw2 = (g) => {
      sky(g, t, { top: "#08091f", mid: "#161a44", bot: "#2a2556" }); dust(g, t, 17, 26, 0.35);
      // path of causes: medicine → healed, study → understand
      const sA = band(t, cue(6, "allah", 1) - 0.1, cue(6, "dan", 0) - 0.1, 0.35);
      if (sA > 0) { g.save(); g.globalAlpha = sA; txt(g, "SEMUA LEWAT JALANNYA", 540, 380, { px: 62, w: 700, fam: "Oswald", color: C.gold, ls: 4 });
        const r1 = win(t, cue(6, "sembuh") - 0.1, 0.4), r2 = win(t, cue(6, "paham") - 0.1, 0.4);
        if (r1 > 0) { g.save(); g.globalAlpha *= r1; card(g, 540, 640, 820, 250, { fill: "#20284f", r: 24, tex: 0.15, draw: (gg) => { ICON.bottle(gg, -230, 10, 150); arrow(gg, -110, 0, 110, 0, win(t, cue(6, "lewat", 1), 0.5)); ICON.heart(gg, 230, 10, 160, win(t, cue(6, "obat"), 0.4)); } }); g.restore(); }
        if (r2 > 0) { g.save(); g.globalAlpha *= r2; card(g, 540, 940, 820, 250, { fill: "#20284f", r: 24, tex: 0.15, draw: (gg) => { ICON.book(gg, -230, 10, 180); arrow(gg, -110, 0, 110, 0, win(t, cue(6, "lewat", 2), 0.5)); ICON.bulb(gg, 230, 10, 170, win(t, cue(6, "belajar"), 0.4)); } }); g.restore(); }
        g.restore(); }
      // doa → goodness: hands with a beam up and light coming down; five goods pop in an arc
      const hA = band(t, cue(6, "dan", 0) - 0.1, cue(6, "kata") - 0.1, 0.35);
      if (hA > 0) { g.save(); g.globalAlpha = hA; const by = 1050; rays(g, 540, 560, 900, t, hA * 0.8, 14); glow(g, 540, 560, 260, hA * 0.7);
        g.save(); g.globalCompositeOperation = "lighter"; const bm = g.createLinearGradient(0, by - 600, 0, by); bm.addColorStop(0, "rgba(255,226,170,0)"); bm.addColorStop(1, "rgba(255,226,170,.35)"); g.fillStyle = bm; g.fillRect(500, by - 600, 80, 600); g.restore();
        ICON.hands(g, 540, by, 300); txt(g, "KEBAIKAN LEWAT DOA", 540, 300, { px: 60, w: 700, fam: "Oswald", color: C.gold, ls: 4 });
        const goods = [["kesembuhan", "KESEMBUHAN", (gg, x, y, s, a) => ICON.heart(gg, x, y, s, a)], ["utang", "UTANG LUNAS", (gg, x, y, s, a) => ICON.coin(gg, x, y, s, a)], ["keluarga", "KELUARGA RUKUN", (gg, x, y, s, a) => ICON.house(gg, x, y, s, a)], ["pekerjaan", "PEKERJAAN", (gg, x, y, s, a) => ICON.briefcase(gg, x, y, s, a)], ["jodoh", "JODOH", (gg, x, y, s, a) => ICON.rings(gg, x, y, s, t, a)]];
        goods.forEach(([w0, lab, f], k) => { const an = Math.PI * (1.08 + k * 0.21), x = 540 + Math.cos(an) * 360, y = 760 + Math.sin(an) * 300; const a = winb(t, cue(6, w0) - 0.1, 0.45);
          if (a <= 0) return; card(g, x, y, 190, 200, { fill: C.paper, r: 22, scale: a, draw: (gg) => { f(gg, 0, -22, 110, 1); txt(gg, lab, 0, 72, { px: lab.length > 11 ? 20 : 24, w: 800, color: C.ink, ls: 1 }); } }); });
        g.restore(); }
      // three doors: answered · stored for the hereafter · kept away from harm
      const dA = band(t, cue(6, "kata") - 0.1, cue(6, "jadi") - 0.1, 0.35);
      if (dA > 0) { g.save(); g.globalAlpha = dA; txt(g, "DOA YANG BAIK", 540, 330, { px: 64, w: 700, fam: "Oswald", color: C.cream, ls: 4 }); txt(g, "tidak pernah sia-sia", 540, 400, { px: 58, w: 700, fam: "Caveat", color: C.gold });
        txt(g, "HR. Ahmad 11133", 540, 1265, { px: 28, w: 700, color: C.dim, ls: 2 });
        const doors = [["dikabulkan", "DIKABULKAN", "DI DUNIA"], ["disimpan", "DISIMPAN", "UNTUK AKHIRAT"], ["dijauhkan", "DIJAUHKAN", "DARI KEBURUKAN"]];
        doors.forEach(([w0, l1, l2], k) => { const x = 210 + k * 330, y = 800, op = wino(t, cue(6, w0) - 0.1, 0.8);
          g.save(); shadowOn(g, 26, 12, 0.6); g.fillStyle = "#3a2a22"; g.beginPath(); g.roundRect(x - 135, y - 260, 270, 470, [130, 130, 10, 10]); g.fill(); shadowOff(g);
          g.fillStyle = `rgba(255,220,150,${op})`; g.beginPath(); g.roundRect(x - 115, y - 240, 230, 430, [115, 115, 6, 6]); g.fill(); if (op > 0) glow(g, x, y - 40, 240, op * 0.8);
          if (op > 0.3) { if (k === 0) ICON.rings(g, x, y - 40, 120, t, op); if (k === 1) { for (let s = 0; s < 6; s++) { const an = s / 6 * TAU + t * 0.6; g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(x + Math.cos(an) * 60, y - 40 + Math.sin(an) * 60, 7, 0, TAU); g.fill(); } g.fillStyle = C.gold; g.beginPath(); g.arc(x, y - 40, 26, 0, TAU); g.fill(); }
            if (k === 2) { g.fillStyle = "#6a7bb8"; g.beginPath(); g.moveTo(x, y - 110); g.lineTo(x + 60, y - 80); g.lineTo(x + 50, y + 10); g.lineTo(x, y + 50); g.lineTo(x - 50, y + 10); g.lineTo(x - 60, y - 80); g.closePath(); g.fill(); const rk = (t * 1.4) % 1; g.fillStyle = "#4a4048"; g.beginPath(); g.arc(x + 70 - rk * 20, y - 220 + rk * 60, 20, 0, TAU); g.fill(); } }
          // door leaf opening (perspective squash)
          g.save(); const lw = 230 * (1 - op * 0.9); g.fillStyle = "#6b4a32"; g.beginPath(); g.roundRect(x - 115, y - 240, lw, 430, [115, 0, 0, 6]); g.fill(); paperFill(g, rr(x - 115, y - 240, lw, 430, 6), "rgba(0,0,0,0)", 0.3); g.restore();
          txt(g, l1, x, y + 260, { px: 40, w: 700, fam: "Oswald", color: C.gold, alpha: clamp(op * 2) }); txt(g, l2, x, y + 305, { px: 26, w: 800, color: C.cream, alpha: clamp(op * 2), ls: 1 }); g.restore(); });
        g.restore(); }
      // town at night: windows light up with people praying, light falls on them
      const tA = win(t, cue(6, "jadi") - 0.1, 0.5);
      if (tA > 0) { g.save(); g.globalAlpha = tA; town(g, t, (k) => win(t, cue(6, "jadi") + 0.2 + ((k * 7) % 18) * 0.25, 0.5));
        const lt = win(t, cue(6, "bisa") - 0.1, 1.2); if (lt > 0) { rays(g, 540, -100, 1700, t, lt * 0.9, 16); glow(g, 540, 300, 600, lt * 0.5); }
        txt(g, "Jangan berhenti berdoa.", 540, 380, { px: 72, w: 700, fam: "Playfair Display", color: C.cream, alpha: win(t, cue(6, "jangan"), 0.5), stroke: "rgba(6,8,20,.7)", sw: 10 });
        txt(g, "Bisa jadi, takdirmu datang lewat doamu.", 540, 460, { px: 46, w: 700, fam: "Playfair Display", color: C.gold, alpha: lt, stroke: "rgba(6,8,20,.7)", sw: 8 });
        g.restore(); }
    };
    if (t < t2D + 0.6) pageWipe(c, draw2, (t - t2D) / 0.6); else draw2(c);
  }
  function arrow(c, x0, y0, x1, y1, p) { if (p <= 0) return; const x = lerp(x0, x1, p); c.save(); c.strokeStyle = C.gold; c.fillStyle = C.gold; c.lineWidth = 10; c.lineCap = "round"; c.setLineDash([2, 22]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y1); c.stroke(); c.setLineDash([]);
    c.beginPath(); c.moveTo(x + 18, y1); c.lineTo(x - 10, y1 - 20); c.lineTo(x - 10, y1 + 20); c.closePath(); c.fill(); c.restore(); }

  // =====================================================================
  // SCENE 8 — closing + CTA (Ali Imran 195), ends walking the lantern maze
  // =====================================================================
  function scene8(c, t, d) {
    const t3 = cue(7, "dan", 3) - 0.4;    // "Dan @dhulko" → maze POV
    const draw2 = (g) => {
      const roomA = 1;
      bedroom(g, t, { wx: 800, wy: 760, daylight: t > cue(7, "perbaiki") - 0.3 });
      dust(g, t, 4, 24, 0.35);
      // two statement cards
      const s1 = band(t, 0.6, cue(7, "dan", 1) - 0.2, 0.35);
      if (s1 > 0) { g.save(); g.globalAlpha = s1; g.fillStyle = "rgba(5,7,18,.45)"; g.fillRect(0, 0, W, H);
        const a = winb(t, cue(7, "takdir") - 0.2, 0.5), b = winb(t, cue(7, "usaha") - 0.2, 0.5), sw = win(t, cue(7, "jangan") - 0.1, 0.4), stop = win(t, cue(7, "keduanya") - 0.1, 0.3);
        const off = Math.sin(clamp(sw - stop * 0.0) * Math.PI) * 70 * (1 - stop);
        card(g, 540 - off * 0.4, 620 + off, 860, 220, { fill: C.gold, r: 22, scale: a, draw: (gg) => { txt(gg, "TAKDIR", 0, -12, { px: 84, w: 700, fam: "Oswald", color: C.ink, ls: 6 }); txt(gg, "urusan Allah", 0, 62, { px: 52, w: 700, fam: "Caveat", color: "#4a2a10" }); } });
        card(g, 540 + off * 0.4, 900 - off, 860, 220, { fill: C.paper, r: 22, scale: b, draw: (gg) => { txt(gg, "USAHA & DOA", 0, -12, { px: 84, w: 700, fam: "Oswald", color: C.ink, ls: 6 }); txt(gg, "urusanmu", 0, 62, { px: 52, w: 700, fam: "Caveat", color: "#4a2a10" }); } });
        if (sw > 0) stamp(g, "JANGAN DITUKAR", 540, 1110, 52, -0.05, stop);
        g.restore(); }
      // effort + prayer not yet answered → a jar collecting light drops (nothing is wasted)
      const jA = band(t, cue(7, "dan", 1) - 0.1, cue(7, "allah", 1) - 0.1, 0.35);
      if (jA > 0) { g.save(); g.globalAlpha = jA; fig(g, 300, 1200, 1.25, { pose: "pray", head: "peci" });
        const fill = clamp((t - cue(7, "dan", 1)) / 6); const jx = 720, jy = 1060;
        glow(g, jx, jy, 220, 0.3 + 0.5 * fill); g.strokeStyle = "rgba(220,230,255,.8)"; g.lineWidth = 8; g.beginPath(); g.roundRect(jx - 110, jy - 170, 220, 300, 40); g.stroke();
        g.save(); g.beginPath(); g.roundRect(jx - 104, jy - 164, 208, 288, 36); g.clip(); g.fillStyle = "rgba(255,206,120,.85)"; g.fillRect(jx - 110, jy + 130 - fill * 260, 220, 300); g.restore();
        for (let k = 0; k < 5; k++) { const ph = ((t * 0.8) + k / 5) % 1; const x = lerp(330, jx, ph) , y = lerp(850, jy - 200, ph) - Math.sin(ph * Math.PI) * 220; glow(g, x, y, 40, 0.8 * (1 - ph)); }
        txt(g, "TIDAK SIA-SIA", 720, 760, { px: 56, w: 700, fam: "Oswald", color: C.gold, alpha: win(t, cue(7, "usahamu"), 0.4), ls: 3 });
        g.restore(); }
      // Ali Imran 195
      const ay = band(t, cue(7, "allah", 1) - 0.2, cue(7, "perbaiki") - 0.2, 0.4);
      if (ay > 0) { g.save(); g.globalAlpha = ay; g.fillStyle = "rgba(5,7,18,.7)"; g.fillRect(0, 0, W, H); g.restore();
        ayatBlock(g, t, ay, "أَنِّي لَا أُضِيعُ عَمَلَ عَامِلٍ مِّنكُم", "“Aku tidak menyia-nyiakan amal orang yang beramal di antara kalian.”", "QS. ALI ‘IMRAN: 195", 640, { px: 80, t0: cue(7, "allah", 1) }); }
      // he gets up: improve, strive (halal), pray
      const up = band(t, cue(7, "perbaiki") - 0.2, cue(7, "kalau", 1) - 0.1, 0.35);
      if (up > 0) { g.save(); g.globalAlpha = up; const k1 = win(t, cue(7, "perbaiki"), 0.8), k2 = win(t, cue(7, "berikhtiar"), 0.8), k3 = win(t, cue(7, "berdoa", 1) - 0.2, 0.6);
        bed(g, 90, 1270, 1.05); const x = lerp(330, 560, k2) + (k2 > 0 && k3 < 1 ? 0 : 0);
        const ps = k3 > 0 ? lerpPose(walkPose(t * 7), POSES.praystand, k3) : k2 > 0 ? walkPose(t * 7) : lerpPose(POSES.sit, POSES.stand, k1);
        fig(g, x, 1250, 1.2, { pose: ps, head: "peci" });
        if (k1 > 0 && k2 < 1) { for (let i = 0; i < 8; i++) { const ph = ((t * 1.6) + i / 8) % 1; g.fillStyle = `rgba(160,210,255,${0.8 * (1 - ph) * k1})`; g.beginPath(); g.arc(x + 40 + Math.sin(i) * 30, 960 + ph * 220, 6, 0, TAU); g.fill(); } }
        const lab = (w0, s, y) => txt(g, s, 540, y, { px: 64, w: 700, fam: "Oswald", color: C.gold, alpha: win(t, cue(7, w0) - 0.1, 0.4), stroke: "rgba(6,8,20,.85)", sw: 10, ls: 3 });
        lab("perbaiki", "PERBAIKI DIRI", 360); lab("berikhtiar", "IKHTIAR YANG HALAL", 440); g.save(); txt(g, "BERDOA", 540, 520, { px: 64, w: 700, fam: "Oswald", color: C.gold, alpha: win(t, cue(7, "berdoa", 1) - 0.1, 0.4), stroke: "rgba(6,8,20,.85)", sw: 10, ls: 3 }); g.restore();
        if (k3 > 0) { glow(g, x, 900, 260, k3 * 0.6); }
        g.restore(); }
      // CTA: send it to the friend who says "nunggu aja"
      const ct = win(t, cue(7, "kalau", 1) - 0.1, 0.4);
      if (ct > 0) { g.save(); g.globalAlpha = ct; g.fillStyle = "rgba(5,7,18,.88)"; g.fillRect(0, 0, W, H);
        const py = 740 + (1 - eo(ct)) * 200; glow(g, 540, py, 520, 0.35); ICON.phone(g, 540, py, 700);
        // chat header
        g.fillStyle = "#1d2547"; g.beginPath(); g.roundRect(540 - 180, py - 340, 360, 84, [30, 30, 0, 0]); g.fill();
        g.fillStyle = "#6a7bb8"; g.beginPath(); g.arc(540 - 125, py - 298, 26, 0, TAU); g.fill(); g.fillStyle = "#cdd6ff"; g.beginPath(); g.arc(540 - 125, py - 306, 10, 0, TAU); g.fill(); g.beginPath(); g.arc(540 - 125, py - 282, 15, Math.PI, TAU); g.fill();
        txt(g, "Teman", 540 - 85, py - 290, { px: 32, w: 800, color: C.cream, align: "left" });
        // his message (left), then our video bubble (right) on "kirim"
        const m1 = winb(t, cue(7, "nunggu") - 0.15, 0.45); if (m1 > 0) { g.save(); g.globalAlpha *= clamp(m1); g.translate(540 - 50, py - 150); g.scale(m1, m1); card(g, 0, 0, 250, 96, { fill: "#e9e3d6", r: 26, shadow: false, draw: (gg) => txt(gg, "nunggu aja…", 0, 12, { px: 40, w: 700, fam: "Caveat", color: C.ink }) }); g.restore(); }
        const m2 = winb(t, cue(7, "nanti", 0) - 0.1, 0.45); if (m2 > 0) { g.save(); g.globalAlpha *= clamp(m2); g.translate(540 - 40, py - 30); g.scale(m2, m2); card(g, 0, 0, 270, 96, { fill: "#e9e3d6", r: 26, shadow: false, draw: (gg) => txt(gg, "nanti juga datang", 0, 12, { px: 36, w: 700, fam: "Caveat", color: C.ink }) }); g.restore(); }
        const sd = winb(t, cue(7, "kirim") - 0.05, 0.5); if (sd > 0) { g.save(); g.globalAlpha *= clamp(sd); g.translate(540 + 40, py + 130); g.scale(sd, sd);
          card(g, 0, 0, 250, 200, { fill: C.gold, r: 24, shadow: false, draw: (gg) => { gg.fillStyle = "#14121c"; gg.beginPath(); gg.roundRect(-105, -85, 210, 120, 14); gg.fill(); gg.fillStyle = C.gold; gg.beginPath(); gg.moveTo(-14, -48); gg.lineTo(22, -25); gg.lineTo(-14, -2); gg.closePath(); gg.fill();
            txt(gg, "video ini", 0, 78, { px: 34, w: 800, color: C.ink }); } }); g.restore(); }
        const fl = win(t, cue(7, "kirim") - 0.05, 0.9); if (fl > 0 && fl < 1) { g.save(); g.translate(lerp(620, 900, fl), lerp(py + 120, py - 420, fl)); g.rotate(-0.6); g.globalAlpha *= 1 - fl; g.fillStyle = C.gold; g.beginPath(); g.moveTo(-50, 0); g.lineTo(60, -30); g.lineTo(10, 40); g.closePath(); g.fill(); g.restore(); }
        txt(g, "KIRIM KE DIA", 540, 1250, { px: 78, w: 700, fam: "Oswald", color: C.gold, alpha: win(t, cue(7, "kirim"), 0.4), stroke: "rgba(6,8,20,.85)", sw: 12, ls: 6 });
        g.restore(); }
    };
    if (t < t3) draw2(c);
    else {
      const drawM = (g) => { draw3D(g, 8, t - t3);
        txt(g, "Takdir itu urusan Allah.", 540, 360, { px: 64, w: 700, fam: "Playfair Display", color: C.cream, alpha: win(t, t3 + 0.5, 0.6), stroke: "rgba(6,8,20,.75)", sw: 10, shadow: 20 });
        txt(g, "Melangkah itu urusanmu.", 540, 445, { px: 64, w: 700, fam: "Playfair Display", color: C.gold, alpha: win(t, t3 + 1.2, 0.6), stroke: "rgba(6,8,20,.75)", sw: 10, shadow: 20 });
        txt(g, "terima kasih, @dhulko", 540, 1200, { px: 54, w: 700, fam: "Caveat", color: C.cream, alpha: win(t, cue(7, "terima") - 0.2, 0.5), stroke: "rgba(6,8,20,.85)", sw: 8 }); };
      if (t < t3 + 0.8) { draw2(c); lightDip(c, drawM, (t - t3) / 0.8); } else drawM(c);
    }
  }

  // ---------------- frame ----------------
  const DRAW = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  const TRANS = [null, "page", "page", "page", "dip", null, null, "page"];   // transition INTO scene i
  const TR = 0.6;
  function sceneAt(T) { let i = 0; for (let k = 0; k < SC.length; k++) if (T >= SC[k].s0) i = k; return i; }
  function frame(T) {
    const c = G; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; shadowOff(c);
    const i = sceneAt(T), lt = T - SC[i].s0, tr = TRANS[i];
    if (tr && i > 0 && lt < TR) {
      const p = i - 1; DRAW[p](c, T - SC[p].s0, SC[p].d); const u = lt / TR;
      if (tr === "page") pageWipe(c, (g) => { g.save(); DRAW[i](g, lt, SC[i].d); g.restore(); }, u);
      else lightDip(c, (g) => DRAW[i](g, lt, SC[i].d), u);
    } else { c.save(); DRAW[i](c, lt, SC[i].d); c.restore(); }
    grainVig(c, T);
  }

  const drv = { t: 0, at(v) { if (v === undefined) return this.t; this.t = v; frame(v); } };
  tl.fromTo(drv, { at: 0 }, { at: TOT, duration: TOT, ease: "none" }, 0);
  BM.captions(tl, document.getElementById("caps"), P.words, { accent: C.gold, text: C.cream, maxWords: 3 });
  window.__timelines = window.__timelines || {}; window.__timelines["root"] = tl;
  window.__J4 = { frame, SC, cue };
  frame(0);
  Promise.all(['700 40px "Oswald"', '700 40px "Caveat"', '700 40px "Amiri"', '700 40px "Playfair Display"', '800 40px "Inter"', '900 40px "Inter"'].map((f) => document.fonts.load(f))).catch(() => {}).then(() => { tl.progress(tl.progress()); frame(drv.t); });
})();
