/**
 * lib3d/urban3d.js — Reusable Urban 3D Cinema helpers for Style #27 (`urban-cinema` profile, inspired by medic.mp4).
 *
 * Compatible with BOTH vanilla Three.js (SwiftShader headless) and Remotion @remotion/three / React Three Fiber.
 * Preserves @valsyz7 Islamic content rules: characters are ALWAYS 100% faceless (no eyes/nose/mouth).
 */

function mulberry(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Multi-lane Indonesian urban road texture (asphalt, dashed lane lines, green median, black/white kerbs).
 */
export function createRoadTexture(THREE, repeatY = 8) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const rng = mulberry(113);

  // Asphalt base
  g.fillStyle = '#4e5258';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
    g.fillRect(rng() * 512, rng() * 512, 2 + rng() * 3, 2 + rng() * 3);
  }

  // Side black/white Indonesian kerbs
  for (let y = 0; y < 512; y += 64) {
    g.fillStyle = (y / 64) % 2 === 0 ? '#f0f1f2' : '#25272b';
    g.fillRect(0, y, 22, 64);
    g.fillRect(490, y, 22, 64);
  }

  // Outer solid white edge lines
  g.fillStyle = '#eef0f2';
  g.fillRect(26, 0, 8, 512);
  g.fillRect(478, 0, 8, 512);

  // Dashed lane dividers (2 lanes left + 2 lanes right)
  for (let y = 24; y < 512; y += 128) {
    g.fillRect(132, y, 10, 68);
    g.fillRect(370, y, 10, 68);
  }

  // Center green median strip with kerbs
  g.fillStyle = '#e6e8ea';
  g.fillRect(234, 0, 44, 512);
  g.fillStyle = '#53a63e';
  g.fillRect(242, 0, 28, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pastel Indonesian apartment/office high-rise facade texture with clean window grids.
 */
export function createHighriseTexture(THREE, baseColor = '#e8dfd1', winColor = '#9cb4c4', cols = 6, rows = 14) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = baseColor;
  g.fillRect(0, 0, 256, 512);
  const padX = 16, padY = 18;
  const cw = (256 - padX * 2) / cols;
  const ch = (512 - padY * 2) / rows;
  const rng = mulberry(baseColor.charCodeAt(1) * 31 + cols * 7 + rows);
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      g.fillStyle = rng() > 0.85 ? '#c7d8e0' : winColor;
      g.fillRect(padX + k * cw + 4, padY + r * ch + 4, cw - 8, ch - 9);
      g.fillStyle = 'rgba(255,255,255,0.20)';
      g.fillRect(padX + k * cw + 4, padY + r * ch + 4, (cw - 8) * 0.35, ch - 9);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Red/Yellow diagonal chevron safety stripe for rear ambulance/fire truck bumpers.
 */
export function createChevronTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#f5c623';
  g.fillRect(0, 0, 256, 64);
  g.fillStyle = '#dc2626';
  for (let x = -64; x < 320; x += 48) {
    g.beginPath();
    g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 56, 0); g.lineTo(x + 32, 0);
    g.closePath(); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Yellow/black Indonesian accident scene barricade tape texture.
 */
export function createPoliceLineTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#f7d12b';
  g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#141414';
  g.font = '900 32px Inter, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('POLICE LINE  •  POLICE LINE', 256, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Semi-transparent glass material with diagonal white specular sheen (matches medic.mp4 windshield reflections).
 */
export function createGlassSheenMaterial(THREE, tint = '#8fb8d6', opacity = 0.34) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = tint;
  g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,0.42)';
  g.beginPath(); g.moveTo(20, 256); g.lineTo(95, 256); g.lineTo(220, 0); g.lineTo(145, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.beginPath(); g.moveTo(125, 256); g.lineTo(155, 256); g.lineTo(256, 52); g.lineTo(256, 0); g.closePath(); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map: tex, transparent: true, opacity, roughness: 0.12, metalness: 0.25, side: THREE.DoubleSide,
  });
}

