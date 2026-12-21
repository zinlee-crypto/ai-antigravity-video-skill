# peta-provinsi — "Dulu Cuma 8, Sekarang 38 Provinsi?!"

Video peta animasi bahasa Indonesia ~80 detik untuk Echoes of History,
topik dari Febry 2026-12-21. Render HANYA di GitHub Actions lewat
workflow **Render Peta** yang sudah ada, input `project=peta-provinsi`.
Hasil untuk dinilai Febry dulu; tidak ada upload otomatis.

## Suara (perubahan dari Madura)
Febry menilai suara Madura jelek karena TTS cowok `id-ID-ArdiNeural`
dipercepat ±1,35×. Video ini memakai **`id-ID-GadisNeural` (cewek)
tempo normal**: rate +0%, atempo akhir dibatasi keras maksimal 1,10
dan tidak pernah memperlambat di bawah 1,00. Durasi diatur lewat
naskah padat 173 kata (estimasi mentah ~86 detik pada asumsi
konservatif ~2,0 kata/detik; total ~82 detik). Kalau narasi mentah
ternyata lebih panjang, total boleh lewat target daripada suara
dicepetin lagi.

## Koreksi fakta
Draf Febry menulis 24 provinsi di akhir Orde Lama; dikoreksi jadi
**25 provinsi tahun 1965** (data BPS dirangkum GoodStats) agar
hitungan lanjutannya nyambung: Bengkulu 1967, Irian Barat ke-26
(1969), Timor Timur ke-27 (17 Juli 1976), Timor Timur lepas 1999,
gelombang Reformasi (Maluku Utara, Banten, Bangka Belitung,
Gorontalo, Kepulauan Riau, Papua Barat, Sulawesi Barat) sampai 33
tahun 2004, Kalimantan Utara ke-34 (2012), empat provinsi baru Papua
2022 dengan Papua Barat Daya termuda (UU 29/2022, November 2022)
= 38. Papua kini 6 provinsi.

## Visual
- Pola sama proyek peta-madura: Natural Earth admin-0/admin-1 50m
  diunduh saat render, kamera + ystretch, auto-fit teks
  (`fit_font`/`wrap_fit`, tidak ada teks terpotong), caption karaoke
  satu kata per adegan, chip tahun, musik pad generate sendiri,
  contact sheet QA 8 frame tengah adegan.
- Counter angka raksasa kuning berubah 8→25→27→33→34→38 per adegan;
  hook peta berkedip antara 8 warna 1945 dan 38 warna sekarang.
- 1945: provinsi modern dikelompokkan jadi 8 grup warna (Sumatra;
  Banten+DKI+Jawa Barat; Jawa Tengah+DIY; Jawa Timur; Sunda Kecil =
  Bali+NTB+NTT+Timor; Kalimantan 5; Sulawesi 6; Maluku+Maluku Utara);
  Papua abu-abu + label "Papua belum termasuk".
- Era pemekaran: provinsi modern beda-beda warna; provinsi yang belum
  lahir di era itu diwarnai sama dengan induknya (mis. Banten ikut
  Jawa Barat sebelum 2000, Kaltara ikut Kaltim sebelum 2012).
- Timor Timur dari poligon admin-0 East Timor/Timor-Leste: warna
  Sunda Kecil (1945-1965), merah sendiri 1976, abu-abu setelah lepas
  1999.
- Kalimantan Utara: poligon admin-1 bila Natural Earth sudah punya;
  bila belum, dipotong dari Kalimantan Timur bagian utara (lat ≥ ~0,9)
  sebagai pendekatan visual, dicat kuning + ring penanda.
- Papua 2022: Natural Earth mungkin belum punya 4 provinsi baru, jadi
  wilayah Papua+Papua Barat dipotong kasar per kotak lon/lat jadi
  6 blok warna (Papua, Papua Barat, Papua Barat Daya, Papua Tengah,
  Papua Pegunungan, Papua Selatan) + label nama. Ini pendekatan
  visual, bukan batas resmi; ditegaskan juga di deskripsi video.
- Semua warna/batas era adalah pendekatan visual dari poligon
  provinsi modern, bukan batas persis tahun tersebut.

## Output
- `out/dari-8-jadi-38-provinsi.mp4` (1080x1920, 24 fps)
- `out/contact-sheet-qa.png` (8 frame)
- Keduanya masuk artifact `video-hasil` workflow Render Peta.

## Risiko / cek saat QA artifact
- Pengucapan GadisNeural untuk "PPKI", "NTB", "NTT", nama provinsi;
  audio belum didengar manusia sebelum render.
- Nama provinsi di Natural Earth admin-1 bisa beda ejaan
  (alias Jakarta Raya/Yogyakarta/Bangka Belitung/Kepulauan Riau
  sudah ditangani); log render mencetak daftar nama provinsi NE —
  cek tidak ada provinsi yang hilang warnanya di contact sheet.
- Blok Papua dan potongan Kaltara kasar; label Papua Barat Daya
  "termuda!" harus terbaca dan tidak bertumpuk.
- Counter + label wilayah: label di bawah counter, auto-fit + clamp
  tepi; periksa contact sheet 8 frame sebelum kirim ke Febry.
