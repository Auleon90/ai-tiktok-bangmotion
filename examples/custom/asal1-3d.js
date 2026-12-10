// Asal-Usul Kehidupan #1 — three.js layer (module). One scene graph, five sets toggled per shot:
//   helix (DNA), cell (LUCA), cosmos (particle universe: contract → singularity → expand), star (furnace), earth (molten → ocean globe).
// Pure function of the state passed to ASAL3D.draw(st) — no clock, no rAF, seeded randomness only.
// Rendered at 540×960 (software WebGL, no GPU) and drawn full-frame by the 2D compositor.
import * as THREE from "./assets/lib3d/three.module.min.js";
const W3 = 540, H3 = 960;
const cv3 = document.createElement("canvas"); cv3.width = W3; cv3.height = H3;
const R = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
R.setPixelRatio(1); R.setSize(W3, H3, false); R.outputColorSpace = THREE.SRGBColorSpace;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.setClearColor(0x000000, 0);
const S = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(42, W3 / H3, 0.05, 800);
const mul = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
function glowTex() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.22, "rgba(255,255,255,.6)"); r.addColorStop(.55, "rgba(255,255,255,.12)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const GLOW = glowTex();
const sprite = (color, s, op = 1) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); m.scale.set(s, s, 1); return m; };
const NOISE = `
float h3(vec3 p){ p = fract(p*0.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i+vec3(0,0,0)),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5, s=0.0; for(int k=0;k<4;k++){ s+=a*n3(p); p*=2.03; a*=.5; } return s; }`;

// ---------------- background star field (shared) ----------------
const field = (() => { const r = mul(11), n = 2600, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rr = 260 + r() * 140;
    pos[k * 3] = Math.sin(ph) * Math.cos(th) * rr; pos[k * 3 + 1] = Math.cos(ph) * rr; pos[k * 3 + 2] = Math.sin(ph) * Math.sin(th) * rr;
    const w = r(); col[k * 3] = 0.75 + 0.25 * w; col[k * 3 + 1] = 0.78 + 0.12 * w; col[k * 3 + 2] = 1 - 0.3 * w; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, map: GLOW, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false }));
  S.add(m); return m; })();

