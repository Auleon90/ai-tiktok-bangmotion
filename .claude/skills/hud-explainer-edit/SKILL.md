---
name: hud-explainer-edit
description: Edits vertical 9:16 narrated explainer videos in a motion-graphics style with word-by-word highlighted captions, a persistent clock and counter HUD, color-coded scene backgrounds, labels and cards that appear on cue, and soft crossfades. Use when the user asks for an educational or story explainer (Reels, TikTok, Shorts) in "gaya infografis bercerita", "explainer dengan jam dan penghitung", or "edit seperti video referensi kedua".
---

# HUD Explainer Edit

Meniru **gaya editing** video referensi, bukan isi, tema, karakter, maskot, atau watermark-nya. Gunakan aset dan data milik user.
Spesifikasi terukur: `references/style-analysis.md`.
Arahan visual ilustrasi vektor datar (diekstrak dari `#25.mp4`): `references/visual-style-spec.md`.

## Aturan inti
1. **Cold open:** 1,5 dtk pertama kartu hook (badge kecil + judul 2-3 baris, baris kunci kuning) di atas adegan paling menarik, lalu 3-6 dtk kilasan taruhannya. Kartu judul seri (opsional) baru muncul setelah cerita pembuka (~30 dtk pada video 10 menit).
2. **Satu ide = satu visual.** Sesuatu yang baru muncul tiap 2-4 dtk: label, kartu, panah, sorotan, atau gerak kamera. Elemen muncul tepat saat katanya diucapkan.
3. **HUD menetap** bila cerita punya taruhan yang berjalan (waktu, biaya, jumlah): jam di kiri, angka di kanan, keterangan sumber kecil di bawah angka. Angka naik mulus. Saat masalah teratasi, bingkai menjadi hijau dan angka berhenti; setelah itu HUD dihilangkan.
4. **Caption karaoke:** satu frasa 2-6 kata dalam kotak gelap membulat di ~77% tinggi; hanya kata yang sedang diucapkan berwarna kuning.
5. **Warna latar = lokasi/mode**, konsisten sepanjang video (tema di bawah).
6. **Warna label = makna:** `yellow` sorotan, `white` keterangan netral, `red` bahaya/salah, `green` aman/benar, `blue` alat/pilihan.
7. **Daftar dibangun bertahap:** item muncul satu per satu, item aktif berbingkai kuning (`active`), item tidak relevan diredupkan (`dim`).
8. **Transisi:** dissolve 0,25 dtk sebagai standar; `cut` untuk pergantian dalam keluarga visual yang sama; `blink` sekali untuk momen syok.
9. **Jeda dramatis** 1-1,5 dtk hanya sebelum hasil klimaks.
10. **Angka faktual wajib bersumber.** Tulis sumbernya di layar. Jangan mengarang statistik; minta user bila belum ada.
11. **Penutup** kembali ke adegan pembuka dengan keadaan berubah, lalu satu pertanyaan untuk penonton.

## Alur kerja
1. Kumpulkan voice-over, ilustrasi (PNG transparan atau latar), data, sumber, musik/SFX. Skill ini tidak membuat suara atau ilustrasi.
2. Ambil timestamp per kata dari TTS atau transkripsi (mis. faster-whisper bila terpasang). Jika tidak ada, minta; jangan menebak.
3. Bagi naskah menjadi adegan; tiap adegan: tema, elemen, waktu muncul, gerak kamera, transisi.
4. Tulis `project.json` (lihat `examples/project.json`).
5. Render: `python scripts/render.py project.json output.mp4` (ffmpeg, Pillow, numpy, opencv-python).
6. Cek dengan `ffmpeg -i output.mp4 -vf "fps=1,scale=216:-1,tile=6x3" cek_%02d.png`: tidak ada elemen bertumpuk, teks terpotong, atau area HUD (y<270) dan caption (y>1420) tertimpa.

## Format project.json (kanvas 1080x1920)
- `scenes[]`: `dur`, `theme` (`home, anatomy, cells, alert, clinic, vessel, night`), opsional `bg` (gambar/video/`.sculta`), opsional `sculta` (`{"file"|"code", "size", "view", "frames", "orbit", "dark_bg", "scale", "y_offset", "export_glb", "strict"}`), `keys` `[t,cx,cy,zoom]`, `transition` `{type: cut|dissolve|blink, dur}`, `elements[]`.
- Elemen: `t` muncul, `end` hilang (relatif ke adegan), `x`,`y` = titik tengah, `world: true` bila ikut digerakkan kamera.
  - `image`: `src`, `w`
  - `sculta`: `src`/`file`/`code`, `w`, opsional `size`, `view`, `frames`, `orbit`, `export_glb`, `strict` (latar putih Sculta otomatis di-key transparan di atas `theme` scene)
  - `pill`: `text`, `color`, opsional `size`
  - `title`: `text` (pakai `\n`), `size`, `highlight` (indeks baris kuning)
  - `number`: `value`, `label`, `color`, `count` (detik hitung naik)
  - `card`: `text`, `w`, `active`, `dim`
  - `dots`: `filled` (0-100), `color`, `label`
- `hud`: `start`, `end`, `label`, `note`, `unit`, `resolved` (detik bingkai hijau), `keys` `[[t,"07.00",0], ...]` (waktu global; jam dan angka diinterpolasi).
- `words[]` `{word,start,end}`; `voice`, `music`, `sfx[]` `{src,t,gain}`, `font`, `lufs`.

## Dukungan 3D Sculta (tanpa GPU)
Memakai engine bersama `scripts/sculta_helper.py` (membutuhkan `sculta` atau `npx -y sculta-3d`). Bisa dipakai sebagai latar scene (`"bg": "model.sculta"` atau `"sculta": {...}`) maupun sebagai elemen cue (`"type": "sculta"`). Latar putih studio otomatis dihilangkan sehingga objek 3D menyatu langsung dengan `theme` radial/grid scene. Mendukung `{T}`, `{ANGLE}`, `{FRAME}`, `{FRAMES}`, `orbit`, dan `export_glb`.

Font referensi mirip **Nunito ExtraBold**; unduh dari Google Fonts dan isi `font` dengan path `.ttf`-nya.
