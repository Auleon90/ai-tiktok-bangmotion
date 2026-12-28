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

`cinema3d.js`: **22 story-adaptive 3D/2.5D visual techniques** shared by modes `#24`–`#27` (vanilla Three.js SwiftShader & `@remotion/three`/R3F):
1. Noise Displacement (`fbm2`/`fbm3`/`displaceGeometry`), 2. Procedural Modeling (`createProceduralRock`/`Tree`/`Arch`), 3. Instanced Foliage (`createInstancedFoliage`), 4. PBR Materials (`loadPhotoOrProceduralPBR`), 5. Shadow Mapping (`configureShadowRig`/`enableShadows`), 6. Water Shader (`createWaterShader`), 7. Volumetric Light (`createVolumetricBeam`), 8. Golden Hour Sky (`createAtmosphericSky`), 9. Particle System (`createParticleSystem`), 10. Bloom + Color Grading (`createCinemaComposer`), 11. Photo Texture (`loadPhotoOrProceduralPBR` w/ `opts.urls` + procedural fallback), 12. Normal Map (`generateSurfaceMaps().normalMap`), 13. Roughness Map (`generateSurfaceMaps().roughnessMap` wet/dry), 14. Ambient Occlusion (`aoMap` + `createContactAO`), 15. HDRI Sky (`createHDRIEnvironment` `.hdr` / float DataTexture PMREM), 16. Soft Shadow (`PCFSoftShadowMap` radius/bias), 17. Translucency (`createTranslucentFoliageMaterial`), 18. Screen-Space/Planar Wet Reflection (`createWetReflectionOverlay`), 19. Particles smoke/steam/spray/rain/ember/petal/firefly/dust, 20. Bloom (`UnrealBloomPass`), 21. Motion Blur (`uMotionBlur` speed-driven radial edge pass), 22. Color Grade (`createCinemaGradeShader` split-tone/contrast/sat/vignette/grain).
Use `selectLookForStory(context)` (`night_dramatic`, `predawn_coastal`, `golden_hour`, `day_urban`, `storm_rain`, `desert_sirah`, `indoor_explainer`) so effects always fit the scene's narrative, mood, and setting.


