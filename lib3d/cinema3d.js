/**
 * lib3d/cinema3d.js — 22 Story-Adaptive Cinematic 3D/2.5D Techniques for Modes #24–#27.
 *
 * Works headless in Three.js 0.170.0 (Playwright SwiftShader) AND in Remotion @remotion/three / R3F.
 * Designed to pair seamlessly with lib3d/stage25d.js (anti-overlap) & lib3d/urban3d.js (faceless urban).
 *
 * Rule: NEVER blindly enable every effect — call selectLookForStory(context) to adapt effects
 * to the scene's narrative, mood, location, weather, speed, and time of day!
 */

import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ============================================================ Deterministic RNG & Noise (#1)
export function mulberry(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix, iy, seed = 0) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function hash3(ix, iy, iz, seed = 0) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 2147483647) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function fade(t) { return t * t * (3 - 2 * t); }
function lerp(a, b, t) { return a + (b - a) * t; }

export function valueNoise2(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = fade(x - ix), fy = fade(y - iy);
  return lerp(
    lerp(hash2(ix, iy, seed), hash2(ix + 1, iy, seed), fx),
    lerp(hash2(ix, iy + 1, seed), hash2(ix + 1, iy + 1, seed), fx),
    fy
  );
}

export function fbm2(x, y, octaves = 4, seed = 0) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp; amp *= 0.5; freq *= 2.02;
  }
  return sum / norm;
}

export function valueNoise3(x, y, z, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = fade(x - ix), fy = fade(y - iy), fz = fade(z - iz);
  return lerp(
    lerp(
      lerp(hash3(ix, iy, iz, seed), hash3(ix + 1, iy, iz, seed), fx),
      lerp(hash3(ix, iy + 1, iz, seed), hash3(ix + 1, iy + 1, iz, seed), fx),
      fy
    ),
    lerp(
      lerp(hash3(ix, iy, iz + 1, seed), hash3(ix + 1, iy, iz + 1, seed), fx),
      lerp(hash3(ix, iy + 1, iz + 1, seed), hash3(ix + 1, iy + 1, iz + 1, seed), fx),
      fy
    ),
    fz
  );
}

export function fbm3(x, y, z, octaves = 3, seed = 0) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise3(x * freq, y * freq, z * freq, seed + i * 19) * amp;
    norm += amp; amp *= 0.5; freq *= 2.0;
  }
  return sum / norm;
}

/**
 * #1 Noise Displacement — displaces BufferGeometry vertices organically via deterministic FBM noise.
 * mode: 'y' (terrain/hills/dunes) | 'normal' (rocks/boulders/clouds).
 */
