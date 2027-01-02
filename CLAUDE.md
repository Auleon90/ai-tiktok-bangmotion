# ai-tiktok-bangmotion

Repo ini berisi pipeline untuk generate TikTok motion graphic dengan voiceover Bahasa Indonesia.

## Skill tersedia

- `/bang-motion [prompt]` — generate TikTok MP4 ~60 detik dengan Cartesia TTS (sonic-3, timestamp per kata) + subtitle per kata.
- `/camera-story-edit` (`.claude/skills/camera-story-edit/`) — mode render/editing 9:16 dengan kamera virtual kontinu yang mengikuti timestamp kata VO, **dukungan render 3D Sculta tanpa GPU** (`scripts/sculta_helper.py`), caption 1–2 kata di tengah (~70% tinggi), narasi rapat tanpa jeda panjang, dan transisi hemat (`dissolve`, `cut`, `whip`, `zoom`, `split`).
- `/hud-explainer-edit` (`.claude/skills/hud-explainer-edit/`) — mode render/editing 9:16 infografis bercerita dengan HUD jam & penghitung menetap, tema latar per lokasi/mode, **dukungan render 3D Sculta tanpa GPU** (sebagai `bg` maupun elemen `type: "sculta"`), caption karaoke kata demi kata, elemen cue (`pill`, `title`, `number`, `card`, `dots`, `image`, `sculta`), dan transisi `dissolve`/`cut`/`blink`.
- `/gaya-edit-narasi-vertikal` (`.claude/skills/gaya-edit-narasi-vertikal/`) — mode render/editing 9:16 narasi vertikal dengan judul hook 2 warna di frame 0, **dukungan render 3D Sculta tanpa GPU** (per shot via `scripts/sculta_helper.py`), caption karaoke 1 baris tanpa kotak latar (putih/kuning + outline navy), gerak kamera halus di tiap shot (`push_in`/`pull_out`/`tilt`/`pan`), hard cut + dissolve 0,4 dtk.
- `/cinematic-story-edit` (`.claude/skills/cinematic-story-edit/`) — mode render/editing 9:16 sinematik bercerita dengan **dukungan render 3D Sculta tanpa GPU** (`scripts/sculta_helper.py`, `.sculta`/`Sculta-Pipe` → PNG/GLB, latar gelap radial otomatis), hook kutipan besar, tag lokasi/waktu, badge episode, judul serif wipe, caption dialog kata demi kata, transisi whip-pan & blink, grade cold→neutral→warm, dan end card cliffhanger.
- `/sculta` (`.claude/skills/sculta/`) — pembuatan aset/model 3D & CAD watertight tanpa GPU via `npx -y sculta-3d` (bahasa `Sculta-Pipe` → `.glb`/`.obj`/`.stl`/`.usdz`/`.step`, render studio PNG `quad`/`iso`/`section`/`wire`, blueprint SVG). Untuk video 3D, hasil `.glb` dapat dimuat ke scene Three.js (`lib3d/`) atau dianimasikan ke MP4. Lisensi engine: GPL-3.0 (`wrong-nebula/sculta`).
- **Three.js Skills** (`.claude/skills/threejs-*/`, 18 skill, MIT, `CloudAI-X/threejs-skills`) — panduan lengkap Three.js (fundamentals, geometry, materials, lighting, shaders, textures, animation, postprocessing, loaders, exporters, audio, labels, physics, interaction, performance, asset-pipeline, react-three-fiber, webxr).
- `/watch` (`.claude/skills/watch/`, MIT, `bradautomates/claude-video`) — menonton & menganalisis video/URL dengan ekstraksi frame & transkrip (lokal via `ffmpeg` + `yt-dlp`, atau Gemini bila dikonfigurasi).
- `/rea-video` (`.claude/skills/rea-video/`, Apache-2.0, `JuneYaooo/rea-video`) — reverse-engineer video per shot (real footage/AI/3D/2D/kode, overlay, audio, dan rencana remake dalam format `VIDEO.md`).
- `/shot-director` (`.claude/skills/shot-director/`, MIT, `AustinZ21/cinematic-skills`) — merencanakan, menulis, dan mereview shot sinematik (22 gerakan kamera, spesifikasi 6 lapisan, template prompt, dan checklist review).
- `/webapp-testing` (`.claude/skills/webapp-testing/`, Apache-2.0, `anthropics/skills`) — menguji aplikasi web lokal & animasi HTML/WebGL menggunakan Playwright untuk verifikasi UI dan debugging.
- `/dramatic-irony-story` (`.claude/skills/dramatic-irony-story/`) — formula narasi & visual 2.5D ala *Miko* (`Y6WU-Iv1Di4`): ironi dramatis orang kedua ("kamu"), hook datar, reveal rahasia lebih awal ke penonton, teks diegetik dua kolom, jeda dramatis, sisipan layar hitam garis putih (*schematic cutaway*) untuk bukti sains/mekanisme, serta ending *callback loop*. **Dipilih otomatis oleh agen** saat ide/narasi cocok (aturan pemilik, 2027-01-02).