// ---------------- HELIX (DNA) ----------------
const helix = new THREE.Group(); S.add(helix);
const BASE = ["#f2c46d", "#6fd3c8", "#e9765b", "#9fb4ff"];   // A T G C
const HN = 46, HR = 1.25, HP = 0.42;   // base pairs, radius, rise per pair
{ const sph = new THREE.SphereGeometry(0.2, 14, 10), rod = new THREE.CylinderGeometry(0.075, 0.075, 1, 8);
  const bb = new THREE.MeshStandardMaterial({ color: "#f7ead2", emissive: "#3a2a10", roughness: 0.35, metalness: 0.2 });
  const backbone = new THREE.InstancedMesh(sph, bb, HN * 2);
  const rungMats = BASE.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.5 }));
  const rungs = rungMats.map((m) => new THREE.InstancedMesh(rod, m, HN)); const cnt = [0, 0, 0, 0];
  const r = mul(5), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < HN; k++) { const y = (k - HN / 2) * HP, a = k * 0.6;
    const p1 = new THREE.Vector3(Math.cos(a) * HR, y, Math.sin(a) * HR), p2 = new THREE.Vector3(Math.cos(a + Math.PI) * HR, y, Math.sin(a + Math.PI) * HR);
    M.makeTranslation(p1.x, p1.y, p1.z); backbone.setMatrixAt(k * 2, M); M.makeTranslation(p2.x, p2.y, p2.z); backbone.setMatrixAt(k * 2 + 1, M);
    const b = Math.floor(r() * 4), mid = p1.clone().add(p2).multiplyScalar(0.5), dir = p2.clone().sub(p1);
    Q.setFromUnitVectors(up, dir.clone().normalize()); M.compose(mid, Q, new THREE.Vector3(1, dir.length() * 0.92, 1)); rungs[b].setMatrixAt(cnt[b]++, M); }
  rungs.forEach((m, i) => { m.count = cnt[i]; helix.add(m); }); helix.add(backbone);
  // backbone ribbons
  [0, Math.PI].forEach((off) => { const pts = []; for (let k = -2; k < HN + 2; k++) { const a = k * 0.6 + off; pts.push(new THREE.Vector3(Math.cos(a) * HR, (k - HN / 2) * HP, Math.sin(a) * HR)); }
    helix.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.07, 6, false), new THREE.MeshBasicMaterial({ color: "#ffe2a6" }))); });
  // floating motes
  const n = 500, pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) { pos[k * 3] = (r() - .5) * 14; pos[k * 3 + 1] = (r() - .5) * 24; pos[k * 3 + 2] = (r() - .5) * 10 - 2; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  helix.add(new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffdca0", size: 0.09, map: GLOW, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false })));
}
const hKey = new THREE.PointLight("#ffd9a0", 60, 30, 1.5); const hRim = new THREE.PointLight("#7fb8ff", 40, 30, 1.5); S.add(hKey); S.add(hRim);
const amb = new THREE.AmbientLight("#40486a", 0.8); S.add(amb);

// ---------------- CELL (LUCA) ----------------
const cell = new THREE.Group(); S.add(cell);
const cellMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uT: { value: 0 }, uA: { value: 1 }, uCol: { value: new THREE.Color("#8fe3d6") }, uRim: { value: new THREE.Color("#ffe0a0") } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float uT; ${NOISE}
    void main(){ vec3 p = position; float w = fbm(p*1.6 + vec3(uT*.15)); p += normal * (w-.5) * .16; vP = p;
      vec4 mv = modelViewMatrix * vec4(p,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float uT; uniform float uA; uniform vec3 uCol; uniform vec3 uRim; ${NOISE}
    void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); float rim = pow(f, 2.4);
      float mem = smoothstep(.55,.95,f); float tex = fbm(vP*4.0 + vec3(0., uT*.2, 0.));
      vec3 c = uCol * (0.02 + 0.09*tex) + mix(uCol, uRim, .35) * rim * 0.75 + uCol * mem * .3; gl_FragColor = vec4(c * uA, 1.0); }` });
const cellBody = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), cellMat); cellBody.scale.set(1.7, 1.0, 1.0); cell.add(cellBody);
const ribo = (() => { const r = mul(21), n = 700, pos = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) { let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 0.8); pos[k * 3] = x * 1.6; pos[k * 3 + 1] = y * 0.92; pos[k * 3 + 2] = z * 0.92; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: "#ffd890", size: 0.05, map: GLOW, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); cell.add(m); return m; })();
const chromo = (() => { const pts = [], r = mul(33); for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2; const rr = 0.5 + 0.05 * Math.sin(a * 17);
    pts.push(new THREE.Vector3(Math.cos(a) * rr * 1.5, Math.cos(a * 17) * 0.06 + Math.sin(a * 2) * 0.08, Math.sin(a) * rr * 0.7)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 260, 0.018, 6, true), new THREE.MeshBasicMaterial({ color: "#f2c46d", transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  cell.add(m); return m; })();
const flagMat = new THREE.MeshBasicMaterial({ color: "#bfeee6", transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
let flag = null;
function flagellum(t) { if (flag) { cell.remove(flag); flag.geometry.dispose(); }
  const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push(new THREE.Vector3(-1.62 - u * 2.6, Math.sin(u * 9 - t * 7) * 0.28 * u, Math.cos(u * 9 - t * 7) * 0.18 * u)); }
  flag = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.018, 5, false), flagMat); cell.add(flag); }
const cellGlow = sprite("#7fe0d0", 7, 0.35); cell.add(cellGlow);

// ---------------- COSMOS (particle universe) ----------------
const cosmos = (() => { const r = mul(77), NC = 46, PER = 95, ND = 1400, n = NC * PER + ND;
  const dir = new Float32Array(n * 3), seed = new Float32Array(n);
  let k = 0;
  for (let c = 0; c < NC; c++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rr = 18 + r() * 60, cx = Math.sin(ph) * Math.cos(th) * rr, cy = Math.cos(ph) * rr * 0.8, cz = Math.sin(ph) * Math.sin(th) * rr;
    const tilt = r() * 3; for (let i = 0; i < PER; i++, k++) { const arm = (i % 2) * Math.PI, d = r() * 3.2, a = arm + d * 1.6 + (r() - .5) * 0.5;
      const lx = Math.cos(a) * d, lz = Math.sin(a) * d, ly = (r() - .5) * 0.3;
      dir[k * 3] = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt); dir[k * 3 + 1] = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt); dir[k * 3 + 2] = cz + lz; seed[k] = r(); } }
  for (; k < n; k++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rr = 6 + Math.pow(r(), 0.6) * 90; dir[k * 3] = Math.sin(ph) * Math.cos(th) * rr; dir[k * 3 + 1] = Math.cos(ph) * rr; dir[k * 3 + 2] = Math.sin(ph) * Math.sin(th) * rr; seed[k] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(dir, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uS: { value: 1 }, uHeat: { value: 0 }, uT: { value: 0 }, uA: { value: 1 }, uMap: { value: GLOW }, uSize: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uS; uniform float uT; uniform float uHeat; uniform float uSize; varying float vH; varying float vSeed;
      void main(){ vec3 p = position * uS; float sw = sin(uT*.3 + seed*30.)*.15; p += vec3(sw, cos(uT*.27+seed*20.)*.15, 0.)*uS;
        vec4 mv = modelViewMatrix*vec4(p,1.); vH = uHeat; vSeed = seed; gl_PointSize = uSize * (2.0 + 5.0*seed) * (1.0 + 1.6*uHeat) * (95.0 / max(2.0, -mv.z)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying float vH; varying float vSeed;
      void main(){ vec4 tx = texture2D(uMap, gl_PointCoord); vec3 cool = mix(vec3(.62,.72,1.), vec3(1.,.86,.62), step(.7, vSeed)); vec3 hot = mix(vec3(1.,.55,.2), vec3(1.,.97,.9), vH);
        vec3 c = mix(cool, hot, clamp(vH*1.4,0.,1.)); gl_FragColor = vec4(c * (0.55 + 0.25*vSeed), tx.a * uA * (0.35+0.4*vSeed)); }` });
  const pts = new THREE.Points(g, m); S.add(pts); return pts; })();
