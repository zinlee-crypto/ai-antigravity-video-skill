# peta-perang-padri

"Perang Padri: Dari Perang Saudara ke Lawan Belanda" — video peta animasi Echoes of History, gaya referensi Reel (judul persisten kiri atas margin aman x=84 "PERANG PADRI: DARI PERANG / SAUDARA KE LAWAN BELANDA", kapsul label, dua warna Padri hijau–Adat ungu melebur jadi satu hijau 1833, panah Padang→pedalaman, lingkaran merah Bonjol + kartu nama Tuanku Imam Bonjol tanpa potret orang asli, zoom-pan, tanpa stickman).

- Naskah Febry 28 Des 2026, 7 adegan persis (dipadatkan ringan adegan 2–5, isi sama); narasi Muse TTS id speed 108 (`audio/seg1-7.mp3`, total 64,7 dtk; estimasi video ±67,4 dtk dengan jeda+ekor, masuk target 65–70 dtk).
- Render HANYA di GitHub Actions: workflow Render Peta, input `project=peta-perang-padri`, artifact `video-hasil` berisi `perang-padri.mp4` + `contact-sheet-qa.png`. Belum commit/render/upload — menunggu parent + persetujuan Febry (calon slot Senin 28 Des 12.00 WIB).
- Watermark @Echoes_History_88 putih 50% transparan tengah frame 56px. Label "warna dan garis = skema sederhana, bukan peta resmi" semua frame. Subtitle karaoke satu kata.
- Cek fakta: terverifikasi semua, tanpa koreksi isi; nuansa di `naskah-final.txt` (tanggal persis Feb 1821 beda antarsumber; Perjanjian Masang 15 Nov 1825; Bonjol jatuh 16 Agu 1837, Imam Bonjol ditangkap Okt 1837; Daludalu 28 Des 1838).
- `py_compile` OK, AST unknown calls = []. QA visual belum — cek contact sheet sesudah render (judul persisten dua baris, dua warna Padri/Adat, panah Padang, peta Sumatra Barat+Jawa adegan 1825, kartu nama Bonjol).
