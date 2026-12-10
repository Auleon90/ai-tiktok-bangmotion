# Seri "Jodoh yang Sering Disalahpahami"

Seri berpart tentang jodoh, takdir dan nikah. Format setiap part:
- Hook keresahan yang relatable (kalimat yang sering didengar) → teks dalil lengkap → latar belakang/konteks → penjelasan ulama
  dengan analogi sehari-hari → penutup yang menenangkan + CTA.
- Gaya: **Paper Pop-up Book buatan sendiri** (Lemo native `paper-popup` + scene custom per part, bukan template): dunia kertas guntingan,
  figur berhijab/peci tanpa wajah yang memeragakan setiap kalimat VO, papan kardus bertali, balon teks, halaman dibalik di dalam scene,
  suasana/cuaca berubah. Nabi ﷺ tidak pernah digambar (sabda hanya di papan + cahaya); tokoh sejarah perempuan (Maryam) tidak digambar.
- Audio: VO Cartesia + SFX, tanpa musik & ambience. Watermark @valsyz7. Frame 0 = thumbnail.
- Dalil & kutipan ulama wajib dicek ke sumber sebelum storyboard.

| Part | Judul / hook | Dalil utama | Storyboard · kode | Durasi | Status |
|---|---|---|---|---|---|
| 1 | Jodoh dijemput atau nggak akan ke mana? | HR. Muslim 2653; QS. Al-Hadid 22; Bukhari 5065/Muslim 1400; Bukhari 5090; QS. Al-Ahzab 37; QS. An-Nisa 130 | `examples/jodoh-p1.popup.storyboard.json` · `examples/custom/jodoh1.js` | 122 s | selesai 8 Des 2026 |
| 2 | Wafat sebelum menikah, nggak punya jodoh? | QS. Ali 'Imran 42; HR. Muslim 2834; Ibnu Majah 1846; Bukhari 5063/Muslim 1401; Syarah Muslim 9/176; Minhaj; QS. Adz-Dzariyat 49; HR. Muslim 2664; QS. Al-Hadid 20 | `examples/jodoh-p2.popup.storyboard.json` · `examples/custom/jodoh2.js` | 224 s | selesai 8 Des 2026 |
| 3 | Nikah itu wajib? Yang belum nikah berdosa? | Ibnu Majah 1846 (teks lengkap: "yang mampu menikahlah, yang belum mampu berpuasalah"); Bukhari 5063/Muslim 1401; Fathul Bari (Kitab an-Nikah, definisi sunnah & raghiba 'an); Al-Mughni (3 golongan); Minhaj ath-Thalibin; Al-Muhalla masalah 1819 | `examples/jodoh-p3.popup.storyboard.json` · `examples/custom/jodoh3.js` | 266 s | selesai 9 Des 2026 |
| 4 | Usaha gak usaha, jodoh tetap datang? (balas komentar @dhulko) | QS. Al-Munafiqun 11; HR. Abu Dawud 3855; Bukhari 4949/Muslim 2647; QS. At-Taubah 105; At-Takwir 28–29; Ghafir 60; HR. Ahmad 11133; QS. Ali 'Imran 195 | `examples/jodoh-p4.cinema.storyboard.json` · `examples/jodoh4.cinema.hf.html` + `examples/custom/jodoh4.js` (gaya sinematik + labirin 3D, BUKAN paper-popup — permintaan pemilik) | 255 s | selesai 10 Des 2026 |

## Catatan dalil (sudah dicek)
- **Ibnu Majah 1846** (Aisyah): «النكاح من سنتي، فمن لم يعمل بسنتي فليس مني، وتزوجوا فإني مكاثر بكم الأمم، ومن كان ذا طول فلينكح،
  ومن لم يجد فعليه بالصيام فإن الصوم له وجاء». Al-Albani: hasan (Shahih Ibnu Majah 1508), shahih (Ash-Shahihah 2383, Shahih al-Jami' 6807).
- **Bukhari 5063 / Muslim 1401** (Anas): kisah tiga orang; «فمن رغب عن سنتي فليس مني».
  Koreksi redaksi part 3 (pemilik, 9 Des 2026): rincian tiga amalan (shalat malam terus, puasa terus, tidak menikah) = versi
  BUKHARI (Muslim 1401: tidak menikah, tidak makan daging, tidak tidur di kasur) → sebut "riwayat Bukhari". Orang ketiga
  BERKATA/bertekad, BUKAN bersumpah. Mereka "menganggap ibadah Nabi sedikit" (تقالّوها) karena Nabi sudah diampuni, bukan
  "ingin melebihi". Jangan tulis "yang ditegur bukan perbuatannya" (tabattul juga ditolak, Bukhari 5073/Muslim 1402) →
  "masalah utamanya bukan soal tidur, puasa, atau nikahnya". Logika "kalau A maka B juga dosa" terlalu sulit untuk awam →
  pakai perumpamaan murid & guru ("cara Bapak terlalu ringan, saya pakai cara saya sendiri").
- **Ibnu Hajar, Fathul Bari 9/105–106**: bila ditinggalkan dengan takwil yang dimaklumi → "laisa 'ala thariqati" (tidak di atas jalanku);
  bila karena berpaling dan meyakini amalnya lebih utama → "laisa 'ala millati". Bagian dua-kasus ini TIDAK dipakai di VO (revisi pemilik 9 Des 2026):
  "takwil yang dimaklumi" mudah disangka "alasan yang sah", dan bahasan keluar-Islam rawan dipotong.
  Yang dipakai (keputusan pemilik): hanya definisinya — «السنة» = jalan hidup (di VO: "bukan istilah fikih"; JANGAN tulis
  "bukan lawan dari wajib", terdengar seperti "berarti wajib" — revisi pemilik 9 Des 2026); «المراد من ترك طريقتي وأخذ
  بطريقة غيري فليس مني». Kesimpulan "yang belum mampu tidak termasuk" disandarkan ke teks Ibnu Majah 1846 sendiri, bukan ke ulama.
  (Dicek lewat ringkasan halaman Islamweb Fathul Bari; shamela/islamweb diblokir jaringan sesi — teks cetak belum dibuka langsung.)
- **Nawawi, Syarah Shahih Muslim 9/176**: «من رغب عنها إعراضا عنها غير معتقد لها على ما هي عليه» → yang berpaling dari sunnah,
  tidak menerimanya sebagaimana mestinya; yang belum mampu/belum bertemu/beralasan benar tidak termasuk.
- **Ibnu Qudamah, Al-Mughni, Kitab an-Nikah**: tiga golongan — khawatir zina → wajib "menurut kebanyakan fuqaha"; punya syahwat & aman →
  lebih utama dari ibadah sunnah; tanpa syahwat → dua pendapat.
- **Nawawi, Minhaj ath-Thalibin**: mustahab bagi yang butuh & punya biaya; tidak punya biaya → dianjurkan meninggalkan & meredam dengan puasa.
- **Ibnu Hazm, Al-Muhalla, masalah 1819**: wajib bagi yang mampu (nikah atau tasarri); yang tidak mampu → perbanyak puasa. Pendapat minoritas.

## Catatan dalil part 4 (sudah dicek, 10 Des 2026)
- **Bukhari 4949 / Muslim 2647** (Ali): «ما منكم من أحد إلا وقد كتب مقعده من النار أو من الجنة» — «أفلا نتكل على كتابنا وندع العمل؟» —
  «اعملوا فكل ميسر لما خلق له». Konteksnya tempat di surga/neraka; di VO dipakai qiyas "apalagi urusan jodoh".
- **Abu Dawud 3855** (Usamah bin Syarik): «تداووا فإن الله لم يضع داء إلا وضع له دواء» — sahih (Al-Albani; Nawawi).
- **Ahmad 11133** (Abu Sa'id): doa yang bukan dosa/memutus silaturahim dibalas salah satu dari tiga — dikabulkan segera, disimpan untuk
  akhirat, atau dijauhkan keburukan yang setara. Hasan sahih (Al-Albani, Shahih at-Targhib 1633; Adab al-Mufrad 547).
- Dibuang atas permintaan pemilik: Tirmidzi 2139 «لا يرد القضاء إلا الدعاء» (hasan gharib, sebagian menilai sanadnya lemah; frasa
  "menolak takdir" rawan disalahpahami); An-Najm 39 (konteks pahala akhirat) diganti; Al-A'raf 34 (ajal umat) diganti Al-Munafiqun 11.

## Janji part berikutnya
Part 4 (balasan komentar @dhulko) ditutup tanpa janji part 5. Part 3 ditutup tanpa janji part 4. Ide lanjutan bila diminta: "Menunda nikah demi karier/kuliah, boleh?", "Nikah muda vs nikah siap".

## Koreksi dalil part 3 sebelum render (disetujui pemilik, 9 Des 2026)
- **Al-Mughni**: golongan kedua (punya syahwat, aman dari zina) = *mustahab* — «النكاح في حقه أولى من التخلي لنوافل العبادة».
  JANGAN tulis "sangat dianjurkan" → "dianjurkan, bahkan lebih utama daripada sibuk dengan ibadah sunnah" (label: DIANJURKAN (LEBIH UTAMA)).
- **Hukum haram** (yakin akan menzalimi pasangan) BUKAN dari Al-Mughni/Minhaj → sebut "ulama mazhab Hanafi dan Maliki"
  (Hanafi: «يكون حراما إن تيقن الجور»; Maliki: haram bila tidak khawatir zina dan nikahnya merugikan istri; dirangkum Fatwa Islamweb 124296).
- **Minhaj**: «مستحب لمحتاج إليه يجد أهبته، فإن فقدها استحب تركه ويكسر شهوته بالصوم» → "belum mampu BIAYANYA" (bukan "hak pasangan").
- **Wijā'** (Ibnu Majah 1846) = peredam syahwat (asal kata: pengebirian dengan memukul, An-Nihayah Ibnu al-Atsir), bukan "menjaga hati & pandangan".
- Cek dilakukan lewat kutipan hasil pencarian (situs kitab diblokir di sesi ini): Fathul Bari 9/105, Al-Muhalla 1819, Minhaj, Al-Mughni cocok.
