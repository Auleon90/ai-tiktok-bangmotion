# Spesifikasi Visual Identik — Mode #26 (`gaya-edit-narasi-vertikal`)

*Diekstrak langsung dari video referensi `#26.mp4` (72 dtk, 576×1024, 30 fps).*

## 1. Identitas Visual (Stylized Cel-Shaded 3D Animation)
- **Medium:** **Animasi 3D bergaya *cel-shaded* / *toon-shaded*** dengan pencahayaan sinematik dramatis, **bukan** model CAD kaku di atas latar polos.
- **Ciri khas visual utama:**
  1. **Siluet & *rim light* kuat:** subjek 3D utama dipisahkan dari latar oleh cahaya tepi (*rim light*) biru-ungu/emas yang tajam.
  2. **Depth of Field (DoF) & bokeh lembut:** latar depan/belakang dibuat kabur lembut sehingga fokus penonton terkunci pada subjek.
  3. **Atmosfer nyata:** kabut tipis, tekstur permukaan tanah/pasir/kayu realistis bergaya stilasi, langit malam ungu-biru dengan **galaksi Bima Sakti / bintang bercahaya**.
  4. **Variasi sudut kamera berani:** *low-angle hero shot* (dari permukaan tanah menatap subjek ke atas), *top-down tracking shot* (mengikuti jejak/lintasan dari atas), *extreme close-up* tekstur/mata/detail, dan *wide establishing shot* menunjukkan skala kecil vs besar.
  5. **Komedi/analogi visual singkat:** properti sederhana yang ikonik (mis. topi kertas, bola tanah, lingkaran arena) langsung terbaca dalam 0,5 detik.

## 2. Hook & Caption
- **Hook Frame 0 (2 warna, tanpa kotak):**
  - Baris 1 putih (`y ≈ 15.6%`) + baris 2 kuning emas `#F9C461` (`y ≈ 21.8%`), *outline* navy gelap `#17162F`.
- **Caption Karaoke Dinamis (tanpa kotak latar):**
  - 1 baris putih dengan kata aktif kuning emas `#F9C461` + *outline* navy tebal.
  - **Posisi vertikal (`caption_y`) berpindah sesuai shot** (`0.15` atas, `0.45` tengah, `0.77` bawah) supaya **tidak pernah menutupi subjek utama**.
- **Ritme:** rata-rata `3,4 dtk/shot` (rentang `1,6–7 dtk`), mayoritas **hard cut**, *dissolve* 0,4 dtk hemat (hanya 3× per menit), gerak kamera halus kontinu (`push_in`/`pull_out`/`tilt`/`pan`, zoom `1.00–1.12`).

## 3. Pipeline Produksi 3D (Sculta-Max) di Repo Ini
- **Geometri Properti/Aset 3D:** Bangun mesh multi-part *watertight* dengan **Sculta** (`.claude/skills/sculta/`, v0.5.1) → **wajib ekspor `.glb` (Y-up)** (bukan PNG turntable statis!).
  - **Orientasi sumbu glTF:** Sculta Z-up `(x, y, z)` → glTF Y-up `(x, z, -y)` (tanpa `rotation.x = -Math.PI/2`). Putar **`obj.rotation.y = Math.PI`** bila sisi depan/lintasan di Sculta dibangun ke `+y`/`-y` terbalik dari arah kamera Three.js (`x` dan `z` ikut berbalik tanda). Cek *bounding box* `.glb` dan *still* sebelum render penuh.
- **Shading, Outline, Kamera & Animasi 30 fps:** Muat `.glb` ke **Three.js** (`lib3d/`, panduan `.claude/skills/threejs-materials`, `threejs-lighting`, `threejs-postprocessing`) dengan:
  - `MeshToonMaterial` + **`THREE.EdgesGeometry` comic ink outline** + *rim light* + `FogExp2` atmosferik
  - Gerak kamera kontinu 30 fps (*low-angle*, *top-down tracking*, *wide reveal*) + jejak partikel/langit nebula prosedural
- **Komposit akhir:** `python3 .claude/skills/gaya-edit-narasi-vertikal/scripts/render.py output/project.json`.
- **Aturan Islami `@valsyz7`:** tanpa wajah manusia / Nabi ﷺ / sahabat pada aset 3D maupun gambar AI (subjek = benda, hewan/alam, mekanisme, atau siluet *faceless*).

## 4. Kontrak Anti-Overlap 2.5D/3D (WAJIB — `lib3d/stage25d.js`)
1. **Diegetik 3D vs Non-Diegetik 2D:** langit malam/siang, bintang/Bima Sakti, bulan, matahari, awan, dan burung **WAJIB berada di `THREE.Scene`** (`createSkyWorld3D()`, `depthTest: true`). Overlay 2D hanya untuk hook frame 0, caption karaoke, watermark `@valsyz7`, vignette, dan transisi.
2. **`WorldLayout` + `Y_LAYER`:** daftarkan seluruh aset 3D/karakter *faceless* lewat `createWorldLayout()` (validasi bebas tabrakan AABB XZ + karakter tetap di `walkLane`).
3. **`swapStage()` & `renderSplitViewports()`:** evolusi objek saling eksklusif (1 tahap aktif per slot); *split-screen* memakai dual scissor viewport.
4. **Audit otomatis (`auditFrame()` / `window.__AUDIT()`):** verifikasi posisi vertikal caption dinamis (`caption_y = 0.15/0.45/0.77`) lewat `projectBox2D()` agar tidak pernah menutupi subjek 3D utama, serta 0 partikel nyasar di dalam bangunan atau dekat lensa.

## 5. 22 Teknik Sinematik Adaptif (`lib3d/cinema3d.js`)
Seluruh adegan 2.5D/3D di mode **`#26` (`gaya-edit-narasi-vertikal`)** menggunakan `lib3d/cinema3d.js` + `selectLookForStory(context)` agar atmosfer setiap shot menyatu dengan narasi (alam/desert/coastal/golden-hour/storm/night/urban):
1. Noise Displacement · 2. Procedural Modeling · 3. Instanced Foliage · 4. PBR Materials · 5. Shadow Mapping · 6. Water Shader · 7. Volumetric Light · 8. Golden Hour Sky · 9. Particle System · 10. Bloom + Color Grading · 11. Photo Texture (fallback prosedural) · 12. Normal Map · 13. Roughness Map · 14. Ambient Occlusion (`aoMap` + `createContactAO`) · 15. HDRI Sky · 16. Soft Shadow · 17. Translucency · 18. Wet Reflection · 19. Particles (asap/uap/cipratan/debu/kelopak/kunang-kunang) · 20. Bloom selektif · 21. Motion Blur tepi saat gerak cepat · 22. Color Grade filmis.
