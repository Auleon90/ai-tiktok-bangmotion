---
trigger: always_on
---

# WAJIB sebelum mengerjakan apa pun di workspace ini

1. Baca `CLAUDE.md` (root) dan `.claude/skills/bang-motion/SKILL.md` SECARA LENGKAP sebelum menjawab atau menjalankan perintah apa pun.
   Semua aturan konten di dua file itu berlaku untukmu juga (alur ide → storyboard → approval → daftar gaya → QA → render, aturan konten
   Islami, thumbnail frame 0, watermark @valsyz7, tanpa musik/ambience, tanpa gambar tempel, caption 3 bagian + 📚 Sumber, dll.).
   Kalau ada yang bertentangan, `CLAUDE.md` + `SKILL.md` yang menang, KECUALI aturan lokal di bawah.
2. Permintaan "buat video", "motion graphic", "/bang-motion …" = jalankan alur `SKILL.md` (workflow `/bang-motion`).
3. Visual: gaya apa pun TIDAK BOLEH berupa slide teks polos; wajib dinamis dan mencerminkan medium gayanya
   (lihat "Visual dinamis, bukan template statis" di `CLAUDE.md`).

# Aturan lokal (laptop Windows, Antigravity) — mengalahkan CLAUDE.md

- **JANGAN commit, push, pull, reset, atau mengubah git dengan cara apa pun.** Repo hanya diperbarui oleh pemilik
  (`git pull origin main`). Aturan CLAUDE.md "push ke `main`" (no. 9, perubahan aturan, seri) TIDAK berlaku di lokal.
- **JANGAN mengubah source code**: `scripts/`, `lemo/`, `hyperframes/`, `remotion/`, `manim/`, `lib3d/`, `audio/`, `examples/`,
  `docs/`, `.claude/`, `.agent/`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `bm.cmd`, `.gitattributes`.
  Yang BOLEH ditulis hanya: `output/` (storyboard, `output/custom/*.js`, halaman per video, hasil render) dan `content/captions/`.
- Kalau kit/skrip error atau kurang fitur: JANGAN ditambal. Laporkan ke pemilik (pesan error + file + langkah), lalu cari jalan
  lewat scene `custom` di `output/` atau tawarkan gaya lain.
- Aturan "Model untuk render" (cek Opus via `get_session`) khusus Claude cloud — abaikan di lokal.

# Perbedaan teknis lokal

- **Semua perintah lewat WSL Ubuntu**, bukan PowerShell/cmd langsung. Pakai wrapper di root:
  `.\bm.cmd <perintah linux>` — contoh `.\bm.cmd python3 scripts/produce.py output/storyboard.json output/final.mp4 --engine=lemo --check-only`.
  Path di dalam perintah relatif ke root project dan memakai `/`. Jangan memakai `python`, `npm`, `ffmpeg` versi Windows.
  Jangan memakai `&&` di PowerShell; untuk beberapa perintah, panggil `.\bm.cmd` beberapa kali.
- `$R` di SKILL.md = root project ini (`D:\motion-graphic`, di WSL `/mnt/d/motion-graphic`). Abaikan `/home/user/...`.
- Setup sudah dilakukan pemilik. Jangan jalankan `scripts/setup.sh` kecuali ada error "missing deps"/modul tidak ditemukan;
  kalau perlu `sudo`, minta pemilik menjalankannya sendiri.
- Kunci API dibaca otomatis dari `.env`. JANGAN tampilkan atau salin isinya. Kalau `CARTESIA_API_KEY` kosong → berhenti, minta pemilik mengisi.
- Gambar AI (default tidak dipakai): hanya Cloudflare FLUX (`CF_ACCOUNT_ID` + `CF_API_TOKEN`), jangan generator gambar bawaan Antigravity.
- Pertanyaan pilihan (`AskUserQuestion` di SKILL.md) → tanyakan di chat sebagai daftar bernomor dan TUNGGU jawaban.
- `SendUserFile` → sebutkan path hasil: `output\final.mp4`; gambar gaya: `docs\styles\gallery.jpg`.
- Render panjang (Remotion ±20 menit): jalankan, beri tahu pemilik, jangan dihentikan di tengah.
- Sebelum menyerahkan hasil, buka dan periksa `output/qa_prerender.jpg`, `output/qa_sheet.jpg`, `output/qa_thumb.jpg`.
- Mode Manim bisa tidak tersedia di Python 3.14 (pustaka `av`); kalau error, tawarkan gaya lain.
