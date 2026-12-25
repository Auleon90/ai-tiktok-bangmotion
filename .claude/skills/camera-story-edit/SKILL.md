---
name: camera-story-edit
description: Edits vertical 9:16 narrated short videos with a continuous virtual camera that follows the voice-over, 1-2 word centered captions, gapless narration and sparse motivated transitions. Use when the user asks to edit a short, Reels, TikTok or storytelling video in this style ("gaya kamera bercerita", "edit seperti video referensi", narrated explainer, faceless story).
---

# Camera Story Edit

Meniru **gaya editing** video referensi, bukan isi, tema, karakter, atau artwork-nya. Gunakan aset milik user.
Angka detail dan bukti pengukuran: `references/style-analysis.md`.
Arahan visual 2.5D/3D (diekstrak dari `#24.mp4`): `references/visual-style-spec.md`.

## Aturan inti
1. **Narasi adalah timeline.** Voice-over tanpa jeda panjang (~3,5-4 kata/detik). Semua gerak dikunci ke timestamp kata.
2. **Kamera menunjuk apa yang diucapkan.** Saat subjek disebut, pan/push ke subjek itu. Saat ide melebar, pull back. Gerak 0,4-0,8 dtk, ease in-out, lalu drift sangat pelan (zoom +0,02 s.d. +0,05). Jangan pernah diam total.
3. **Jangan memotong jika kamera bisa bergerak.** Satu latar dipakai 3-12 dtk dengan beberapa reframe. Ganti latar rata-rata tiap ~4 dtk.
4. **Caption:** 1-2 kata (frasa pendek boleh sampai 3), posisi tetap di tengah pada ~70% tinggi, putih, outline hitam, bayangan lembut. Ganti langsung: tanpa pop, tanpa karaoke, tanpa warna highlight, tanpa emoji.
5. **Transisi hemat:** utamakan gerak kamera; lalu dissolve 0,2 dtk untuk pindah waktu/tempat; `cut` hanya untuk momen pertanyaan/reveal; satu transisi spesial (`split`) pada klimaks.
6. **Frame pertama sudah bergerak** dan kata pertama mulai di 0,0 dtk. Tanpa intro, judul, atau logo.
7. **Penutup membayar pembuka:** kembali ke visual yang pernah muncul dengan satu perubahan, lalu selesai tepat setelah kata terakhir. Tanpa outro.

## Alur kerja
1. Minta/kumpulkan: voice-over, gambar atau klip per adegan, (opsional) musik dan SFX. Skill ini tidak membuat aset atau suara.
2. Dapatkan timestamp per kata dari TTS, atau transkripsi (mis. faster-whisper bila terpasang). Jika tidak ada keduanya, minta user; jangan menebak.
3. Buat shot list: untuk tiap kalimat tentukan subjek, framing (`wide` zoom 1.0, `medium` 1.25, `close` 1.6), dan jenis transisi.
4. Tulis `project.json` (contoh di `examples/project.json`).
5. Render: `python scripts/render.py project.json output.mp4` (butuh ffmpeg, Pillow, numpy, opencv-python).
6. Cek: `ffmpeg -i output.mp4 -vf "fps=2,scale=216:-1,tile=6x3" sheet_%02d.png`, lalu lihat: subjek tidak terpotong, caption tidak menutupi wajah, tidak ada frame statis panjang. Perbaiki lalu render ulang.

## Format project.json
- `scenes[]`: `src` (gambar/video/`.sculta`), **atau** `sculta` (`{"file"|"code", "size", "view", "frames", "orbit", "dark_bg", "scale", "y_offset", "export_glb", "strict"}`), `dur` (detik), `keys` = `[t, cx, cy, zoom]` (t relatif ke adegan; cx/cy 0-1; zoom >= 1), `transition` = `{"type": "cut|dissolve|whip|zoom|split", "dur": 0.2}` (cara MASUK ke adegan), opsional `grade` = `warm|night`.
- `words[]`: `{"word","start","end"}`; script mengelompokkannya jadi caption. Atau isi `captions[]` = `{"text","start","end"}` manual.
- `voice`, `music`, `sfx[]` = `{"src","t","gain"}`, opsional `font` (path), `lufs`.
- Total `dur` harus sama dengan panjang voice-over.

## Dukungan 3D Sculta (tanpa GPU)
Scene dapat memakai `"src": "models/objek.sculta"` atau field `"sculta": { ... }` (engine bersama `scripts/sculta_helper.py`). Mendukung template animasi `{T}`, `{ANGLE}`, `{FRAME}`, `{FRAMES}`, `orbit: [awal, akhir]`, latar radial sesuai `grade`, dan opsi `export_glb`. Gerak kamera virtual (`keys`) dan semua transisi tetap berjalan di atas frame 3D.

Untuk gambar diam, siapkan resolusi minimal 1,6x output (1728x3072) agar close-up tidak pecah.
