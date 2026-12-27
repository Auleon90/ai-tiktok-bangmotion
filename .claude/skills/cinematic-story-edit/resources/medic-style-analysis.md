# Analisis Referensi `medic.mp4` (`@manusiamuda`) — Upgrade Style #27 (`urban-cinema`)

*Diekstrak langsung dari video `medic.mp4` (`151,30 detik`, `576×1024`, `30 fps`, H.264/AAC, `I: -16.7 LUFS`, `TP: -0.9 dBFS`, `LRA: 5.6 LU`).*

## 1. Perbedaan Besar vs Profil `#27` Lama (`comic-noir`)
| Aspek | `#27` lama (`comic-noir`) | `medic.mp4` (`urban-cinema`) |
|---|---|---|
| **Shading** | *Cel/toon-shaded* gelap + `EdgesGeometry` tinta tebal di semua mesh | **Clean soft-PBR (`MeshStandardMaterial`) tanpa outline hitam tebal pada bangunan/mobil** — sudut halus alami, `PCFSoftShadowMap`, `FogExp2` terang→senja |
| **Palet & pencahayaan** | Malam/gelap, Barat merah vs Timur biru-emas | **Siang urban cerah (`#cfe6f5`) → senja peach berkabut (`#efd5ae`)** dengan pantulan kaca diagonal (`glass sheen`) & lampu sirine merah-biru *additive bloom* |
| **Kepadatan kota** | 1 koridor JPO & warung | **Jalan raya 4 lajur + median hijau + kerb hitam-putih Indonesia + ruko 2 lantai warna-warni + pohon *cluster* + gedung tinggi pastel berlapis + *police line* + kerucut oranye** |
| **Ritme potongan** | `5–6 dtk/shot` (10 segmen/57 dtk), dominan *whip-pan* | **Cepat & dinamis: `~2,5–3,2 dtk/shot` (`40+` hard cut dalam 102 dtk)** |
| **Variasi sudut kamera** | Perspektif koridor 1-titik lenyap, dominan diam | **6 sudut sinematik bergantian:** *aerial 3/4*, *low front tracking*, *top-down bird's eye*, ***rear-view side mirror POV* (`WebGLRenderTarget`)**, *windshield close-up*, dan *golden-hour flyover* |
| **Interior/eksterior** | Fokus luar JPO/warung | **Menembus kaca mobil ke dalam kabin depan** (sopir + pendamping) & **ruang belakang ambulans** (brankar + oksigen *glow*) serta **kanopi/koridor IGD** |
| **Subtitle** | Dialog italic bold dalam kotak gelap | **1 kata** (kadang 2 sangat pendek) sans tebal membulat (`Inter ExtraBold/Black`), **putih `#FFFFFF` / kuning penekanan `#F9D142`**, outline hitam `#111111` tegas + shadow, **tanpa kotak latar**, `y ≈ 72–76%` |

## 2. Daftar Shot & Teknik Ikonik yang Terukur
- **Establishing (`0–4 s`):** *aerial 3/4* mengikuti ambulans putih-merah mengejar SUV hitam di tengah lalu lintas kota (angkot kuning, sedan, motor, pejalan kaki di trotoar).
- **Front Tracking (`~6–8 s`):** kamera rendah tepat di depan kap SUV hitam menatap ambulans bersirine merah-biru menyala di belakang.
- **Top-Down Bird's Eye (`~10–12 s`, `~64 s`):** lurus ke bawah menyorot jalur aspal, marka putus-putus, median hijau, bayangan pohon, dan jarak kedua mobil.
- **Windshield Close-Up (`~18 s`, `~32 s`):** menembus kaca depan transparan ber-refleksi diagonal (*sheen*) memperlihatkan karakter di dalam kabin.
- **Rear-View Mirror POV (`~25 s`):** kamera diarahkan ke **spion samping SUV hitam**; permukaan kaca spion menampilkan **pantulan REAL-TIME** ambulans yang mengejar di belakang (`THREE.WebGLRenderTarget`).
- **Golden Hour Accident Flyover (`~102–130 s`):** kabut berubah ke **peach senja hangat**, menampilkan SUV hitam, `DAMKAR 113`, pita kuning `POLICE LINE`, kerucut lalu lintas oranye, dan deretan gedung tinggi berkabut.

## 3. Adaptasi Wajib `@valsyz7`
- **Karakter 100% *faceless*:** `medic.mp4` menampilkan wajah kartun ekspresif (mata, alis, mulut). Sesuai aturan konten Islami `@valsyz7`, profil `urban-cinema` **wajib memakai karakter chibi *faceless*** (`createChibiFaceless()` di `lib3d/urban3d.js`) — peran & emosi disampaikan lewat **seragam/rompi/helm, gestur tangan (memegang setir/melambai/membawa brankar), dan kemiringan kepala**.
- **Audio:** default `@valsyz7` tetap VO Cartesia + SFX tanpa musik/ambience (`-14 LUFS`, `TP ≤ -1 dBTP`).
- **Watermark:** `@valsyz7` selalu tampil sepanjang video.
- **Anti-overlap 3D:** seluruh objek langit/awan/burung/matahari/bulan tetap wajib memakai `lib3d/stage25d.js` (`depthTest: true` + `WorldLayout` + `auditFrame()`).
