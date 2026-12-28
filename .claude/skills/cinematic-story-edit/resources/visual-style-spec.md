# Spesifikasi Visual Identik & Sculta-Max — Mode #27 (`cinematic-story-edit`)

*Diperbarui dari inspeksi frame resolusi penuh `#27.mp4` (`@arsipjam12`, `t_1`, `t_8`, `t_15`, `t_24`, `t_34`, `t_45`, `t_52`) + pipeline **Sculta v0.5.1 → Three.js 0.170.0**.*

## 1. Identitas Visual Asli `#27.mp4`
- **Medium:** Animasi **3D *cel-shaded / toon-shaded*** dengan **garis tepi tinta komik (*ink outline*)** di setiap objek 3D (pagar, tiang, atap seng, kulkas, TV, gedung, karakter).
- **Kunci kesan 3D nyata (WAJIB diterapkan — jangan buat set frontal datar!):**
  1. **Perspektif 1-titik lenyap (*vanishing point*):** koridor jembatan penyeberangan (JPO) memanjang jauh ke dalam layar, pagar pipa berlapis mengarah ke cakrawala.
  2. **Kamera *3/4 angle* & *POV foreground*:** hindari menempel dinding/TV/gedung lurus tegak ke kamera. Gunakan sudut miring 3/4, *low-angle*, dan *over-the-shoulder*.
  3. **Garis tepi tinta (`THREE.EdgesGeometry`):** setiap mesh `.glb` Sculta WAJIB diberi *edge outline* gelap (`#120d0c`, threshold `20°–26°`) agar terasa seperti ilustrasi 3D komik/novel grafis.
  4. **Pencahayaan & pantulan:** *rim light* hangat jingga pada karakter & pagar, *PointLight* lampu jalan/warung, **genangan air reflektif** di lantai beton JPO, serta kontras dramatis **Barat merah membara** vs **Timur biru dingin-emas**.
  5. **Kepadatan prop dunia nyata:** atap seng bergelombang, rentengan sachet (`KOPI/TEH/JAHE/COKLAT/SUSU`), kulkas kaca berlabel harga (`ES SEGAR`), TV layar datar (`BREAKING NEWS`), kabel listrik, papan ruko, baliho berkerangka baja.

## 2. Pipeline Sculta-Max (100% Kode, Tanpa GPU)
1. **Aset arsitektur & prop multi-part `.sculta` → `.glb` (Y-up! Jangan tambah `rotation.x = -Math.PI/2`):**
   - **Aturan orientasi sumbu glTF (WAJIB dicek):** Sculta Z-up `(x, y, z)` diekspor ke glTF Y-up sebagai **`(x, z, -y)`** (`+y` Sculta → `-z` Three.js, `-y` Sculta → `+z` Three.js). Untuk `jpo_corridor` (memanjang ke `-y`), `warung_kiosk` (`back_wall` di `-y`), dan `city_station` (kanopi & papan di `+y`), putar **`obj.rotation.y = Math.PI`** di Three.js agar interior/kanopi terbuka menghadap kamera `+z` dan koridor JPO memanjang ke titik lenyap `-z` (ingat posisi `x` dan `z` panel tambahan ikut berbalik tanda, mis. kulkas di `-x` → `+x`). Selalu periksa `min/max` *bounding box* `.glb` dan render *stills* dulu sebelum render video penuh.
   - `jpo_corridor.glb`: dek JPO, *curb*, pagar pipa ganda berulang + tiang, atap seng, tiang lampu jalan, palang kabel listrik.
   - `warung_kiosk.glb`: meja kayu, dinding rak, bingkai TV ber-*bezel*, bodi kulkas `ES SEGAR` dengan pintu & kaki, bangku kayu, atap miring bergelombang.
   - `city_station.glb`: gedung bertingkat *stepped massing*, rangka baliho baja, kanopi pintu masuk, tangki air atap.
   - `human_silhouette.glb`: figur manusia **berproporsi anatomis** (bahu, leher, lengan, kaki, tas/ransel) — **tanpa fitur wajah** untuk konten Islami `@valsyz7` (dilihat dari belakang bahu / siluet *faceless*).
2. **Rendering di Three.js `0.170.0` (WebGL SwiftShader `1080×1920 @ 30 fps`):**
   - `EdgesGeometry` *ink outline* di semua mesh Sculta.
   - `MeshToonMaterial` / PBR + `PCFSoftShadowMap` + `FogExp2` + tekstur prosedural (`CanvasTexture`) untuk jendela, beton, kayu, layar TV, kulkas, dan signage `STASIUN`.
   - Transisi: *whip-pan* horizontal (motion blur ±0,3 s), *eye-blink* kelopak melengkung (±0,25 s), *fade* ke hitam menuju *end card cliffhanger*.

## 3. Tipografi & Aturan Repo
- **Frame 0 (Thumbnail):** kutipan hook besar 2–3 baris (`#F1E3D4` + baris akhir emas `#E8C58E`), badge merah `EPISODE 1 DARI 4`, tag lokasi `ARAH BARAT`.
- **Judul Seri:** serif rata kiri (`Playfair Display`), *wipe* kiri→kanan.
- **Caption Dialog:** italic bold dalam kotak gelap 68–72%, kata muncul mengikuti suara.
- **Watermark:** `@valsyz7` selalu tampil dari frame 0 sampai akhir `end card`.
- **Audio default `@valsyz7`:** VO Cartesia tanpa musik & tanpa ambience.