## Setup otomatis (jalankan sekali per sesi baru)

```bash
bash scripts/setup.sh   # requests/fonttools, npm install (remotion, hyperframes), venv Manim, aset Lottie
```

## Alur wajib setiap request video

1. Ide → storyboard (`output/storyboard.json`) → minta approval (Lanjutkan / Revisi).
   **Storyboard ditampilkan LENGKAP di chat (aturan pemilik, 2026-11-25):** setiap scene dengan teks layar, narasi VO PENUH kata per kata
   (bukan ringkasan), dalil, visual, SFX; plus caption, gaya, durasi. Tidak ada yang dipotong/diringkas, supaya pemilik bisa review penuh.
2. SETELAH approve: WAJIB tampilkan DAFTAR SEMUA GAYA (aturan pemilik, 2026-11-25) — bukan pertanyaan mode 1/2/3/4 lagi
   (kecuali user sudah menyebut gayanya). Daftar dibaca dari `docs/styles/index.json` (nomor, nama gaya, engine, cocok untuk, perkiraan
   waktu render, rekomendasi ★ untuk storyboard ini), lalu kirim gambar contohnya: `docs/styles/gallery.jpg` (semua gaya, bernomor) dan/atau
   `docs/styles/<id>.jpg` per gaya. Gambar contoh SUDAH ADA di repo — jangan di-generate saat bertanya (buat ulang hanya bila gaya baru
   ditambahkan: `python3 scripts/style_previews.py <id>`). Gaya Opuscar (99, lisensi CC BY-NC, tidak di-commit) tampil sebagai satu baris
   dengan link galeri https://lemomo-ai.github.io/lemo-opuscar/. Pemilik membalas dengan nomor/nama gaya. Rincian engine (referensi):
   1. **HyperFrames + GSAP + Lottie** (`hyperframes/`) — render per frame, ±2 menit. Lalu tanya sub-pilihan gaya:
      **Ukiran Tembaga** (explainer khas pemilik, `hyperframes/bang/ukiran-tembaga.hf.html`; pilihan pertama/Recommended untuk video
      yang menjelaskan: ayat kauniyah, penciptaan, alam, hewan, tubuh, sains detail; tema tanpa preset digambar mendadak lewat `subject.parts`) ·
      Auto Bang Motion (gaya `hyperframes/bang/`, tanpa gambar Cloudflare/Opuscar/action/custom) · Auto Lemo-Opuscar / campuran ·
      Tulis bebas (user menentukan gaya, gambar, custom, backsound, dll.)
   2. **Remotion + Lottie** (`remotion/`) — kualitas tertinggi, ±20 menit
   3. **Manim** (`manim/`, `.venv-manim`) — sains/matematika, ±1 menit
   4. **Lemo native** (`lemo/`) — kode demo Lemo-Opuscar diadaptasi ke 9:16, 10 gaya (`python3 scripts/styles.py native`; memphis-diorama untuk aktivitas penduduk; tilt-shift & brick-toy dinonaktifkan: 3D terlalu berat; gilded-illumination dibuang dari daftar (aturan pemilik 2026-12-07: kesannya berantakan)), ±1 menit.
      Adegan perang/kericuhan dua kubu: scene `clash` (gaya bertanda ⚔: paper-lantern, paper-popup,
      urban-sketch, colored-pencil, watercolor). Gaya lanskap (paper-popup, paper-lantern, colored-pencil, urban-sketch, watercolor) TIDAK memakai gambar AI: adegan diperagakan
      dengan scene `action` (bukit/dataran + siluet atau titik koordinat yang bergerak, mis. pemanah turun dari bukit Uhud). Adegan lain yang tidak ada tipenya: scene `custom` (kode per video di
      `output/custom/<nama>.js`, tetap memakai gaya kit) — JANGAN menambal kit untuk kebutuhan satu video.
   5. **Auto** — Claude memilih sesuai topik & storyboard (aturan di skill)
   6. **Camera Story Edit** (`.claude/skills/camera-story-edit/`) — render/edit 9:16 dari aset gambar/klip per adegan + VO bertimestamp per kata (`project.json` → `python3 .claude/skills/camera-story-edit/scripts/render.py project.json output/final.mp4`). Kamera virtual bergerak mengikuti kata VO, caption 1–2 kata di tengah (~70% tinggi, ganti langsung tanpa pop/karaoke), transisi hemat (`dissolve`/`cut`/`whip`/`zoom`/`split`). Cocok untuk *"gaya kamera bercerita"*, narrated explainer, dan faceless story. Untuk video `@valsyz7`, watermark `@valsyz7` & QA tetap wajib.
   7. **HUD Explainer Edit** (`.claude/skills/hud-explainer-edit/`) — render/edit 9:16 infografis bercerita (`project.json` → `python3 .claude/skills/hud-explainer-edit/scripts/render.py project.json output/final.mp4`): HUD jam & penghitung menetap di atas (bingkai hijau saat selesai), caption karaoke kata demi kata (kata aktif kuning dalam kotak gelap y≈1480), 7 tema latar berkode warna, elemen muncul sesuai cue (`pill`, `title`, `number`, `card`, `dots`, `image`), transisi `dissolve`/`cut`/`blink`. Cocok untuk *"gaya infografis bercerita"* & *"explainer dengan jam dan penghitung"*. Untuk video `@valsyz7`, watermark `@valsyz7` & QA tetap wajib.
   8. **Gaya Edit Narasi Vertikal** (`.claude/skills/gaya-edit-narasi-vertikal/`) — render/edit 9:16 video bernarasi (`project.json` → `python3 .claude/skills/gaya-edit-narasi-vertikal/scripts/render.py project.json`): judul hook 2 warna di frame 0 (putih/kuning, outline navy), caption karaoke 1 baris tanpa kotak latar (y=`0.15`/`0.45`/`0.77`), gerak kamera halus di tiap shot (`push_in`/`pull_out`/`tilt`/`pan`, zoom 1.00–1.12), default hard cut + dissolve 0,4 dtk hemat. Untuk video `@valsyz7`, default tanpa musik/ambience (VO + SFX), watermark `@valsyz7` & QA tetap wajib.
   9. **Cinematic Story Edit (3D Sculta)** (`.claude/skills/cinematic-story-edit/`) — render/edit 9:16 sinematik bercerita dengan **dukungan render 3D Sculta tanpa GPU** (`project.json` → `python3 .claude/skills/cinematic-story-edit/scripts/render.py project.json -o output/final.mp4`): scene menerima klip/gambar biasa **atau** field `"sculta"` (`.sculta`/`Sculta-Pipe`, animasi `{T}`/`{ANGLE}`, orbit turntable, opsional `export_glb`, latar gelap radial otomatis sesuai grade `cold`/`neutral`/`warm`), hook kutipan besar di frame 0, tag lokasi/waktu, badge episode, judul serif wipe, caption dialog kata demi kata, transisi `whip` & `blink`, dan end card cliffhanger. Watermark `@valsyz7` & QA tetap wajib.
   - **DEFAULT OTOMATIS MODE `#24`–`#27` (aturan pemilik, 2026-12-25):** bila pemilik cukup menyebut nomor mode (`24`, `25`, `26`, atau `27`) **tanpa prompt panjang**, agen WAJIB otomatis memakai pipeline **TRUE 3D (Sculta `.glb` watertight → Three.js WebGL SwiftShader 1080×1920 @ 30 fps)** — BUKAN Canvas2D datar dan BUKAN 5-frame PNG turntable statis — lengkap dengan kamera perspektif 3D bergerak kontinu, bayangan nyata (`PCFSoftShadowMap`), kabut atmosfer (`FogExp2`), pencahayaan siang/malam (`PointLight` amber untuk adegan malam/dramatis), tekstur prosedural, karakter 2D *faceless* bila ada tokoh (sesuai aturan konten Islami), serta seluruh ciri khas mode tersebut (`references/visual-style-spec.md` / `resources/visual-style-spec.md`). Alur wajib (`storyboard → approval → QA → output/final.mp4`, VO Cartesia tanpa musik/ambience, watermark `@valsyz7`, thumbnail frame 0, caption 3 bagian + `📚 Sumber`) tetap berlaku. Note: Sculta `v0.5.1` mengekspor `.glb` dalam orientasi **Y-up** — jangan tambahkan `rotation.x = -Math.PI/2` di Three.js.
   - **22 TEKNIK SINEMATIK ADAPTIF MODE `#24`–`#27` (aturan pemilik, 2026-12-28 — `lib3d/cinema3d.js`):** semua mode 2.5D/3D (`#24`–`#27`) WAJIB memilih & memadukan teknik yang **sesuai keadaan, alur cerita, narasi, dan ide** lewat `selectLookForStory(context)` (profil `night_dramatic`, `predawn_coastal`, `golden_hour`, `day_urban`, `storm_rain`, `desert_sirah`, `indoor_explainer`) — **bukan dipasang asal semuanya sekaligus**: (1) Noise Displacement, (2) Procedural Modeling, (3) Instanced Foliage, (4) PBR Materials, (5) Shadow Mapping, (6) Water Shader, (7) Volumetric Light, (8) Golden Hour Sky, (9) Particle System, (10) Bloom + Color Grading, (11) Photo Texture (`opts.urls` lokal / fallback prosedural sesuai aturan tanpa gambar tempel), (12) Normal Map, (13) Roughness Map (basah mengilap vs kering matte), (14) Ambient Occlusion (`aoMap` + `createContactAO`), (15) HDRI Sky (`.hdr` / float DataTexture PMREM), (16) Soft Shadow (`PCFSoftShadowMap`), (17) Translucency (daun tembus cahaya), (18) Screen-Space/Planar Wet Reflection, (19) Particles (asap/uap/cipratan/hujan/debu/bara/kelopak/kunang-kunang), (20) Bloom selektif, (21) Motion Blur tepi saat ngebut, (22) Color Grade filmis. Tetap patuhi anti-overlap `lib3d/stage25d.js`.
