/**
 * lib3d/stage25d.js — Reusable guard-rails for TRUE 3D / 2.5D modes (#24–#27).
 *
 * Solves the 6 common 2.5D overlap bugs by construction:
 *  1. Diegetic 3D world vs non-diegetic 2D overlay: sky, stars, sun, moon, clouds,
 *     and birds all live INSIDE THREE.Scene with real depthTest (never drawn on a 2D
 *     overlay canvas in front of roofs/trees/hills).
 *  2. WorldLayout AABB XZ registry: single source of truth for buildings, paths,
 *     plots, props, trees, and character walk lanes + automatic collision check.
 *  3. Explicit Y_LAYER constants: prevents z-fighting and soil/frame clipping.
 *  4. Mutually-exclusive swapStage(): prevents two crop/prop evolution meshes from
 *     overlapping during transitions.
 *  5. Dual scissor viewport split-screen: renders upper and lower 3D cameras cleanly
 *     instead of brutally clipping one frame with Canvas2D ctx.clip().
 *  6. auditFrame(): automated pre-render check for AABB collisions, particle
 *     exclusion zones, near-lens clutter, and 3D->2D safe-zone overlaps with UI.
 */

export const Y_LAYER = Object.freeze({
  GROUND: 0.0,
  PATH: 0.025,
  SHADOW: 0.04,
  PLOT_FRAME_BASE: 0.0,
  PLOT_FRAME_HEIGHT: 0.16,
  PLOT_SOIL_TOP: 0.145, // kept slightly below frame top (0.16) so soil never clips frame edges
  CROP_BASE: 0.145,
  CHAR_FEET: 0.025, // stands cleanly on ground/path surface
});

export function mulberry(seed = 1) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

function makeCloudSpriteTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 140;
  const g = c.getContext('2d');
  // Drawn into an offscreen buffer with opaque fills so puffs never show internal seams.
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(76, 82, 34, 0, Math.PI * 2);
  g.arc(128, 58, 48, 0, Math.PI * 2);
  g.arc(182, 80, 34, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.roundRect(44, 76, 170, 40, 20);
  g.fill();
  return c;
}

function makeGlowTex(stops) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 124);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return c;
}

/**
 * Creates a full 3D diegetic sky world inside THREE.Scene:
 * skyDome (r=95), stars (r=88), sun (r=82), moon (r=80), layered 3D clouds (r=56..70),
 * and flapping 3D bird silhouettes far behind foreground structures.
 * All sky props obey WebGL depthTest so buildings, trees, and hills naturally occlude them.
 */
