// Asal-Usul Kehidupan #1 — 2D compositor (pure function of time), inlined into examples/asal1.cinema.hf.html at build time.
(function () {
  const P = window.PROPS, W = 1080, H = 1920;
  const cv = document.getElementById("cv"), G = cv.getContext("2d");
  const tl = gsap.timeline({ paused: true });
  const TOT = P.totalMs / 1000;

  // ---------------- utils ----------------
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const ss = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const eo = (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 3); };
  const eo5 = (u) => { u = clamp(u); return 1 - Math.pow(1 - u, 5); };
  const ei = (u) => { u = clamp(u); return u * u * u; };
  const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const eb = (u) => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  const win = (t, a, d = 0.5) => ss((t - a) / d);
  const wino = (t, a, d = 0.5) => eo((t - a) / d);
  const winb = (t, a, d = 0.5) => eb((t - a) / d);
  const band = (t, a, b, f = 0.4) => Math.min(win(t, a, f), 1 - win(t, b - f, f));
  const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const TAU = Math.PI * 2;
  const C = { night: "#04050b", navy: "#0a1030", gold: "#f2c46d", gold2: "#ffdf9e", amber: "#f0a248", cream: "#f6efe2", dim: "#9aa3c9", teal: "#6fd3c8", red: "#e9765b", blue: "#9fb4ff", clay: "#b5673a", clay2: "#7a4a2e", soil: "#3b261a", ink: "#120d0a" };
  const SERIF = "Cinzel", BODY = "Cormorant", HEAVY = "Archivo", NUM = "Oswald";

  // ---------------- scenes & word cues ----------------
  const SC = P.scenes.map((s) => ({ ...s, s0: s.startMs / 1000, d: s.durationMs / 1000, words: [] }));
  P.words.forEach((w) => { const t = w.startMs / 1000; const sc = SC.find((s) => t >= s.s0 - 0.01 && t < s.s0 + s.d); if (sc) sc.words.push({ t: t - sc.s0, e: w.endMs / 1000 - sc.s0, w: w.text.toLowerCase().replace(/[^a-z0-9\-]/g, "") }); });
  function cue(i, key, n = 0) { const L = SC[i].words; let k = 0; for (const w of L) if (w.w.startsWith(key)) { if (k === n) return w.t; k++; } console.warn("cue missing", i, key, n); return 0; }

  // ---------------- textures (once) ----------------
  function mk(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), c); return c; }
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const h2 = (a, b) => hash(a * 57.31 + b * 113.7 + s * 7.7); const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  const fbm2 = (x, y, s) => vn(x, y, s) * .5 + vn(x * 2.03, y * 2.03, s + 1) * .25 + vn(x * 4.1, y * 4.1, s + 2) * .125 + vn(x * 8.3, y * 8.3, s + 3) * .0625;
  function nebula(seed, c1, c2, c3) { return mk(270, 480, (g) => { const im = g.createImageData(270, 480), d = im.data;
    for (let y = 0; y < 480; y++) for (let x = 0; x < 270; x++) { const n = fbm2(x / 70, y / 70, seed), m = fbm2(x / 34 + 9, y / 34, seed + 5);
      const a = clamp((n - 0.42) * 2.6) * 0.9, b = clamp((m - 0.5) * 3) * a; const k = (y * 270 + x) * 4;
      d[k] = c1[0] * a + c2[0] * b + c3[0] * a * a; d[k + 1] = c1[1] * a + c2[1] * b + c3[1] * a * a; d[k + 2] = c1[2] * a + c2[2] * b + c3[2] * a * a; d[k + 3] = 255; }
    g.putImageData(im, 0, 0); }); }
  const NEB_A = nebula(3, [40, 60, 150], [150, 70, 140], [90, 70, 40]);     // violet-blue
  const NEB_B = nebula(8, [150, 70, 30], [200, 140, 60], [60, 30, 20]);     // amber
  const NEB_C = nebula(13, [20, 90, 110], [40, 150, 140], [10, 40, 60]);    // deep sea
  const STARS = mk(W, H, (g) => { const r = mul(9); for (let k = 0; k < 650; k++) { const x = r() * W, y = r() * H, s = r() * r() * 2.4 + 0.4; g.globalAlpha = 0.2 + r() * 0.8; g.fillStyle = r() < 0.15 ? "#ffe9c2" : "#dfe6ff"; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } });
  const GRAIN = [0, 1, 2, 3].map((s) => mk(540, 960, (g) => { const r = mul(77 + s); const im = g.createImageData(540, 960), d = im.data; for (let k = 0; k < d.length; k += 4) { const v = r() * 255; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; } g.putImageData(im, 0, 0); }));
  const VIG = mk(W, H, (g) => { const r = g.createRadialGradient(540, 820, 280, 540, 900, 1240); r.addColorStop(0, "rgba(0,0,0,0)"); r.addColorStop(0.62, "rgba(0,0,0,.2)"); r.addColorStop(1, "rgba(0,0,0,.82)"); g.fillStyle = r; g.fillRect(0, 0, W, H);
    const t = g.createLinearGradient(0, 0, 0, H); t.addColorStop(0, "rgba(0,0,0,.55)"); t.addColorStop(0.12, "rgba(0,0,0,0)"); t.addColorStop(0.66, "rgba(0,0,0,0)"); t.addColorStop(0.8, "rgba(0,0,0,.45)"); t.addColorStop(1, "rgba(0,0,0,.7)"); g.fillStyle = t; g.fillRect(0, 0, W, H); });
  const glowT = (rgb) => mk(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(0.25, `rgba(${rgb},.5)`); r.addColorStop(0.6, `rgba(${rgb},.12)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const GL = { gold: glowT("255,214,140"), white: glowT("255,250,235"), teal: glowT("120,230,215"), red: glowT("255,120,70"), blue: glowT("140,170,255"), clay: glowT("220,130,80") };
  const SOILTEX = mk(320, 320, (g) => { const r = mul(31); g.fillStyle = "#2a1a12"; g.fillRect(0, 0, 320, 320); for (let k = 0; k < 2600; k++) { const v = r(); g.fillStyle = v < .3 ? "#4a2e1e" : v < .55 ? "#1a100b" : v < .75 ? "#6a4128" : v < .9 ? "#7c5a3a" : "#a07a52"; g.globalAlpha = 0.5 + r() * 0.5; g.beginPath(); g.arc(r() * 320, r() * 320, 0.6 + r() * 2.2, 0, TAU); g.fill(); } });
  const SOILPAT = G.createPattern(SOILTEX, "repeat");

  // ---------------- primitives ----------------
  function glow(c, x, y, r, a = 1, k = "gold") { if (a <= 0) return; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = clamp(a); c.drawImage(GL[k], x - r, y - r, r * 2, r * 2); c.restore(); }
  function shadowOn(c, b = 26, oy = 10, a = 0.6, col) { c.shadowColor = col || `rgba(0,0,0,${a})`; c.shadowBlur = b; c.shadowOffsetY = oy; c.shadowOffsetX = 0; }
  function shadowOff(c) { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; }
  function font(c, w, px, fam, it) { c.font = `${it ? "italic " : ""}${w} ${px}px "${fam}"`; }
  function txt(c, s, x, y, o = {}) {
    if ((o.alpha ?? 1) <= 0) return; c.save(); font(c, o.w || 800, o.px || 48, o.fam || "Inter", o.it); c.textAlign = o.align || "center"; c.textBaseline = o.base || "alphabetic";
    if (o.ls) c.letterSpacing = o.ls + "px"; if (o.alpha != null) c.globalAlpha *= clamp(o.alpha);
    if (o.glow) { c.save(); c.shadowColor = o.glow; c.shadowBlur = o.gb || 30; c.fillStyle = o.color || C.cream; c.fillText(s, x, y); c.restore(); }
    if (o.shadow) shadowOn(c, o.shadow, o.shadow / 3, o.sa ?? 0.7);
    if (o.stroke) { c.lineJoin = "round"; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 10; c.strokeText(s, x, y); }
    c.fillStyle = o.color || C.cream; c.fillText(s, x, y); c.restore(); }
  function wrap(c, s, maxW, w, px, fam, it) { font(c, w, px, fam, it); const words = s.split(" "), L = []; let cur = "";
    for (const wd of words) { const tt = cur ? cur + " " + wd : wd; if (c.measureText(tt).width > maxW && cur) { L.push(cur); cur = wd; } else cur = tt; } if (cur) L.push(cur); return L; }
  function para(c, s, x, y, maxW, o = {}) { const px = o.px || 44, lh = o.lh || px * 1.2; const L = wrap(c, s, maxW, o.w || 500, px, o.fam || BODY, o.it); L.forEach((l, k) => txt(c, l, x, y + k * lh, o)); return L.length * lh; }
  function fitPx(c, s, maxW, w, px, fam, ls = 0) { font(c, w, px, fam); c.letterSpacing = ls + "px"; const m = c.measureText(s).width; c.letterSpacing = "0px"; return m > maxW ? Math.floor(px * maxW / m) : px; }
  function line(c, parts, x, y, o = {}) {   // multi-colour line, centred: parts [[text, color], ...]
    if ((o.alpha ?? 1) <= 0) return; c.save(); font(c, o.w || 900, o.px || 100, o.fam || HEAVY); if (o.ls) c.letterSpacing = o.ls + "px"; if (o.alpha != null) c.globalAlpha *= clamp(o.alpha);
    const ws = parts.map((p) => c.measureText(p[0]).width), tw = ws.reduce((a, b) => a + b, 0); let xx = x - tw / 2; c.textAlign = "left"; c.textBaseline = "alphabetic";
    parts.forEach((p, k) => { if (o.shadow) shadowOn(c, o.shadow, o.shadow / 3, 0.85); if (o.stroke) { c.lineJoin = "round"; c.strokeStyle = o.stroke; c.lineWidth = o.sw || 14; c.strokeText(p[0], xx, y); } shadowOff(c);
      if (p[2]) { c.save(); c.shadowColor = p[2]; c.shadowBlur = 40; c.fillStyle = p[1]; c.fillText(p[0], xx, y); c.restore(); }
      c.fillStyle = p[1]; c.fillText(p[0], xx, y); xx += ws[k]; }); c.restore(); }
  function goldRule(c, x, y, w, p, a = 1) { if (p <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = C.gold; c.lineWidth = 2.5; const hw = w / 2 * p;
    c.beginPath(); c.moveTo(x - hw, y); c.lineTo(x - 18, y); c.moveTo(x + 18, y); c.lineTo(x + hw, y); c.stroke(); c.fillStyle = C.gold; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 10, y); c.lineTo(x, y + 10); c.lineTo(x - 10, y); c.closePath(); c.fill(); c.restore(); }
  function arabic(c, s, x, y, px, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.direction = "rtl"; font(c, 700, px, "Amiri"); c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = "rgba(0,0,0,.55)"; c.filter = "blur(6px)"; c.fillText(s, x, y + 8); c.filter = "none";
    c.shadowColor = "rgba(255,190,90,.45)"; c.shadowBlur = 26; c.fillStyle = C.gold2; c.fillText(s, x, y); shadowOff(c);
    const gr = c.createLinearGradient(0, y - px, 0, y + px * 0.3); gr.addColorStop(0, "#fff1c8"); gr.addColorStop(0.5, "#f2c46d"); gr.addColorStop(1, "#b9822e"); c.fillStyle = gr; c.fillText(s, x, y); c.restore(); }
  // ayat block (owner look: gold Arabic on the scene itself, soft per-letter drop shadow, gold rules with a diamond, translation below — no dark plate)
  function ayat(c, t, t0, a, lines, tr, ref, y = 360, o = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const px = o.px || 76;
    goldRule(c, 540, y - px * 1.05, 800, wino(t, t0, 0.9));
    lines.forEach((l, k) => arabic(c, l, 540, y + k * px * 1.5, px, win(t, t0 + 0.25 + k * 0.35, 0.7)));
    const yb = y + (lines.length - 1) * px * 1.5 + px * 0.62; goldRule(c, 540, yb, 800, wino(t, t0 + 0.3, 0.9));
    const ta = win(t, t0 + 0.6, 0.7); const h = para(c, tr, 540, yb + 62, 880, { px: o.tpx || 44, w: 500, fam: BODY, it: true, color: C.cream, alpha: ta, shadow: 18, lh: (o.tpx || 44) * 1.18 });
    txt(c, ref, 540, yb + 62 + h + 8, { px: 28, w: 800, fam: "Inter", color: C.gold, ls: 5, alpha: ta, shadow: 12 });
    c.restore(); }
  function label(c, x, y, tx, ty, title, sub, a, o = {}) {   // callout: dot at (x,y), leader to (tx,ty), text there
    if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); const p = eo(a); c.strokeStyle = o.col || C.gold; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, y); c.lineTo(lerp(x, tx, p), lerp(y, ty, p)); c.stroke(); c.fillStyle = o.col || C.gold; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); glow(c, x, y, 40, 0.6 * a);
    const al = tx < x ? "right" : "left", dx = tx < x ? -14 : 14;
    txt(c, title, tx + dx, ty + 12, { px: o.px || 40, w: 900, fam: "Inter", color: C.cream, align: al, ls: 2, shadow: 16, alpha: win(a, 0.4, 0.6) });
    if (sub) txt(c, sub, tx + dx, ty + 56, { px: o.spx || 34, w: 500, fam: BODY, it: true, color: o.col || C.gold2, align: al, shadow: 14, alpha: win(a, 0.5, 0.5) });
    c.restore(); }
  function chip(c, x, y, s, num, sym, name, a, col = C.gold) {   // periodic-table chip
    if (a <= 0) return; c.save(); c.translate(x, y); const sc = eb(a); c.scale(sc, sc); c.globalAlpha *= clamp(a * 1.5);
    glow(c, 0, 0, s * 1.3, 0.35, col === C.teal ? "teal" : "gold"); c.fillStyle = "rgba(8,10,24,.78)"; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 12); c.fill(); c.stroke();
    txt(c, num, -s / 2 + 12, -s / 2 + 30, { px: s * 0.17, w: 700, fam: "Inter", color: C.dim, align: "left" });
    txt(c, sym, 0, s * 0.13, { px: s * 0.44, w: 700, fam: NUM, color: col, glow: col, gb: 20 });
    txt(c, name, 0, s / 2 - 14, { px: s * 0.14, w: 800, fam: "Inter", color: C.cream, ls: 1 }); c.restore(); }
  function rays(c, x, y, r, t, a, n = 14, rgb = "255,226,170") { if (a <= 0) return; c.save(); c.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) { const an = k / n * TAU + t * 0.05 + hash(k) * 0.3, w = 0.04 + hash(k + 9) * 0.06;
      const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${0.22 * a})`); gr.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = gr;
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, an - w, an + w); c.closePath(); c.fill(); } c.restore(); }
  function motes(c, t, seed, n, a, col = "255,220,160", area = [0, 0, W, H], vy = -14) { if (a <= 0) return; const r = mul(seed); c.save(); c.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) { const x0 = r() * area[2], y0 = r() * area[3], s = 1 + r() * 3, sp = 0.4 + r(); const x = area[0] + ((x0 + Math.sin(t * 0.4 * sp + k) * 30) % area[2] + area[2]) % area[2];
      const y = area[1] + ((y0 + t * vy * sp) % area[3] + area[3]) % area[3]; c.fillStyle = `rgba(${col},${a * (0.3 + 0.7 * r())})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } c.restore(); }
  function space(c, t, o = {}) {   // deep-space backdrop
    c.fillStyle = o.bg || C.night; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = o.stars ?? 1; const dx = Math.sin(t * 0.05) * 20; c.drawImage(STARS, dx - 20, -20, W + 40, H + 40); c.restore();
    if (o.neb) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = o.nebA ?? 0.8; const z = 1.15 + Math.sin(t * 0.04) * 0.04; c.translate(540, 900); c.scale(z, z); c.rotate(t * 0.006 + (o.rot || 0)); c.drawImage(o.neb, -620, -1100, 1240, 2200); c.restore(); }
  }
  function scrim(c, y0, y1, a) { if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(3,4,10,0)"); g.addColorStop(0.25, `rgba(3,4,10,${0.7 * a})`); g.addColorStop(0.75, `rgba(3,4,10,${0.7 * a})`); g.addColorStop(1, "rgba(3,4,10,0)"); c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0); c.restore(); }
  function grainVig(c, t, a = 0.08) { c.save(); c.globalCompositeOperation = "overlay"; c.globalAlpha = a; c.drawImage(GRAIN[Math.floor(t * 15) % 4], 0, 0, W, H); c.restore(); c.drawImage(VIG, 0, 0); }
  function chapter(c, i, t, a = 1) {   // chapter marker under the TikTok tabs (watermark sits top-left at y≈163)
    const ch = i < 3 ? 0 : i < 8 ? 1 : 2, names = ["LUCA", "DARI BINTANG", "DARI TANAH"]; if (a <= 0) return;
    c.save(); c.globalAlpha = a * 0.92; const y = 252;
    for (let k = 0; k < 3; k++) { const x = 540 - 96 + k * 64; c.fillStyle = k <= ch ? C.gold : "rgba(246,239,226,.25)"; c.fillRect(x, y - 34, 56, 5); }
    txt(c, `${ch + 1}/3 · ${names[ch]}`, 540, y + 6, { px: 26, w: 800, fam: "Inter", color: C.cream, ls: 6, shadow: 10 }); c.restore(); }
  function title(c, s, y, a, o = {}) { if (a > 0 && o.scrim !== false) scrim(c, y - (o.px || 70) * 1.6, y + (o.px || 70) * 0.9, a * 0.85); txt(c, s, 540, y, { px: o.px || 70, w: 600, fam: SERIF, color: o.color || C.gold2, ls: o.ls ?? 8, alpha: a, shadow: 24, glow: o.glow ?? "rgba(255,200,110,.55)", gb: 36 }); }
  function sub(c, s, y, a, o = {}) { txt(c, s, 540, y, { px: o.px || 46, w: 500, fam: BODY, it: true, color: o.color || C.cream, alpha: a, shadow: 18 }); }
  function bigNum(c, s, x, y, px, a, col = C.gold) { txt(c, s, x, y, { px, w: 700, fam: NUM, color: col, alpha: a, glow: "rgba(255,190,90,.7)", gb: 50, shadow: 30 }); }

  // ---------------- icons ----------------
  const ICON = {
    cat(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.ellipse(0, 18, 30, 26, 0, 0, TAU); c.moveTo(-22, -6); c.lineTo(-28, -40); c.lineTo(-8, -20); c.lineTo(8, -20); c.lineTo(28, -40); c.lineTo(22, -6); c.arc(0, -8, 24, 0, Math.PI, false); c.fill();
      c.beginPath(); c.moveTo(26, 34); c.quadraticCurveTo(60, 34, 52, 0); c.lineWidth = 9; c.stroke(); c.restore(); },
    tree(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillRect(-6, 0, 12, 40); c.beginPath(); c.arc(0, -14, 30, 0, TAU); c.arc(-24, 4, 20, 0, TAU); c.arc(24, 4, 20, 0, TAU); c.fill(); c.restore(); },
    bact(c, x, y, s, t = 0) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.roundRect(-38, -16, 76, 32, 16); c.fill(); c.lineWidth = 4; c.beginPath();
      for (let k = 0; k <= 20; k++) { const u = k / 20; c.lineTo(38 + u * 40, Math.sin(u * 9 - t * 8) * 8 * u); } c.stroke(); c.restore(); },
    human(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.arc(0, -40, 15, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-20, -20); c.quadraticCurveTo(0, -26, 20, -20); c.lineTo(16, 14); c.lineTo(10, 50); c.lineTo(2, 50); c.lineTo(0, 18); c.lineTo(-2, 50); c.lineTo(-10, 50); c.lineTo(-16, 14); c.closePath(); c.fill(); c.restore(); },
    drop(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(20, -14, 34, 4, 34, 18); c.arc(0, 18, 34, 0, Math.PI); c.bezierCurveTo(-34, 4, -20, -14, 0, -46); c.fill(); c.restore(); },
    heap(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.moveTo(-50, 30); c.quadraticCurveTo(-30, -26, 0, -30); c.quadraticCurveTo(30, -26, 50, 30); c.closePath(); c.fill(); c.restore(); },
    crystal(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.beginPath(); c.moveTo(0, -46); c.lineTo(26, -12); c.lineTo(16, 36); c.lineTo(-16, 36); c.lineTo(-26, -12); c.closePath(); c.fill(); c.restore(); },
    flask(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineWidth = 6; c.beginPath(); c.moveTo(-12, -44); c.lineTo(-12, -8); c.lineTo(-38, 38); c.lineTo(38, 38); c.lineTo(12, -8); c.lineTo(12, -44); c.stroke(); c.globalAlpha *= 0.6; c.beginPath(); c.moveTo(-28, 20); c.lineTo(28, 20); c.lineTo(36, 36); c.lineTo(-36, 36); c.closePath(); c.fill(); c.restore(); },
    plane(c, x, y, s, rot = -0.4) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 100, s / 100); c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, -20); c.lineTo(-10, 30); c.lineTo(-14, 8); c.closePath(); c.fill(); c.restore(); },
  };
  function codeStrip(c, x, y, seq, hi, a, o = {}) {   // DNA letters in a row, the triplet at index hi..hi+2 highlighted
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const cw = o.cw || 40; const x0 = x - seq.length * cw / 2 + cw / 2; const colOf = { A: C.gold, T: C.teal, G: C.red, C: C.blue };
    for (let k = 0; k < seq.length; k++) { const on = hi != null && k >= hi && k < hi + 3; const xx = x0 + k * cw;
      if (on) { c.fillStyle = "rgba(242,196,109,.22)"; c.fillRect(xx - cw / 2 + 2, y - cw * 0.95, cw - 4, cw * 1.3); }
      txt(c, seq[k], xx, y, { px: cw * 0.82, w: 700, fam: NUM, color: on ? C.gold2 : colOf[seq[k]], alpha: on ? 1 : 0.75, glow: on ? "rgba(255,200,110,.8)" : null, gb: 20 }); } c.restore(); }

  // ---------------- tree of life (scene 1 and 13) ----------------
  const TREE = (() => { const segs = [], tips = [], r = mul(1234);
    function grow(x, y, ang, len, depth, id) { const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; segs.push({ x, y, x2, y2, depth, w: Math.max(1.6, 13 - depth * 2.1) });
      if (depth >= 5) { tips.push({ x: x2, y: y2 }); return; }
      const n = depth < 1 ? 3 : 2; for (let k = 0; k < n; k++) { const spread = depth < 1 ? 0.62 : 0.5; const a2 = ang + (k - (n - 1) / 2) * spread * 1.1 + (r() - 0.5) * 0.25; grow(x2, y2, a2, len * (0.74 + r() * 0.1), depth + 1); } }
    grow(540, 1240, -Math.PI / 2, 165, 0); return { segs, tips }; })();
  // named tips (index chosen so the icons spread across the crown)
  const TIPN = (() => { const t = TREE.tips.slice().map((p, i) => ({ ...p, i })).sort((a, b) => a.x - b.x); const pick = (f) => t[Math.floor(f * (t.length - 1))]; return [pick(0.04), pick(0.36), pick(0.64), pick(0.96)]; })();
  function drawTree(c, t, o = {}) {   // o: a, flowDown (0..1 progress of light to the root), pulse, root (0..1 bloom), dimHuman
    const a = o.a ?? 1; if (a <= 0) return; c.save(); c.globalAlpha *= a;
    c.lineCap = "round"; c.globalCompositeOperation = "lighter";
    for (const s of TREE.segs) { c.strokeStyle = `rgba(242,196,109,${0.16 + 0.06 * (5 - s.depth)})`; c.lineWidth = s.w * 2.6; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x2, s.y2); c.stroke(); }
    for (const s of TREE.segs) { c.strokeStyle = `rgba(255,228,170,${0.55 + 0.08 * (5 - s.depth)})`; c.lineWidth = s.w * 0.75; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x2, s.y2); c.stroke(); }
    // pulses travelling along the segments (upward by default; downward when flowDown is set)
    const down = o.flowDown != null;
    for (let k = 0; k < TREE.segs.length; k++) { const s = TREE.segs[k]; const ph = ((t * 0.7 + hash(k) * 3) % 1); const u = down ? 1 - ph : ph;
      const vis = down ? clamp(o.flowDown * 6 - (5 - s.depth)) : 1; if (vis <= 0) continue; const x = lerp(s.x, s.x2, u), y = lerp(s.y, s.y2, u);
      c.globalAlpha = a * 0.9 * vis; c.drawImage(GL.gold, x - 22, y - 22, 44, 44); }
    c.globalAlpha = a; c.globalCompositeOperation = "source-over";
    for (const p of TREE.tips) { glow(c, p.x, p.y, 26, 0.6 * a); c.fillStyle = C.gold2; c.beginPath(); c.arc(p.x, p.y, 4.5, 0, TAU); c.fill(); }
    // root cell
    const rb = o.root ?? 0.3; glow(c, 540, 1240, 90 + rb * 160, (0.5 + rb * 0.5) * a, "teal"); glow(c, 540, 1240, 50 + rb * 60, 0.9 * a, "white");
    c.fillStyle = "rgba(160,240,225,.9)"; c.beginPath(); c.ellipse(540, 1240, 22 + rb * 10, 14 + rb * 6, 0, 0, TAU); c.fill();
    c.restore(); }
  function ground(c, t, y, a = 1, o = {}) {   // soil band
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 30) c.lineTo(x, y + Math.sin(x * 0.012 + 1.3) * 10 + Math.sin(x * 0.031) * 5); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
    c.fillStyle = SOILPAT; c.fill(); c.save(); c.clip(); const gr = c.createLinearGradient(0, y - 20, 0, y + 260); gr.addColorStop(0, `rgba(255,190,110,${0.25 * (o.lit ?? 0.4)})`); gr.addColorStop(1, "rgba(0,0,0,.7)"); c.fillStyle = gr; c.fillRect(0, y - 30, W, 600); c.restore();
    c.strokeStyle = `rgba(255,210,140,${0.35 + 0.5 * (o.lit ?? 0.4)})`; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= W; x += 30) { const yy = y + Math.sin(x * 0.012 + 1.3) * 10 + Math.sin(x * 0.031) * 5; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); c.restore(); }

  // ---------------- 3D bridge ----------------
  function draw3D(c, st, a = 1) { const A = window.ASAL3D; if (!A || a <= 0) return false; const cv3 = A.draw(st); c.save(); c.globalAlpha *= a; c.imageSmoothingQuality = "high"; if (st.blend) c.globalCompositeOperation = st.blend; c.drawImage(cv3, 0, 0, W, H); c.restore(); return true; }

  // =====================================================================
  // SCENE 1 — hook / thumbnail: the tree of life, one cell at the root, "LUCA atau tanah Nabi Adam?"
  // =====================================================================
  function scene1(c, t, d) {
    space(c, t, { neb: NEB_A, nebA: 0.55 });
    const push = eio((t - 5.0) / 5.5), zoomOut = 0;   // camera pushes toward the root after the hook
    const z = 1 + push * 0.8, ox = 540, oy = lerp(900, 1157, push);
    c.save(); c.translate(540, 900); c.scale(z, z); c.translate(-ox, -oy + (oy - 900) * 0);
    // icons at four tips: cat, mango tree, bacterium, human (faceless) — light up on their word
    const ic = [["cat", cue(0, "kucing")], ["tree", cue(0, "pohon")], ["bact", cue(0, "bakteri")], ["human", cue(0, "kamu")]];
    const flow = win(t, cue(0, "semuanya") - 0.2, 3.2);
    drawTree(c, t, { a: 1, flowDown: t > cue(0, "semuanya") - 0.3 ? flow : null, root: 0.35 + 0.65 * win(t, cue(0, "luca") - 0.3, 0.8) });
    ic.forEach(([k, tw], i) => { const p = TIPN[i]; const on = Math.max(0.35, winb(t, tw - 0.05, 0.45)) - 0.0, hl = band(t, tw - 0.05, tw + 1.6, 0.3);
      glow(c, k === "bact" ? p.x + 80 : p.x, k === "bact" ? p.y - 10 : p.y - 60, 120, 0.3 + hl * 0.7); c.save(); shadowOn(c, 18, 4, 0.9); c.fillStyle = hl > 0.1 ? "#fff1c8" : "rgba(255,228,170,.9)"; const s = 96 * (0.9 + 0.3 * hl); ICON[k](c, k === "bact" ? p.x + 80 : p.x, k === "bact" ? p.y - 10 : p.y - 66, s, t); c.restore(); });
    ground(c, t, 1270, 1, { lit: 0.3 + 0.7 * win(t, cue(0, "tanah") - 0.4, 0.8) });
    c.restore();
    scrim(c, 330, 680, Math.max(win(t, cue(0, "luca") - 0.3, 0.5), 0) * 0.8);
    // LUCA reveal
    const lu = win(t, cue(0, "luca") - 0.15, 0.6) * (1 - win(t, cue(0, "lalu") + 0.6, 0.5));
    if (lu > 0) { const ry = lerp(1180, 1180, 0) ; const sy = 900 + (1240 - oy) * z;   // root position on screen
      label(c, 540, sy, 760, sy - 200, "LUCA", "± 4,2 miliar tahun lalu", lu);
      title(c, "L · U · C · A", 520, lu, { px: 92, ls: 18 }); sub(c, "Last Universal Common Ancestor", 600, lu, { px: 44 }); }
    // "di mana posisi Nabi Adam yang diciptakan dari tanah?"
    const q = win(t, cue(0, "lalu") + 0.3, 0.6);
    if (q > 0) { const sy = 900 + (1270 - oy) * z; glow(c, 540, sy + 40, 420, q * 0.55 * (0.8 + 0.2 * Math.sin(t * 3)), "clay");
      motes(c, t, 41, 50, q * 0.9, "255,190,120", [140, sy - 360, 800, 420], -40);
      scrim(c, 400, 660, q);
      line(c, [["DI MANA ", C.cream], ["NABI ADAM", C.gold2, "rgba(255,190,90,.8)"], ["?", C.cream]], 540, 520, { px: 84, alpha: q, shadow: 30 });
      sub(c, "yang diciptakan dari tanah", 600, win(t, cue(0, "diciptakan") - 0.1, 0.5), { px: 50, color: C.gold2 }); }
    // thumbnail title — fully visible at frame 0, lifts away on "Kata sains"
    const th = 1 - win(t, cue(0, "kata") - 0.35, 0.55); if (th > 0) { c.save(); c.globalAlpha = th; const yy = -eo(1 - th) * 80;
      scrim(c, 250 + yy, 640 + yy, 0.75);
      line(c, [["LUCA ATAU", C.cream]], 540, 410 + yy, { px: fitPx(c, "LUCA ATAU", 900, 900, 150, HEAVY, 4), ls: 4, shadow: 40, stroke: "rgba(4,5,11,.9)", sw: 16 });
      const px2 = fitPx(c, "TANAH NABI ADAM?", 960, 900, 110, HEAVY, 2);
      line(c, [["TANAH", C.gold, "rgba(255,170,60,.9)"], [" NABI ADAM?", C.cream]], 540, 410 + px2 * 1.1 + yy, { px: px2, ls: 2, shadow: 40, stroke: "rgba(4,5,11,.9)", sw: 14 });
      txt(c, "ASAL-USUL KEHIDUPAN · PART 1", 540, 410 + px2 * 1.1 + 64 + yy, { px: 32, w: 800, fam: "Inter", color: C.gold2, ls: 7, shadow: 14 });
      c.restore(); }
  }

  // =====================================================================
  // SCENE 2 — DNA = a recipe book written in one language; insulin gene read by a bacterium
  // =====================================================================
  const SEQ = "GCAATGTGGCTC";   // TGG (tryptophan) at index 5..7 in every strip
  function scene2(c, t, d) {
    space(c, t, { neb: NEB_A, nebA: 0.35, stars: 0.6 });
    const pull = eo5(t / 2.6);   // match cut from the root cell: camera pulls out of the helix
    const dim = win(t, cue(1, "dan") - 0.4, 0.8);
    const insA = win(t, cue(1, "gen") - 0.4, 0.6);
    draw3D(c, { set: "helix", t: t + 4, cam: [lerp(0.4, 0, pull), lerp(0.2, 0.8, pull), lerp(1.2, 21, pull)], look: [0, lerp(0.2, 0.4, pull), 0], fov: 38, tilt: 0.28, spin: 0.28, scale: 0.85, field: 0.6, expo: 1.1 }, 1 - dim * 0.72 - insA * 0.2);
    if (t < 0.5) { c.save(); c.globalAlpha = 1 - t / 0.5; c.fillStyle = "#e9fff9"; c.fillRect(0, 0, W, H); c.restore(); }
    const q = band(t, 0.1, cue(1, "dan") - 0.2, 0.4); title(c, "KENAPA SEYAKIN ITU?", 380, q * win(t, 0.2, 0.5), { px: 64, ls: 6 });
    // DNA + recipe book
    const dn = band(t, cue(1, "dna") - 0.2, cue(1, "dan") - 0.1, 0.35);
    if (dn > 0) { label(c, 560, 900, 820, 700, "DNA", "di setiap sel", dn);
      const bk = winb(t, cue(1, "buku") - 0.15, 0.5); if (bk > 0) { c.save(); c.globalAlpha *= dn * clamp(bk); c.translate(300, 640); c.scale(bk, bk);
        glow(c, 0, 0, 220, 0.4); c.strokeStyle = C.gold2; c.lineWidth = 4; c.fillStyle = "rgba(12,14,34,.7)";
        for (const sgn of [-1, 1]) { c.beginPath(); c.moveTo(0, -80); c.quadraticCurveTo(sgn * 90, -100, sgn * 170, -80); c.lineTo(sgn * 170, 90); c.quadraticCurveTo(sgn * 90, 70, 0, 90); c.closePath(); c.fill(); c.stroke();
          for (let l = 0; l < 6; l++) { const yy = -52 + l * 24; let s = ""; for (let k = 0; k < 6; k++) s += "ATGC"[Math.floor(hash(l * 7 + k + (sgn > 0 ? 50 : 0)) * 4)]; txt(c, s, sgn * 86, yy + 8, { px: 20, w: 700, fam: NUM, color: C.gold2, alpha: win(t, cue(1, "buku") + 0.2 + l * 0.08, 0.2) }); } }
        c.restore(); txt(c, "BUKU RESEP", 300, 790, { px: 34, w: 900, fam: "Inter", color: C.gold2, ls: 5, alpha: dn * clamp(bk), shadow: 14 }); } }
    // three organisms, one language
    const org = band(t, cue(1, "bakteri") - 0.3, cue(1, "gen") - 0.1, 0.4);
    if (org > 0) { const rows = [["bact", "BAKTERI", cue(1, "bakteri")], ["tree", "POHON", cue(1, "pohon")], ["human", "TUBUHMU", cue(1, "tubuhmu")]];
      const hi = win(t, cue(1, "bahasa") - 0.1, 0.4);
      rows.forEach(([ic, nm, tw], k) => { const a = wino(t, tw - 0.1, 0.45) * org; if (a <= 0) return; const y = 560 + k * 190; c.save(); c.globalAlpha = a;
        c.fillStyle = "rgba(8,10,26,.72)"; c.strokeStyle = "rgba(242,196,109,.45)"; c.lineWidth = 2; c.beginPath(); c.roundRect(70, y - 80, 940, 150, 22); c.fill(); c.stroke();
        c.fillStyle = C.gold2; ICON[ic](c, 160, y - 4, 70, t); txt(c, nm, 160, y + 56, { px: 22, w: 900, fam: "Inter", color: C.cream, ls: 3 });
        codeStrip(c, 620, y + 16, SEQ, hi > 0 ? 5 : null, 1, { cw: 56 }); c.restore(); });
      if (hi > 0) { c.save(); c.globalAlpha = hi * org; c.strokeStyle = C.gold; c.lineWidth = 3; c.setLineDash([8, 10]); const x = 620 - SEQ.length * 28 + 28 + 6 * 56; c.beginPath(); c.moveTo(x, 470); c.lineTo(x, 470 + 520 * hi); c.stroke(); c.setLineDash([]); c.restore();
        txt(c, "TGG = triptofan, di ketiganya", 540, 1060, { px: 40, w: 500, fam: BODY, it: true, color: C.gold2, alpha: hi * org, shadow: 14 });
        txt(c, "SATU BAHASA", 540, 440, { px: 64, w: 600, fam: SERIF, color: C.gold2, ls: 8, alpha: hi * org, glow: "rgba(255,200,110,.6)", gb: 30, shadow: 20 }); } }
    // insulin: gene from a human silhouette read by a bacterium
    const ins = win(t, cue(1, "gen") - 0.2, 0.5);
    if (ins > 0) { c.save(); c.globalAlpha = ins; title(c, "INSULIN MANUSIA", 420, 1, { px: 58, ls: 6 });
      c.fillStyle = "rgba(246,239,226,.92)"; ICON.human(c, 260, 800, 400); glow(c, 260, 740, 260, 0.3, "blue");
      const fly = eio((t - cue(1, "dibaca") + 0.6) / 1.0), bx = 820, by = 840;
      const read = win(t, cue(1, "bakteri", 1) - 0.1, 0.5);
      glow(c, bx, by, 220 + read * 120, 0.3 + read * 0.6, "teal"); c.fillStyle = read > 0.2 ? "#bff5ea" : "rgba(160,235,220,.85)"; c.strokeStyle = "#bff5ea"; ICON.bact(c, bx - 40, by, 330, t);
      const gx = lerp(250, bx - 40, fly), gy = lerp(740, by, fly) - Math.sin(fly * Math.PI) * 160;
      if (fly < 1) { c.save(); c.translate(gx, gy); c.rotate(fly * 3); for (let k = 0; k < 8; k++) { const yy = (k - 3.5) * 10; c.strokeStyle = ["#f2c46d", "#6fd3c8", "#e9765b", "#9fb4ff"][k % 4]; c.lineWidth = 5; c.beginPath(); c.moveTo(-26 * Math.cos(k * 0.8), yy); c.lineTo(26 * Math.cos(k * 0.8), yy); c.stroke(); } c.restore(); glow(c, gx, gy, 70, 0.8); }
      txt(c, "gen insulin", 260, 1060, { px: 40, w: 500, fam: BODY, it: true, color: C.gold2, alpha: win(t, cue(1, "insulin") - 0.1, 0.4), shadow: 12 });
      // insulin hexagons streaming out once read
      if (read > 0) { for (let k = 0; k < 9; k++) { const ph = ((t - cue(1, "bakteri", 1)) * 0.5 + k / 9) % 1; if (t < cue(1, "bakteri", 1)) break; const an = -1.2 + k * 0.3, rr = 120 + ph * 300;
          const x = bx + Math.cos(an) * rr * 0.8, y = by - 80 + Math.sin(an) * rr * 0.6 - ph * 120; c.save(); c.globalAlpha = ins * (1 - ph) * read; c.strokeStyle = C.gold2; c.lineWidth = 3; c.beginPath(); for (let v = 0; v < 6; v++) { const a2 = v / 6 * TAU; c.lineTo(x + Math.cos(a2) * 14, y + Math.sin(a2) * 14); } c.closePath(); c.stroke(); c.restore(); }
        txt(c, "dibaca bakteri → insulin", 760, 1060, { px: 40, w: 500, fam: BODY, it: true, color: C.teal, alpha: read, shadow: 12 }); }
      c.restore(); }
  }

  // =====================================================================
  // SCENE 3 — LUCA reconstructed: 4,2 billion years, no nucleus; "where did its material come from?" → rewind
  // =====================================================================
  function scene3(c, t, d) {
    space(c, t, { neb: NEB_C, nebA: 0.4, stars: 0.5 });
    const rw = win(t, cue(2, "kita") - 0.2, 0.6);   // rewind starts
    const dis = win(t, cue(2, "tapi") - 0.1, 1.6);  // cell dissolving into its elements
    const camZ = lerp(10.5, 9.0, ss(t / 12)) + rw * 30;
    draw3D(c, { set: "cell", t, cam: [Math.sin(t * 0.12) * 1.2, 0.8, camZ], look: [0, -0.15, 0], fov: 40, a: 1 - dis * 0.75, scale: 1 - rw * 0.6, field: 0.5 });
    // gene lines converging from every edge into the cell
    const gl = band(t, 0.1, cue(2, "ia") + 0.4, 0.5);
    if (gl > 0) { c.save(); c.globalCompositeOperation = "lighter"; const pr = eo((t - 0.2) / 3.2);
      const names = ["bakteri", "archaea", "jamur", "tumbuhan", "hewan", "manusia"];
      for (let k = 0; k < 36; k++) { const an = k / 36 * TAU + 0.1, r0 = 900, x0 = 540 + Math.cos(an) * r0, y0 = 860 + Math.sin(an) * r0 * 1.2, x1 = 540 + Math.cos(an) * 150, y1 = 860 + Math.sin(an) * 110;
        c.strokeStyle = `rgba(242,196,109,${0.35 * gl})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, pr), lerp(y0, y1, pr)); c.stroke();
        const ph = (t * 0.5 + hash(k)) % 1; c.globalAlpha = gl * (1 - ph); c.drawImage(GL.gold, lerp(x0, x1, ph * pr) - 14, lerp(y0, y1, ph * pr) - 14, 28, 28); c.globalAlpha = 1; }
      c.restore(); names.forEach((n, k) => { const an = k / 6 * TAU - 0.6; txt(c, n, 540 + Math.cos(an) * 400, 860 + Math.sin(an) * 470, { px: 34, w: 500, fam: BODY, it: true, color: C.gold2, alpha: gl * win(t, 0.6 + k * 0.25, 0.5), shadow: 12 }); });
      title(c, "MEREKONSTRUKSI LUCA", 400, gl * win(t, 0.6, 0.5), { px: 52, ls: 5 }); }
    // 4,2 billion years counter
    const yr = band(t, cue(2, "empat") - 0.2, cue(2, "satu") - 0.1, 0.4);
    if (yr > 0) { const v = lerp(0, 4.2, eo((t - cue(2, "empat")) / 1.4)); bigNum(c, v.toFixed(1).replace(".", ","), 540, 560, 230, yr); txt(c, "MILIAR TAHUN LALU", 540, 640, { px: 44, w: 900, fam: "Inter", color: C.cream, ls: 8, alpha: yr, shadow: 14 }); }
    // anatomy callouts
    const an = band(t, cue(2, "satu") - 0.2, cue(2, "tapi") - 0.1, 0.4);
    if (an > 0) { title(c, "SEL PERTAMA", 400, an, { px: 60 });
      label(c, 470, 850, 160, 620, "TANPA INTI", "DNA melingkar, bebas", an * win(t, cue(2, "tanpa") - 0.1, 0.4));
      label(c, 330, 900, 160, 1110, "FLAGEL", "ekor pendorong", an * win(t, cue(2, "inti") + 0.2, 0.4));
      label(c, 690, 820, 860, 620, "MEMBRAN", "± 2.600 protein", an * win(t, cue(2, "inti") + 0.5, 0.4));
      const sm = win(t, cue(2, "terlalu") - 0.1, 0.4); if (sm > 0) { c.save(); c.globalAlpha = an * sm; c.strokeStyle = C.cream; c.lineWidth = 3; c.beginPath(); c.moveTo(380, 1060); c.lineTo(700, 1060); c.moveTo(380, 1045); c.lineTo(380, 1075); c.moveTo(700, 1045); c.lineTo(700, 1075); c.stroke(); c.restore();
        txt(c, "± 0,001 – 0,005 mm", 540, 1120, { px: 44, w: 700, fam: NUM, color: C.cream, alpha: an * sm, shadow: 12 }); txt(c, "tak terlihat mata", 540, 1170, { px: 38, w: 500, fam: BODY, it: true, color: C.gold2, alpha: an * sm, shadow: 12 }); } }
    // dissolving into elements: "bahan sel itu, datang dari mana?"
    const el = band(t, cue(2, "tapi") - 0.1, cue(2, "kita") + 0.3, 0.3);
    if (el > 0) { const syms = ["C", "H", "O", "N", "P", "S", "Fe"]; syms.forEach((s, k) => { const an2 = k / syms.length * TAU + t * 0.25, rr = 120 + eo((t - cue(2, "tapi")) / 1.6) * 260;
        txt(c, s, 540 + Math.cos(an2) * rr, 880 + Math.sin(an2) * rr * 0.9, { px: 76, w: 700, fam: NUM, color: C.gold2, alpha: el, glow: "rgba(255,190,90,.8)", gb: 30 }); });
      line(c, [["DARI MANA ", C.cream], ["BAHANNYA", C.gold2, "rgba(255,190,90,.8)"], ["?", C.cream]], 540, 470, { px: 74, alpha: el, shadow: 30 }); }
    // rewind: scanlines, streaks, time counter rolling back
    if (rw > 0) { rewind(c, t - cue(2, "kita"), rw);
      const yrs = lerp(4.2, 13.8, ei((t - cue(2, "kita")) / 2.4)); bigNum(c, "◀◀ " + yrs.toFixed(1).replace(".", ",") + " M", 540, 560, 120, rw); txt(c, "TAHUN LALU", 540, 620, { px: 36, w: 900, fam: "Inter", color: C.cream, ls: 8, alpha: rw, shadow: 12 }); }
  }
  function rewind(c, lt, a) { c.save(); c.globalAlpha = a * 0.9; c.globalCompositeOperation = "lighter";
    for (let k = 0; k < 70; k++) { const an = hash(k) * TAU, r0 = 200 + ((hash(k + 3) * 900 - lt * 900) % 900 + 900) % 900, len = 80 + hash(k + 7) * 200;
      c.strokeStyle = `rgba(200,220,255,${0.25 + 0.4 * hash(k + 1)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(540 + Math.cos(an) * r0, 880 + Math.sin(an) * r0); c.lineTo(540 + Math.cos(an) * (r0 + len), 880 + Math.sin(an) * (r0 + len)); c.stroke(); }
    c.globalCompositeOperation = "source-over"; c.globalAlpha = a * 0.25; c.fillStyle = "#000"; for (let y = (lt * 300) % 8; y < H; y += 8) c.fillRect(0, y, W, 3);
    c.restore(); }

  // =====================================================================
  // SCENE 4 — rewind the universe like a deflating balloon → singularity → the formula breaks
  // =====================================================================
  function scene4(c, t, d) {
    space(c, t, { stars: 0.6, neb: NEB_A, nebA: 0.18 });
    const cA = cue(3, "alam"), cS = cue(3, "singularitas");
    const k = ei((t - cA + 2.6) / (cS - cA + 2.6));   // contraction progress (starts during the balloon line)
    const scale = Math.max(0.004, 1 - k), heat = ss((t - cA) / (cS - cA));
    const post = t > cS;
    draw3D(c, { set: "cosmos", t, cam: [0, 10, 150], look: [0, 0, 0], fov: 48, scale, heat, a: post ? 1 - win(t, cS, 0.25) : 1, core: post ? 0.9 + 0.1 * Math.sin(t * 6) : heat * 0.8, coreS: post ? 5 + Math.sin(t * 3) : 4 + heat * 6, field: 0.4, size: 1 });
    if (post) { c.save(); const p = 1 - win(t, cS, 0.6); if (p > 0) { c.globalAlpha = p; c.fillStyle = "#fff7e8"; c.fillRect(0, 0, W, H); } c.restore(); glow(c, 540, 900, 120 + 30 * Math.sin(t * 5), 0.9, "white"); glow(c, 540, 900, 420, 0.35); }
    // balloon: thin gold circle around the cloud, galaxies as dots on its skin, deflating with it
    const bl = band(t, 0.02, cS - 0.1, 0.35);   // visible from the cut: no dark beat at the start of the scene
    if (bl > 0) { const R0 = 420 * scale + 6; c.save(); c.globalAlpha = bl; c.strokeStyle = C.gold; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.ellipse(540, 900, R0, R0 * 1.05, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(540, 900 + R0 * 1.05); c.lineTo(530, 900 + R0 * 1.05 + 22); c.lineTo(550, 900 + R0 * 1.05 + 22); c.closePath(); c.fillStyle = C.gold; c.fill();
      c.beginPath(); c.moveTo(540, 900 + R0 * 1.05 + 22); c.bezierCurveTo(520, 900 + R0 + 80, 560, 900 + R0 + 120, 540, 900 + R0 + 170); c.stroke(); c.restore();
      txt(c, "◀◀ PUTAR MUNDUR", 540, 400, { px: 52, w: 900, fam: "Inter", color: C.cream, ls: 8, alpha: bl, shadow: 16 }); sub(c, "seperti balon yang mengempis", 465, bl * win(t, cue(3, "balon") - 0.1, 0.4), { color: C.gold2 }); }
    const hot = band(t, cue(3, "makin") - 0.1, cS - 0.2, 0.3), dn = win(t, cue(3, "makin", 1) - 0.1, 0.3);
    if (hot > 0) { txt(c, "PANAS ↑", 300, 1180, { px: 52, w: 700, fam: NUM, color: "#ffb35a", alpha: hot, glow: "rgba(255,140,60,.9)", gb: 30, ls: 4 }); txt(c, "PADAT ↑", 780, 1180, { px: 52, w: 700, fam: NUM, color: C.cream, alpha: hot * dn, glow: "rgba(255,240,220,.8)", gb: 30, ls: 4 }); }
    const sg = band(t, cS - 0.1, cue(3, "di", 1) - 0.1, 0.3); title(c, "SINGULARITAS", 520, sg, { px: 86, ls: 14 });
    // formula that stops working
    const fm = band(t, cue(3, "rumus") - 0.4, cue(3, "sains") - 0.1, 0.35);
    if (fm > 0) { const br = win(t, cue(3, "berhenti") - 0.1, 0.4); c.save(); c.globalAlpha = fm;
      const eq = "Gμν + Λgμν = 8πG/c⁴ · Tμν";
      for (let s = 0; s < 6; s++) { const off = br * (hash(s + Math.floor(t * 12)) - 0.5) * 60, y0 = 520 + s * 18; c.save(); c.beginPath(); c.rect(0, y0 - 70, W, 18); c.clip(); txt(c, eq, 540 + off, 560, { px: 60, w: 500, fam: BODY, it: true, color: br > 0.5 && s % 2 ? "#ff8a6a" : C.cream, glow: "rgba(255,220,170,.6)", gb: 20 }); c.restore(); }
      txt(c, eq, 540, 560, { px: 60, w: 500, fam: BODY, it: true, color: C.cream, alpha: 1 - br, glow: "rgba(255,220,170,.6)", gb: 20 });
      if (br > 0) bigNum(c, "= ∞", 540, 700, 110, br, "#ffb35a"); txt(c, "rumus berhenti bekerja", 540, 780, { px: 42, w: 500, fam: BODY, it: true, color: C.gold2, alpha: br, shadow: 12 }); c.restore(); }
    const un = win(t, cue(3, "sains") - 0.2, 0.6); if (un > 0) { txt(c, "?", 540, 760, { px: 260, w: 600, fam: SERIF, color: "rgba(246,239,226,.18)", alpha: un }); sub(c, "sains belum tahu", 1120, un, { px: 50, color: C.gold2 }); }
  }

  // =====================================================================
  // SCENE 5 — 13,8 billion years ago the universe expands; first minutes: hydrogen and helium
  // =====================================================================
  function scene5(c, t, d) {
    space(c, t, { stars: 0.15 });
    const tB = cue(4, "mengembang") - 0.15, ex = t > tB ? eo5((t - tB) / 4.5) : 0;
    const scale = Math.max(0.004, ex * 1.05), heat = 1 - 0.85 * ss((t - tB) / 6);
    draw3D(c, { set: "cosmos", t: t + 30, cam: [0, 6, lerp(150, 95, ss((t - tB) / 9))], look: [0, 0, 0], fov: 50, scale, heat, a: t > tB ? 1 : 0, core: t > tB ? Math.max(0, 1 - (t - tB) * 0.8) : 0.95, coreS: t > tB ? 6 + (t - tB) * 30 : 5 + Math.sin(t * 5), field: 0.25 + 0.6 * ex, size: 1.1, rot: 0.6 });
    if (t <= tB) glow(c, 540, 900, 110 + 20 * Math.sin(t * 5), 0.95, "white");
    // flash + shockwave
    const fl = t > tB ? Math.max(0, 1 - (t - tB) / 0.9) : 0; if (fl > 0) { c.save(); c.globalAlpha = fl; c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.restore(); }
    if (t > tB) for (let k = 0; k < 3; k++) { const u = (t - tB - k * 0.35) / 2.4; if (u <= 0 || u >= 1) continue; c.save(); c.globalAlpha = (1 - u) * 0.8; c.strokeStyle = "#ffd9a0"; c.lineWidth = 10 * (1 - u) + 2; c.beginPath(); c.arc(540, 900, eo(u) * 1200, 0, TAU); c.stroke(); c.restore(); }
    const ny = band(t, cue(4, "tiga") - 0.2, tB + 0.3, 0.35); if (ny > 0) { bigNum(c, "13,8", 540, 560, 230, ny); txt(c, "MILIAR TAHUN LALU", 540, 640, { px: 44, w: 900, fam: "Inter", color: C.cream, ls: 8, alpha: ny, shadow: 14 }); }
    const bb = band(t, tB + 0.6, cue(4, "dalam") - 0.1, 0.4); title(c, "MENGEMBANG", 420, bb, { px: 80, ls: 16 });
    // first minutes clock
    const mn = win(t, cue(4, "dalam") - 0.2, 0.4); if (mn > 0) { const m = clamp((t - cue(4, "dalam")) / 3); const s = Math.floor(m * 180); txt(c, `00:${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`, 540, 420, { px: 96, w: 700, fam: NUM, color: C.cream, alpha: mn, ls: 6, glow: "rgba(255,220,170,.6)", gb: 30 });
      txt(c, "MENIT-MENIT PERTAMA", 540, 480, { px: 32, w: 900, fam: "Inter", color: C.gold2, ls: 8, alpha: mn, shadow: 12 }); }
    // nuclei: H and He
    const nh = winb(t, cue(4, "hidrogen") - 0.15, 0.5), nhe = winb(t, cue(4, "helium") - 0.15, 0.5);
    const nuc = (x, y, parts, s, a) => { if (a <= 0) return; c.save(); c.translate(x, y); c.scale(a, a); glow(c, 0, 0, s * 3, 0.5, "white"); parts.forEach(([dx, dy, p]) => { const gr = c.createRadialGradient(dx - s * 0.3, dy - s * 0.3, 2, dx, dy, s); gr.addColorStop(0, p ? "#ffb08a" : "#d8e2ff"); gr.addColorStop(1, p ? "#c2452a" : "#5a6aa8"); c.fillStyle = gr; c.beginPath(); c.arc(dx, dy, s, 0, TAU); c.fill(); }); c.restore(); };
    const nd = Math.max(clamp(nh), clamp(nhe)); if (nd > 0) { c.save(); c.globalAlpha = nd * 0.6; c.fillStyle = "#03040a"; c.fillRect(0, 0, W, H); c.restore(); }
    nuc(330, 800, [[0, 0, 1]], 62, clamp(nh)); nuc(750, 800, [[-40, -22, 1], [36, -30, 0], [-30, 34, 0], [40, 28, 1]], 52, clamp(nhe));
    if (nh > 0) { txt(c, "H", 330, 990, { px: 96, w: 700, fam: NUM, color: C.gold2, alpha: clamp(nh), glow: "rgba(255,190,90,.8)", gb: 30 }); txt(c, "hidrogen · ±75%", 330, 1050, { px: 40, w: 500, fam: BODY, it: true, color: C.cream, alpha: clamp(nh), shadow: 12 }); }
    if (nhe > 0) { txt(c, "He", 750, 990, { px: 96, w: 700, fam: NUM, color: C.gold2, alpha: clamp(nhe), glow: "rgba(255,190,90,.8)", gb: 30 }); txt(c, "helium · ±25%", 750, 1050, { px: 40, w: 500, fam: BODY, it: true, color: C.cream, alpha: clamp(nhe), shadow: 12 }); }
  }

  // =====================================================================
  // SCENE 6 — QS Al-Anbiya 30: heavens and earth were joined, then parted
  // =====================================================================
  function orbHalf(c, x, y, r, top, t, a) { c.save(); c.beginPath(); if (top) c.arc(x, y, r, Math.PI, TAU); else c.arc(x, y, r, 0, Math.PI); c.closePath(); c.clip();
    const gr = c.createRadialGradient(x, y - r * 0.3, 10, x, y, r); if (top) { gr.addColorStop(0, "#9fb4ff"); gr.addColorStop(0.6, "#2a2f7a"); gr.addColorStop(1, "#0b0e2a"); } else { gr.addColorStop(0, "#ffcf8a"); gr.addColorStop(0.55, "#a5532a"); gr.addColorStop(1, "#2a140a"); }
    c.globalAlpha = a; c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.globalCompositeOperation = "lighter"; c.globalAlpha = a * 0.6; c.drawImage(top ? NEB_A : NEB_B, x - r * 1.2 + Math.sin(t * 0.2) * 20, y - r * 1.4, r * 2.4, r * 2.8);
    if (top) { c.globalAlpha = a; for (let k = 0; k < 60; k++) { const sx = x + (hash(k) - 0.5) * r * 1.8, sy = y - hash(k + 5) * r * 0.95; c.fillStyle = "#fff"; c.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k))); c.beginPath(); c.arc(sx, sy, 1 + hash(k + 2) * 2, 0, TAU); c.fill(); } }
    c.restore(); }
  function scene6(c, t, d) {
    space(c, t, { neb: NEB_A, nebA: 0.3, stars: 0.7 });
    const sp = eio((t - cue(5, "pisahkan") + 0.3) / 1.3), x = 540, y = 960, r = 250 + Math.sin(t * 1.3) * 6;
    const fused = win(t, cue(5, "menyatu") - 0.4, 0.6);
    glow(c, x, y, r * 2.2, 0.45 + 0.3 * fused, "clay"); glow(c, x, y, r * 1.6, 0.4, "blue");
    orbHalf(c, x, y - sp * 300, r, true, t, 1); orbHalf(c, x, y + sp * 260, r, false, t, 1);
    if (sp < 0.05) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5 * fused; c.strokeStyle = "#ffe2a6"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke(); c.restore(); }
    if (sp > 0) { rays(c, x, y, 1100, t, sp * (1 - sp * 0.4), 18); glow(c, x, y, 520 * sp, sp * 0.9, "white");
      c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = sp; const gr = c.createLinearGradient(0, y - 30, 0, y + 30); gr.addColorStop(0, "rgba(255,230,180,0)"); gr.addColorStop(0.5, "rgba(255,240,210,.9)"); gr.addColorStop(1, "rgba(255,230,180,0)"); c.fillStyle = gr; c.fillRect(0, y - 30 - sp * 20, W, 60 + sp * 40); c.restore();
      txt(c, "LANGIT", x, y - sp * 300 - r - 30, { px: 40, w: 900, fam: "Inter", color: C.blue, ls: 8, alpha: sp, shadow: 12 }); txt(c, "BUMI", x, y + sp * 260 + r + 70, { px: 40, w: 900, fam: "Inter", color: C.amber, ls: 8, alpha: sp, shadow: 12 }); }
    const ay = win(t, cue(5, "al-qur") - 0.3, 0.6);
    ayat(c, t, cue(5, "al-qur") - 0.3, ay * (1 - 0.6 * sp), ["أَنَّ السَّمَاوَاتِ وَالْأَرْضَ", "كَانَتَا رَتْقًا فَفَتَقْنَاهُمَا"], "“…bahwa langit dan bumi dahulu menyatu, lalu Kami pisahkan keduanya.”", "QS. AL-ANBIYA: 30", 360, { px: 70, tpx: 40 });
    const q = band(t, 0.1, cue(5, "al-qur") - 0.2, 0.3); title(c, "14 ABAD LALU", 420, q, { px: 70, ls: 12 });
  }

  // =====================================================================
  // SCENE 7 — star furnace: H → C, O, N … Fe; the star explodes and scatters the elements
  // =====================================================================
  function scene7(c, t, d) {
    space(c, t, { neb: NEB_B, nebA: 0.25, stars: 0.6 });
    const tX = cue(6, "meledak") - 0.1, boom = t > tX ? (t - tX) : -1;
    const camZ = lerp(4.6, 3.6, ss(t / 10)) + (boom > 0 ? eo(boom / 3) * 9 : 0);
    const body = boom > 0 ? Math.max(0, 1 - boom / 0.5) : 1;
    draw3D(c, { set: "star", t, cam: [0, 0.3, camZ], look: [0, boom > 0 ? 0 : -0.25, 0], fov: 44, hot: boom > 0 ? 1 : 0.15 * win(t, cue(6, "ditempa"), 2), scale: boom > 0 ? 1 + boom * 2 : 1, body, flash: boom > 0 ? Math.max(0, 1 - boom / 1.2) : 0, ej: boom > 0 ? eo(boom / 3.5) * 6 : 0, ejA: boom > 0 ? Math.min(1, boom * 3) * (1 - win(t, d - 0.6, 0.6) * 0.4) : 0, field: 0.6 });
    if (boom > 0) { const fl = Math.max(0, 1 - boom / 0.7); c.save(); c.globalAlpha = fl; c.fillStyle = "#fffaf0"; c.fillRect(0, 0, W, H); c.restore();
      for (let k = 0; k < 2; k++) { const u = (boom - k * 0.3) / 2.6; if (u > 0 && u < 1) { c.save(); c.globalAlpha = (1 - u) * 0.9; c.strokeStyle = "#ffd29a"; c.lineWidth = 14 * (1 - u) + 2; c.beginPath(); c.arc(540, 880, eo(u) * 1100, 0, TAU); c.stroke(); c.restore(); } } }
    const h1 = band(t, 0.1, cue(6, "bintang-bintang") - 0.1, 0.3);
    if (h1 > 0) { txt(c, "H", 540, 560, { px: 160, w: 700, fam: NUM, color: C.cream, alpha: h1, glow: "rgba(255,220,170,.7)", gb: 40 }); sub(c, "hidrogen saja belum cukup untuk hidup", 640, h1, { color: C.gold2 }); }
    title(c, "TUNGKU BINTANG", 400, band(t, cue(6, "bintang-bintang") - 0.1, cue(6, "di") - 0.1, 0.4), { px: 76, ls: 12 });
    // cutaway onion over the star centre (wedge), shells appear on their words
    const shells = [["H", "#ffcf8a", 0], ["He", "#ffb35a", 0], ["C", "#f2c46d", cue(6, "karbon")], ["O", "#9fd0ff", cue(6, "oksigen")], ["Si", "#c8a0ff", cue(6, "nitrogen")], ["Fe", "#ff7a4a", cue(6, "besi")]];
    const oA = band(t, cue(6, "di") - 0.2, tX, 0.3);
    if (oA > 0) { c.save(); c.globalAlpha = oA; const cx = 540, cy = 880, R = 420; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R + 4, -Math.PI * 0.5, Math.PI * 0.12); c.closePath(); c.clip();
      shells.forEach(([s, col, tw], k) => { const a = k < 2 ? 1 : win(t, tw - 0.15, 0.4); if (a <= 0) return; const rr = R * (1 - k * 0.15); const gr = c.createRadialGradient(cx, cy, rr * 0.6, cx, cy, rr); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(20,8,4,.9)");
        c.globalAlpha = oA * a; c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, rr, 0, TAU); c.fill(); c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 3; c.stroke(); });
      c.restore();
      shells.forEach(([s, col, tw], k) => { const a = (k < 2 ? win(t, cue(6, "di") + k * 0.2, 0.4) : win(t, tw - 0.15, 0.4)) * oA; const rr = 420 * (1 - k * 0.15) - 26, an = -Math.PI * 0.19;
        txt(c, s, 540 + Math.cos(an) * rr, 880 + Math.sin(an) * rr + 14, { px: 46 - k * 2, w: 700, fam: NUM, color: "#1a0d06", alpha: a }); }); }
    // element chips on the right of the screen, on their words
    const chips = [[6, "C", "KARBON", cue(6, "karbon")], [8, "O", "OKSIGEN", cue(6, "oksigen")], [7, "N", "NITROGEN", cue(6, "nitrogen")], [26, "Fe", "BESI", cue(6, "besi")]];
    chips.forEach(([n, s, nm, tw], k) => { const a = win(t, tw - 0.12, 0.35); if (a <= 0) return; let x = 160 + k * 253, y = 1220;
      if (boom > 0) { const an = -2.4 + k * 0.55, u = eo(boom / 2.5); x = lerp(x, 540 + Math.cos(an) * 700, u); y = lerp(y, 880 + Math.sin(an) * 900, u); }
      chip(c, x, y, 170, String(n), s, nm, a * (boom > 0 ? 1 - win(t, d - 1.2, 1) : 1)); });
    const sc = win(t, cue(6, "ditebar") - 0.3, 0.6); if (sc > 0) { title(c, "DITEBAR KE ANGKASA", 420, sc, { px: 62, ls: 8 }); sub(c, "bahan kehidupan", 490, sc, { color: C.gold2 }); }
  }

  // =====================================================================
  // SCENE 8 — dust of stars → molten Earth → oceans; QS Al-Anbiya 30 (cont.): from water every living thing
  // =====================================================================
  function scene8(c, t, d) {
    space(c, t, { neb: NEB_B, nebA: 0.2 + 0.2 * (1 - win(t, 6, 2)), stars: 0.8 });
    const grow = eo((t - 0.6) / 3.6), cool = ss((t - cue(7, "empat")) / 2.6), ocean = ss((t - cue(7, "air") + 0.3) / 1.6);
    const camZ = lerp(9, 5.6, eio(t / 7)), lookY = lerp(0, 0.75, win(t, cue(7, "dan") - 0.6, 1.5));
    draw3D(c, { set: "earth", t: t + 3, cam: [0, 0.6, camZ], look: [0, lookY, 0], fov: 40, cool, ocean, body: Math.max(0.02, grow), disk: 1 - win(t, 3.4, 1.4), diskIn: eo((t - 0.2) / 3.6), atmo: ocean, atmoCol: ocean > 0.3 ? "#5fa8ff" : "#ff9a5a", field: 0.8 });
    const dst = band(t, 0.1, cue(7, "terbentuk") - 0.1, 0.3); title(c, "DEBU BINTANG", 400, dst, { px: 70, ls: 12 });
    const ag = band(t, cue(7, "empat") - 0.2, cue(7, "dan") - 0.3, 0.35); if (ag > 0) { bigNum(c, "4,5", 540, 520, 200, ag); txt(c, "MILIAR TAHUN LALU · BUMI", 540, 600, { px: 38, w: 900, fam: "Inter", color: C.cream, ls: 6, alpha: ag, shadow: 14 }); }
    const oc = band(t, cue(7, "air") - 0.2, cue(7, "dan") - 0.2, 0.3); if (oc > 0) { sub(c, "air memenuhi lautnya", 680, oc, { px: 50, color: "#bfe3ff" }); }
    const ay = win(t, cue(7, "dan") - 0.1, 0.5);
    ayat(c, t, cue(7, "dan") - 0.1, ay, ["وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ"], "“Dan Kami jadikan dari air segala sesuatu yang hidup.”", "QS. AL-ANBIYA: 30 (LANJUTAN)", 400, { px: 66, tpx: 42 });
  }

  // =====================================================================
  // SCENE 9 — deep-sea hydrothermal vent: LUCA's home (hot water, rock fissures, iron, sulfur, hydrogen)
  // =====================================================================
  function scene9(c, t, d) {
    const dv = eo(t / 2.2);   // descent
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, lerp(0, 1, 1 - dv) > 0.5 ? "#0d4a78" : "#062238"); gr.addColorStop(0.5, "#03121f"); gr.addColorStop(1, "#010508"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(NEB_C, -100, -200 + dv * 200, 1280, 2300); c.restore();
    rays(c, 540, -300 - dv * 400, 1500, t, 0.9 * (1 - dv * 0.6), 12, "140,200,255");
    motes(c, t, 7, 120, 0.6, "200,230,255", [0, 0, W, H], -30 - (1 - dv) * 200);   // marine snow, rushing up during the descent
    const fy = lerp(1900, 1140, dv);   // seafloor top
    c.save(); c.translate(0, fy - 1140);
    // rocks and chimneys
    c.fillStyle = "#07090c"; c.beginPath(); c.moveTo(0, 1180); for (let x = 0; x <= W; x += 40) c.lineTo(x, 1180 + Math.sin(x * 0.02) * 30 + hash(x) * 20); c.lineTo(W, H + 400); c.lineTo(0, H + 400); c.closePath(); c.fill();
    const chim = [[330, 1180, 70, 470], [720, 1190, 56, 380], [900, 1200, 40, 230]];
    chim.forEach(([x, y, w, h], k) => { c.fillStyle = "#0b0c10"; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.6, y - h * 0.5, x - w * 0.35, y - h); c.lineTo(x + w * 0.35, y - h); c.quadraticCurveTo(x + w * 0.6, y - h * 0.5, x + w, y); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,140,60,.35)"; c.lineWidth = 3; c.stroke(); glow(c, x, y - h, 90, 0.6, "red");
      // plume: soft dark-and-amber puffs rising with turbulence
      for (let p = 0; p < 26; p++) { const ph = ((t * 0.35 + p / 26 + k * 0.3) % 1); const py = y - h - ph * 620, px = x + Math.sin(ph * 6 + t + p) * (20 + ph * 70); const s = 18 + ph * 90;
        c.save(); c.globalAlpha = (1 - ph) * 0.55; const g2 = c.createRadialGradient(px, py, 0, px, py, s); g2.addColorStop(0, ph < 0.25 ? "rgba(255,150,70,.8)" : "rgba(40,50,60,.8)"); g2.addColorStop(1, "rgba(20,25,30,0)"); c.fillStyle = g2; c.beginPath(); c.arc(px, py, s, 0, TAU); c.fill(); c.restore(); } });
    // fissures glowing
    const fs = win(t, cue(8, "celah") - 0.2, 0.6); if (fs > 0) { c.save(); c.strokeStyle = `rgba(255,150,70,${0.8 * fs})`; c.lineWidth = 4; c.shadowColor = "rgba(255,120,40,.9)"; c.shadowBlur = 20;
      [[120, 1220, 280, 1300, 260, 1400], [520, 1215, 610, 1320, 560, 1420], [800, 1230, 940, 1310, 1000, 1420]].forEach(([a1, b1, a2, b2, a3, b3]) => { c.beginPath(); c.moveTo(a1, b1); c.lineTo(lerp(a1, a2, fs), lerp(b1, b2, fs)); if (fs > 0.5) c.lineTo(lerp(a2, a3, (fs - 0.5) * 2), lerp(b2, b3, (fs - 0.5) * 2)); c.stroke(); }); c.restore(); }
    // LUCA near the vent
    const lu = win(t, cue(8, "luca") - 0.2, 0.6); if (lu > 0) { const lx = 470 + Math.sin(t * 0.8) * 20, ly = 1020 + Math.cos(t * 0.6) * 14; glow(c, lx, ly, 120, lu * 0.8, "teal"); c.save(); c.globalAlpha = lu; c.fillStyle = "#bff5ea"; c.beginPath(); c.ellipse(lx, ly, 20, 12, 0.2, 0, TAU); c.fill(); c.restore();
      label(c, lx, ly, 200, 900, "LUCA", "di rumahnya", lu * (1 - win(t, cue(8, "kaya") - 0.3, 0.4))); }
    c.restore();
    title(c, "RUMAH LUCA", 400, band(t, cue(8, "rumahnya") - 0.2, cue(8, "kaya") - 0.2, 0.4), { px: 76, ls: 12 });
    sub(c, "air panas di dasar laut purba", 470, band(t, cue(8, "air") - 0.1, cue(8, "kaya") - 0.2, 0.35), { color: "#bfe3ff" });
    sub(c, "mengalir dari celah batuan", 530, band(t, cue(8, "mengalir") - 0.1, cue(8, "kaya") - 0.2, 0.35), { color: C.gold2 });
    const ch = [[26, "Fe", "BESI", cue(8, "besi")], [16, "S", "BELERANG", cue(8, "belerang")], [1, "H₂", "HIDROGEN", cue(8, "hidrogen")]];
    ch.forEach(([n, s, nm, tw], k) => chip(c, 230 + k * 310, 560, 180, String(n), s, nm, win(t, tw - 0.15, 0.35), k === 2 ? C.teal : C.gold));
    if (t > cue(8, "hidrogen") - 0.2) for (let k = 0; k < 18; k++) { const ph = ((t * 0.5 + hash(k)) % 1); const x = 300 + hash(k + 3) * 520, y = 1150 - ph * 500; c.save(); c.globalAlpha = (1 - ph) * 0.8; c.strokeStyle = "#cfeffa"; c.lineWidth = 2; c.beginPath(); c.arc(x + Math.sin(ph * 8 + k) * 10, y, 4 + hash(k) * 6, 0, TAU); c.stroke(); c.restore(); }
  }

  // =====================================================================
  // SCENE 10 — clay (montmorillonite) as the first template: beads link into an RNA chain, up to 55 units in the lab
  // =====================================================================
  const BEADC = ["#f2c46d", "#6fd3c8", "#e9765b", "#9fb4ff"];
  function sheet(c, cx, cy, w, h, sk, t, a, hl = 0) {   // a clay layer in perspective with a hex lattice
    c.save(); c.globalAlpha *= a; const p = [[cx - w / 2 + sk, cy - h / 2], [cx + w / 2 + sk, cy - h / 2], [cx + w / 2 - sk, cy + h / 2], [cx - w / 2 - sk, cy + h / 2]];
    c.beginPath(); p.forEach((q, k) => k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
    const gr = c.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gr.addColorStop(0, "rgba(214,160,110,.85)"); gr.addColorStop(1, "rgba(120,70,40,.85)"); c.fillStyle = gr; c.fill();
    c.save(); c.clip(); c.strokeStyle = `rgba(255,230,190,${0.18 + 0.4 * hl})`; c.lineWidth = 1.5; for (let i = -12; i < 14; i++) for (let j = -2; j < 3; j++) { const x = cx + i * 46 + (j % 2) * 23 - sk * j / 2.5, y = cy + j * h / 5; c.beginPath(); for (let v = 0; v < 6; v++) { const an = v / 6 * TAU; c.lineTo(x + Math.cos(an) * 20, y + Math.sin(an) * 20 * h / 260); } c.closePath(); c.stroke(); } c.restore();
    c.strokeStyle = "rgba(255,220,170,.6)"; c.lineWidth = 2; c.stroke(); c.restore(); }
  function scene10(c, t, d) {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#1a0f0a"); gr.addColorStop(0.6, "#2a170e"); gr.addColorStop(1, "#0a0605"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.35; c.drawImage(NEB_B, -100, -100, 1280, 2200); c.restore();
    motes(c, t, 19, 70, 0.4, "255,210,160", [0, 0, W, H], -8);
    const par = Math.sin(t * 0.25) * 30, hl = win(t, cue(9, "cetakan") - 0.1, 0.5);
    for (let k = 3; k >= 0; k--) sheet(c, 540 + par * (k - 1.5) * 0.3, 760 + k * 130, 980 - k * 40, 230, 90 - k * 8, t, wino(t, 0.1 + k * 0.15, 0.6) * (k === 1 ? 1 : 0.8), k === 1 ? hl : 0);
    // beads docking on the sheet and linking into a chain
    const top = 890; const N = 55, link = clamp((t - cue(9, "merangkai") + 0.2) / (cue(9, "kehidupan") - cue(9, "merangkai") + 1.2)) * 0.14 + clamp((t - cue(9, "merangkai", 1) + 0.3) / (cue(9, "rantai", 1) - cue(9, "merangkai", 1) + 0.9)) * 0.86;
    const pos = (k) => { const u = k / (N - 1); return [150 + u * 780 + Math.sin(u * 9) * 10, top + Math.sin(u * 7 + 1) * 40 - u * 30]; };
    const nOn = Math.floor(link * N);
    if (link > 0) { c.save(); c.strokeStyle = "rgba(255,236,200,.85)"; c.lineWidth = 4; c.beginPath(); for (let k = 0; k < Math.max(1, nOn); k++) { const [x, y] = pos(k); k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      for (let k = 0; k < nOn; k++) { const [x, y] = pos(k); c.fillStyle = BEADC[Math.floor(hash(k) * 4)]; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); } c.restore();
      if (nOn < N) { const [x, y] = pos(nOn); for (let s = 0; s < 3; s++) { const ph = ((t * 1.2 + s / 3) % 1); c.save(); c.globalAlpha = ph; c.fillStyle = BEADC[(nOn + s) % 4]; c.beginPath(); c.arc(lerp(x + 120 - s * 40, x, ph), lerp(y - 220 - s * 60, y, ph), 10, 0, TAU); c.fill(); c.restore(); } glow(c, x, y, 60, 0.8); } }
    else { for (let s = 0; s < 14; s++) { const ph = ((t * 0.4 + hash(s)) % 1); c.save(); c.globalAlpha = 0.8 * Math.sin(ph * Math.PI); c.fillStyle = BEADC[s % 4]; c.beginPath(); c.arc(150 + hash(s + 2) * 780, 400 + ph * 480, 9, 0, TAU); c.fill(); c.restore(); } }
    const hy = band(t, 0.1, cue(9, "butiran") - 0.1, 0.3); if (hy > 0) { title(c, "HIPOTESIS", 420, hy, { px: 70, ls: 16, color: C.cream }); sub(c, "sebelum ada sel…", 490, hy, { color: C.gold2 }); }
    const lp = band(t, cue(9, "butiran") - 0.2, cue(9, "ini") - 0.1, 0.35); if (lp > 0) { title(c, "TANAH LIAT", 400, lp, { px: 80, ls: 12 }); sub(c, "lempung montmorillonit · cetakan pertama", 470, lp * win(t, cue(9, "cetakan") - 0.2, 0.4), { px: 42, color: C.gold2 }); }
    const hp = band(t, cue(9, "ini") - 0.2, cue(9, "laboratorium") - 0.1, 0.3); if (hp > 0) { c.save(); c.globalAlpha = hp; c.translate(540, 420); c.rotate(-0.06); c.strokeStyle = C.gold; c.lineWidth = 5; c.beginPath(); c.roundRect(-230, -60, 460, 110, 12); c.stroke(); txt(c, "MASIH HIPOTESIS", 0, 16, { px: 52, w: 900, fam: "Inter", color: C.gold2, ls: 5 }); c.restore(); }
    const lb = win(t, cue(9, "laboratorium") - 0.2, 0.4); if (lb > 0) { c.save(); c.globalAlpha = lb; c.fillStyle = C.teal; c.strokeStyle = C.teal; ICON.flask(c, 200, 470, 150); c.restore(); txt(c, "DI LABORATORIUM", 600, 460, { px: 48, w: 900, fam: "Inter", color: C.cream, ls: 4, alpha: lb, shadow: 12 }); txt(c, "Ferris dkk., Nature 1996", 600, 515, { px: 38, w: 500, fam: BODY, it: true, color: C.gold2, alpha: lb, shadow: 12 }); }
    const ct = win(t, cue(9, "rantai") - 0.3, 0.4); if (ct > 0) { bigNum(c, String(Math.max(1, nOn)), 540, 1230, 150, ct); txt(c, "MATA RANTAI RNA", 540, 1290, { px: 34, w: 900, fam: "Inter", color: C.cream, ls: 6, alpha: ct, shadow: 12 }); }
  }

  // =====================================================================
  // SCENE 11 — QS Al-Hijr 26: man from dry ringing clay, from black moulded mud (abstract mound, no figure)
  // =====================================================================
  function mound(c, t, dry, lit) {   // a heap of black mud, shaped; dries and cracks
    const cx = 540, by = 1220; c.save();
    const path = new Path2D(); path.moveTo(cx - 400, by); path.bezierCurveTo(cx - 320, by - 120, cx - 220, by - 330, cx - 40, by - 360); path.bezierCurveTo(cx + 120, by - 380, cx + 260, by - 260, cx + 330, by - 120); path.quadraticCurveTo(cx + 380, by - 30, cx + 420, by); path.closePath();
    const col = (k) => { const a = [[22, 16, 14], [120, 88, 62]], b = a[0].map((v, i) => Math.round(lerp(v, a[1][i], dry * k))); return `rgb(${b})`; };
    const gr = c.createLinearGradient(0, by - 380, 0, by); gr.addColorStop(0, col(1)); gr.addColorStop(1, col(0.6)); c.fillStyle = gr; c.fill(path);
    c.save(); c.clip(path); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.5; c.fillStyle = SOILPAT; c.fillRect(0, by - 420, W, 440); c.restore();
    // wet sheen (fades as it dries) and gold rim light
    c.save(); c.clip(path); c.globalCompositeOperation = "lighter"; c.globalAlpha = (1 - dry) * 0.35; for (let k = 0; k < 10; k++) { const x = cx - 260 + k * 60 + Math.sin(t + k) * 8; c.fillStyle = "rgba(200,210,230,.5)"; c.beginPath(); c.ellipse(x, by - 250 + hash(k) * 160, 26, 6, -0.3, 0, TAU); c.fill(); } c.restore();
    c.save(); c.strokeStyle = `rgba(255,205,130,${0.4 + 0.5 * lit})`; c.lineWidth = 5; c.shadowColor = "rgba(255,190,90,.9)"; c.shadowBlur = 30; c.stroke(path); c.restore();
    // cracks
    if (dry > 0) { c.save(); c.clip(path); c.strokeStyle = `rgba(10,6,4,${0.85 * dry})`; c.lineWidth = 3; const r = mul(66);
      for (let k = 0; k < 14; k++) { let x = cx - 300 + r() * 600, y = by - 40 - r() * 300; c.beginPath(); c.moveTo(x, y); const n = Math.floor(2 + dry * 6); for (let s = 0; s < n; s++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); } c.restore(); }
    c.restore(); }
  function scene11(c, t, d) {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#0b0806"); gr.addColorStop(0.55, "#1d120c"); gr.addColorStop(1, "#060403"); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    rays(c, 540, -200, 1700, t, 0.8, 14); glow(c, 540, 300, 700, 0.25);
    const dry = ss((t - cue(10, "kering") + 0.8) / 1.6), lit = win(t, cue(10, "allah") - 0.2, 1);
    motes(c, t, 23, 60, 0.5, "255,210,150", [0, 300, W, 1000], -10);
    // three ingredients merge into the mound
    const ing = band(t, 0.05, cue(10, "tentang") + 0.2, 0.3), mg = win(t, cue(10, "tanah") + 0.2, 0.9);
    const ings = [["drop", "AIR", "#9fd0ff", 0], ["crystal", "MINERAL", C.gold2, cue(10, "mineral")], ["heap", "TANAH", "#c88a5a", cue(10, "tanah")]];
    ings.forEach(([ic, nm, col, tw], k) => { const a = win(t, tw - 0.1, 0.35) * ing; if (a <= 0) return; const x = lerp(220 + k * 320, 540, ei(mg)), y = lerp(640, 1000, ei(mg)); c.save(); c.globalAlpha = a; glow(c, x, y, 120, 0.5); c.fillStyle = col; ICON[ic](c, x, y, 130 * (1 - mg * 0.6)); c.restore();
      txt(c, nm, x, y + 120, { px: 34, w: 900, fam: "Inter", color: C.cream, ls: 5, alpha: a * (1 - mg), shadow: 12 }); });
    mound(c, t, dry, lit); c.globalAlpha = 1;
    const ay = win(t, cue(10, "allah") - 0.2, 0.5);
    ayat(c, t, cue(10, "allah") - 0.2, ay, ["وَلَقَدْ خَلَقْنَا الْإِنسَانَ مِن صَلْصَالٍ", "مِّنْ حَمَإٍ مَّسْنُونٍ"], "“Sungguh, Kami telah menciptakan manusia dari tanah liat kering, dari lumpur hitam yang diberi bentuk.”", "QS. AL-HIJR: 26", 380, { px: 64, tpx: 40 });
    const tm = band(t, cue(10, "tentang") - 0.2, cue(10, "allah") - 0.2, 0.3); title(c, "MANUSIA PERTAMA", 440, tm, { px: 70, ls: 10 });
    if (dry > 0.2) { label(c, 640, 1000, 860, 1180, "SHALSHĀL", "tanah liat kering", dry * band(t, cue(10, "kering") - 0.2, d, 0.4), { px: 34, spx: 32 }); }
    if (t > cue(10, "lumpur") - 0.2) label(c, 420, 1000, 180, 1180, "ḤAMA' MASNŪN", "lumpur hitam berbentuk", win(t, cue(10, "lumpur") - 0.2, 0.5), { px: 30, spx: 32 });
  }

  // =====================================================================
  // SCENE 12 — the hadith: a handful of soil from all the earth; red, white, black and between
  // =====================================================================
  function scene12(c, t, d) {
    space(c, t, { neb: NEB_B, nebA: 0.25, stars: 0.8 });
    const st = clamp((t - cue(11, "dari") + 0.2) / (cue(11, "bumi") - cue(11, "dari") + 1.4));
    draw3D(c, { set: "earth", t: t + 40, cam: [0, -0.2, 4.4], look: [0, 0.75, 0], fov: 40, cool: 1, ocean: 1, soil: 1, body: 1, atmo: 1, stream: st, streamA: win(t, cue(11, "segenggam") - 0.4, 0.4) * (1 - win(t, cue(11, "maka") + 0.4, 0.8)), rot: 1.2, field: 0.8 });
    // the gathered handful (screen position of the stream's target)
    const hd = win(t, cue(11, "bumi") - 0.3, 0.8); if (hd > 0) { const x = 540, y = 760; glow(c, x, y, 180 + 20 * Math.sin(t * 3), hd * 0.9, "clay"); glow(c, x, y, 70, hd, "white"); }
    txt(c, "SABDA RASULULLAH ﷺ", 540, 340, { px: 30, w: 800, fam: "Inter", color: C.gold, ls: 7, alpha: win(t, 0.05, 0.4) * (1 - win(t, cue(11, "maka") - 0.2, 0.4)), shadow: 12 });
    const q1 = win(t, cue(11, "allah") - 0.2, 0.6) * (1 - win(t, cue(11, "maka") - 0.2, 0.4));
    para(c, "“Allah menciptakan Adam dari segenggam tanah yang diambil dari seluruh bumi.”", 540, 420, 900, { px: 54, w: 500, fam: BODY, it: true, color: C.cream, alpha: q1, shadow: 20, lh: 62 });
    // descendants by their soil: four swatches
    const sw = win(t, cue(11, "maka") - 0.2, 0.5);
    if (sw > 0) { para(c, "“…maka anak Adam datang sesuai tanahnya.”", 540, 420, 900, { px: 54, w: 500, fam: BODY, it: true, color: C.cream, alpha: sw, shadow: 20, lh: 62 });
      const sws = [["MERAH", "#a3482a", cue(11, "merah")], ["PUTIH", "#e8dcc6", cue(11, "putih")], ["HITAM", "#1d1410", cue(11, "hitam")], ["DI ANTARANYA", null, cue(11, "antaranya") - 0.25]];
      sws.forEach(([nm, col, tw], k) => { const a = winb(t, tw - 0.12, 0.45); if (a <= 0) return; const x = 175 + k * 243, y = 1120; c.save(); c.translate(x, y); c.scale(clamp(a, 0, 1.2), clamp(a, 0, 1.2));
        glow(c, 0, 0, 140, 0.35, "clay"); c.beginPath(); c.arc(0, 0, 84, 0, TAU);
        if (col) { c.fillStyle = col; c.fill(); } else { const g2 = c.createLinearGradient(-84, 0, 84, 0); g2.addColorStop(0, "#a3482a"); g2.addColorStop(0.4, "#c9a27a"); g2.addColorStop(0.7, "#6b4a32"); g2.addColorStop(1, "#1d1410"); c.fillStyle = g2; c.fill(); }
        c.save(); c.clip(); c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.6; c.fillStyle = SOILPAT; c.fillRect(-90, -90, 180, 180); c.restore();
        c.strokeStyle = C.gold; c.lineWidth = 3; c.stroke(); c.restore(); txt(c, nm, x, y + 130, { px: k === 3 ? 24 : 30, w: 900, fam: "Inter", color: C.cream, ls: 3, alpha: clamp(a), shadow: 12 }); }); }
    txt(c, "HR. ABU DAWUD 4693 · TIRMIDZI 2955 · SAHIH", 540, 1290, { px: 26, w: 800, fam: "Inter", color: C.gold, ls: 4, alpha: win(t, cue(11, "seluruh") - 0.2, 0.5), shadow: 10 });
  }

  // =====================================================================
  // SCENE 13 — the line: science draws descent to LUCA; Adam created directly; one code = one Creator, one material
  // =====================================================================
  function scene13(c, t, d) {
    space(c, t, { neb: NEB_A, nebA: 0.3, stars: 0.6 });
    const tB = cue(12, "tapi"), tC = cue(12, "kode"), tD = cue(12, "dengan", 1);
    const shift = eio((t - tB + 0.2) / 1.2);   // tree slides left
    const tA = 1 - win(t, tC - 0.4, 0.5);
    if (tA > 0) { c.save(); c.globalAlpha = tA; c.translate(-shift * 250, 80 * shift); const s = 1 - shift * 0.35; c.translate(540, 1240); c.scale(s, s); c.translate(-540, -1240);
      drawTree(c, t, { a: 1 - shift * 0.45, flowDown: clamp((t - cue(12, "sains") + 0.2) / 2.2), root: 0.4 + 0.6 * win(t, cue(12, "luca") - 0.3, 0.5) });
      if (t > cue(12, "luca") - 0.3) txt(c, "LUCA", 540, 1330, { px: 56, w: 600, fam: SERIF, color: C.teal, ls: 10, alpha: win(t, cue(12, "luca") - 0.3, 0.4), glow: "rgba(120,230,215,.7)", gb: 24 });
      c.restore();
      title(c, "MENURUT SAINS", 380, band(t, cue(12, "sains") - 0.3, tB, 0.3), { px: 60, ls: 10 }); sub(c, "garis keturunan semua makhluk → LUCA", 450, band(t, cue(12, "menarik") - 0.2, tB, 0.3), { px: 44, color: C.gold2 });
      // Adam: a separate mound under a column of light — no figure, no line to the tree
      const ad = win(t, tB + 0.6, 0.8);
      if (ad > 0) { const x = 800, y = 1150; c.save(); c.globalAlpha = ad; c.globalCompositeOperation = "lighter"; const g2 = c.createLinearGradient(x - 90, 0, x + 90, 0); g2.addColorStop(0, "rgba(255,226,170,0)"); g2.addColorStop(0.5, "rgba(255,236,200,.5)"); g2.addColorStop(1, "rgba(255,226,170,0)"); c.fillStyle = g2; c.fillRect(x - 90, 280, 180, y - 280); c.restore();
        glow(c, x, y - 30, 200, ad * 0.8); c.save(); c.globalAlpha = ad; c.fillStyle = "#3a2618"; c.beginPath(); c.moveTo(x - 140, y + 20); c.quadraticCurveTo(x - 90, y - 90, x, y - 100); c.quadraticCurveTo(x + 90, y - 90, x + 140, y + 20); c.closePath(); c.fill(); c.strokeStyle = C.gold2; c.lineWidth = 4; c.stroke(); c.restore();
        txt(c, "ADAM", x, y + 90, { px: 56, w: 600, fam: SERIF, color: C.gold2, ls: 10, alpha: ad, glow: "rgba(255,200,110,.7)", gb: 24 }); txt(c, "diciptakan langsung", x, y + 140, { px: 40, w: 500, fam: BODY, it: true, color: C.cream, alpha: ad, shadow: 12 });
        const hn = win(t, cue(12, "kedua") - 0.3, 0.5); arabic(c, "لِمَا خَلَقْتُ بِيَدَيَّ", x - 40, 620, 64, hn * ad); txt(c, "QS. SHAD: 75 · ALI ‘IMRAN: 59", x - 40, 690, { px: 24, w: 800, fam: "Inter", color: C.gold, ls: 3, alpha: hn * ad, shadow: 10 });
        // no line of descent: dashed attempt that breaks
        const nb = win(t, cue(12, "bukan") - 0.2, 0.5); if (nb > 0) { c.save(); c.globalAlpha = ad * nb; c.strokeStyle = "rgba(246,239,226,.6)"; c.lineWidth = 3; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(380, 1190); c.lineTo(560, 1170); c.moveTo(640, 1160); c.lineTo(660, 1158); c.stroke(); c.setLineDash([]);
          c.strokeStyle = "#ff8a6a"; c.lineWidth = 7; c.beginPath(); c.moveTo(580, 1140); c.lineTo(630, 1195); c.moveTo(630, 1140); c.lineTo(580, 1195); c.stroke(); c.restore(); txt(c, "bukan keturunan", 540, 1105, { px: 36, w: 500, fam: BODY, it: true, color: "#ffb39c", alpha: ad * nb, shadow: 12 }); } }
      title(c, "BAGI KITA", 400, band(t, tB, cue(12, "kedua") - 0.3, 0.3), { px: 60, ls: 10 }); }
    // one code → one Creator
    const cd = band(t, tC - 0.3, tD - 0.1, 0.4);
    if (cd > 0) { c.save(); c.globalAlpha = cd;
      [["human", "TUBUH KITA", 720], ["bact", "BAKTERI", 920]].forEach(([ic, nm, y]) => { c.fillStyle = "rgba(8,10,26,.72)"; c.strokeStyle = "rgba(242,196,109,.45)"; c.lineWidth = 2; c.beginPath(); c.roundRect(70, y - 80, 940, 150, 22); c.fill(); c.stroke();
        c.fillStyle = C.gold2; ICON[ic](c, 160, y - 4, 70, t); txt(c, nm, 160, y + 56, { px: 20, w: 900, fam: "Inter", color: C.cream, ls: 2 }); codeStrip(c, 620, y + 16, SEQ, 5, 1, { cw: 56 }); });
      const k1 = win(t, cue(12, "keturunan", 2) - 0.2, 0.4), k2 = win(t, cue(12, "pencipta") - 0.3, 0.5);
      txt(c, "SATU KETURUNAN", 540, 470, { px: 70, w: 600, fam: SERIF, color: C.cream, ls: 6, alpha: k1 * (1 - 0.6 * k2), shadow: 20 });
      if (k1 > 0) { c.save(); c.strokeStyle = "#ff8a6a"; c.lineWidth = 8; c.beginPath(); c.moveTo(190, 448); c.lineTo(190 + 700 * win(t, cue(12, "tapi", 1) - 0.4, 0.4), 448); c.stroke(); c.restore(); }
      if (k2 > 0) { rays(c, 540, 1110, 900, t, k2 * 0.7, 14); title(c, "SATU PENCIPTA", 1160, k2, { px: 84, ls: 10 }); }
      c.restore(); }
    // same material: water + soil
    const mt = win(t, tD - 0.2, 0.5);
    if (mt > 0) { c.save(); c.globalAlpha = mt; const j = eio((t - cue(12, "tanah") + 0.2) / 0.9);
      glow(c, lerp(330, 540, j), 860, 160, 0.5, "blue"); glow(c, lerp(750, 540, j), 860, 160, 0.5, "clay");
      c.fillStyle = "#9fd0ff"; ICON.drop(c, lerp(330, 470, j), 860, 180); c.fillStyle = "#b27a4e"; ICON.heap(c, lerp(750, 610, j), 880, 200);
      txt(c, "+", 540, 900, { px: 120, w: 700, fam: NUM, color: C.gold2, alpha: 1 - j });
      if (j > 0) glow(c, 540, 860, 300 * j, j * 0.8, "white");
      title(c, "BAHAN YANG SAMA", 420, 1, { px: 66, ls: 8 }); sub(c, "air dan tanah bumi", 490, win(t, cue(12, "air") - 0.1, 0.4), { px: 50, color: C.gold2 }); c.restore(); }
  }

  // =====================================================================
  // SCENE 14 — O, C, Ca, Fe in your body were forged in stars, became soil; only man is given ruh and honoured
  // =====================================================================
  function bodyPath(x, y, s) { const p = new Path2D(); const u = (a, b) => [x + a * s, y + b * s];
    p.arc(...u(0, -2.6), 0.42 * s, 0, TAU); const q = new Path2D(); q.moveTo(...u(-0.62, -2.0)); q.quadraticCurveTo(...u(0, -2.2), ...u(0.62, -2.0)); q.quadraticCurveTo(...u(0.86, -1.9), ...u(0.92, -1.2)); q.lineTo(...u(1.02, -0.1)); q.lineTo(...u(0.82, -0.1)); q.lineTo(...u(0.68, -1.1));
    q.lineTo(...u(0.58, 0.0)); q.lineTo(...u(0.5, 1.6)); q.lineTo(...u(0.14, 1.6)); q.lineTo(...u(0.04, 0.2)); q.lineTo(...u(-0.04, 0.2)); q.lineTo(...u(-0.14, 1.6)); q.lineTo(...u(-0.5, 1.6)); q.lineTo(...u(-0.58, 0.0)); q.lineTo(...u(-0.68, -1.1)); q.lineTo(...u(-0.82, -0.1)); q.lineTo(...u(-1.02, -0.1)); q.lineTo(...u(-0.92, -1.2)); q.quadraticCurveTo(...u(-0.86, -1.9), ...u(-0.62, -2.0)); q.closePath(); p.addPath(q); return p; }
  function scene14(c, t, d) {
    space(c, t, { neb: NEB_A, nebA: 0.3, stars: 0.9 });
    const gy = 1230, bx = 540, S = 175, by = 1230 - 1.6 * S, B = bodyPath(bx, by, S);
    const ruh = win(t, cue(13, "ditiupkan") - 0.3, 1.0);
    ground(c, t, gy, 1, { lit: 0.3 + 0.7 * win(t, cue(13, "tanah") - 0.3, 0.6) });
    // silhouette filled with a starfield (made of star stuff), rim light
    c.save(); c.fillStyle = "#05060f"; c.fill(B); c.clip(B); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.9; c.drawImage(STARS, -200, -300 + Math.sin(t * 0.2) * 30, W + 400, H + 600); c.globalAlpha = 0.5 + ruh * 0.5; c.drawImage(NEB_B, 200, 300, 680, 1300); c.restore();
    c.save(); c.strokeStyle = `rgba(255,214,150,${0.55 + 0.45 * ruh})`; c.lineWidth = 4; c.shadowColor = "rgba(255,190,90,.9)"; c.shadowBlur = 20 + 40 * ruh; c.stroke(B); c.restore();
    // element symbols inside the body
    const els = [["O", "65%", cue(13, "oksigen"), [0, -1.6]], ["C", "18%", cue(13, "karbon"), [-0.3, -0.45]], ["Ca", "1,5%", cue(13, "kalsium"), [0.22, 0.75]], ["Fe", "jejak", cue(13, "besi"), [0.34, -0.95]]];
    const sink = eio((t - cue(13, "lalu") + 0.1) / 1.4), back = win(t, cue(13, "dari") - 0.2, 0.6);
    els.forEach(([s, pc, tw, [ux, uy]], k) => { const a = winb(t, tw - 0.1, 0.4); if (a <= 0) return; let x = bx + ux * S, y = by + uy * S; const tx = 230 + k * 210, ty = gy + 40; x = lerp(x, tx, sink * (1 - back)); y = lerp(y, ty, sink * (1 - back));
      glow(c, x, y, 80, 0.6 * clamp(a)); txt(c, s, x, y + 22, { px: 72, w: 700, fam: NUM, color: C.gold2, alpha: clamp(a), glow: "rgba(255,190,90,.9)", gb: 24 }); txt(c, pc, x, y + 66, { px: 30, w: 600, fam: "Inter", color: C.cream, alpha: clamp(a) * (1 - sink), shadow: 10 }); });
    // threads from stars to the symbols ("ditempa di bintang")
    const th = band(t, cue(13, "ditempa") - 0.3, cue(13, "lalu") + 0.2, 0.3);
    if (th > 0) { const stars = [[120, 560], [250, 420], [830, 420], [960, 560]]; els.forEach(([s, pc, tw, [ux, uy]], k) => { const [sx, sy] = stars[k]; glow(c, sx, sy, 70, th, "white"); c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = th * 0.7; c.strokeStyle = "#ffe2a6"; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(bx + ux * S, by + uy * S); c.stroke(); c.restore(); });
      title(c, "DITEMPA DI BINTANG", 350, th, { px: 52, ls: 6 }); }
    const tn = band(t, cue(13, "menjadi") - 0.2, cue(13, "dari") - 0.1, 0.3); if (tn > 0) { title(c, "MENJADI TANAH", 340, tn, { px: 66, ls: 8 }); sub(c, "yang kamu injak", 405, tn, { color: C.gold2 }); }
    // sapling and bacteria from the same soil
    const tr = win(t, cue(13, "tumbuh") - 0.2, 1.2); if (tr > 0) { c.save(); c.translate(190, gy); c.strokeStyle = "#cfe8a0"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -220 * tr); c.stroke(); for (let k = 0; k < 4; k++) { const ly = -60 - k * 45; if (tr * 220 < -ly) break; c.fillStyle = "#9fd27a"; c.beginPath(); c.ellipse(k % 2 ? 26 : -26, ly * tr, 30 * tr, 12 * tr, k % 2 ? -0.5 : 0.5, 0, TAU); c.fill(); } c.restore(); txt(c, "pohon", 190, gy + 70, { px: 36, w: 500, fam: BODY, it: true, color: C.cream, alpha: tr, shadow: 10 }); }
    const ba = win(t, cue(13, "bakteri") - 0.2, 0.5); if (ba > 0) { for (let k = 0; k < 6; k++) { const x = 820 + hash(k) * 160, y = gy + 40 + hash(k + 3) * 80; glow(c, x, y, 40, ba * 0.7, "teal"); c.save(); c.globalAlpha = ba; c.fillStyle = "#bff5ea"; c.strokeStyle = "#bff5ea"; ICON.bact(c, x, y, 40, t + k); c.restore(); } txt(c, "bakteri", 880, gy + 170, { px: 36, w: 500, fam: BODY, it: true, color: C.cream, alpha: ba, shadow: 10 }); }
    // ruh: light descends; honoured
    if (ruh > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = ruh; const g2 = c.createLinearGradient(bx - 260, 0, bx + 260, 0); g2.addColorStop(0, "rgba(255,226,170,0)"); g2.addColorStop(0.5, "rgba(255,236,200,.55)"); g2.addColorStop(1, "rgba(255,226,170,0)"); c.fillStyle = g2; c.fillRect(bx - 260, 0, 520, by - S * 2.2); c.restore(); glow(c, bx, by - S * 1.6, 360 * ruh, ruh * 0.9); rays(c, bx, by - S * 2.6, 1200, t, ruh * 0.6, 16);
      title(c, "DIMULIAKAN", 345, win(t, cue(13, "dimuliakan") - 0.2, 0.4), { px: 84, ls: 14 }); txt(c, "QS. AL-ISRA: 70 · RUH: QS. AL-HIJR: 29", 540, 405, { px: 24, w: 800, fam: "Inter", color: C.gold, ls: 3, alpha: win(t, cue(13, "dimuliakan"), 0.4), shadow: 10 }); }
  }

  // =====================================================================
  // SCENE 15 — CTA: send it to the friend who feels low; from soil, honoured by Allah; teaser: molecule → cell
  // =====================================================================
  function scene15(c, t, d) {
    space(c, t, { neb: NEB_B, nebA: 0.3, stars: 0.8 });
    const a1 = band(t, 0.05, cue(14, "kita") - 0.1, 0.35);
    if (a1 > 0) { c.save(); c.globalAlpha = a1; const fx = eio((t - 0.2) / 2.2); glow(c, lerp(150, 940, fx), lerp(980, 600, fx), 120, 0.7); c.fillStyle = C.gold2; ICON.plane(c, lerp(150, 940, fx), lerp(980, 600, fx), 150, -0.45);
      for (let k = 0; k < 12; k++) { const u = clamp(fx - k * 0.03); c.globalAlpha = a1 * 0.5 * (1 - k / 12); c.fillStyle = C.gold; c.beginPath(); c.arc(lerp(150, 940, u) - 40, lerp(980, 600, u) + 20, 4, 0, TAU); c.fill(); } c.restore();
      line(c, [["KIRIM KE ", C.cream], ["TEMANMU", C.gold2, "rgba(255,190,90,.8)"]], 540, 470, { px: 80, alpha: a1, shadow: 30 }); sub(c, "yang merasa dirinya rendah", 550, win(t, cue(14, "merasa") - 0.1, 0.4) * a1, { px: 54, color: C.gold2 }); }
    // soil turning into rising gold
    const a2 = band(t, cue(14, "kita") - 0.2, cue(14, "lalu") - 0.1, 0.4);
    if (a2 > 0) { c.save(); c.globalAlpha = a2; const gld = win(t, cue(14, "allah") - 0.2, 1.2); ground(c, t, 1180, 1, { lit: 0.3 + 0.7 * gld });
      for (let k = 0; k < 90; k++) { const ph = ((t * 0.35 + hash(k)) % 1) * gld; const x = 300 + hash(k + 1) * 480 + Math.sin(ph * 6 + k) * 20, y = 1180 - ph * 700; c.globalAlpha = a2 * (1 - ph) * gld; c.fillStyle = hash(k + 2) < 0.6 ? C.gold2 : "#fff3d6"; c.beginPath(); c.arc(x, y, 2 + hash(k) * 4, 0, TAU); c.fill(); }
      c.globalAlpha = a2; glow(c, 540, 1180, 320, 0.3 + 0.5 * gld); c.restore();
      line(c, [["DARI ", C.cream], ["TANAH", "#d9935a"]], 540, 430, { px: 92, alpha: a2, shadow: 30 }); line(c, [["DIMULIAKAN ", C.gold2, "rgba(255,190,90,.8)"], ["ALLAH", C.cream]], 540, 540, { px: 80, alpha: a2 * win(t, cue(14, "allah") - 0.1, 0.4), shadow: 30 });
      arabic(c, "وَلَقَدْ كَرَّمْنَا بَنِي آدَمَ", 540, 700, 70, a2 * win(t, cue(14, "memuliakan") - 0.2, 0.5)); txt(c, "QS. AL-ISRA: 70", 540, 770, { px: 26, w: 800, fam: "Inter", color: C.gold, ls: 5, alpha: a2 * win(t, cue(14, "memuliakan"), 0.5), shadow: 10 }); }
    // teaser: clay chain curls into a cell (loops back to the root cell of the opening)
    const a3 = win(t, cue(14, "lalu") - 0.2, 0.5);
    if (a3 > 0) { c.save(); c.globalAlpha = a3; const curl = eio((t - cue(14, "menjadi") + 0.2) / 1.2), N = 30;
      for (let k = 0; k < N; k++) { const u = k / (N - 1); const lx = 250 + u * 580, ly = 900 + Math.sin(u * 8) * 30; const an = u * TAU - Math.PI / 2, cx2 = 540 + Math.cos(an) * 150, cy2 = 900 + Math.sin(an) * 110;
        c.fillStyle = BEADC[Math.floor(hash(k) * 4)]; c.beginPath(); c.arc(lerp(lx, cx2, curl), lerp(ly, cy2, curl), 9, 0, TAU); c.fill(); }
      if (curl > 0.6) { const m = (curl - 0.6) / 0.4; glow(c, 540, 900, 260 * m, m * 0.8, "teal"); c.strokeStyle = `rgba(191,245,234,${m})`; c.lineWidth = 6; c.beginPath(); c.ellipse(540, 900, 200, 150, 0, 0, TAU); c.stroke(); }
      line(c, [["MOLEKUL → ", C.cream], ["SEL HIDUP", C.teal, "rgba(120,230,215,.8)"], ["?", C.cream]], 540, 470, { px: 64, shadow: 30 });
      txt(c, "PART 2", 540, 1180, { px: 64, w: 600, fam: SERIF, color: C.gold2, ls: 16, alpha: win(t, cue(14, "sel") - 0.2, 0.5), glow: "rgba(255,200,110,.7)", gb: 30 });
      txt(c, "DARI MOLEKUL KE SEL", 540, 1240, { px: 30, w: 800, fam: "Inter", color: C.cream, ls: 8, alpha: win(t, cue(14, "sel") - 0.1, 0.5), shadow: 10 }); c.restore(); }
  }

  // ---------------- frame + transitions ----------------
  const DRAW = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9, scene10, scene11, scene12, scene13, scene14, scene15];
  // transition INTO scene i: "cut" (the scene opens itself), "fade" (cross-dissolve), "dip" (through black), "flash" (through light)
  const TRANS = [null, "cut", "fade", "cut", "cut", "flash", "flash", "fade", "dip", "fade", "fade", "fade", "fade", "fade", "dip"];
  const TR = 0.7;
  function sceneAt(T) { let i = 0; for (let k = 0; k < SC.length; k++) if (T >= SC[k].s0) i = k; return i; }
  const BUF = document.createElement("canvas"); BUF.width = W; BUF.height = H; const GB = BUF.getContext("2d");
  function frame(T) {
    const c = G; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; shadowOff(c);
    const i = sceneAt(T), lt = T - SC[i].s0, tr = TRANS[i];
    if (tr && tr !== "cut" && i > 0 && lt < TR) {
      const p = i - 1, u = lt / TR;
      if (tr === "fade") { c.save(); DRAW[p](c, T - SC[p].s0, SC[p].d); c.restore(); GB.setTransform(1, 0, 0, 1, 0, 0); GB.globalAlpha = 1; GB.clearRect(0, 0, W, H); GB.save(); DRAW[i](GB, lt, SC[i].d); GB.restore(); c.save(); c.globalAlpha = ss(u); c.drawImage(BUF, 0, 0); c.restore(); }
      else { const col = tr === "flash" ? "#fff6e6" : "#000"; if (u < 0.5) { c.save(); DRAW[p](c, T - SC[p].s0, SC[p].d); c.restore(); c.save(); c.globalAlpha = ss(u * 2); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
        else { c.save(); DRAW[i](c, lt, SC[i].d); c.restore(); c.save(); c.globalAlpha = 1 - ss((u - 0.5) * 2); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); } }
    } else { c.save(); DRAW[i](c, lt, SC[i].d); c.restore(); }
    // zoom-through into the cell at the end of scene 1 (match cut to the helix)
    if (i === 0 && lt > SC[0].d - 0.7) { const u = (lt - (SC[0].d - 0.7)) / 0.7; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = ss(u); c.drawImage(GL.teal, 540 - 1400 * u - 100, 900 - 1400 * u - 100, 2800 * u + 200, 2800 * u + 200); c.restore(); c.save(); c.globalAlpha = ss(u) * 0.9; c.fillStyle = "#e9fff9"; c.fillRect(0, 0, W, H); c.restore(); }
    if (i > 0) chapter(c, i, lt, 1);
    grainVig(c, T);
  }

  const drv = { t: 0, at(v) { if (v === undefined) return this.t; this.t = v; frame(v); } };
  tl.fromTo(drv, { at: 0 }, { at: TOT, duration: TOT, ease: "none" }, 0);
  BM.captions(tl, document.getElementById("caps"), P.words, { accent: C.gold, text: C.cream, maxWords: 3 });
  window.__timelines = window.__timelines || {}; window.__timelines["root"] = tl;
  window.__ASAL = { frame, SC, cue };
  frame(0);
  Promise.all(['900 40px "Archivo"', '600 40px "Cinzel"', '500 40px "Cormorant"', 'italic 500 40px "Cormorant"', '700 40px "Oswald"', '700 40px "Amiri"', '800 40px "Inter"', '900 40px "Inter"'].map((f) => document.fonts.load(f))).catch(() => {}).then(() => { tl.progress(tl.progress()); frame(drv.t); });
})();