3. Gambar AI: DEFAULT TIDAK DIPAKAI (aturan pemilik 22 Nov 2026: tanpa gambar tempel, lihat "Visual @valsyz7"). Bila pemilik memintanya — Gambar AI (Cloudflare FLUX) untuk TEMA APA PUN: nilai tiap scene — kalau adegannya punya sesuatu yang bisa dilihat
   (tempat, benda, alam, hewan, peristiwa, proses, suasana) dan gambar membuatnya lebih menarik, pakai gambar. Biasanya 3–6 gambar per video,
   dicampur scene yang digambar kode. Angka/grafik/rumus/teks tetap digambar kode (boleh di atas gambar).
   Tandai scene 🖼️ di storyboard + jumlahnya, supaya user bisa menolak.
   Batasan GAMBAR AI: tanpa wajah manusia untuk konten Islami, tanpa teks Arab dari AI, tidak pernah menggambar Nabi ﷺ/sahabat dengan AI;
   Manim tidak mendukung gambar.
   Kuota Cloudflare HANYA untuk gambar — jangan dipakai untuk QA atau hal lain.
4. Audio (semua mode): DEFAULT TANPA MUSIK DAN TANPA AMBIENCE, SFX ON — storyboard `"music": "none", "ambience": "none", "sfx": true` (aturan pemilik 22 Nov 2026).
   Ambience hanya bila diminta: suasana
   tanpa nada per scene (`scripts/ambience.py`: room, wind, rain, sea, night, fire, space — dipilih otomatis dari kata di scene, crossfade)
   + SFX (keputusan pemilik: musik berisik; ambience untuk retensi, level 60% dari loudness VO — `"ambience_level"`). Musik hanya kalau user memintanya; ambience/SFX dimatikan hanya kalau diminta; bila diminta: backsound (musik + ambience) 35% dari loudness VO; musik orisinal (`music`: warm/epic/tense/calm/playful/sacred/none) + SFX otomatis dari `scripts/score.py`
   (modul `audio/lemo/`, MIT dari Lemo-Opuscar). Sirah → `sacred` atau `none`.
