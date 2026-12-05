# Seri: "Ayat yang Sering Salah Dipahami"

Seri berpart (aturan pemilik, 2026-11-30: **konten berseri wajib diingat**). Setiap sesi baru yang diminta "lanjut part N"
WAJIB membaca file ini dulu, lalu memperbaruinya setelah part baru selesai (tambah baris di tabel + commit + push ke `main`).

## Format tetap
- Mode storyboard: **standar** (bukan mode analogi). Gaya render: **21 Kartun Cutaway** (`hyperframes/bang/kartun-cutaway.hf.html`),
  dunia malam yang sama (rumah, jalan, siluet tanpa wajah) supaya seri terasa satu dunia.
- Scene 1 = thumbnail: judul 2 baris "AYAT INI …" dengan satu kata kunci berwarna + kaligrafi kunci di kartu + label
  `AYAT YANG SERING SALAH DIPAHAMI · N`.
- Struktur: hook (anggapan populer yang keliru) → 1/3 "yang biasa kita dengar" (dicoret, cap KURANG TEPAT) → 2/3 ayat lengkap +
  konteks/asbabun nuzul → tafsir ulama (sumber dicek) → ANALOGI visual (adegan digambar, jelas, maks. 2 karakter bila ada aksi) →
  3/3 bukti dari Al-Qur'an/hadis sendiri → penutup (ayat/hadis sikap yang benar) + pancingan "Part N+1: … Mau?".
- Durasi ±110–135 s (data akun: video 104–207 s ditonton 43–80 s; yang menentukan hook + topik).
- Caption: [Hook]/[Penjelasan]/[CTA] + blok 📚 Sumber + `#ayatsalahdipahami` + `#creatorsearchinsights #videofypシ゚`.

## Aturan isi (pelajaran dari part 1–2)
1. **Dalil & tafsir wajib dicek ke sumber, bukan asumsi** (pemilik, 2026-11-30). Sebut kitabnya (mis. Tafsir Ibnu Katsir) dan
   tafsir pembanding bila ada; jangan menyederhanakan sampai keliru (contoh: An-Nur 26 punya dua tafsir, Ibnu Abbas = perkataan keji,
   Abdurrahman bin Zaid bin Aslam = perempuan keji; Ath-Thabari memilih yang pertama). Tandai yang belum terverifikasi.
2. Jangan membalik kesalahan: koreksi tafsir tidak boleh berubah jadi alat mencap orang lain (lihat VO scene 4 part 2).
3. Bedakan nasihat yang benar dari vonis ("perbaiki diri" itu baik; yang salah menjadikannya vonis).
4. Adegan analogi harus bisa dipahami tanpa VO: aksi sebab-akibat terlihat (jejak lintasan, benturan, pantulan), sedikit karakter.
5. Hadis populer belum tentu sahih: "at-tahadduts bi ni'matillah syukr" (HR. Ahmad 18449) DIBUANG di part 3 karena sanadnya dhaif
   (Ibnu Katsir, Syu'aib Al-Arnauth); cek derajat setiap hadis di dorar.net sebelum dipakai. Ganti dengan ayat bila ragu.
6. Pemilik boleh mengirim tanggapan ChatGPT/sumber lain: nilai isinya, pakai yang benar, tempatkan di scene yang tepat.
7. Hook harus berangkat dari ucapan yang NYATA terdengar sehari-hari (pemilik, 5 Des 2026); kalau tidak ada bukti orang memakai ayat itu seperti di hook, ganti ayat.
8. Jangan membalik/menjungkirkan teks ayat sebagai efek visual ("terbalik" diperagakan dengan teks/aksi, bukan kartu ayat).

## Daftar part
| Part | Ayat | Judul / hook | Storyboard | Preset visual | Status |
|---|---|---|---|---|---|
| 1 | QS. Ar-Ra'd 11 (+ Al-Anfal 53) | "Ayat ini sering dipelintir" — kata "nasib" tidak ada | `examples/arrad11.cutaway-room.storyboard.json` | `room` (listrik, stopkontak, x-ray dinding) | dirender 29 Nov 2026 |
| 2 | QS. An-Nur 26 (+ At-Tahrim 10–11, Al-Hujurat 11–12) | "Ayat pembela jadi alat menuduh" | `examples/annur26.cutaway-rain.storyboard.json` | `rain` (hujan tuduhan, payung, ponsel, rapor) | dirender 30 Nov 2026 |
| 3 | QS. Ad-Duha 11 (+ Ad-Duha 6–10, An-Naml 40, Al-Qashash 76–81, Ibrahim 7) | "Ayat ini dipakai buat pamer" — syukur menunjuk Pemberi, pamer menunjuk diri | `examples/adduha11.cutaway-lamp.storyboard.json` | `lamp` (lentera menerangi vs menyilaukan, kartu berpasangan 6–8↔9–11, singgasana vs Qarun amblas) | dirender 1 Des 2026 (180 s) |
| 4 | QS. Hud 6 (+ HR. Tirmidzi 2344, Al-Mulk 15, Al-Jumu'ah 10, HR. Tirmidzi 2517) | "Ayat ini dipakai buat rebahan" — "rezeki nggak akan ke mana", tapi kamu yang harus ke mana-mana | `examples/rezeki-hud6.cutaway-well.storyboard.json` | `well` (kamar rebahan, chat Ibu, parade dābbah, burung pagi→sore, sumur & ember, jalan Al-Mulk 15 + masjid Jumat, ikat unta) | dirender 5 Des 2026 (142 s) |
| 5 | QS. Az-Zumar 53 (+ ayat 54–55, An-Nisa 17–18) | "Nanti aja tobat, Allah Maha Pengampun" — ayat untuk yang putus asa, bukan untuk menunda (dijanjikan di akhir part 4) | — | — | **berikutnya** |

## Bank ide part berikutnya (cek tafsir dulu sebelum dipakai)
- QS. Al-Kafirun 6 — DITUNDA (5 Des 2026): pemilik belum pernah menemukan orang memakainya untuk menolak ibadah; tidak ada bukti nyata → hook terasa mengada-ada. Pakai hanya bila ada contoh nyata (komentar, berita).
- QS. Al-Baqarah 216 — "sabar aja, pasti ada hikmahnya" dipakai untuk membungkam korban kezaliman (konteks ayat: perintah berperang/bertindak; Asy-Syura 39–41)
- QS. Al-Baqarah 216 — "boleh jadi kamu membenci sesuatu" dipakai untuk memaksa orang menerima kezaliman
- QS. Al-Baqarah 286 — sudah jadi video tunggal (115K views); jangan diulang, boleh dirujuk
- QS. Al-Insyirah 5–6 — sudah jadi video tunggal (393K views); jangan diulang
- QS. An-Nisa 3 — poligami dipakai tanpa syarat adil
- QS. Al-Ahzab 33 — "wa qarna fī buyūtikunna" dipakai untuk melarang perempuan keluar sama sekali
