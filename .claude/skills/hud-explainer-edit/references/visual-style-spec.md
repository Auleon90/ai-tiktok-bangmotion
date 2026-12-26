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