export function createSkyWorld3D(THREE, scene, opts = {}) {
  const rng = mulberry(opts.seed ?? 2427);
  const group = new THREE.Group();
  group.name = 'sky_world_3d';
  scene.add(group);

  // 1. Sky gradient dome
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const skyCtx = skyCanvas.getContext('2d');
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(opts.domeRadius ?? 96, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  skyDome.renderOrder = -20;
  group.add(skyDome);

  // 2. 3D twinkling stars (on sky shell r=88)
  const starCount = opts.starCount ?? 140;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const az = (rng() - 0.5) * Math.PI * 1.4; // keep mostly in front hemisphere (-Z)
    const el = 0.22 + rng() * 0.95;
    const r = 88;
    starPos[i * 3] = Math.sin(az) * Math.cos(el) * r;
    starPos[i * 3 + 1] = Math.sin(el) * r;
    starPos[i * 3 + 2] = -Math.cos(az) * Math.cos(el) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starTex = new THREE.CanvasTexture(makeGlowTex([
    [0.0, 'rgba(255, 250, 224, 1.0)'],
    [0.35, 'rgba(255, 244, 200, 0.7)'],
    [1.0, 'rgba(255, 240, 180, 0.0)'],
  ]));
  const starMat = new THREE.PointsMaterial({
    color: 0xfff8d8,
    map: starTex,
    size: 2.0,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
    depthTest: true,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.renderOrder = -15;
  group.add(stars);

  // 3. 3D Sun (solid core + additive halo far in sky, occluded by hills/roofs!)
  const sunGroup = new THREE.Group();
  sunGroup.position.set(opts.sunPos?.[0] ?? 26, opts.sunPos?.[1] ?? 32, opts.sunPos?.[2] ?? -76);
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff6c8, fog: false, depthWrite: false, transparent: true, opacity: 1 });
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14), sunMat);
  const sunHaloTex = new THREE.CanvasTexture(makeGlowTex([
    [0.0, 'rgba(255, 248, 200, 0.92)'],
    [0.32, 'rgba(255, 220, 128, 0.42)'],
    [1.0, 'rgba(255, 205, 80, 0.0)'],
  ]));
  const sunHaloMat = new THREE.SpriteMaterial({
    map: sunHaloTex, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, depthTest: true, fog: false, opacity: 1,
  });
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.scale.set(28, 28, 1);
  sunGroup.add(sunCore, sunHalo);
  group.add(sunGroup);

  // 4. 3D Moon (solid sphere with crater canvas texture + soft halo, occluded by roofs!)
  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = 256;
  moonCanvas.height = 256;
  {
    const g = moonCanvas.getContext('2d');
    g.fillStyle = '#f2f4ff';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(155, 165, 212, 0.45)';
    g.beginPath(); g.arc(92, 108, 28, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(160, 88, 18, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(146, 154, 22, 0, Math.PI * 2); g.fill();
  }
  const moonTex = new THREE.CanvasTexture(moonCanvas);
  moonTex.colorSpace = THREE.SRGBColorSpace;
  const moonGroup = new THREE.Group();
  moonGroup.position.set(opts.moonPos?.[0] ?? 24, opts.moonPos?.[1] ?? 30, opts.moonPos?.[2] ?? -74);
  const moonMat = new THREE.MeshBasicMaterial({ map: moonTex, fog: false, transparent: true, opacity: 0, depthWrite: false });
  const moonCore = new THREE.Mesh(new THREE.SphereGeometry(3.8, 20, 14), moonMat);
  const moonHaloTex = new THREE.CanvasTexture(makeGlowTex([
    [0.0, 'rgba(235, 240, 255, 0.65)'],
    [0.45, 'rgba(160, 174, 238, 0.24)'],
    [1.0, 'rgba(110, 124, 205, 0.0)'],
  ]));
  const moonHaloMat = new THREE.SpriteMaterial({
    map: moonHaloTex, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, depthTest: true, fog: false, opacity: 0,
  });
  const moonHalo = new THREE.Sprite(moonHaloMat);
  moonHalo.scale.set(24, 24, 1);
  moonGroup.add(moonCore, moonHalo);
  group.add(moonGroup);

  // 5. 3D Clouds — placed far behind buildings/hills (z = -46..-64) with real depthTest!
  const cloudTex = new THREE.CanvasTexture(makeCloudSpriteTex());
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  const clouds = [];
  const cloudDefs = opts.clouds ?? [
    { x: -24, y: 20, z: -56, sx: 17, sy: 9.2, spd: 0.72 },
    { x: 16, y: 24, z: -60, sx: 15, sy: 8.2, spd: 0.55 },
    { x: -4, y: 17, z: -52, sx: 13.5, sy: 7.4, spd: 0.90 },
    { x: 34, y: 19, z: -58, sx: 16, sy: 8.6, spd: 0.62 },
    { x: -38, y: 25, z: -64, sx: 18, sy: 9.6, spd: 0.48 },
  ];
  for (const d of cloudDefs) {
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      color: 0xffffff,
      transparent: true,
      alphaTest: 0.35, // opaque-cutout writes depth properly and avoids blend sorting glitches
      depthTest: true,
      depthWrite: true,
      fog: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(d.sx, d.sy), mat);
    m.position.set(d.x, d.y, d.z);
    m.userData = { ...d };
    group.add(m);
    clouds.push(m);
  }

  // 6. 3D Flapping birds — live cleanly in mid-far sky above roof line (never over roofs!)
  const birdMat = new THREE.MeshBasicMaterial({
    color: 0x223042,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    depthTest: true,
    depthWrite: false,
  });
  const birdCount = opts.birdCount ?? 5;
  const birds = [];
  for (let i = 0; i < birdCount; i++) {
    const bg = new THREE.Group();
    const wingGeo = new THREE.PlaneGeometry(0.95, 0.24);
    const wl = new THREE.Mesh(wingGeo, birdMat);
    wl.position.x = -0.45;
    const wr = new THREE.Mesh(wingGeo, birdMat);
    wr.position.x = 0.45;
    const wlP = new THREE.Group(); wlP.add(wl);
    const wrP = new THREE.Group(); wrP.add(wr);
    bg.add(wlP, wrP);
    bg.userData = {
      wlP, wrP,
      baseX: -26 + i * 13,
      baseY: (opts.birdMinY ?? 12.8) + (i % 3) * 2.4,
      baseZ: (opts.birdZ ?? -28) - (i % 2) * 6,
      spd: 2.1 + (i % 3) * 0.45,
      ph: i * 1.35,
    };
    bg.visible = false;
    group.add(bg);
    birds.push(bg);
  }

  let lastSkyKey = '';

  function update(t, mood, extra = {}) {
    const skyKey = `${mood.top}|${mood.mid}|${mood.bot}`;
    if (lastSkyKey !== skyKey) {
      const grad = skyCtx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0.0, mood.top);
      grad.addColorStop(0.46, mood.mid);
      grad.addColorStop(0.76, mood.bot);
      grad.addColorStop(1.0, mood.bot);
      skyCtx.fillStyle = grad;
      skyCtx.fillRect(0, 0, 512, 512);
      skyTex.needsUpdate = true;
      lastSkyKey = skyKey;
    }

    // Stars twinkle subtly via opacity modulation
    const sa = mood.starAlpha ?? 0;
    starMat.opacity = sa * (0.86 + 0.14 * Math.sin(t * 2.6));
    stars.visible = sa > 0.02;

    // Sun & Moon visibility (depth-tested inside 3D scene!)
    const sunA = mood.sunAlpha ?? 0;
    sunGroup.visible = sunA > 0.02;
    sunMat.opacity = sunA;
    sunHaloMat.opacity = sunA * 0.92;

    const moonA = mood.moonAlpha ?? 0;
    moonGroup.visible = moonA > 0.02;
    moonMat.opacity = moonA;
    moonHaloMat.opacity = moonA * 0.85;

    // Clouds drift horizontally far in the sky behind buildings
    const cCol = new THREE.Color(mood.cloudCol ?? '#ffffff');
    const cShow = (mood.cloudAlpha ?? 0.85) > 0.05;
    for (const m of clouds) {
      const u = m.userData;
      m.visible = cShow;
      m.material.color.copy(cCol);
      const wrap = 96;
      const x = ((u.x + t * u.spd + wrap / 2) % wrap) - wrap / 2;
      m.position.set(x, u.y, u.z);
    }

    // Birds fly smoothly behind scene roofs with real depthTest
    const bAlpha = extra.birdsAlpha ?? 0;
    birdMat.opacity = bAlpha;
    const showBirds = bAlpha > 0.02;
    for (const b of birds) {
      b.visible = showBirds;
      if (!showBirds) continue;
      const u = b.userData;
      const x = 32 - ((t * u.spd + u.ph * 8) % 64);
      const y = u.baseY + Math.sin(t * 2.2 + u.ph) * 0.65;
      b.position.set(x, y, u.baseZ);
      const flap = Math.sin(t * 9.5 + u.ph) * 0.55;
      u.wlP.rotation.z = flap;
      u.wrP.rotation.z = -flap;
    }
  }

  return { group, skyDome, sunGroup, moonGroup, clouds, birds, update };
}

