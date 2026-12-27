# lib3d — 3D scenes for Bang Motion

`bm3d.js`: deterministic three.js presets (terrain, globe, crystal, galaxy, bars, water) shared by HyperFrames (`"three"` field on a scene)
and Lemo native (`lemo-scene.js` as a custom scene). three.js (MIT) is copied next to these files at build time from `lemo/node_modules/three`.
Written with the guides in `.claude/skills/threejs-*` (MIT, © 2026 CloudAI-X, https://github.com/cloudai-x/threejs-skills;
licence: `.claude/skills/LICENSE-threejs-skills-MIT.txt`). Usage: `.claude/skills/bang-motion/SKILL.md` → "3D scenes".

`stage25d.js`: shared anti-overlap guard-rails for TRUE 3D / 2.5D modes (`#24`–`#27`):
- `Y_LAYER` explicit vertical stacking constants (anti z-fighting)
- `createSkyWorld3D()` (depth-tested sky dome, stars, sun, moon, clouds, birds inside `THREE.Scene`)
- `createWorldLayout()` (AABB XZ footprint registry + collision validator + particle exclusion zones)
- `swapStage()` (mutually-exclusive evolution state machine)
- `renderSplitViewports()` (dual WebGL scissor viewports for split-screen/cutaway scenes)
- `auditFrame()` / `projectBox2D()` (pre-render automated overlap & UI safe-zone audit)

`urban3d.js`: reusable soft-PBR urban Indonesian cinema helpers for Style `#27` (`urban-cinema` sub-profile, compatible with vanilla Three.js & `@remotion/three` / R3F):
- `createRoadTexture()`, `createHighriseTexture()`, `createChevronTexture()`, `createPoliceLineTexture()`, `createShopSignTexture()`, `createVehicleDecalTexture()` (procedural urban textures & mirrored `AMBULANCE` decals)
- `createStreetEnvMap()` (lightweight procedural PMREM sky/ground environment map for glossy vehicle paint & windshields)
- `createGlassSheenMaterial()`, `createGlowSprite()` (diagonal windshield reflection & additive siren glow)
- `createRearViewMirror()` (real-time `THREE.WebGLRenderTarget` side mirror with horizontal flip)
- `createChibiFaceless()` (strictly faceless chibi 3D characters — zero eyes/nose/mouth per `@valsyz7` Islamic rules — supporting seated & standing poses, helmets, reflective vest stripes)
- `drawMedicWordCaption()` (1-word bold boxless subtitle, white / `#F9D142` emphasis with `#111111` stroke)

