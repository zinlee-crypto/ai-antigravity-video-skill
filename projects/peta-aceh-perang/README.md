# peta-aceh-perang

"Aceh: Perang Terpanjang yang Dilawan Belanda di Nusantara" — video peta animasi Echoes of History, gaya referensi Reel (judul persisten kiri atas margin aman x=84, kapsul tahun, garis putus-putus beranimasi, panah tukar Belanda-Inggris, zoom-pan, tanpa stickman).

- Naskah Febry 27 Des 2026, 9 adegan, dipadatkan; narasi Muse TTS id speed 108 (`audio/seg1-9.mp3`, total 63,2 dtk; estimasi video ±66,4 dtk dengan jeda+ekor).
- Render HANYA di GitHub Actions: workflow Render Peta, input `project=peta-aceh-perang`, artifact `video-hasil` berisi `aceh-perang-terpanjang.mp4` + `contact-sheet-qa.png`. Belum commit/render/upload — menunggu parent + persetujuan Febry (calon slot Minggu 27 Des 22.00 WIB).
- Watermark @Echoes_History_88 putih 50% transparan tengah frame 56px. Label "warna dan garis = skema sederhana, bukan peta resmi" semua frame.
- Catatan Febry dipatuhi: tanpa angka korban, tanpa tanggal wafat Sultan Mahmud Syah, tanpa kata menghakimi.
- Cek fakta: terverifikasi semua; penajaman redaksi di `naskah-final.txt` (Masjid Raya direbut 10 April 1873; Traktat 1871 mencabut pembatasan 1824).
- `py_compile` OK, AST unknown calls = []. QA visual belum — cek contact sheet sesudah render (judul persisten, panah 1871, panel 1898, label Masjid Raya/Köhler).