5. Mode 1 WAJIB memakai salah satu gaya: 99 gaya Lemo-Opuscar ATAU gaya Bang Motion termasuk `ukiran-tembaga` (`hyperframes/bang/styles.json`, MIT, tanpa gambar wajib) — sesuai sub-pilihan mode 1. Untuk Opuscar (usulkan di storyboard; template polos hanya jika user minta; halaman bergaya wajib menampilkan gambar FLUX) (`scripts/styles.py`, diunduh ke `.lemo/` — JANGAN commit STYLE.md, lisensi CC BY-NC).
6. QA lokal & gratis SEBELUM render: jalankan dulu `produce.py ... --check-only` (VO + `hyperframes check` / cek komposisi 9:16 Lemo native / still per scene Remotion
   → `output/qa_precheck.md`, `output/qa_prerender.jpg`). Render otomatis DIHENTIKAN kalau ada masalah nyata; tumpukan yang disengaja
   masuk `"qa_allow"` di storyboard. Setelah render: QA file akhir (`output/qa_report.md`, `output/qa_sheet.jpg`). Baca sebelum kirim.
7. Animasi 3D (three.js, `lib3d/bm3d.js`, panduan 18 skill `threejs-*` dari cloudai-x/threejs-skills): 1–2 scene 🧊 per video bila kedalaman membantu
   (kosmos, bumi, perjalanan, benda berputar, data). Mode 1 HyperFrames: field `"three": {"preset": ...}` di scene mana pun; mode 4 Lemo native:
   scene `custom` dengan `"code": "lib3d/lemo-scene.js"`; mode Auto memilihnya sesuai topik. Preset: terrain, globe, crystal, galaxy, bars, water.
