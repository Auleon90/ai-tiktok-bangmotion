---
name: cinematic-story-edit
description: Edits vertical 9:16 videos in a cinematic storytelling serial style with built-in headless 3D Sculta rendering — bold quote hook, location tags, word-by-word dialogue captions, serif episode title, whip-pan and eye-blink transitions, dark vignette with cold-to-warm grade, cliffhanger end card, and parametric 3D Sculta scenes (.sculta/Sculta-Pipe → PNG/GLB, zero GPU). Use when asked to render a Reels, TikTok or Shorts story, drama or narrative video in style #27 (gaya edit sinematik bercerita).
---

# Cinematic Story Edit (Gaya #27 — dengan Dukungan 3D Sculta)

Skill ini mengatur **gaya editing sinematik 9:16** sekaligus mendukung **render aset/animasi 3D Sculta tanpa GPU** (`sculta-3d`, bahasa `Sculta-Pipe` → PNG studio multi-part & opsional `.glb`). Topik, naskah, karakter, nama akun, dan materi tetap diambil dari pengguna.

Ukuran, warna, posisi, dan waktu lengkap ada di `resources/style-guide.md`. Baca sebelum mengedit.
Arahan visual 2D anime/novel grafis & pemakaian Sculta 3D yang tepat (diekstrak dari `#27.mp4`): `resources/visual-style-spec.md`.
Sub-profil **`urban-cinema`** (diekstrak dari `medic.mp4`, clean soft-PBR + kendaraan/kota Indonesia + *real-time rear-view mirror* + chibi *faceless* + caption 1 kata putih/kuning tanpa kotak): `resources/medic-style-analysis.md`, helper `lib3d/urban3d.js`, dan aset Sculta `.glb` di `models/glb/` (`ambulance.glb`, `suv_black.glb`, `fire_truck.glb`, `ruko_block.glb`).
Semua profil 3D/2.5D **wajib** memakai guard-rail anti-overlap `lib3d/stage25d.js` (`createSkyWorld3D`, `createWorldLayout`, `swapStage`, `renderSplitViewports`, `auditFrame`).

## Alur kerja

1. Kumpulkan materi: klip/gambar **atau** skrip 3D `.sculta` (lihat bagian Dukungan 3D Sculta di bawah), naskah/dialog beserta timestamp (mis. dari VO Cartesia `scripts/tts.py`), handle akun (default repo `@valsyz7`), dan judul episode. Jangan mengarang dialog atau fakta.
2. Susun beat, lalu tulis `project.json` mengikuti `examples/project.json` (media gambar/video) atau `examples/project-sculta.json` (scene 3D Sculta).
3. Render:
   ```bash
   python3 .claude/skills/cinematic-story-edit/scripts/render.py output/project.json -o output/final.mp4
   ```
   Dependensi: `python3`, `numpy`, `Pillow`, `ffmpeg`/`ffprobe`, dan untuk scene 3D: `npx -y sculta-3d` (atau binary `sculta` global).
4. Cek hasil (QA visual): ambil frame di frame 0 (hook/thumbnail), satu transisi `whip`, satu `title`/`caption`, scene `blink`, dan `end_card`. Pastikan teks tidak terpotong, watermark `@valsyz7` selalu terlihat, dan objek 3D utuh di zona aman.

## Dukungan Render 3D Sculta (Tanpa GPU)

Setiap scene di `project.json` dapat memakai sumber 3D Sculta sebagai pengganti `src` (atau `src` langsung menunjuk file `.sculta`):

```json
{
  "duration": 3.0,
  "grade": "cold",
  "push_in": 0.04,
  "sculta": {
    "file": "models/astrolabe.sculta",
    "size": 768,
    "view": "iso",
    "frames": 18,
    "orbit": [0, 36],
    "dark_bg": true,
    "export_glb": "models/astrolabe.glb",
    "y_offset": 0.43,
    "scale": 0.92
  }
}
```

### Parameter `sculta`