/**
 * Spatial footprint registry & automated XZ collision checker.
 * Register every building, path, plot, prop, tree, and character lane here so overlaps
 * fail fast during QA instead of slipping into final renders.
 */
export function createWorldLayout(THREE) {
  const entries = [];

  function register(name, obj, opts = {}) {
    obj.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(obj);
    const margin = opts.margin ?? 0;
    entries.push({
      name,
      zone: opts.zone ?? 'prop',
      allowOverlapWith: new Set(opts.allowOverlapWith ?? []),
      minX: box.min.x - margin,
      maxX: box.max.x + margin,
      minY: box.min.y,
      maxY: box.max.y,
      minZ: box.min.z - margin,
      maxZ: box.max.z + margin,
      isExclusion: opts.isExclusion ?? (opts.zone === 'building'),
    });
    return box;
  }

  function reserveRect(name, rect) {
    const margin = rect.margin ?? 0;
    entries.push({
      name,
      zone: rect.zone ?? 'path',
      allowOverlapWith: new Set(rect.allowOverlapWith ?? []),
      minX: rect.minX - margin,
      maxX: rect.maxX + margin,
      minY: rect.minY ?? 0,
      maxY: rect.maxY ?? 1,
      minZ: rect.minZ - margin,
      maxZ: rect.maxZ + margin,
      isExclusion: rect.isExclusion ?? false,
    });
  }

  function xzOverlap(a, b) {
    return a.minX < b.maxX && a.maxX > b.minX && a.minZ < b.maxZ && a.maxZ > b.minZ;
  }

  function validate() {
    const issues = [];
    for (let i = 0; i < entries.length; i++) {
      for (let j = i + 1; j < entries.length; j++) {
        const a = entries[i];
        const b = entries[j];
        if (a.zone === b.zone) continue;
        if (a.allowOverlapWith.has(b.zone) || a.allowOverlapWith.has(b.name)) continue;
        if (b.allowOverlapWith.has(a.zone) || b.allowOverlapWith.has(a.name)) continue;
        if (xzOverlap(a, b)) {
          issues.push({
            type: 'aabb_overlap',
            a: `${a.name} (${a.zone})`,
            b: `${b.name} (${b.zone})`,
            message: `XZ footprint collision between ${a.name} [${a.zone}] and ${b.name} [${b.zone}]`,
          });
        }
      }
    }
    return issues;
  }

  function checkCharacterPos(name, x, z, radius = 0.28, blockedZones = ['plot', 'building', 'prop', 'tree']) {
    const charBox = { minX: x - radius, maxX: x + radius, minZ: z - radius, maxZ: z + radius };
    const hits = [];
    for (const e of entries) {
      if (!blockedZones.includes(e.zone)) continue;
      if (xzOverlap(charBox, e)) {
        hits.push({
          type: 'char_inside_object',
          char: name,
          hit: `${e.name} (${e.zone})`,
          x: +x.toFixed(2),
          z: +z.toFixed(2),
        });
      }
    }
    return hits;
  }

  function isInsideExclusion(x, y, z, pad = 0.4) {
    for (const e of entries) {
      if (!e.isExclusion) continue;
      if (
        x >= e.minX - pad && x <= e.maxX + pad &&
        y >= e.minY - pad && y <= e.maxY + pad &&
        z >= e.minZ - pad && z <= e.maxZ + pad
      ) {
        return true;
      }
    }
    return false;
  }

  return { entries, register, reserveRect, validate, checkCharacterPos, isInsideExclusion };
}

