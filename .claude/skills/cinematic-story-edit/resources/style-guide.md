# Style guide (diukur dari video referensi, diskalakan ke 1080x1920, 30 fps)

## Teks
Font utama (urutan fallback di `scripts/render.py`):
- **Plus Jakarta Sans ExtraBold** (`assets/fonts/lemo/jakarta-800.woff2` atau `PlusJakartaSans-ExtraBold.ttf`) untuk UI/hook/tag/badge.
- **Playfair Display** / **DM Serif Display** (`assets/fonts/playfair-display-latin-800-normal.woff2` atau `DMSerifDisplay-Regular.ttf`) untuk judul serif.
- Fallback italic: `FreeSansBoldOblique.ttf` / `DejaVuSans-BoldOblique.ttf` / `assets/fonts/playfair-display-latin-400-italic.woff2`.
Taruh `.ttf` kustom di `resources/fonts/` bila ingin mengganti font.

| Elemen | Posisi (y pusat) | Ukuran | Gaya | Animasi |
|---|---|---|---|---|
| Watermark handle | x75, y167 | 28 | krem, opacity 25%–34%, renggang | statis, aktif di seluruh video termasuk end card |
| Tag lokasi/arah | 317, tengah | 40 | bold kapital; kotak merah tua #480601 atau hitam #0C0400, teks #E9CBB3 | fade 0.2 s |
| Tag waktu | kiri atas, y250 | 26 | kapital, kotak gelap | fade |
| Badge episode | 1152 | 36 | kapital, kotak #901C19 | menempel di hook |
| Hook | 1275–1470 | 84 | ExtraBold, putih krem #F1E3D4, baris terakhir emas #E8C58E, outline gelap, pakai tanda kutip | tanpa animasi masuk (utuh di frame 0); ganti tepat di tengah whip |
| Nama pembicara | 1440 | 24 | kapital renggang, emas | saat pembicara muncul |
| Caption dialog | 1504 | 44 | bold italic, kutip, kotak hitam 65% selebar kalimat penuh | kata muncul satu per satu mengikuti suara (±0.3–0.5 s); posisi kata tetap |
| Eyebrow judul | x69, y268 | 30 | kapital renggang, emas #B8915F | wipe |
| Judul | x69, y355 | 96 | serif, krem #EFE0CC, rata kiri | wipe kiri ke kanan 0.6 s, tahan 2 s, fade out |
| Subjudul | x69, y425 | 24 | kapital renggang | fade setelah judul |

## End card (2.4–2.8 s, latar hitam)
Eyebrow emas renggang (y579) "EPISODE 2 SEGERA"; headline serif 2 baris berupa pertanyaan (y677, 776); disclaimer kecil 2 baris (y916, 970); tombol pil outline "Follow @handle" (y1093); ajakan kecil (y1180). Watermark handle tetap tampil.

## Komposisi 3D Sculta (Mode Gelap Sinematik)
- Sculta default merender latar studio terang (~`rgb(246,248,252)`). Saat `dark_bg: true` (default), renderer menghapus latar terang yang terhubung ke tepi kanvas (flood-fill ber-feather) agar highlight putih/metalik di dalam objek tetap utuh.
- Latar gelap radial disesuaikan dengan `grade`:
  - `cold`: biru-slate gelap (`#0B121D` → `#1B2A3E`)
  - `neutral`: arang-obsidian (`#0E0D0C` → `#29231D`)
  - `warm`: perunggu-espresso (`#140B05` → `#3A2411`)
- Objek 3D ditempatkan di `y_offset` ≈ `0.43` (sekitar `y=825` pada kanvas 1920 px) dengan `scale` `0.90–0.96` sehingga siluet utuh dan tidak menabrak hook/caption di bawah (`y≥1150`).

## Transisi
- **Whip-pan**: 0.3–0.45 s (renderer 12 frame), motion blur horizontal memuncak di titik ganti. Teks hook/caption tetap tajam.
- **Blink**: kelopak hitam melengkung menutup dan membuka, ±0.25 s, tertutup 2 frame.
- **Gerak dalam shot**: perpindahan ke detail lewat gerak kamera atau animasi parameter `{T}`/`{ANGLE}` di skrip Sculta.
- **Fade ke hitam** sebelum end card.

## Warna
- Vignette kuat; bagian atas dan bawah digelapkan agar teks terbaca. Luma rata-rata rendah (±65/255).
- Grade mengikuti emosi: `cold` (abu, desaturasi) di awal, `neutral` di tengah, `warm` (emas/amber) menuju puncak.

## Audio
- Target renderer: `-14 LUFS`, true peak `-1 dBTP`, `LRA 7`.
- Default repo `@valsyz7`: tanpa musik dan tanpa ambience kecuali diminta pengguna (`"music": null`). Field top-level `"vo"` opsional untuk menambahkan file VO Cartesia langsung.