8. Caption setiap video (aturan pemilik, 2026-11-26): ditulis dengan 3 bagian, tidak boleh datar/sekadar ringkasan judul —
   **HOOK** (kalimat pertama, ±≤70 karakter supaya terbaca sebelum "lainnya": pertanyaan menohok/fakta mengejutkan/"ini aku" yang
   membuat penasaran, tidak membocorkan jawaban) → **PENJELASAN** (1–3 kalimat yang MENAMBAH isi VO: makna, dalil singkat, analogi
   nyata, atau satu insight yang tidak ada di video) → **CTA kuat** (ajakan spesifik yang memancing interaksi: jawab pertanyaan di
   komentar, simpan untuk diingat, kirim ke orang yang butuh — bukan "like & follow" generik) + 3–5 hashtag niche, SELALU ditutup
   `#creatorsearchinsights #videofypシ゚` (ejaan persis).
   **Sumber di caption (aturan pemilik, 2026-11-27):** setiap caption WAJIB memuat blok "📚 Sumber:" (setelah CTA, sebelum hashtag)
   berisi SEMUA dalil & rujukan yang dipakai di video: ayat (QS. Surah: ayat), hadis (perawi + nomor + status bila bukan Bukhari/Muslim,
   plus 3–6 kata isinya), dan sumber sains (nama studi/penulis, tahun, jurnal/buku). Satu baris per sumber, diawali "•". Di storyboard tulis caption lengkap dengan label [Hook]/[Penjelasan]/[CTA].
9. **Setiap video selesai → caption + push ke `main` (aturan pemilik, 2026-12-05):** saat mengirim video, WAJIB sertakan caption
   SIAP COPY di chat (satu blok kode, tanpa label [Hook]/[Penjelasan]/[CTA], lengkap dengan 📚 Sumber + hashtag) dan simpan juga di
   `content/captions/<tanggal>-<slug>.md`; lalu commit storyboard/kode custom/caption/`content/topics_used.md` dan push ke `main`.