## 4. Kontrak Anti-Overlap 2.5D/3D (WAJIB — `lib3d/stage25d.js`)
1. **Diegetik 3D vs Non-Diegetik 2D:** langit gradien, bintang, matahari/bulan (Barat merah / Timur biru-emas), awan, dan burung **WAJIB di `THREE.Scene`** (`createSkyWorld3D()`, `depthTest: true`) sehingga tertutup gedung/JPO/atap secara alami. Overlay 2D hanya untuk hook kutipan, tag lokasi/episode, judul serif, caption dialog, vignette, blink/whip-pan, dan watermark `@valsyz7`.
2. **`WorldLayout` + `Y_LAYER`:** daftarkan JPO, warung, stasiun, tiang, prop, dan jalur karakter `human_silhouette` dengan `createWorldLayout()` (validasi AABB XZ & partikel bebas *exclusion zone*).
3. **`swapStage()` & `renderSplitViewports()`:** hindari dua state visual aktif di satu slot; adegan *split-screen*/paralel memakai dual scissor viewport.
4. **Audit otomatis (`auditFrame()` / `window.__AUDIT()`):** wajib 0 error tabrakan AABB/partikel dan cek `projectBox2D()` subjek utama terhadap kotak caption/judul sebelum render panjang.

## 5. Sub-Profil Baru: `urban-cinema` *(Identik `medic.mp4` — Detail di `medic-style-analysis.md`)*
Gunakan sub-profil **`urban-cinema`** ketika cerita berupa drama urban modern, medis/ambulans, lalu lintas kota, penyelamatan, atau keseharian dengan banyak kendaraan & lokasi:
- **Shading & atmosfer:** *clean soft-PBR* (`MeshStandardMaterial`, **tanpa outline hitam tebal** pada bangunan/mobil), `PCFSoftShadowMap`, `FogExp2` siang (`#cfe6f5`) → senja peach hangat (`#efd5ae`), kaca transparan ber-refleksi diagonal (`createGlassSheenMaterial()`), sirine merah-biru *additive bloom* (`createGlowSprite()`).
- **Library bersama (`lib3d/urban3d.js`, kompatibel vanilla Three.js & `@remotion/three`/R3F):**
  - `createRoadTexture()` (aspal 4 lajur, marka putih, kerb hitam-putih, median hijau)
  - `createHighriseTexture()`, `createShopSignTexture()` (plang ruko Indonesia: `KONTER CELL`, `APOTEK SEHAT`, `WARUNG KOPI`, dll.), `createVehicleDecalTexture()` (teks `AMBULANCE` *mirrored*, `PEMADAM KEBAKARAN`, pelat nomor), `createChevronTexture()`, & `createPoliceLineTexture()`
  - `createStreetEnvMap()` (PMREM sky/ground prosedural agar cat mobil hitam metalik & kaca memantulkan langit cerah, tidak *crushed black*)
  - `createGlassSheenMaterial()` & `createGlowSprite()` (kilau diagonal kaca & sirine *additive*)
  - **`createRearViewMirror()`** (*real-time* `THREE.WebGLRenderTarget` dengan *horizontal UV flip* layaknya cermin asli!)
  - **`createChibiFaceless()`** (chibi 3D berkepala bulat, **100% *faceless*** sesuai aturan `@valsyz7`, mendukung mode duduk/berdiri, helm, dan garis reflektif rompi)
  - **`drawMedicWordCaption()`** (**1 kata tebal**, putih `#FFFFFF` / kuning penekanan `#F9D142`, outline `#111111`, **tanpa kotak**, `y ≈ 72–76%`)
- **Aset Sculta `.glb` siap pakai** (`.claude/skills/cinematic-story-edit/models/glb/`): `ambulance.glb`, `suv_black.glb`, `fire_truck.glb`, `ruko_block.glb` (semua `WT=ok NM=0 B=0`, Y-up menghadap `+z` di Three.js).
- **6 sudut kamera wajib dirotasi cepat (~2,5–3,2 dtk/shot):** *aerial 3/4* → *low front tracking* → *top-down bird's eye* → ***mirror POV* (`WebGLRenderTarget`)** → *windshield close-up* → *golden-hour flyover*.
- **Remotion + Three.js:** arsitektur `lib3d/urban3d.js` + `lib3d/stage25d.js` dirancang dapat dipakai langsung di dalam `@remotion/three` + React Three Fiber (`useCurrentFrame()`) maupun renderer headless Playwright SwiftShader (lebih ringan untuk render tanpa GPU di cloud).


## 6. 22 Teknik Sinematik Adaptif (`lib3d/cinema3d.js`)
Kedua profil mode **`#27` (`cinematic-story-edit` — cel-noir JPO & `urban-cinema`)** WAJIB memakai `lib3d/cinema3d.js` + `selectLookForStory(context)` agar setiap adegan otomatis menyesuaikan suasana cerita (mis. `night_dramatic` / `storm_rain` dengan aspal basah + *wet reflection* + *volumetric light* lampu jalan, `day_urban` dengan *normal map* aspal + *motion blur* tepi saat kejar-kejaran, `predawn_coastal` dengan *water shader* + *spray*, atau `golden_hour` dengan *atmospheric sky* + *translucency* + *color grade* filmis):
1. Noise Displacement · 2. Procedural Modeling · 3. Instanced Foliage · 4. PBR Materials · 5. Shadow Mapping · 6. Water Shader · 7. Volumetric Light · 8. Golden Hour Sky · 9. Particle System · 10. Bloom + Color Grading · 11. Photo Texture (fallback prosedural) · 12. Normal Map · 13. Roughness Map (basah/kering) · 14. Ambient Occlusion (`aoMap` + `createContactAO`) · 15. HDRI Sky · 16. Soft Shadow · 17. Translucency · 18. Wet Reflection (`createWetReflectionOverlay`) · 19. Particles (asap/uap/cipratan/hujan/debu/bara) · 20. Bloom selektif · 21. Motion Blur tepi · 22. Color Grade filmis.
