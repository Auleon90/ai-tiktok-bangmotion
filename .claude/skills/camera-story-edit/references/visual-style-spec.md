# Spesifikasi Visual Identik — Mode #24 (`camera-story-edit`)

*Diekstrak langsung dari video referensi `#24.mp4` (45 dtk, 576×1024, 30 fps).*

## 1. Identitas Visual (Hybrid 2.5D/3D Cartoon Diorama)
- **Medium:** Karakter **2D kartun bertinta tebal** (proporsi sederhana, ekspresi jelas, *outline* hitam bersih) ditempatkan di dalam **dunia/panggung 3D ber-kedalaman** (*depth parallax* berlapis, jembatan, bukit, benteng, langit biru cerah).
- **Lapisan kedalaman wajib (minimal 4 layer):**
  1. **Latar jauh:** langit gradien + awan datar lembut + gunung biru berkabut (desaturasi).
  2. **Latar tengah:** arsitektur/benteng/pohon berbaris dengan perspektif menuju titik lenyap.
  3. **Panggung utama:** lantai batu/tanah bertekstur + karakter/properti + bayangan jatuh lunak (*contact shadow*).
  4. **Foreground / atmosfer:** bendera berkibar, cahaya lentera/obor *bloom*, partikel debu/percikan.

## 2. Transisi Warna per Babak (Color Script)
| Babak | Palet | Pencahayaan |
|---|---|---|
| Eksposisi / pengenalan | Langit biru cerah (`#5FA8D3` → `#BEE6FA`), hijau rumput hangat, bendera merah/hijau kontras | Siang merata, bayangan lembut |
| Malam / rahasia / konflik batin | Biru-ungu tua (`#1B1C42` → `#3A2C6B`), bulan pucat | Glow oranye hangat dari lentera/jendela/obor |
| Klimaks / bengkel / blueprint | Cokelat kayu gelap + blueprint biru tua (`#1B3F72`) garis putih | Cahaya api/lilin hangat terpusat (*radial bloom*) |
| Payoff / resolusi | Kembali ke palet siang awal (papan skor/lokasi awal sebagai *visual callback*) | Cerah & bersih |

## 3. Gerak Kamera & Pacing
- Kamera **tidak pernah diam penuh** — selalu ada *push-in*, *pan* horizontal antar karakter, *pull-back* ke pandangan udara (*aerial wide*), atau *push* menembus pintu/bukaan.
- Rata-rata ~4 dtk per latar; adegan perpindahan besar memakai *aerial perspective* dan *split-screen* vertikal simetris saat klimaks.
- Caption: **1–2 kata**, putih sans tebal, *outline* hitam tegas + *drop shadow*, pusat `y ≈ 68–70%`, ganti langsung (*hard swap*), tanpa kotak latar.

## 4. Pipeline Produksi 3D / 2D di Repo Ini
- **Latar & Properti 3D (Sculta-Max):** Bangun minimal 4 aset solid multi-part *watertight* memakai **Sculta** (`.claude/skills/sculta/`, v0.5.1) → ekspor `.glb` (**Y-up**, tanpa `rotation.x = -Math.PI/2`) → render di **Three.js** (`lib3d/`) dengan **garis tepi tinta (`EdgesGeometry` `#120d0c`)**, bayangan arah lembut (`PCFSoftShadowMap`), `FogExp2`, dan pencahayaan siang→malam (`PointLight` amber).
  - **Orientasi sumbu glTF (penting!):** Sculta Z-up `(x, y, z)` diekspor ke glTF Y-up sebagai `(x, z, -y)` (`+y` Sculta → `-z` Three.js, `-y` Sculta → `+z` Three.js). Untuk koridor/bangunan/kios yang dibangun memanjang ke `-y` atau menghadap `+y` Sculta, putar **`obj.rotation.y = Math.PI`** di Three.js agar bagian depan menghadap kamera `+z` dan koridor memanjang ke titik lenyap `-z` (ingat koordinat `x` dan `z` ikut berbalik tanda). Selalu verifikasi `min/max` *bounding box* `.glb` dan cek *still* sebelum render penuh.