10. Semua mode berakhir di `output/final.mp4` dengan VO Cartesia — tidak pernah berhenti di halaman HTML.
11. **Pemakaian skill sinematik & referensi (aturan pemilik, 2027-01-01):**
    - **`/shot-director` (`.claude/skills/shot-director/`)**: WAJIB digunakan saat menyusun spesifikasi shot, sudut & gerakan kamera di storyboard serta video 3D/mode `#24`–`#27` (spesifikasi 6 lapisan, satu gerakan utama per shot, `start → end` & hold, serta checklist review).
    - **`/watch` (`.claude/skills/watch/`) + `/rea-video` (`.claude/skills/rea-video/`)**: WAJIB digunakan saat pemilik mengirim link/file video referensi untuk dianalisis, dibedah per shot, atau dijadikan acuan gaya/remake.
    - **`/webapp-testing` (`.claude/skills/webapp-testing/`)**: digunakan saat perlu menguji/debugging halaman HTML/WebGL interaktif secara lokal dengan Playwright.
    - **Auto-pilih `/dramatic-irony-story` (aturan pemilik, 2027-01-02):** agen **wajib menentukan sendiri secara otomatis** (tanpa menunggu diminta) kapan ide atau narasi cocok memakai formula 2.5D *Miko* ini — yaitu bila ada premis *"ternyata selama ini…"*, ironi dramatis (penonton tahu rahasianya sebelum tokoh), hikmah tersembunyi di balik keseharian, sudut pandang `"kamu"`, atau cerita yang kuat bila disisipi *schematic cutaway* hitam-putih (bukti sains/mekanisme) dan *callback loop*. Sebutkan singkat di ringkasan storyboard bahwa skill ini dipilih otomatis beserta alasannya.

Detail lengkap: `.claude/skills/bang-motion/SKILL.md`. Semua mode dijalankan lewat `scripts/produce.py`.
Contoh: `examples/uhud.storyboard.json` (sirah, mode 1/2), `examples/angsa-emas.storyboard.json` (fabel + gambar AI), `examples/kopi-riso.storyboard.json` + `examples/kopi-riso.hf.html` (gaya Risograph), `examples/pythagoras.storyboard.json` + `examples/pythagoras_manim.py` (mode 3), `examples/insyirah.lemo.storyboard.json` (mode 4).
Sosok manusia (keputusan pemilik repo): siluet TANPA WAJAH yang digambar kode (scene `clash`) boleh di semua konten, termasuk sirah.
Sosok Nabi ﷺ hanya boleh sebagai siluet itu dengan `"hero": {"prophet": true}` — ditandai cahaya di atas kepala supaya berbeda dari figuran,
tidak pernah ikut menebas (pose berdiri, tangan terangkat), tidak pernah berwajah/berdetail. Sahabat = siluet anonim seperti figuran.
Gambar AI (FLUX) tetap tanpa Nabi ﷺ/sahabat dan tanpa wajah untuk konten Islami.

## Environment variables yang diperlukan

- `CARTESIA_API_KEY` — tersimpan di Default environment (otomatis tersedia)
- `CARTESIA_VOICE_ID` — tersimpan di Default environment (Galang, id-ID)
- `CARTESIA_MODEL` (sonic-3.6), `CARTESIA_VERSION` (2026-08-14), `CARTESIA_EMOTION` (excited), `CARTESIA_SPEED` (1), `CARTESIA_VOLUME` (1) — Default environment, dibaca `scripts/tts.py`
- `CF_ACCOUNT_ID` — Cloudflare account (Default environment); token Workers AI tersimpan sebagai network secret untuk api.cloudflare.com
- Key Gemini juga tersimpan (generativelanguage.googleapis.com), tapi model gambar Gemini TIDAK punya kuota gratis — jangan dipakai untuk gambar

## Penting

**Kedalaman, bukan durasi pendek (aturan pemilik, 2026-11-24):** durasi tidak harus pendek. Yang wajib: konten tidak receh — hook kuat & mendalam (boleh emosional), bahasan dalam dan tajam, analogi nyata yang membuat penonton mudah paham, ditutup CTA kuat. Detail di SKILL.md.