/**
 * Mutually-exclusive evolution state machine for multi-stage objects (e.g. empty -> sprout -> bloom -> harvest).
 * Guarantees AT MOST ONE mesh group has scale > 0 at any time — zero crossfade clipping.
 */
export function swapStage(stages, activeIdx, localProgress) {
  // stages: array of { group, scale? }
  // Transition occurs only inside localProgress in [0, 0.28]: previous shrinks out [0..0.14], next pops in [0.14..0.28].
  const outEnd = 0.14;
  const inEnd = 0.30;
  for (let i = 0; i < stages.length; i++) {
    const st = stages[i];
    if (!st || !st.group) continue;
    let s = 0;
    if (i === activeIdx) {
      if (localProgress < outEnd && activeIdx > 0) s = 0;
      else if (localProgress < inEnd && activeIdx > 0) s = smooth((localProgress - outEnd) / (inEnd - outEnd));
      else s = 1;
    } else if (i === activeIdx - 1 && localProgress < outEnd) {
      s = 1 - smooth(localProgress / outEnd);
    }
    st.group.visible = s > 0.01;
    st.group.scale.setScalar(s * (st.scale ?? 1));
  }
}

/**
 * Dual scissor viewport renderer for split-screen / cutaway scenes.
 * Avoids brutal Canvas2D ctx.clip() cutting across a single 3D camera frame.
 */
