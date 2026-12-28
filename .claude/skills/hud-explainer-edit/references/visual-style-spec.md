# Spesifikasi Visual Identik — Mode #25 (`hud-explainer-edit`)

*Diekstrak langsung dari video referensi `#25.mp4` (10:07, 576×1024, 30 fps).*

## 1. Identitas Visual (Flat Illustrated Editorial Vector Infographic)
- **Medium:** **Ilustrasi vektor datar bersih** (*editorial explainer*), dikombinasikan dengan **HUD jam & penghitung taruhan menetap** di bagian atas layar.
- **Bukan foto/3D berat** — kekuatan mode ini ada pada **kejelasan visual medis/sains/edukasi** dan **perubahan tema warna per segmen**.
- **Ragam adegan ciri khas (wajib divariasikan agar tidak monoton):**
  1. **Adegan pembuka & penutup hangat (`home`):** ilustrasi ruang keluarga/kamar pastel hangat (krem, kayu muda, jendela terang) dengan karakter 2D bersih. *(Konten Islami: faceless tanpa wajah.)*
  2. **Diagram *cutaway* anatomi / mekanisme (`anatomy` / `vessel`):** penampang organ/saluran/mesin dengan label pil kuning/putih yang menunjuk tepat ke bagian yang dibahas + grafik pulsa/garis waktu di bawahnya.
  3. **Grid pemindaian / *scan* gelap (`anatomy` / `night`):** latar biru tua bergrid halus dengan deretan irisan bulat/pohon pembuluh putih bercahaya & pil merah untuk titik sumbatan/masalah.
  4. **Kartu perbandingan (*Do vs Don't*):** 2 kartu putih membulat di atas latar gelap dengan ikon centang hijau (`✓`) vs silang merah (`✗`).
  5. **Peta & matriks titik data:** angka besar kuning/emas di atas, siluet peta wilayah + matriks kotak/titik (*unit chart*) di bawah.
  6. **Matriks ikon kuantitatif:** grid bintang/titik rapat yang sebagian meredup/menghilang saat VO menjelaskan kehilangan/skala.

## 2. Palet Tema Latar
| Tema | Warna Utama | Kegunaan |
|---|---|---|
| `home` | Krem hangat `#F4E9D8` | Cerita sehari-hari, pembuka & penutup |
| `anatomy` | Biru tua bergrid `#0E1F38` | Scan, diagram, peta, data |
| `cells` | Ungu tua `#1F1238` | Mekanisme mikro/internal |
| `alert` | Hijau toska gelap `#0D2F2D` | Peringatan, miskonsepsi, risiko |
| `clinic` | Mint pucat `#E8F5F0` | Solusi, langkah praktis, tindakan |
| `vessel` | Merah marun `#4A141A` | Saluran, aliran, tekanan, urgensi |
| `night` | Biru malam `#0A1020` | Renungan, jeda, penekanan |

## 3. HUD & Caption
- **HUD Atas (menetap):** kotak gelap membulat (`y ≈ 95–255`), jam kiri (`07.00`) + angka penghitung kanan (`0 juta → 437 juta`), bingkai berubah **hijau** ketika masalah teratasi (`resolved: true`).
- **Caption Bawah:** 1 baris *word-by-word karaoke* (putih + kata aktif kuning `#F9C461`) dalam kotak gelap membulat di `y ≈ 1480`.

## 4. Pipeline Produksi (Sculta-Max) di Repo Ini
- Bangun model organ/mekanisme/penampang **multi-part *watertight*** di **Sculta** (`v0.5.1`, gunakan `cut`/`section` untuk *cutaway*) → ekspor `.glb` (**Y-up**) → render di **Three.js** (`1080×1920 @ 30 fps`) dengan grid medis gelap, partikel aliran animasi, `EdgesGeometry` halus, serta overlay HUD jam/penghitung menetap & karaoke kotak gelap.
  - **Orientasi sumbu glTF:** Sculta Z-up `(x, y, z)` diekspor ke glTF Y-up sebagai `(x, z, -y)` (jangan tambah `rotation.x = -Math.PI/2`). Putar **`obj.rotation.y = Math.PI`** bila sisi depan/penampang menghadap `+y` di Sculta agar menghadap kamera `+z` (`x` dan `z` ikut berbalik tanda). Selalu verifikasi *bounding box* `.glb` sebelum render penuh.
- **Render akhir:** `python3 .claude/skills/hud-explainer-edit/scripts/render.py output/project.json output/final.mp4`.

## 5. Kontrak Anti-Overlap 2.5D/3D (WAJIB — `lib3d/stage25d.js`)
1. **Diegetik 3D vs Non-Diegetik 2D:** objek lingkungan (langit, bintang, awan, matahari/bulan, burung, aliran/penampang) **WAJIB berada di `THREE.Scene`** (`depthTest: true`, `createSkyWorld3D()`). Overlay 2D hanya untuk HUD jam/penghitung, label pil, teks ayat, karaoke caption, dan watermark `@valsyz7`.
2. **`WorldLayout` + `Y_LAYER`:** daftarkan seluruh organ/mesin/bangunan/prop/karakter dengan `createWorldLayout()` dan validasi bebas tabrakan AABB XZ sebelum render. Gunakan `Y_LAYER` untuk menghindari z-fighting.
3. **`swapStage()` & `renderSplitViewports()`:** pergantian tahap diagram/benda harus saling eksklusif (tanpa *double-render* di satu slot); adegan *cutaway* split memakai dual scissor viewport.
4. **Audit otomatis (`auditFrame()` / `window.__AUDIT()`):** pastikan `0` tabrakan AABB, partikel bebas *exclusion zone* & jauh dari lensa, serta subjek 3D tidak menumpuk zona HUD atas (`y < 270`) maupun kotak karaoke bawah (`y > 1420`).

## 6. 22 Teknik Sinematik Adaptif (`lib3d/cinema3d.js`)
Seluruh adegan 2.5D/3D di mode **`#25` (`hud-explainer-edit`)** menggunakan `lib3d/cinema3d.js` + `selectLookForStory({ mode: 25, ... })` (default `indoor_explainer` yang bersih & fokus keterbacaan angka/HUD, dan otomatis mengaktifkan water/foliage/sky/particles/wet-reflection/volumetric/bloom/color-grade hanya bila konteks narasi menuntutnya):
1. Noise Displacement · 2. Procedural Modeling · 3. Instanced Foliage · 4. PBR Materials · 5. Shadow Mapping · 6. Water Shader · 7. Volumetric Light · 8. Golden Hour Sky · 9. Particle System · 10. Bloom + Color Grading · 11. Photo Texture (fallback prosedural) · 12. Normal Map · 13. Roughness Map · 14. Ambient Occlusion (`aoMap` + `createContactAO`) · 15. HDRI Sky · 16. Soft Shadow · 17. Translucency · 18. Wet Reflection · 19. Particles (asap/uap/cipratan/aliran mikro) · 20. Bloom selektif · 21. Motion Blur tepi · 22. Color Grade filmis.