const core = sprite("#fff4dc", 6, 0); S.add(core);
const coreHalo = sprite("#ffb35a", 30, 0); S.add(coreHalo);

// ---------------- STAR (furnace) ----------------
const star = new THREE.Group(); S.add(star);
const starMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uHot: { value: 0 } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float uT; uniform float uHot; ${NOISE}
    void main(){ float n = fbm(vP*2.2 + vec3(uT*.12, -uT*.08, uT*.05)); float g = fbm(vP*7.0 - vec3(uT*.2));
      float cells = smoothstep(.35,.75,n) * .7 + g*.45; float limb = pow(max(dot(normalize(vN), normalize(vV)),0.), .5);
      vec3 c = mix(vec3(.85,.22,.03), vec3(1.,.78,.35), cells); c = mix(c, vec3(1.,.97,.9), uHot*.8); gl_FragColor = vec4(c * (0.55 + 0.75*limb) * (1.0+uHot*1.5), 1.); }` });
const starBody = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 54), starMat); star.add(starBody);
const corona = sprite("#ffae4a", 5.4, 0.95); star.add(corona); const corona2 = sprite("#ff7a2a", 9, 0.45); star.add(corona2);
const ejecta = (() => { const r = mul(91), n = 2200, dir = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let k = 0; k < n; k++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), s = 0.6 + r() * 0.8; dir[k * 3] = Math.sin(ph) * Math.cos(th) * s; dir[k * 3 + 1] = Math.cos(ph) * s; dir[k * 3 + 2] = Math.sin(ph) * Math.sin(th) * s; sd[k] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(dir, 3)); g.setAttribute("seed", new THREE.BufferAttribute(sd, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uR: { value: 0 }, uA: { value: 0 }, uMap: { value: GLOW } },
    vertexShader: `attribute float seed; uniform float uR; varying float vS; void main(){ vec3 p = position * uR * (0.7+0.6*seed); vS = seed; vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = (3.+6.*seed)*(40./max(1.5,-mv.z)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying float vS; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); vec3 c = vS<.25? vec3(.55,.8,1.) : vS<.5? vec3(1.,.55,.35) : vS<.75 ? vec3(1.,.85,.45) : vec3(.8,.6,1.); gl_FragColor = vec4(c, t.a*uA); }` });
  const p = new THREE.Points(g, m); star.add(p); return p; })();

// ---------------- EARTH (molten → ocean) ----------------
const earth = new THREE.Group(); S.add(earth);
const earthMat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uCool: { value: 1 }, uOcean: { value: 1 }, uSun: { value: new THREE.Vector3(1, .4, .8).normalize() }, uSoil: { value: 0 } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; uniform float uT; uniform float uCool; uniform float uOcean; uniform vec3 uSun; uniform float uSoil; ${NOISE}
    void main(){ float h = fbm(vP*1.8 + 3.1); float lavaN = fbm(vP*4.0 + vec3(uT*.15));
      vec3 lava = mix(vec3(.25,.04,.02), vec3(1.,.45,.08), smoothstep(.4,.8,lavaN)); vec3 crust = mix(vec3(.12,.1,.1), vec3(.32,.24,.2), h);
      vec3 rock = mix(lava, crust, smoothstep(0., 1., uCool) * (0.6 + 0.4*smoothstep(.45,.6,lavaN)));
      float land = smoothstep(.5, .54, h); vec3 sea = mix(vec3(.02,.12,.32), vec3(.05,.32,.55), smoothstep(.3,.5,h));
      vec3 ground = mix(vec3(.45,.33,.2), vec3(.6,.45,.28), fbm(vP*9.)); ground = mix(ground, vec3(.62,.25,.14), uSoil*smoothstep(.55,.75,fbm(vP*3.+7.)));
      vec3 surf = mix(rock, mix(sea, ground, land), uOcean);
      float d = max(dot(normalize(vN), uSun), 0.); float glowLava = (1.-uCool) * .9;
      vec3 c = surf * (0.08 + 1.05*d) + lava * glowLava * (1.-uOcean) * .8; gl_FragColor = vec4(c, 1.); }` });