| Field | Default | Fungsi |
|---|---|---|
| `file` | — | Path file `.sculta` (relatif terhadap `project.json`). Alternatif: `code` (string `Sculta-Pipe` inline). |
| `size` | `1024` | Resolusi render PNG persegi dari Sculta (`512`–`1024`). Untuk animasi banyak frame, `640`–`768` cepat & tajam. |
| `view` | `"iso"` | Sudut kamera studio: `iso`, `front`, `back`, `right`, `left`, `top`, `quad`. |
| `frames` | `1` | Jumlah frame 3D unik yang dirender untuk scene ini. `> 1` membuat animasi 3D nyata (diinterpolasi mulus ke 30 fps). |
| `orbit` | `[0, 0]` | Rotasi turntable otomatis `[awal_deg, akhir_deg]` di sumbu Z pada tiap frame. |
| `dark_bg` | `true` | Hapus latar putih studio Sculta (flood-fill tepi) lalu komposit ke latar gelap sinematik sesuai `grade` (`cold`/`neutral`/`warm`). |
| `scale` | `0.92` | Skala objek 3D terhadap lebar frame 1080 px. |
| `y_offset` | `0.43` | Posisi vertikal pusat objek 3D (`0.0`–`1.0`), default di atas zona caption (`y≈1504`). |
| `export_glb` | `null` | Opsional: simpan mesh watertight `.glb` (relatif ke `project.json`) untuk dipakai ulang di `lib3d/` (Three.js). |
| `strict` | `true` | Aktifkan validasi watertight `--strict` di Sculta. |

### Template variabel animasi di `.sculta`

Skrip `.sculta` boleh memakai placeholder berikut untuk animasi antar-frame (bukan hanya putar turntable):
- `{T}` — progres scene `0.0000` sampai `1.0000`
- `{ANGLE}` — sudut orbit saat ini (derajat)
- `{FRAME}` — indeks frame saat ini (`0..frames-1`)
- `{FRAMES}` — total frame

Jika skrip tidak memakai `{ANGLE}`, dan `orbit` diisi `[start, end]` yang berbeda, `render.py` otomatis menambahkan rotasi Z pada semua part scene sebelum merender.

## Struktur beat (video 45–60 detik)

| Waktu | Beat | Elemen |
|---|---|---|
| 0–2 s | Hook 1: pertanyaan/kalimat mengejutkan | hook besar (utuh di frame 0) + badge episode + tag |
| 2–6 s | Hook 2: kontras/jawaban | whip, teks hook ganti |
| 6–16 s | Setup | tag waktu-tempat, caption dialog |
| 16–21 s | Judul | judul serif kiri atas |
| 21–49 s | Eskalasi | shot 5–8 s, caption, tag kontras |
| 49–54 s | Puncak | blink, reaksi, audio memuncak |
| 54–57 s | Cliffhanger | end card hitam |

## Aturan inti

- 10 segmen utama per ±57 detik; rata-rata 5–6 s. Ritme datang dari teks dan gerak, bukan potongan cepat.
- Transisi utama whip-pan horizontal. Blink hanya 1–2 kali, untuk momen "sadar/kaget". Fade ke hitam sebelum end card.
- Maksimal satu teks utama di layar: hook, judul, atau caption. Tag lokasi/arah boleh menemani.
- Kamera dominan diam; push-in pelan (sekitar 4%/s) hanya pada detail penting.
- Jangan pakai zoom punch, glitch, stiker, emoji, atau font warna-warni.
- **Aturan repo `@valsyz7`:**
  - Watermark `@valsyz7` wajib terlihat dari frame 0 hingga frame terakhir termasuk end card (`"handle": "@valsyz7"`).
  - Audio default tanpa musik & tanpa ambience (VO + SFX saja) kecuali diminta pemilik.
  - Konten Islami: tanpa wajah manusia / sosok Nabi ﷺ atau sahabat dalam bentuk gambar AI maupun 3D. Gunakan benda/simbol, arsitektur, mekanisme, atau bentuk abstrak.
  - Caption TikTok tetap wajib format 3 bagian (Hook, Penjelasan, CTA) + blok `📚 Sumber:` + `#creatorsearchinsights #videofypシ゚`.
