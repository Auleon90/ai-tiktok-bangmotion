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
- **Latar & Properti 3D:** Bangun properti solid (*watertight*) memakai **Sculta** (`.claude/skills/sculta/`, v0.5.1) → ekspor `.glb` → render di **Three.js** (`lib3d/`) dengan pencahayaan atmosferik, **atau** siapkan gambar/klip *2.5D layered diorama* resolusi tinggi (≥ 1728×3072 untuk *close-up* tajam).
- **Karakter:** Untuk konten Islami `@valsyz7`, gunakan karakter **2D *faceless*** (tanpa fitur wajah manusia) dengan gestur tubuh yang jelas.
- **Render akhir:** `python3 .claude/skills/camera-story-edit/scripts/render.py output/project.json output/final.mp4`.