**Ide konten berbasis analitik (aturan pemilik, 2026-11-25):** sebelum memberi ide/storyboard, baca bagian "Creator Search Insights"
di `content/strategi.md` (retensi 18,2 s = kelemahan utama; kata kunci naik: kata kata kehidupan, motivasi & nasihat Islami, reminder islam)
dan perbarui bagian itu setiap ada screenshot analitik baru.

**Mode storyboard "Contoh analogi inspirasi kehidupan" (aturan pemilik, 2026-11-28):** perumpamaan visual singkat, tajam, kena di hati
(siluet tanpa wajah, balon teks pendek, twist + kontras dua respons, dalil + sains di akhir). Panduan, bedah video referensi & bank ide:
`content/analogi-kehidupan.md`; contoh `examples/dua-lubang.analogi.storyboard.json`. Ide/visual baru dicari sendiri, wajib bersumber.

**Konten berseri wajib diingat (aturan pemilik, 2026-11-30):** setiap seri berpart punya file di `content/` yang mencatat format, gaya,
daftar part (ayat, storyboard, preset, status) dan janji part berikutnya. Seri aktif: "Ayat yang Sering Salah Dipahami" →
`content/seri-ayat-salah-dipahami.md`. Saat diminta "lanjut part N", baca file seri dulu; setelah part selesai, perbarui tabelnya,
commit, dan push ke `main`. Dalil & tafsir di seri ini wajib dicek ke sumber, bukan asumsi.

**Model untuk render (aturan pemilik, 2026-11-30):** pekerjaan render (storyboard yang sudah di-approve → visual/preset → QA → `final.mp4`)
WAJIB dikerjakan oleh model Opus tertinggi yang tersedia dengan effort tinggi (`high` atau lebih). Sebelum mulai render, cek model sesi
(`get_session`: `session_context.model` / `last_served_model`) dan effort-nya; bila bukan Opus tertinggi atau effort di bawah `high`,
JANGAN render — beri tahu pemilik dan minta ganti dulu (`/model`, `/effort high`). Subagent/sesi turunan yang ikut merender juga wajib Opus + effort `high`.

**Perubahan aturan (aturan pemilik, 2026-11-24):** setiap aturan baru dari pemilik langsung di-commit dan di-push ke `main`.

**Visual dinamis, bukan template statis (aturan pemilik, 2026-11-30):** gaya apa pun yang dipilih (mis. Kartun Panggung) tidak boleh
berhenti di tampilan template bawaan (papan teks + figur diam). Setiap video dibuat dengan kreativitas sendiri supaya penonton betah,
dengan kekayaan gerak setara Paper Pop-up Book: lapisan/parallax yang muncul dan terlipat, adegan yang DIPERAGAKAN sesuai narasi
(siluet tanpa wajah bertindak: mencuri, berdoa, menimbang, dsb.), properti per scene yang bergerak mengikuti kata VO, transisi yang
hidup (lipat/balik halaman/pop-up), teks menyatu dengan dunianya. Tulis halaman/scene custom per video di `output/` (jangan menambal
runtime untuk satu video); palet & bahasa visual gaya tetap dijaga. Berlaku untuk semua video berikutnya.

**Gaya explainer, bukan gaya tempel (aturan pemilik, 2026-11-21):** video yang menjelaskan makna/perumpamaan/cara kerja memakai gaya explainer yang digambar (Bang `ukiran-tembaga` = gaya khas pemilik untuk ayat kauniyah/penciptaan/alam/sains detail (2026-11-24), `papan-tulis`, `infografik-flat`, `sketsa-diagram`, `kartun-cutaway`, Lemo `stick-explainer`), bukan jendela 3D/foto yang ditempel di kartu. Detail di SKILL.md.

**Audio @valsyz7 (aturan pemilik, 2026-11-22): TANPA musik dan TANPA ambience** — selalu `"music": "none", "ambience": "none", "sfx": true`:
hanya VO Cartesia + SFX, untuk semua video berikutnya kecuali pemilik minta musik/ambience.

**Visual @valsyz7 (aturan pemilik, 2026-11-22): TANPA gambar tempel** — jangan menempelkan gambar/foto (FLUX atau lainnya) ke dalam frame,
panel, polaroid, kolase atau jendela. Semua visual digambar kode dalam gaya kit (garis, bentuk, lanskap, siluet, 3D, tipografi).
Pilih gaya yang tidak memakai foto (Lemo native lanskap: paper-lantern, paper-popup, colored-pencil, urban-sketch, watercolor, memphis-diorama;
Bang Motion tanpa gambar: kartun-panggung, explainer-aliran). Gambar AI hanya kalau pemilik memintanya.