export function renderSplitViewports(renderer, topCfg, bottomCfg, splitY, W = 1080, H = 1920) {
  const rw = renderer.domElement.width;
  const rh = renderer.domElement.height;
  const scaleY = rh / H;
  const botH = Math.max(1, Math.round((H - splitY) * scaleY));
  const topH = Math.max(1, rh - botH);

  renderer.setScissorTest(true);

  // Upper viewport (WebGL origin is bottom-left!)
  topCfg.camera.aspect = rw / topH;
  topCfg.camera.updateProjectionMatrix();
  renderer.setViewport(0, botH, rw, topH);
  renderer.setScissor(0, botH, rw, topH);
  renderer.render(topCfg.scene, topCfg.camera);

  // Lower viewport
  if (bottomCfg) {
    bottomCfg.camera.aspect = rw / botH;
    bottomCfg.camera.updateProjectionMatrix();
    renderer.setViewport(0, 0, rw, botH);
    renderer.setScissor(0, 0, rw, botH);
    renderer.render(bottomCfg.scene, bottomCfg.camera);
  }

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, rw, rh);
}

/**
 * Projects an Object3D's world Box3 into 2D overlay pixel coordinates (1080x1920).
 */
export function projectBox2D(THREE, obj, camera, W = 1080, H = 1920) {
  obj.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(obj);
  const corners = [
    new THREE.Vector3(box.min.x, box.min.y, box.min.z),
    new THREE.Vector3(box.min.x, box.min.y, box.max.z),
    new THREE.Vector3(box.min.x, box.max.y, box.min.z),
    new THREE.Vector3(box.min.x, box.max.y, box.max.z),
    new THREE.Vector3(box.max.x, box.min.y, box.min.z),
    new THREE.Vector3(box.max.x, box.min.y, box.max.z),
    new THREE.Vector3(box.max.x, box.max.y, box.min.z),
    new THREE.Vector3(box.max.x, box.max.y, box.max.z),
  ];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const v of corners) {
    v.project(camera);
    const sx = (v.x * 0.5 + 0.5) * W;
    const sy = (-v.y * 0.5 + 0.5) * H;
    if (sx < minX) minX = sx;
    if (sx > maxX) maxX = sx;
    if (sy < minY) minY = sy;
    if (sy > maxY) maxY = sy;
  }
  return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
}

function rectsOverlap(a, b) {
  return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
}

/**
 * Full programmatic QA audit for a 2.5D frame. Call before committing to a long video render.
 */
export function auditFrame(THREE, layout, opts = {}) {
  const errors = [];
  const warnings = [];
  const W = opts.W ?? 1080;
  const H = opts.H ?? 1920;

  // 1. Static XZ layout collisions
  for (const issue of layout.validate()) errors.push(issue);

  // 2. Character lane collision
  if (opts.character) {
    const c = opts.character;
    for (const hit of layout.checkCharacterPos(c.name ?? 'char', c.x, c.z, c.radius ?? 0.25, c.blockedZones)) {
      errors.push(hit);
    }
  }

  // 3. Particle exclusion + near-lens clutter
  if (opts.particles && opts.camera) {
    const minCamDist = opts.minCamDist ?? 2.4;
    for (const p of opts.particles) {
      if (!p.visible) continue;
      const d = p.position.distanceTo(opts.camera.position);
      if (d < minCamDist) {
        warnings.push({ type: 'particle_near_lens', dist: +d.toFixed(2), pos: p.position.toArray().map(n => +n.toFixed(2)) });
      }
      if (layout.isInsideExclusion(p.position.x, p.position.y, p.position.z, 0.2)) {
        errors.push({ type: 'particle_inside_building', pos: p.position.toArray().map(n => +n.toFixed(2)) });
      }
    }
  }

  // 4. Screen-space UI safe-zone overlap
  const boxes = {};
  if (opts.subjects && opts.camera && opts.forbiddenRects) {
    for (const [name, obj] of Object.entries(opts.subjects)) {
      if (!obj || !obj.visible) continue;
      const b = projectBox2D(THREE, obj, opts.camera, W, H);
      boxes[name] = b;
      for (const fr of opts.forbiddenRects) {
        if (rectsOverlap(b, fr)) {
          warnings.push({
            type: 'ui_overlap',
            subject: name,
            zone: fr.name,
            subjectY: [Math.round(b.minY), Math.round(b.maxY)],
            zoneY: [Math.round(fr.minY), Math.round(fr.maxY)],
          });
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, warnings, boxes };
}
