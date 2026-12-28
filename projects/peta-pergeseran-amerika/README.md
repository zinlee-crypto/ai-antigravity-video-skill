# peta-pergeseran-amerika

"Amerika: Dibeli atau Direbut?" — Pergeseran Peta #5, video peta animasi Echoes of History, gaya referensi Reel (judul persisten kiri atas margin aman x=84 "AMERIKA: DIBELI / ATAU DIREBUT?", kapsul tahun, peta AS melebar bertahap 1783 timur oranye → 1803 Louisiana kuning → 1845–1848 Texas/barat daya ungu, titik-titik bangsa asli, zoom-pan, tanpa gambar orang, tanpa stickman). Peta berhenti di masa sejarah (1848).

- Naskah Febry 6 adegan (kalimat tambahan ringan adegan 1–5 agar durasi masuk target 50–65 dtk, isi sama); narasi Muse TTS id speed 108 (`audio/seg1-6.mp3`, total narasi 50,0 dtk; estimasi video ±52,4 dtk dengan jeda+ekor).
- Render HANYA di GitHub Actions: workflow Render Peta, input `project=peta-pergeseran-amerika`, artifact `video-hasil` berisi `amerika-dibeli-direbut.mp4` + `contact-sheet-qa.png`. Belum commit/render/upload — menunggu persetujuan Febry.
- Watermark @Echoes_History_88 putih 50% transparan tengah frame 56px. Label "warna dan garis = skema sederhana, bukan peta resmi" semua frame. Subtitle karaoke satu kata. Kanvas Amerika Utara (-135 s.d. -55 BB, 58 s.d. 12 LU).
- Cek fakta: terverifikasi semua, tanpa koreksi isi, detail di `naskah-final.txt` (1783 Mississippi; Louisiana 1803 $15jt termasuk pembatalan utang, hampir 2x lipat; Texas dianeksasi 1845; Guadalupe Hidalgo 1848 $15jt + klaim s.d. $3,25jt; bangsa asli terusir perang/perjanjian berat sebelah). Skema kotak lon/lat: Florida ikut oranye sejak awal, Oregon 1846 oranye di tahap 1848 — pendekatan visual, bukan garis sejarah persis.
- `py_compile` OK, AST unknown calls = []. QA visual belum — cek contact sheet sesudah render (judul persisten, tahapan warna timur→Louisiana→barat daya, kartu $15 juta, kapsul 1848, titik bangsa asli, label tidak bertabrakan).