**Ayat di paper-lantern (aturan pemilik, 2026-11-24): TANPA latar hitam/kotak gelap** — teks Arab emas langsung di langit dengan
bayangan hitam lembut per huruf (jatuh sedikit ke bawah), diapit dua garis emas berhias belah ketupat, kartu terjemahan tepat di bawahnya
(contoh https://vt.tiktok.com/ZSsN7mw5y/, adegan Nabi Ayyub); bulan disembunyikan di scene ayat.
Kotak gelap di belakang ayat terkesan tempelan. Sudah diterapkan di `lemo/kits/paper-lantern/lantern.js`.

**Thumbnail di detik 00:00:00 (aturan pemilik, 2026-11-26):** frame PERTAMA setiap video (t=0, tanpa fade-in dari hitam/kosong)
WAJIB sudah berupa visual utuh yang layak jadi thumbnail/cover TikTok: judul hook besar 2 baris (kata kunci diwarnai beda, mis. emas/merah,
huruf tebal kapital, kontras tinggi), subjudul kecil opsional, plus satu ikon/ilustrasi pusat yang langsung terbaca (teks Arab kunci,
sosok siluet, benda/simbol) di atas latar gelap/bertema. Semua elemen muncul penuh di frame 0 — animasi masuk dimulai SETELAH frame 0
atau elemen sudah tampil lalu bergerak. Teks thumbnail di zona aman (di bawah tab TikTok, jauh dari ikon kanan & caption bawah) dan
tidak menumpuk watermark. Storyboard scene 1 wajib punya field `"thumbnail"` (judul, subjudul, visual). Cek di QA: frame 0 diekstrak
(`ffmpeg -ss 0 -frames:v 1`) dan dilihat sebelum kirim; frame 0 kosong/hitam/setengah muncul = tidak boleh dikirim.
OTOMATIS: `qa.py precheck` memblokir render bila scene 1 tanpa `"thumbnail"`; `qa.py all` (setelah render) / `qa.py thumb <mp4>`
menyimpan `output/qa_thumb.jpg` dan gagal (exit 3, "DO NOT DELIVER") bila frame 0 hitam, datar, atau detailnya < 60% frame detik 1.

**Watermark @valsyz7 (aturan pemilik, 2026-11-24):** setiap video diberi nama akun samar — otomatis di `produce.py`
(`add_watermark`: teks `@valsyz7` 34%, di bawah tab TikTok, aman dari ikon kanan & caption bawah).
Posisi PER GAYA (aturan pemilik, 2026-11-25) supaya tidak menumpuk judul scene: tabel `WM_POS` di `scripts/produce.py`
(default kiri atas y 8,5%; jurnalisme-visual, papan-tulis, infografik-flat, sketsa-diagram → kanan atas; kartun-cutaway → kanan atas y 12,5%).
Gaya baru: cek gambar contohnya di `docs/styles/` lalu tambahkan ke `WM_POS` bila watermark menumpuk teks.
Halaman yang menggambar cap sendiri memakai atribut `data-watermark` (Ukiran Tembaga: "ex collectione @valsyz7" tegak di tepi kiri plat).
Storyboard `"watermark": "<teks>"` mengganti teks, `false` mematikan (hanya bila pemilik minta).
**WAJIB (aturan pemilik, 2026-11-25):** setiap video yang di-generate/render, mode apa pun, membawa watermark `@valsyz7`
terlihat dari detik 0 sampai frame terakhir tanpa jeda (drawtext tanpa `enable=`, juga di render draft dan render ulang).
Cek di `qa_sheet.jpg` sebelum kirim; video tanpa watermark tidak boleh dikirim.

Ketika user mengetik `/bang-motion`, SELALU gunakan skill `.claude/skills/bang-motion/SKILL.md` dari repo ini — JANGAN gunakan `anthropic-skills:tiktok-motion-generator`.

Output MP4 disimpan di `output/` (folder ini di-gitignore).