/**
 * Additive radial glow sprite for ambulance/fire-truck flashing sirens & streetlamps.
 */
export function createGlowSprite(THREE, colorHex = '#ff2222', size = 2.6) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const col = new THREE.Color(colorHex);
  const r = Math.round(col.r * 255), gr = Math.round(col.g * 255), b = Math.round(col.b * 255);
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  grad.addColorStop(0.0, `rgba(255,255,255,0.95)`);
  grad.addColorStop(0.28, `rgba(${r},${gr},${b},0.78)`);
  grad.addColorStop(1.0, `rgba(${r},${gr},${b},0.0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  sp.scale.set(size, size, 1);
  return sp;
}

/**
 * Real-time rear-view side mirror powered by THREE.WebGLRenderTarget (replicates medic.mp4 mirror POV shot!).
 */
export function createRearViewMirror(THREE, renderer, scene, opts = {}) {
  const rw = opts.width ?? 256, rh = opts.height ?? 192;
  const rt = new THREE.WebGLRenderTarget(rw, rh, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const mirrorCam = new THREE.PerspectiveCamera(opts.fov ?? 40, rw / rh, 0.2, 160);
  const frame = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(opts.meshW ?? 0.62, opts.meshH ?? 0.44, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.45, metalness: 0.35 })
  );
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry((opts.meshW ?? 0.62) * 0.88, (opts.meshH ?? 0.44) * 0.84),
    new THREE.MeshBasicMaterial({ map: rt.texture })
  );
  // Real mirrors invert left/right horizontally.
  glass.scale.x = -1;
  glass.position.z = 0.065;
  frame.add(housing, glass);

  function renderMirror(camPos, targetPos) {
    mirrorCam.position.copy(camPos);
    mirrorCam.lookAt(targetPos);
    frame.visible = false; // prevent self-occlusion
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(prev);
    frame.visible = true;
  }

  return { frame, rt, mirrorCam, renderMirror };
}

/**
 * Indonesian shophouse (ruko) signboard texture (e.g. "KONTER CELL", "APOTEK SEHAT").
 */
export function createShopSignTexture(THREE, label = 'WARUNG KOPI', bgHex = '#1b7a5c', textHex = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bgHex;
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = 'rgba(255,255,255,0.45)';
  g.lineWidth = 8;
  g.strokeRect(8, 8, 496, 112);
  g.fillStyle = textHex;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 50px "Inter Display","Inter",sans-serif';
  g.fillText(label, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp vehicle decal texture (e.g. mirrored "AMBULANCE" hood text, "PEMADAM KEBAKARAN", license plate).
 */
export function createVehicleDecalTexture(THREE, text, opts = {}) {
  const w = opts.width ?? 512, h = opts.height ?? 128;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (opts.bg && opts.bg !== 'transparent') {
    g.fillStyle = opts.bg;
    g.fillRect(0, 0, w, h);
  }
  if (opts.border) {
    g.strokeStyle = opts.border;
    g.lineWidth = opts.borderWidth ?? 6;
    g.strokeRect(4, 4, w - 8, h - 8);
  }
  g.save();
  if (opts.mirror) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  g.fillStyle = opts.color ?? '#dc2626';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `${opts.weight ?? 900} ${opts.fontSize ?? 64}px "Inter Display","Inter",sans-serif`;
  g.fillText(text, w / 2, h / 2 + 2);
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Lightweight procedural urban sky/ground PMREM environment map so glossy dark cars & glass catch realistic reflections.
 */
export function createStreetEnvMap(THREE, renderer, topHex = '#9bd0f2', horizonHex = '#f5f2e8', groundHex = '#595d63') {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const skyGeo = new THREE.SphereGeometry(20, 24, 16);
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, topHex);
  grad.addColorStop(0.46, '#dcecf7');
  grad.addColorStop(0.52, horizonHex);
  grad.addColorStop(0.62, groundHex);
  grad.addColorStop(1.0, '#2a2d31');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 128);
  // Subtle overhead sun & cloud softboxes for crisp car paint highlights
  g.fillStyle = 'rgba(255,252,235,0.85)';
  g.fillRect(10, 14, 16, 12);
  g.fillRect(42, 22, 12, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide }));
  envScene.add(dome);
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  tex.dispose();
  skyGeo.dispose();
  return rt.texture;
}

/**
 * Round stylized chibi 3D character — STRICTLY FACELESS (zero eyes/nose/mouth per @valsyz7 Islamic rules).
 * Communicates role & emotion via uniform color, helmet/cap, arms, reflective vest stripe & head nod/tilt.
 */
export function createChibiFaceless(THREE, opts = {}) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: opts.skin ?? '#d89b6e', roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: opts.shirt ?? '#284a7a', roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: opts.pants ?? '#262b33', roughness: 0.85 });
  const vestMat = opts.vest ? new THREE.MeshStandardMaterial({ color: opts.vest, roughness: 0.60 }) : null;
  const hairMat = new THREE.MeshStandardMaterial({ color: opts.hair ?? '#2b2019', roughness: 0.85 });
  const standing = opts.standing !== false;
  const yOff = standing ? 0.28 : 0.0;

  if (standing) {
    for (const sx of [-0.12, 0.12]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.18, 5, 8), pantsMat);
      leg.position.set(sx, 0.18, 0); leg.castShadow = true;
      g.add(leg);
    }
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.56, 14), shirtMat);
  torso.position.y = 0.48 + yOff; torso.castShadow = true;
  g.add(torso);

  if (vestMat) {
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.33, 0.42, 14), vestMat);
    vest.position.y = 0.50 + yOff;
    g.add(vest);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xeff2f5, roughness: 0.35, metalness: 0.15 });
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.332, 0.055, 14), stripeMat);
    stripe.position.y = 0.40 + yOff;
    g.add(stripe);
  }

  // Arms (articulated pivots for holding steering wheel, waving, or carrying stretcher)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.34, 0.68 + yOff, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 6, 8), shirtMat);
    sleeve.position.y = -0.18;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), skinMat);
    hand.position.y = -0.34;
    pivot.add(sleeve, hand);
    g.add(pivot);
    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Oversized round chibi head (STRICTLY FACELESS!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.02 + yOff, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 14), skinMat);
  head.castShadow = true;
  headPivot.add(head);

  if (opts.helmet) {
    const helmMat = new THREE.MeshStandardMaterial({ color: opts.helmet, roughness: 0.30, metalness: 0.18 });
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.408, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), helmMat);
    cap.position.y = 0.04;
    headPivot.add(cap);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.042, 18), helmMat);
    brim.position.y = 0.09;
    headPivot.add(brim);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.398, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
    hair.position.set(0, 0.05, -0.02);
    headPivot.add(hair);
  }
  g.add(headPivot);

  return { group: g, headPivot, armL, armR };
}

/**
 * Single-word bold subtitle style extracted from medic.mp4:
 * Crisp sans ExtraBold, white fill (or #F9D142 emphasis), thick #111111 stroke + soft drop shadow, NO box.
 */
export function drawMedicWordCaption(ctx, text, opts = {}) {
  if (!text) return;
  const x = opts.x ?? 540;
  const y = opts.y ?? 1430;
  const emphasis = Boolean(opts.emphasis);
  const fill = emphasis ? (opts.accent ?? '#F9D142') : '#FFFFFF';
  const fontSize = opts.fontSize ?? 92;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontSize}px "Inter Display","Inter",sans-serif`;
  ctx.shadowColor = 'rgba(0,0,0,0.68)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.round(fontSize * 0.20);
  ctx.strokeStyle = '#111111';
  ctx.strokeText(text, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.restore();
}