const earthBody = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), earthMat); earth.add(earthBody);
const atmoMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, uniforms: { uA: { value: 1 }, uCol: { value: new THREE.Color("#5fa8ff") } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV; uniform float uA; uniform vec3 uCol; void main(){ float f = pow(1. - abs(dot(vN, vV)), 4.); gl_FragColor = vec4(uCol * f * 0.9 * uA, 1.); }` });
const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), atmoMat); earth.add(atmo);
const disk = (() => { const r = mul(44), n = 3000, pos = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let k = 0; k < n; k++) { const a = r() * Math.PI * 2, rr = 1.6 + Math.pow(r(), 0.7) * 6; pos[k * 3] = Math.cos(a) * rr; pos[k * 3 + 1] = (r() - .5) * 0.25; pos[k * 3 + 2] = Math.sin(a) * rr; sd[k] = r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("seed", new THREE.BufferAttribute(sd, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uIn: { value: 0 }, uA: { value: 1 }, uMap: { value: GLOW } },
    vertexShader: `attribute float seed; uniform float uT; uniform float uIn; varying float vS; void main(){ vec3 p = position; float rr = length(p.xz); float a = atan(p.z,p.x) + uT*(1.2/rr);
      float r2 = mix(rr, 1.0, uIn*uIn*(0.6+0.4*seed)); vec3 q = vec3(cos(a)*r2, p.y*(1.-uIn), sin(a)*r2); vS = seed; vec4 mv = modelViewMatrix*vec4(q,1.); gl_PointSize = (2.+4.*seed)*(30./max(1.,-mv.z)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying float vS; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(mix(vec3(.9,.6,.35), vec3(1.,.85,.6), vS), t.a*uA*.8); }` });
  const p = new THREE.Points(g, m); earth.add(p); return p; })();
// soil streams converging (hadith scene): points travel from the surface to a gathering point above the globe
const stream = (() => { const r = mul(55), n = 1600, a0 = new Float32Array(n * 3), sd = new Float32Array(n), col = new Float32Array(n * 3);
  const pal = [[.72, .3, .18], [.93, .88, .8], [.16, .12, .1], [.55, .38, .22]];
  for (let k = 0; k < n; k++) { const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1); a0[k * 3] = Math.sin(ph) * Math.cos(th); a0[k * 3 + 1] = Math.cos(ph); a0[k * 3 + 2] = Math.sin(ph) * Math.sin(th); sd[k] = r(); const c = pal[k % 4]; col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a0, 3)); g.setAttribute("seed", new THREE.BufferAttribute(sd, 1)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, uniforms: { uP: { value: 0 }, uA: { value: 0 }, uTo: { value: new THREE.Vector3(0, 0.9, 0.72) }, uMap: { value: GLOW } },
    vertexShader: `attribute float seed; uniform float uP; uniform vec3 uTo; varying float vS; varying vec3 vC; varying float vU; void main(){ float u = clamp((uP*1.4 - seed*0.4), 0., 1.); u = u*u*(3.-2.*u);
      vec3 s = position*1.01; vec3 mid = normalize(s)*1.8 + vec3(0.,.6,0.); vec3 p = mix(mix(s, mid, u), mix(mid, uTo + (position*.12), u), u); vS = seed; vC = color; vU = u;
      vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = (2.5+3.*seed)*(24./max(1.,-mv.z)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform float uA; varying float vS; varying vec3 vC; varying float vU; void main(){ vec4 t = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vC*1.2 + .08, t.a*uA*mix(.9, .1, vU)); }` });
  const p = new THREE.Points(g, m); S.add(p); return p; })();
const sunLight = sprite("#fff0d0", 0, 0); S.add(sunLight);

// ---------------- draw ----------------
const sets = { helix, cell, cosmos, core, coreHalo, star, earth };
window.ASAL3D = {
  canvas: cv3,
  // st: { set: "helix"|"cell"|"cosmos"|"star"|"earth", t, cam:[x,y,z], look:[x,y,z], fov, roll, field (0..1), expo, ...per-set }
  draw(st) {
    for (const k in sets) sets[k].visible = false;
    const t = st.t || 0;
    field.visible = (st.field ?? 1) > 0; field.material.opacity = 0.9 * (st.field ?? 1);
    cam.position.copy(V(st.cam)); cam.fov = st.fov || 42; cam.updateProjectionMatrix(); cam.lookAt(V(st.look || [0, 0, 0])); if (st.roll) cam.rotateZ(st.roll);
    R.toneMappingExposure = st.expo ?? 1.1;
    hKey.intensity = 0; hRim.intensity = 0; amb.intensity = 0.8;
    if (st.set === "helix") { helix.visible = true; helix.rotation.set(st.tilt ?? 0.35, t * (st.spin ?? 0.35), 0.18); helix.scale.setScalar(st.scale ?? 1);
      hKey.position.set(4, 3, 6); hKey.intensity = 60; hRim.position.set(-5, -2, -3); hRim.intensity = 50; }
    if (st.set === "cell") { cell.visible = true; cellMat.uniforms.uT.value = t; cellMat.uniforms.uA.value = st.a ?? 1; cell.rotation.set(0.25, t * 0.25 + (st.rot ?? 0), 0.1); cell.scale.setScalar(st.scale ?? 1);
      ribo.material.opacity = 0.9 * (st.a ?? 1); chromo.material.opacity = 0.75 * (st.a ?? 1); flagMat.opacity = 0.85 * (st.a ?? 1); cellGlow.material.opacity = 0.35 * (st.a ?? 1); flagellum(t); }
    if (st.set === "cosmos") { cosmos.visible = true; const u = cosmos.material.uniforms; u.uS.value = st.scale ?? 1; u.uHeat.value = st.heat ?? 0; u.uT.value = t; u.uA.value = st.a ?? 1; u.uSize.value = st.size ?? 1;
      cosmos.rotation.y = t * 0.03 + (st.rot ?? 0);
      core.visible = coreHalo.visible = true; core.material.opacity = st.core ?? 0; core.scale.setScalar(st.coreS ?? 6); coreHalo.material.opacity = (st.core ?? 0) * 0.6; coreHalo.scale.setScalar((st.coreS ?? 6) * 4); }
    if (st.set === "star") { star.visible = true; starMat.uniforms.uT.value = t; starMat.uniforms.uHot.value = st.hot ?? 0; star.rotation.y = t * 0.06; star.scale.setScalar(1); starBody.scale.setScalar(st.scale ?? 1);
      starBody.visible = (st.body ?? 1) > 0; corona.material.opacity = 0.95 * (st.body ?? 1); corona2.material.opacity = 0.45 * (st.body ?? 1) + (st.flash ?? 0);
      corona2.scale.setScalar(9 + (st.flash ?? 0) * 30);
      ejecta.material.uniforms.uR.value = st.ej ?? 0; ejecta.material.uniforms.uA.value = st.ejA ?? 0; }
    if (st.set === "earth") { earth.visible = true; const u = earthMat.uniforms; u.uT.value = t; u.uCool.value = st.cool ?? 1; u.uOcean.value = st.ocean ?? 1; u.uSoil.value = st.soil ?? 0;
      earth.rotation.set(0.35, t * 0.05 + (st.rot ?? 0), 0); earth.scale.setScalar(st.scale ?? 1);
      atmoMat.uniforms.uA.value = st.atmo ?? 1; atmoMat.uniforms.uCol.value.set(st.atmoCol || "#5fa8ff");
      disk.visible = (st.disk ?? 0) > 0; disk.material.uniforms.uT.value = t; disk.material.uniforms.uIn.value = st.diskIn ?? 0; disk.material.uniforms.uA.value = st.disk ?? 0;
      earthBody.visible = (st.body ?? 1) > 0.01; earthBody.scale.setScalar(Math.max(0.001, st.body ?? 1)); atmo.scale.setScalar(Math.max(0.001, st.body ?? 1));
      stream.visible = (st.streamA ?? 0) > 0 && earth.visible; stream.material.uniforms.uP.value = st.stream ?? 0; stream.material.uniforms.uA.value = st.streamA ?? 0;
      stream.scale.setScalar(st.scale ?? 1); }
    R.render(S, cam); return cv3;
  },
};