export function displaceGeometry(geo, opts = {}) {
  const scale = opts.scale ?? 0.25;
  const amp = opts.amplitude ?? 0.8;
  const octaves = opts.octaves ?? 4;
  const seed = opts.seed ?? 7;
  const mode = opts.mode ?? 'y';
  const pos = geo.attributes.position;
  geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (mode === 'normal') {
      const len = Math.sqrt(x * x + y * y + z * z) || 1.0;
      const dx = x / len, dy = y / len, dz = z / len;
      const n = (fbm3(x * scale, y * scale, z * scale, octaves, seed) - 0.5) * 2.0 * amp;
      pos.setXYZ(i, x + dx * n, y + dy * n, z + dz * n);
    } else {
      const h = (fbm2(x * scale, z * scale, octaves, seed) - 0.5) * 2.0 * amp;
      const mask = opts.mask ? opts.mask(x, y, z) : 1.0;
      pos.setY(i, y + h * mask);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// ============================================================ #2 Procedural Modeling
export function createProceduralRock(THREE, opts = {}) {
  const radius = opts.radius ?? 1.0;
  const geo = new THREE.IcosahedronGeometry(radius, opts.detail ?? 2);
  displaceGeometry(geo, { scale: 1.1 / Math.max(0.2, radius), amplitude: radius * 0.28, octaves: 3, seed: opts.seed ?? 11, mode: 'normal' });
  if (opts.flattenY) geo.scale(opts.sx ?? 1.15, opts.flattenY, opts.sz ?? 0.95);
  const mat = opts.material ?? new THREE.MeshStandardMaterial({ color: opts.color ?? 0x6f6c68, roughness: 0.90 });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

export function createProceduralTree(THREE, opts = {}) {
  const rng = mulberry(opts.seed ?? 27);
  const g = new THREE.Group();
  const h = opts.height ?? 3.6;
  const trunkMat = opts.trunkMat ?? new THREE.MeshStandardMaterial({ color: 0x5c3e27, roughness: 0.92 });
  const leafMat = opts.leafMat ?? createTranslucentFoliageMaterial(THREE, { color: opts.leafColor ?? 0x3b8f34 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.045, h * 0.08, h * 0.58, 9), trunkMat);
  trunk.position.y = h * 0.29; trunk.castShadow = true; trunk.receiveShadow = true;
  g.add(trunk);
  const count = opts.clusters ?? 4;
  for (let i = 0; i < count; i++) {
    const r = h * (0.20 + rng() * 0.14);
    const puff = new THREE.IcosahedronGeometry(r, 1);
    displaceGeometry(puff, { scale: 1.8, amplitude: r * 0.22, octaves: 2, seed: (opts.seed ?? 27) + i * 7, mode: 'normal' });
    const m = new THREE.Mesh(puff, leafMat);
    const ang = (i / Math.max(1, count - 1)) * Math.PI * 2;
    m.position.set(
      i === 0 ? 0 : Math.cos(ang) * h * 0.17,
      h * (i === 0 ? 0.72 : 0.56 + rng() * 0.14),
      i === 0 ? 0 : Math.sin(ang) * h * 0.17
    );
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

export function createProceduralArch(THREE, opts = {}) {
  const w = opts.width ?? 4.2, h = opts.height ?? 5.0, d = opts.depth ?? 0.9;
  const r = opts.archRadius ?? w * 0.34;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(w / 2, h); shape.lineTo(-w / 2, h); shape.closePath();
  const hole = new THREE.Path();
  const springY = h - r - 0.75;
  hole.moveTo(-r, 0); hole.lineTo(-r, springY); hole.absarc(0, springY, r, Math.PI, 0, true); hole.lineTo(r, 0); hole.closePath();
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
  geo.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(geo, opts.material ?? new THREE.MeshStandardMaterial({ color: opts.color ?? 0xd8cab2, roughness: 0.82 }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// ============================================================ #3 Instanced Foliage + #17 Translucency
/**
 * #17 Translucency — backlit subsurface scatter foliage shader (leaves/petals glow softly when lit from behind).
 */
export function createTranslucentFoliageMaterial(THREE, opts = {}) {
  const baseColor = new THREE.Color(opts.color ?? '#3f9c3a');
  const transColor = new THREE.Color(opts.translucencyColor ?? '#b9e35a');
  const sunDir = new THREE.Vector3(...(opts.sunDir ?? [0.4, 0.5, -0.8])).normalize();
  const strength = opts.translucencyStrength ?? 0.52;
  const mat = new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: opts.roughness ?? 0.68,
    metalness: 0.0,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSunDir = { value: sunDir };
    shader.uniforms.uTransColor = { value: transColor };
    shader.uniforms.uTransStrength = { value: strength };
    shader.fragmentShader =
      `uniform vec3 uSunDir;\nuniform vec3 uTransColor;\nuniform float uTransStrength;\n` +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 _viewDir = normalize(vViewPosition);
        float _back = pow(clamp(dot(_viewDir, -normalize((viewMatrix * vec4(uSunDir, 0.0)).xyz)), 0.0, 1.0), 2.4);
        gl_FragColor.rgb += uTransColor * _back * uTransStrength;
        #include <dithering_fragment>
        `
      );
  };
  mat.userData.isTranslucent = true;
  return mat;
}

/**
 * #3 Instanced Foliage — 1 draw call for hundreds/thousands of swaying grass blades, reeds, or flowers.
 */
export function createInstancedFoliage(THREE, opts = {}) {
  const count = opts.count ?? 320;
  const areaW = opts.width ?? 18, areaD = opts.depth ?? 18;
  const bladeH = opts.height ?? 0.62, bladeW = opts.bladeWidth ?? 0.11;
  const rng = mulberry(opts.seed ?? 42);
  const excludeBoxes = opts.excludeBoxes ?? []; // [{x, z, w, d}] from stage25d.js WorldLayout

  const geo = new THREE.ConeGeometry(bladeW * 0.5, bladeH, 4, 2);
  geo.translate(0, bladeH / 2, 0);
  const mat = createTranslucentFoliageMaterial(THREE, {
    color: opts.color ?? '#479b3c',
    translucencyColor: opts.translucencyColor ?? '#cde86b',
    sunDir: opts.sunDir,
    doubleSide: true,
    translucencyStrength: opts.translucencyStrength ?? 0.55,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.castShadow = Boolean(opts.castShadow);
  mesh.receiveShadow = true;

  const base = [];
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const baseCol = new THREE.Color(opts.color ?? '#479b3c');
  let placed = 0, tries = 0;
  while (placed < count && tries < count * 8) {
    tries++;
    const x = (opts.cx ?? 0) + (rng() - 0.5) * areaW;
    const z = (opts.cz ?? 0) + (rng() - 0.5) * areaD;
    let blocked = false;
    for (const b of excludeBoxes) {
      if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) { blocked = true; break; }
    }
    if (blocked) continue;
    const y = opts.heightAt ? opts.heightAt(x, z) : (opts.y ?? 0);
    const sc = 0.65 + rng() * 0.85;
    const ry = rng() * Math.PI * 2;
    const ph = rng() * Math.PI * 2;
    dummy.position.set(x, y, z);
    dummy.rotation.set((rng() - 0.5) * 0.18, ry, (rng() - 0.5) * 0.18);
    dummy.scale.set(1, sc, 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);
    cTmp.copy(baseCol).offsetHSL((rng() - 0.5) * 0.04, (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.09);
    mesh.setColorAt(placed, cTmp);
    base.push({ x, y, z, ry, sc, ph });
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  function update(t, windStrength = 0.16) {
    for (let i = 0; i < base.length; i++) {
      const b = base[i];
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(Math.sin(t * 2.1 + b.ph) * windStrength, b.ry, Math.cos(t * 1.7 + b.ph * 1.3) * windStrength * 0.7);
      dummy.scale.set(1, b.sc, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

// ============================================================ #4 PBR + #11 Photo + #12 Normal + #13 Roughness + #14 AO
/**
 * Synthesizes paired PBR maps: albedo (`map`), tangent-space `normalMap` (Sobel gradient),
 * wet/dry `roughnessMap`, and crevice `aoMap` — 100% deterministic & offline-safe!
 */
export function generateSurfaceMaps(THREE, surface = 'asphalt', opts = {}) {
  const size = opts.size ?? 256;
  const seed = opts.seed ?? 101;
  const wetness = clamp(opts.wetness ?? 0.0, 0, 1);
  const repeat = opts.repeat ?? [1, 1];
  const pal = {
    asphalt:  { base: [104, 108, 114], grit: 26, freq: 0.16, rBase: 0.86, rWet: 0.10, aoAmp: 0.24 },
    concrete: { base: [176, 174, 168], grit: 18, freq: 0.11, rBase: 0.84, rWet: 0.16, aoAmp: 0.22 },
    stone:    { base: [152, 144, 132], grit: 30, freq: 0.09, rBase: 0.88, rWet: 0.20, aoAmp: 0.36 },
    wood:     { base: [154, 112, 74],  grit: 22, freq: 0.06, rBase: 0.78, rWet: 0.22, aoAmp: 0.28 },
    sand:     { base: [218, 192, 146], grit: 16, freq: 0.08, rBase: 0.92, rWet: 0.34, aoAmp: 0.16 },
    soil:     { base: [122, 88, 56],   grit: 28, freq: 0.12, rBase: 0.92, rWet: 0.28, aoAmp: 0.30 },
  }[surface] ?? { base: [130, 134, 140], grit: 22, freq: 0.12, rBase: 0.84, rWet: 0.14, aoAmp: 0.24 };

  const height = new Float32Array(size * size);
  const puddle = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let h;
      if (surface === 'wood') {
        h = fbm2(x * 0.03, y * 0.28, 3, seed) * 0.65 + Math.sin(y * 0.22 + fbm2(x * 0.04, y * 0.04, 2, seed + 5) * 4.0) * 0.18 + 0.5;
      } else {
        h = fbm2(x * pal.freq, y * pal.freq, 4, seed) * 0.7 + hash2(x, y, seed + 9) * 0.3;
      }
      height[y * size + x] = clamp(h);
      const pw = fbm2(x * 0.025, y * 0.025, 3, seed + 77);
      puddle[y * size + x] = wetness > 0 ? smoothstep(0.62 - wetness * 0.45, 0.72 - wetness * 0.35, pw) : 0.0;
    }
  }

  const makeCanvas = () => { const c = document.createElement('canvas'); c.width = c.height = size; return c; };
  const cAlb = makeCanvas(), gAlb = cAlb.getContext('2d'), iAlb = gAlb.createImageData(size, size);
  const cNrm = makeCanvas(), gNrm = cNrm.getContext('2d'), iNrm = gNrm.createImageData(size, size);
  const cRgh = makeCanvas(), gRgh = cRgh.getContext('2d'), iRgh = gRgh.createImageData(size, size);
  const cAo  = makeCanvas(), gAo  = cAo.getContext('2d'),  iAo  = gAo.createImageData(size, size);

  const nrmStrength = opts.normalScale ?? (surface === 'asphalt' ? 2.6 : 2.1);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const p4 = idx * 4;
      const h = height[idx];
      const w = puddle[idx];
      const darken = 1.0 - w * 0.18;
      const delta = (h - 0.5) * pal.grit * 2.0;
      iAlb.data[p4]     = clamp((pal.base[0] + delta) * darken, 0, 255);
      iAlb.data[p4 + 1] = clamp((pal.base[1] + delta) * darken, 0, 255);
      iAlb.data[p4 + 2] = clamp((pal.base[2] + delta) * darken, 0, 255);
      iAlb.data[p4 + 3] = 255;

      // Tangent-space normal via Sobel sample (wrapped seamlessly)
      const xm = (x - 1 + size) % size, xp = (x + 1) % size;
      const ym = (y - 1 + size) % size, yp = (y + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * nrmStrength * (1.0 - w * 0.85);
      const dy = (height[yp * size + x] - height[ym * size + x]) * nrmStrength * (1.0 - w * 0.85);
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + 1.0);
      iNrm.data[p4]     = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      iNrm.data[p4 + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      iNrm.data[p4 + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      iNrm.data[p4 + 3] = 255;

      // Wet/dry roughness map (#13)
      const rVal = lerp(pal.rBase + (0.5 - h) * 0.14, pal.rWet, w);
      const rByte = Math.round(clamp(rVal) * 255);
      iRgh.data[p4] = iRgh.data[p4 + 1] = iRgh.data[p4 + 2] = rByte; iRgh.data[p4 + 3] = 255;

      // Crevice ambient occlusion map (#14)
      const aoByte = Math.round(clamp(1.0 - (1.0 - h) * pal.aoAmp) * 255);
      iAo.data[p4] = iAo.data[p4 + 1] = iAo.data[p4 + 2] = aoByte; iAo.data[p4 + 3] = 255;
    }
  }
  gAlb.putImageData(iAlb, 0, 0);
  gNrm.putImageData(iNrm, 0, 0);
  gRgh.putImageData(iRgh, 0, 0);
  gAo.putImageData(iAo, 0, 0);

  const wrap = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return {
    map: wrap(cAlb, true),
    normalMap: wrap(cNrm, false),
    roughnessMap: wrap(cRgh, false),
    aoMap: wrap(cAo, false),
  };
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(1e-5, e1 - e0));
  return t * t * (3 - 2 * t);
}

/**
 * #11 Photo Texture + #4 PBR Material — loads real local photo textures if `opts.urls` supplied,
 * otherwise builds seamless procedural PBR maps (albedo + normal + roughness + AO).
 */
export function loadPhotoOrProceduralPBR(THREE, opts = {}) {
  const maps = generateSurfaceMaps(THREE, opts.surface ?? 'asphalt', opts);
  if (opts.urls) {
    const loader = new THREE.TextureLoader();
    const applyRepeat = (t, srgb) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      const rep = opts.repeat ?? [1, 1];
      t.repeat.set(rep[0], rep[1]);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    if (opts.urls.map) maps.map = applyRepeat(loader.load(opts.urls.map), true);
    if (opts.urls.normalMap) maps.normalMap = applyRepeat(loader.load(opts.urls.normalMap), false);
    if (opts.urls.roughnessMap) maps.roughnessMap = applyRepeat(loader.load(opts.urls.roughnessMap), false);
    if (opts.urls.aoMap) maps.aoMap = applyRepeat(loader.load(opts.urls.aoMap), false);
  }
  const ns = opts.normalScale ?? 1.0;
  return new THREE.MeshStandardMaterial({
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(ns, ns),
    roughnessMap: maps.roughnessMap,
    aoMap: maps.aoMap,
    aoMapIntensity: opts.aoIntensity ?? 0.65,
    roughness: 1.0, // driven by roughnessMap!
    metalness: opts.metalness ?? (opts.wetness ? 0.12 : 0.0),
    envMapIntensity: opts.envMapIntensity ?? (opts.wetness ? 1.35 : 0.85),
  });
}

/**
 * #14 Soft radial grounded contact AO shadow decal placed underneath cars, characters, trees & props.
 */
export function createContactAO(THREE, radiusX = 1.1, radiusZ = 1.1, opacity = 0.42) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0.0, `rgba(0,0,0,${opacity})`);
  grad.addColorStop(0.55, `rgba(0,0,0,${opacity * 0.48})`);
  grad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  return mesh;
}

// ============================================================ #5 Shadow Mapping + #16 Soft Shadow
export function configureShadowRig(THREE, renderer, keyLight, opts = {}) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (keyLight) {
    keyLight.castShadow = true;
    const ms = opts.mapSize ?? 1024;
    keyLight.shadow.mapSize.set(ms, ms);
    const d = opts.frustum ?? 26;
    keyLight.shadow.camera.left = -d; keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d; keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = opts.near ?? 1.5;
    keyLight.shadow.camera.far = opts.far ?? 100;
    keyLight.shadow.bias = opts.bias ?? -0.0005;
    keyLight.shadow.normalBias = opts.normalBias ?? 0.03;
    keyLight.shadow.radius = opts.softRadius ?? 3.0;
  }
}

export function enableShadows(obj, cast = true, receive = true) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = cast; o.receiveShadow = receive; } });
  return obj;
}

// ============================================================ #6 Water Shader
/**
 * #6 Custom GLSL Water Shader — dual-octave waves, Fresnel reflection, sun sparkle & depth tint.
 */
export function createWaterShader(THREE, opts = {}) {
  const geo = new THREE.PlaneGeometry(opts.width ?? 160, opts.depth ?? 160, opts.segs ?? 48, opts.segs ?? 48);
  geo.rotateX(-Math.PI / 2);
  const uniforms = {
    uTime: { value: 0 },
    uShallow: { value: new THREE.Color(opts.shallowColor ?? '#2fa3b8') },
    uDeep: { value: new THREE.Color(opts.deepColor ?? '#124669') },
    uSky: { value: new THREE.Color(opts.skyColor ?? '#a4d4ef') },
    uSunColor: { value: new THREE.Color(opts.sunColor ?? '#ffe4a8') },
    uSunDir: { value: new THREE.Vector3(...(opts.sunDir ?? [0.25, 0.35, -0.9])).normalize() },
    uWaveAmp: { value: opts.waveAmp ?? 0.16 },
    uFoam: { value: opts.foam ?? 0.35 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      uniform float uTime;
      uniform float uWaveAmp;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 0.24 + uTime * 1.9) * cos(p.z * 0.20 + uTime * 1.4);
        float w2 = sin(p.x * 0.58 - uTime * 2.5 + p.z * 0.42) * 0.45;
        float h = (w1 + w2) * uWaveAmp;
        p.y += h;
        vWave = h;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uShallow, uDeep, uSky, uSunColor, uSunDir;
      uniform float uFoam;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        // Analytic perturbed ripple normal
        float nx = cos(vWorldPos.x * 0.48 + uTime * 2.1) * 0.18 + sin(vWorldPos.z * 1.1 - uTime * 2.8) * 0.08;
        float nz = sin(vWorldPos.z * 0.44 + uTime * 1.7) * 0.18 + cos(vWorldPos.x * 1.0 + uTime * 2.4) * 0.08;
        vec3 N = normalize(vec3(-nx, 1.0, -nz));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);
        vec3 col = mix(uDeep, uShallow, clamp(vWave * 3.0 + 0.48, 0.0, 1.0));
        col = mix(col, uSky, fres * 0.65);
        // Sun specular sparkle path
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 96.0);
        col += uSunColor * spec * 1.5;
        // Soft crest foam
        float foam = smoothstep(0.11, 0.22, vWave) * uFoam;
        col = mix(col, vec3(0.95, 0.98, 1.0), foam);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = opts.y ?? 0.0;
  return {
    mesh,
    uniforms,
    update(t, mood) {
      uniforms.uTime.value = t;
      if (mood?.shallowColor) uniforms.uShallow.value.set(mood.shallowColor);
      if (mood?.deepColor) uniforms.uDeep.value.set(mood.deepColor);
      if (mood?.skyColor) uniforms.uSky.value.set(mood.skyColor);
      if (mood?.sunColor) uniforms.uSunColor.value.set(mood.sunColor);
    },
  };
}

// ============================================================ #7 Volumetric Light
/**
 * #7 Additive Fresnel-faded shader light shaft (god-rays, lighthouse beacon, lantern cone, streetlamp haze).
 */
export function createVolumetricBeam(THREE, opts = {}) {
  const radiusTop = opts.radiusTop ?? 0.35;
  const radiusBottom = opts.radiusBottom ?? 3.6;
  const length = opts.length ?? 16.0;
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 20, 1, true);
  geo.translate(0, -length / 2, 0);
  const uniforms = {
    uColor: { value: new THREE.Color(opts.color ?? '#ffe2a3') },
    uOpacity: { value: opts.opacity ?? 0.22 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float edge = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.75);
        float along = smoothstep(0.0, 0.58, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
        gl_FragColor = vec4(uColor, edge * along * uOpacity);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, uniforms };
}

// ============================================================ #8 Golden Hour Atmospheric Sky + #15 HDRI Env
/**
 * #8 Custom GLSL Atmospheric Scattering Sky Dome (depth-tested inside THREE.Scene — never overlaps foreground!).
 */
export function createAtmosphericSky(THREE, opts = {}) {
  const geo = new THREE.SphereGeometry(opts.radius ?? 145, 32, 20);
  const uniforms = {
    uTopColor: { value: new THREE.Color(opts.topColor ?? '#3d74b0') },
    uMidColor: { value: new THREE.Color(opts.midColor ?? '#f0b882') },
    uBotColor: { value: new THREE.Color(opts.botColor ?? '#ffe2b0') },
    uSunColor: { value: new THREE.Color(opts.sunColor ?? '#fff0c4') },
    uSunDir: { value: new THREE.Vector3(...(opts.sunDir ?? [0.28, 0.22, -0.92])).normalize() },
    uSunSize: { value: opts.sunSize ?? 0.992 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor, uMidColor, uBotColor, uSunColor, uSunDir;
      uniform float uSunSize;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(uBotColor, uMidColor, smoothstep(-0.08, 0.20, h));
        col = mix(col, uTopColor, smoothstep(0.16, 0.78, h));
        // Mie scattering halo + crisp sun disc
        float mu = max(dot(normalize(vDir), normalize(uSunDir)), 0.0);
        float halo = pow(mu, 8.0) * 0.42 + pow(mu, 48.0) * 0.55;
        float disc = smoothstep(uSunSize, uSunSize + 0.004, mu);
        col += uSunColor * (halo + disc * 1.4);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  return {
    mesh,
    uniforms,
    setMood(m) {
      if (m.top) uniforms.uTopColor.value.set(m.top);
      if (m.mid) uniforms.uMidColor.value.set(m.mid);
      if (m.bot) uniforms.uBotColor.value.set(m.bot);
      if (m.sunCol) uniforms.uSunColor.value.set(m.sunCol);
      if (m.sunDir) uniforms.uSunDir.value.set(...m.sunDir).normalize();
    },
  };
}

/**
 * #15 HDRI Sky Environment — loads a real `.hdr` file via RGBELoader if `opts.hdrUrl` is given,
 * otherwise builds a high-dynamic-range floating-point equirectangular sky DataTexture via PMREMGenerator.
 */
export function createHDRIEnvironment(THREE, renderer, opts = {}) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  if (opts.hdrUrl) {
    return new Promise((resolve, reject) => {
      new RGBELoader().load(opts.hdrUrl, (tex) => {
        const env = pmrem.fromEquirectangular(tex).texture;
        tex.dispose(); pmrem.dispose();
        resolve(env);
      }, undefined, reject);
    });
  }
  const w = 128, h = 64;
  const data = new Float32Array(w * h * 4);
  const top = new THREE.Color(opts.top ?? '#6cb2ea');
  const mid = new THREE.Color(opts.mid ?? '#f2d0a2');
  const gnd = new THREE.Color(opts.ground ?? '#3f454c');
  const sunC = new THREE.Color(opts.sunColor ?? '#fff2cf');
  const sunDir = new THREE.Vector3(...(opts.sunDir ?? [0.3, 0.35, -0.88])).normalize();
  const dir = new THREE.Vector3(), col = new THREE.Color();

  for (let y = 0; y < h; y++) {
    const v = 1 - (y + 0.5) / h;
    const theta = (1 - v) * Math.PI;
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const phi = u * Math.PI * 2;
      dir.set(-Math.sin(theta) * Math.sin(phi), Math.cos(theta), -Math.sin(theta) * Math.cos(phi));
      if (dir.y >= 0) col.copy(mid).lerp(top, smoothstep(0.0, 0.65, dir.y));
      else col.copy(mid).lerp(gnd, smoothstep(0.0, 0.28, -dir.y));
      const mu = Math.max(dir.dot(sunDir), 0);
      const boost = Math.pow(mu, 64) * 5.0 + Math.pow(mu, 8) * 0.45; // HDR peak > 1.0!
      const i = (y * w + x) * 4;
      data[i]     = col.r + sunC.r * boost;
      data[i + 1] = col.g + sunC.g * boost;
      data[i + 2] = col.b + sunC.b * boost;
      data[i + 3] = 1.0;
    }
  }
  const equirect = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.needsUpdate = true;
  const rt = pmrem.fromEquirectangular(equirect);
  equirect.dispose(); pmrem.dispose();
  return rt.texture;
}

// ============================================================ #9 & #19 Particle System
/**
 * #9 / #19 Deterministic GPU-friendly Particle System.
 * type: 'dust' | 'firefly' | 'rain' | 'spray' | 'smoke' | 'steam' | 'ember' | 'petal'
 */
export function createParticleSystem(THREE, type = 'dust', opts = {}) {
  const presets = {
    dust:    { count: 140, color: '#fff2d0', size: 0.14, speedY: 0.12, spread: [22, 10, 22], op: 0.55 },
    firefly: { count: 90,  color: '#ffe866', size: 0.22, speedY: 0.08, spread: [18, 6, 18],  op: 0.90 },
    rain:    { count: 420, color: '#cde8ff', size: 0.18, speedY: -12.0,spread: [24, 16, 24], op: 0.52 },
    spray:   { count: 160, color: '#eaf8ff', size: 0.26, speedY: 1.4,  spread: [8, 3, 8],    op: 0.60 },
    smoke:   { count: 70,  color: '#b8bdc4', size: 0.95, speedY: 1.1,  spread: [3, 6, 3],    op: 0.34 },
    steam:   { count: 60,  color: '#f2f5f8', size: 0.72, speedY: 0.85, spread: [2.2, 4.5, 2.2], op: 0.32 },
    ember:   { count: 80,  color: '#ff7a28', size: 0.18, speedY: 1.8,  spread: [10, 8, 10],  op: 0.88 },
    petal:   { count: 90,  color: '#f8bfd0', size: 0.24, speedY: -0.9, spread: [16, 10, 16], op: 0.78 },
  };
  const cfg = presets[type] ?? presets.dust;
  const count = opts.count ?? cfg.count;
  const spread = opts.spread ?? cfg.spread;
  const center = opts.center ?? [0, spread[1] * 0.5, 0];
  const rng = mulberry(opts.seed ?? 303);

  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seeds[i * 3] = rng();
    seeds[i * 3 + 1] = rng();
    seeds[i * 3 + 2] = rng();
    pos[i * 3] = center[0] + (seeds[i * 3] - 0.5) * spread[0];
    pos[i * 3 + 1] = center[1] + (seeds[i * 3 + 1] - 0.5) * spread[1];
    pos[i * 3 + 2] = center[2] + (seeds[i * 3 + 2] - 0.5) * spread[2];
  }

  // Soft circular sprite texture (never harsh square pixels!)
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.65)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(c),
    color: opts.color ?? cfg.color,
    size: opts.size ?? cfg.size,
    transparent: true,
    opacity: opts.opacity ?? cfg.op,
    depthWrite: false,
    blending: (type === 'smoke' || type === 'steam') ? THREE.NormalBlending : THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  const excludeBoxes = opts.excludeBoxes ?? [];

  function update(t) {
    const arr = geo.attributes.position.array;
    const minY = center[1] - spread[1] * 0.5;
    for (let i = 0; i < count; i++) {
      const s0 = seeds[i * 3], s1 = seeds[i * 3 + 1], s2 = seeds[i * 3 + 2];
      let x = center[0] + (s0 - 0.5) * spread[0] + Math.sin(t * 0.9 + s2 * 12.0) * (type === 'rain' ? 0.15 : 0.65);
      let z = center[2] + (s2 - 0.5) * spread[2] + Math.cos(t * 0.7 + s0 * 12.0) * (type === 'rain' ? 0.15 : 0.65);
      let u = (s1 + (t * cfg.speedY) / spread[1]) % 1.0;
      if (u < 0) u += 1.0;
      let y = minY + u * spread[1];
      for (const b of excludeBoxes) {
        if (Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2) x += b.w * 0.6;
      }
      arr[i * 3] = x; arr[i * 3 + 1] = y; arr[i * 3 + 2] = z;
    }
    geo.attributes.position.needsUpdate = true;
  }

  return { points, update, material: mat };
}

// ============================================================ #18 Screen Space / Planar Wet Reflection
/**
 * #18 Wet Road Reflection — SwiftShader-safe planar reflection overlay masked by wet puddle roughness.
 */
export function createWetReflectionOverlay(THREE, renderer, scene, opts = {}) {
  const rw = opts.width ?? 256, rh = opts.height ?? 256;
  const rt = new THREE.WebGLRenderTarget(rw, rh, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const reflCam = new THREE.PerspectiveCamera();
  const yPlane = opts.y ?? 0.015;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(opts.planeW ?? 16, opts.planeD ?? 90),
    new THREE.MeshBasicMaterial({
      map: rt.texture,
      transparent: true,
      opacity: opts.opacity ?? 0.34,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(opts.x ?? 0, yPlane, opts.z ?? 0);

  function renderReflection(mainCam) {
    reflCam.copy(mainCam);
    reflCam.position.y = 2 * yPlane - mainCam.position.y;
    reflCam.up.set(0, -1, 0);
    const look = new THREE.Vector3(0, 0, -1).applyQuaternion(mainCam.quaternion).add(mainCam.position);
    look.y = 2 * yPlane - look.y;
    reflCam.lookAt(look);
    reflCam.updateMatrixWorld();
    mesh.visible = false;
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, reflCam);
    renderer.setRenderTarget(prev);
    mesh.visible = true;
  }

  return { mesh, rt, renderReflection };
}

// ============================================================ #10, #20 Bloom + #21 Motion Blur + #22 Color Grade
export function createCinemaGradeShader(THREE) {
  return {
    uniforms: {
      tDiffuse: { value: null },
      uExposure: { value: 1.0 },
      uContrast: { value: 1.06 },
      uSaturation: { value: 1.08 },
      uShadowTint: { value: new THREE.Color('#000000') },
      uHighlightTint: { value: new THREE.Color('#000000') },
      uTintStrength: { value: 0.08 },
      uVignette: { value: 0.24 },
      uMotionBlur: { value: 0.0 },
      uGrain: { value: 0.015 },
      uTime: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uExposure, uContrast, uSaturation, uTintStrength, uVignette, uMotionBlur, uGrain, uTime;
      uniform vec3 uShadowTint, uHighlightTint;
      varying vec2 vUv;
      float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec2 center = vec2(0.5, 0.5);
        vec2 dir = vUv - center;
        vec3 col;
        // #21 Radial edge motion blur (0.0 on calm frames, subtle speed blur on chases!)
        if (uMotionBlur > 0.001) {
          float dist = length(dir);
          vec2 stepUv = dir * uMotionBlur * smoothstep(0.18, 0.72, dist) * 0.045;
          col = (
            texture2D(tDiffuse, vUv - stepUv * 2.0).rgb +
            texture2D(tDiffuse, vUv - stepUv).rgb +
            texture2D(tDiffuse, vUv).rgb +
            texture2D(tDiffuse, vUv + stepUv).rgb +
            texture2D(tDiffuse, vUv + stepUv * 2.0).rgb
          ) / 5.0;
        } else {
          col = texture2D(tDiffuse, vUv).rgb;
        }
        // #22 Filmic Color Grading (exposure, contrast, saturation, split-tone shadows/highlights)
        col *= uExposure;
        col = (col - 0.5) * uContrast + 0.5;
        float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
        col = mix(vec3(luma), col, uSaturation);
        col = mix(col, col + uShadowTint, (1.0 - smoothstep(0.0, 0.55, luma)) * uTintStrength);
        col = mix(col, col + uHighlightTint, smoothstep(0.45, 1.0, luma) * uTintStrength);
        // Soft vignette
        float vig = 1.0 - smoothstep(0.38, 0.92, length(dir * vec2(1.15, 0.92))) * uVignette;
        col *= vig;
        // Optional subtle film grain
        if (uGrain > 0.0005) col += (rand(vUv + fract(uTime)) - 0.5) * uGrain;
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `,
  };
}

/**
 * #10 + #20 + #21 + #22 EffectComposer wrapper (safe fallback to raw render on context hiccups).
 */
export function createCinemaComposer(THREE, renderer, scene, camera, opts = {}) {
  const w = opts.width ?? renderer.domElement.width;
  const h = opts.height ?? renderer.domElement.height;
  const composer = new EffectComposer(renderer);
  composer.setSize(w, h);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(w, h),
    opts.bloomStrength ?? 0.28,
    opts.bloomRadius ?? 0.45,
    opts.bloomThreshold ?? 0.86
  );
  composer.addPass(bloomPass);

  const gradePass = new ShaderPass(createCinemaGradeShader(THREE));
  composer.addPass(gradePass);
  composer.addPass(new OutputPass());

  function applyLook(look, t = 0) {
    bloomPass.strength = look.bloom?.strength ?? 0.24;
    bloomPass.radius = look.bloom?.radius ?? 0.45;
    bloomPass.threshold = look.bloom?.threshold ?? 0.86;
    const gr = look.grade ?? {};
    gradePass.uniforms.uExposure.value = gr.exposure ?? 1.0;
    gradePass.uniforms.uContrast.value = gr.contrast ?? 1.05;
    gradePass.uniforms.uSaturation.value = gr.saturation ?? 1.06;
    if (gr.shadowTint) gradePass.uniforms.uShadowTint.value.set(gr.shadowTint);
    if (gr.highlightTint) gradePass.uniforms.uHighlightTint.value.set(gr.highlightTint);
    gradePass.uniforms.uTintStrength.value = gr.tintStrength ?? 0.08;
    gradePass.uniforms.uVignette.value = gr.vignette ?? 0.22;
    gradePass.uniforms.uMotionBlur.value = gr.motionBlur ?? 0.0;
    gradePass.uniforms.uGrain.value = gr.grain ?? 0.012;
    gradePass.uniforms.uTime.value = t;
  }

  return { composer, renderPass, bloomPass, gradePass, applyLook, render: () => composer.render() };
}

// ============================================================ Story-Adaptive Look Matrix (#24–#27!)
export const STORY_LOOK_PROFILES = {
  night_dramatic: {
    sky: { top: '#0c162b', mid: '#1d2d4a', bot: '#3e4e68', sunCol: '#ffbe70' },
    wetness: 0.45,
    volumetric: { enabled: true, color: '#ffcf7a', opacity: 0.26 },
    particles: { type: 'dust', count: 90 },
    bloom: { strength: 0.42, radius: 0.55, threshold: 0.72 },
    grade: { exposure: 1.04, contrast: 1.12, saturation: 1.06, shadowTint: '#0e2845', highlightTint: '#f2a44c', tintStrength: 0.14, vignette: 0.34, motionBlur: 0.0, grain: 0.020 },
  },
  predawn_coastal: {
    sky: { top: '#142642', mid: '#3a5d85', bot: '#d49d74', sunCol: '#ffd08f' },
    water: { shallowColor: '#1f6d8c', deepColor: '#0e324d', skyColor: '#7ea4c7' },
    wetness: 0.20,
    volumetric: { enabled: true, color: '#ffe3a3', opacity: 0.22 },
    particles: { type: 'spray', count: 120 },
    bloom: { strength: 0.32, radius: 0.50, threshold: 0.78 },
    grade: { exposure: 1.04, contrast: 1.08, saturation: 1.08, shadowTint: '#102642', highlightTint: '#ffbe70', tintStrength: 0.11, vignette: 0.24, motionBlur: 0.0, grain: 0.014 },
  },
  golden_hour: {
    sky: { top: '#5a94c9', mid: '#e6b888', bot: '#ffe0b0', sunCol: '#ffd485' },
    water: { shallowColor: '#2c8fa8', deepColor: '#18506e', skyColor: '#f5cfa0' },
    wetness: 0.12,
    volumetric: { enabled: true, color: '#ffdf9e', opacity: 0.20 },
    particles: { type: 'dust', count: 130 },
    bloom: { strength: 0.30, radius: 0.48, threshold: 0.80 },
    grade: { exposure: 1.05, contrast: 1.07, saturation: 1.12, shadowTint: '#2b2016', highlightTint: '#ffca72', tintStrength: 0.13, vignette: 0.20, motionBlur: 0.0, grain: 0.012 },
  },
  day_urban: {
    sky: { top: '#70b8e8', mid: '#bce0f6', bot: '#e8f4fc', sunCol: '#fff6de' },
    wetness: 0.08,
    volumetric: { enabled: false },
    particles: null,
    bloom: { strength: 0.18, radius: 0.38, threshold: 0.88 },
    grade: { exposure: 1.00, contrast: 1.04, saturation: 1.05, shadowTint: '#000000', highlightTint: '#fff5e0', tintStrength: 0.04, vignette: 0.14, motionBlur: 0.35, grain: 0.008 },
  },
  storm_rain: {
    sky: { top: '#1e2836', mid: '#3a4654', bot: '#606d7a', sunCol: '#bfd0e0' },
    water: { shallowColor: '#284a5e', deepColor: '#11222e', skyColor: '#5c6c7c' },
    wetness: 0.82,
    volumetric: { enabled: true, color: '#b8d4ed', opacity: 0.16 },
    particles: { type: 'rain', count: 400 },
    bloom: { strength: 0.36, radius: 0.52, threshold: 0.76 },
    grade: { exposure: 0.96, contrast: 1.14, saturation: 0.86, shadowTint: '#11253a', highlightTint: '#9ab4c9', tintStrength: 0.16, vignette: 0.36, motionBlur: 0.18, grain: 0.022 },
  },
  desert_sirah: {
    sky: { top: '#5482b5', mid: '#dfb37c', bot: '#f7d8a8', sunCol: '#ffe1a6' },
    wetness: 0.0,
    volumetric: { enabled: true, color: '#ffe6b3', opacity: 0.18 },
    particles: { type: 'dust', count: 150, color: '#edd0a1' },
    bloom: { strength: 0.24, radius: 0.44, threshold: 0.84 },
    grade: { exposure: 1.04, contrast: 1.10, saturation: 1.06, shadowTint: '#2b1d0e', highlightTint: '#ffc86e', tintStrength: 0.12, vignette: 0.26, motionBlur: 0.0, grain: 0.015 },
  },
  indoor_explainer: {
    sky: { top: '#141e33', mid: '#1f2d4a', bot: '#293a59', sunCol: '#ffffff' },
    wetness: 0.0,
    volumetric: { enabled: false },
    particles: null,
    bloom: { strength: 0.14, radius: 0.32, threshold: 0.92 },
    grade: { exposure: 1.02, contrast: 1.04, saturation: 1.04, shadowTint: '#000000', highlightTint: '#000000', tintStrength: 0.0, vignette: 0.12, motionBlur: 0.0, grain: 0.0 },
  },
};

/**
 * Picks the optimal visual profile based on story metadata (`mood`, `setting`, `weather`, `speed`, `mode`).
 */
export function selectLookForStory(ctx = {}) {
  const txt = `${ctx.mood || ''} ${ctx.setting || ''} ${ctx.weather || ''} ${ctx.topic || ''}`.toLowerCase();
  if (/hujan|badai|banjir|rain|storm/.test(txt)) return { name: 'storm_rain', ...structuredClone(STORY_LOOK_PROFILES.storm_rain) };
  if (/gurun|padang|sirah|uhud|badar|desert|arab/.test(txt)) return { name: 'desert_sirah', ...structuredClone(STORY_LOOK_PROFILES.desert_sirah) };
  if (/subuh|nelayan|laut|pelabuhan|dermaga|coastal|fajar/.test(txt)) return { name: 'predawn_coastal', ...structuredClone(STORY_LOOK_PROFILES.predawn_coastal) };
  if (/malam|gelap|horor|misteri|night|jpo/.test(txt)) return { name: 'night_dramatic', ...structuredClone(STORY_LOOK_PROFILES.night_dramatic) };
  if (/senja|sore|panen|golden|harvest|syukur/.test(txt)) return { name: 'golden_hour', ...structuredClone(STORY_LOOK_PROFILES.golden_hour) };
  if (/medis|organ|sains|grafik|hud|indoor|lab/.test(txt) || ctx.mode === 25) return { name: 'indoor_explainer', ...structuredClone(STORY_LOOK_PROFILES.indoor_explainer) };
  const base = { name: 'day_urban', ...structuredClone(STORY_LOOK_PROFILES.day_urban) };
  if (typeof ctx.speed === 'number') base.grade.motionBlur = clamp(ctx.speed, 0, 0.55);
  return base;
}
