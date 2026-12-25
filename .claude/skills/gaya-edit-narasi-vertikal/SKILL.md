---
name: gaya-edit-narasi-vertikal
description: Mengedit video vertikal bernarasi (TikTok/Reels/Shorts) dengan gaya judul hook dua warna, caption karaoke per kata, gerak kamera halus di setiap shot, hard cut mengikuti jeda suara, sedikit dissolve, dan audio berlapis. Gunakan saat diminta mengedit, merakit, atau memberi caption video pendek bernarasi dengan gaya ini, apa pun topiknya.
---

# Gaya Edit Narasi Vertikal

Skill ini hanya mengatur CARA MENGEDIT. Topik, naskah, karakter, gaya gambar, dan merek berasal dari pengguna.
Jangan menyalin logo, watermark, atau aset dari video referensi.
Arahan visual 3D *cel-shaded* & pipeline Sculta→Three.js (diekstrak dari `#26.mp4`): `references/visual-style-spec.md`.

## Format
- 1080x1920, 30 fps, H.264 + AAC, durasi ideal 45-75 detik.

## Alur kerja
1. Kumpulkan bahan: visual per shot (gambar/video), voice-over, lalu (opsional) musik, ambience, SFX, logo.
   Jika ada bahan wajib yang kurang (visual atau VO), tanyakan. Jangan mengarang aset.
2. Ambil timestamp per kata dari VO (mis. faster-whisper dengan `word_timestamps=True`, bila terpasang).
   Jika tidak ada, perkirakan dari jeda audio dan panjang kata, lalu beri tahu pengguna bahwa sinkronnya perkiraan.
3. Susun `project.json` mengikuti `resources/project.example.json`, dengan aturan di bawah.
4. Render: `python3 scripts/render.py project.json` (butuh ffmpeg dan Pillow).
5. Cek hasil: ambil beberapa frame, pastikan caption tidak menutupi subjek dan highlight sinkron.

## Ritme & potongan
- Rata-rata satu shot 3-3,5 detik; rentang 2-7 detik. Shot panjang hanya jika geraknya terus berkembang.
- Potong di jeda kalimat atau pergantian ide, bukan di tengah kata.
- Default **hard cut**. **Dissolve 0,4 dtk** hanya untuk pergantian lokasi/babak (maks. ~3 per menit).
- Tanpa transisi heboh (glitch, spin, whip, flash).
- Selang-seling ukuran shot: close-up, medium, wide, top-down. Hindari dua framing sama berurutan.

## Gerak
- Setiap shot bergerak; tidak ada frame diam. Gerak pelan dengan ease in-out, zoom 1.00-1.12.
- `push_in` untuk penekanan/pertanyaan, `pull_out` untuk reveal/konteks, `tilt_up` untuk mengarah ke "jawaban",
  `pan_left`/`pan_right` untuk mengikuti gerak.

## Judul hook (0 - 2,8 dtk)
- Dua baris di atas-tengah (y = 15,6% dan 21,8%). Baris 1 putih, baris 2 kuning.
- Muncul di frame pertama, tanpa animasi masuk. Caption karaoke tetap berjalan di y = 45%.
- Isi: 2-4 kata per baris, berupa kontradiksi atau rasa penasaran.

## Caption karaoke
- Font Baloo 2 ExtraBold (Google Fonts; identifikasi visual, bukan kepastian). Huruf kapital normal, bukan all caps.
- Putih `#FFFFFF`, kata aktif `#F9C461`, outline navy gelap `#17162F` ~7 px, tanpa kotak latar.
- Tinggi huruf kapital ~47 px pada lebar 1080. Ukurannya sedang, bukan raksasa.
- 2-5 kata per frasa, **satu baris**, rata tengah. Pecah di tanda baca/jeda napas.
- Kata aktif hanya berganti warna: tanpa pop, scale, atau bounce. Frasa berganti langsung tanpa fade.
- Posisi mengikuti ruang kosong, ganti hanya saat ganti shot: atas 15%, tengah 45%, bawah 77%.
- Saat jeda panjang (> 0,8 dtk) caption hilang; biarkan visual bernapas.

## Struktur tempo
| Waktu (video 68 dtk) | Fungsi | Perlakuan |
|---|---|---|
| 0-5 dtk | Hook | Judul + aksi langsung, palet hangat/menonjol |
| 5-26 | Masalah | Dissolve ke palet utama, diakhiri pertanyaan + tilt ke ruang kosong |
| 26-50 | Pembuktian | Selang-seling wide dan close-up, satu percobaan per shot |
| 50-62 | Payoff | Visual paling megah, pull_out, musik mengembang |
| 62-68 | Penutup | Kalimat rangkuman pendek, logo fade-in ~2 dtk terakhir |

Untuk durasi lain, skalakan proporsional.

## Warna & visual
- Satu palet dominan per babak; puncak cerita paling terang. Perubahan palet menandai babak.
- Subjek tajam, latar lembut (depth of field) dan sisakan ruang kosong untuk caption.
  Ini sifat aset sumber; jangan dipaksakan dengan blur seluruh frame.

## Audio
- VO dominan. Musik lembut di bawahnya dengan ducking, mengembang di jeda dan payoff.
- Ambience berganti sesuai lokasi adegan. SFX kecil pada aksi penting.
- Jeda antarkalimat 0,3-1 detik. Master -14 LUFS.

## Watermark & penutup (opsional, milik pengguna)
- Ikon kecil semi-transparan di kiri bawah (x 9,5%, y 77,6%).
- Logo penutup di tengah (y 41%, lebar ~54%), fade-in 0,4 dtk di atas shot terakhir yang masih bergerak.

## Dukungan 3D Sculta (tanpa GPU)
Setiap shot di `shots[]` dapat memakai `"file": "models/objek.sculta"` atau field `"sculta": {"file"|"code", "size", "view", "frames", "orbit", "dark_bg", "scale", "y_offset", "export_glb", "strict"}` (engine bersama `scripts/sculta_helper.py`). Render otomatis menjadi klip intermediate MP4 lalu masuk ke pipeline `motion` (`push_in`/`pull_out`/`tilt_up`/`tilt_down`/`pan_left`/`pan_right`) dan transisi `cut`/`dissolve`. Mendukung `{T}`, `{ANGLE}`, `{FRAME}`, `{FRAMES}`, `orbit`, latar radial sesuai `grade` (default `night`), dan `export_glb`.