- **Karakter:** Untuk konten Islami `@valsyz7`, gunakan karakter **2D/3D *faceless*** berproporsi bahu–kepala jelas (tanpa fitur wajah manusia) yang menjatuhkan bayangan nyata di dalam ruang 3D.
- **Render akhir:** `python3 .claude/skills/camera-story-edit/scripts/render.py output/project.json output/final.mp4`.

## 5. Kontrak Anti-Overlap 2.5D/3D (WAJIB — `lib3d/stage25d.js`)
1. **Diegetik 3D vs Non-Diegetik 2D:** langit, bintang, matahari, bulan, awan, dan burung **WAJIB di dalam `THREE.Scene`** lewat `createSkyWorld3D()` (`depthTest: true`) agar otomatis tertutup bukit/bangunan/pohon. `<canvas>` overlay 2D **hanya** untuk UI (watermark `@valsyz7`, thumbnail, badge/pill, ayat, caption, vignette, transisi).
2. **`WorldLayout` + `Y_LAYER`:** daftarkan seluruh bangunan, jalan (`path`), petak (`plot`), properti (`prop`), pohon (`tree`), dan jalur karakter (`walkLane`) dengan `createWorldLayout()` — validasi tabrakan AABB XZ sebelum render penuh. Karakter 2.5D *billboard* hanya bergerak di `walkLane`, **bukan** di dalam petak/tanaman. Pakai `Y_LAYER` agar tanah tidak menembus bingkai kayu atau z-fighting.
3. **`swapStage()` saling eksklusif:** jangan mengalikan dua `easeOutBack` bersamaan pada satu slot (shrink keluar dulu → baru pop masuk).
4. **Split-screen / Cutaway:** gunakan `renderSplitViewports()` (dual WebGL scissor viewport dengan dua kamera terpisah), **bukan** `ctx.clip()` paksa pada satu kamera yang memotong kepala karakter/bangunan.
5. **Audit otomatis sebelum render penuh:** wajib panggil `auditFrame()` (`window.__AUDIT()`) pada still QA — cek 0 tabrakan AABB, 0 partikel di dalam bangunan/dekat lensa, dan cek proyeksi 3D→2D subjek terhadap zona `caption` / `judul` / `ayat`.

## 6. 22 Teknik Sinematik Adaptif (`lib3d/cinema3d.js`)
Seluruh adegan 2.5D/3D di mode **`#24` (`camera-story-edit`)** dapat memanggil `lib3d/cinema3d.js` + `selectLookForStory(context)` agar kualitas visual menyesuaikan **alur cerita, narasi, cuaca, waktu, dan ide** (tidak asal memasang semua efek):
1. Noise Displacement (`displaceGeometry`) · 2. Procedural Modeling (`createProceduralRock`/`Tree`/`Arch`) · 3. Instanced Foliage (`createInstancedFoliage`) · 4. PBR Materials · 5. Shadow Mapping (`configureShadowRig`) · 6. Water Shader (`createWaterShader`) · 7. Volumetric Light (`createVolumetricBeam`) · 8. Golden Hour Sky (`createAtmosphericSky`) · 9. Particle System (`createParticleSystem`) · 10. Bloom + Color Grading (`createCinemaComposer`) · 11. Photo Texture (`loadPhotoOrProceduralPBR`, fallback prosedural) · 12. Normal Map · 13. Roughness Map (basah/kering) · 14. Ambient Occlusion (`aoMap` + `createContactAO`) · 15. HDRI Sky (`createHDRIEnvironment`) · 16. Soft Shadow (`PCFSoftShadowMap`) · 17. Translucency (daun tembus cahaya) · 18. Wet Reflection (`createWetReflectionOverlay`) · 19. Particles asap/uap/cipratan/hujan/debu/bara · 20. Bloom selektif · 21. Motion Blur tepi saat kamera cepat · 22. Color Grade filmis.
