# Spesifikasi Visual Identik — Mode #27 (`cinematic-story-edit`)

*Diekstrak langsung dari video referensi `#27.mp4` (60,8 dtk, 576×1024, 30 fps).*

## 1. Identitas Visual (Cinematic 2D Anime / Illustrated Graphic-Novel Serial)
- **Medium:** **Ilustrasi sinematik *full-bleed* bernuansa anime / novel grafis** (berwarna hangat-gelap, garis tinta halus, pencahayaan dramatis), **bukan** objek CAD 3D yang mengambang di tengah latar hitam kosong.
- **Kunci yang membuat `#27` terasa dramatis & menyentuh hati:**
  1. **Lingkungan penuh (*full-bleed environment*):** setiap shot memiliki dunia utuh (jembatan penyeberangan/stasiun, warung/kamar, papan reklame/TV berita, langit berawan berlapis, kerumunan kota).
  2. **Blocking kamera ala film:** bergantian *wide establishing shot* → *medium over-the-shoulder* → *close-up* ekspresi/reaksi → *reverse angle* arah kontras (barat vs timur!).
  3. **Kontras cahaya Barat vs Timur:** langit oranye-merah pekat untuk ketegangan/anomali (`ARAH BARAT`) vs cahaya langit dingin/pucat-emas untuk kebingungan & perbandingan (`ARAH TIMUR`).
  4. **Grade & Vignette:** *vignette* kuat, luma rata-rata rendah (±65/255), gradasi warna mengikuti emosi (`cold` → `neutral` → `warm`).
  5. **Transisi naratif hemat:** *whip-pan* horizontal (motion blur 0,3–0,45 dtk) untuk pindah sudut/lokasi, *eye-blink* (kelopak hitam melengkung ±0,25 dtk) untuk momen sadar/kaget, *fade* ke hitam menuju *end card cliffhanger*.

## 2. Catatan Penting Tentang 3D Sculta di Mode #27
- **Jangan** merender Sculta hanya `5 frame/scene` di atas latar polos untuk cerita dramatis — itu membuat visual terlihat kaku, patah-patah, dan kehilangan emosi film.
- **Gunakan Sculta dengan tepat (2 cara):**
  1. **Hero Prop / Insert Shot:** gunakan `.sculta` untuk properti mekanis/arsitektur penting (kompas, jam, gerbang, astrolabe, globe) lalu **ekspor `.glb`** ke **Three.js** (`lib3d/`) untuk pencahayaan dramatis, kabut atmosfer, dan gerak kamera halus **30 fps**.
  2. **Latar 2D Sinematik / Animasi Canvas2D 30 fps:** untuk adegan bercerita emosional (siluet *faceless* ibu & anak, jendela berkibar, langit barat membara, kota panik, kaligrafi Arab emas), gunakan ilustrasi 2D penuh *full-bleed* atau animasi Canvas2D/HyperFrames 30 fps yang hidup.

## 3. Elemen Grafis & Tipografi
- **Frame 0 (Thumbnail):** kutipan hook besar 2–3 baris (putih krem `#F1E3D4` + baris terakhir emas `#E8C58E`), badge merah (`EPISODE 1 DARI 4` / seri), tag lokasi (`ARAH BARAT`).
- **Judul Seri/Episode:** serif rata kiri (`Playfair Display`), *wipe* kiri→kanan `0,6 dtk`.
- **Caption Dialog:** italic bold dalam kotak gelap 65%, kata muncul mengikuti suara, nama pembicara kapital emas kecil di atasnya.
- **End Card:** latar hitam pekat, eyebrow emas, headline pertanyaan serif 2 baris, tombol pil outline `Follow @valsyz7`, watermark `@valsyz7` tetap tampil di seluruh video.
