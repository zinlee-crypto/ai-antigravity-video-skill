# peta-pergeseran-persia

"Persia: Ditaklukkan, Tapi Siapa yang Berubah?" — Pergeseran Peta #2, video peta animasi Echoes of History, gaya referensi Reel (judul persisten kiri atas margin aman x=84 "PERSIA: DITAKLUKKAN, / SIAPA BERUBAH?", kapsul label tahun, poligon skematis per era mengembang/berganti warna/menyusut, retakan hook, zoom-pan, tanpa gambar orang, tanpa stickman).

- Naskah Febry 6 adegan (penajaman fakta terbuka: Mesir–Indus dicapai penerus Koresh; Kaukasus 1813/1828 era Qajar bukan Safawi — visual adegan 5 dua fase terpisah berkapsul "1501 · SAFAWI" lalu "1813 · 1828 · QAJAR"); narasi Muse TTS id speed 108 (`audio/seg1-6.mp3`, raw 9,9+10,9+10,6+10,6+11,8+6,7 = 60,5 dtk; estimasi video ±62,9 dtk dengan jeda+ekor, masuk target 50–65 dtk).
- Render HANYA di GitHub Actions: workflow Render Peta, input `project=peta-pergeseran-persia`, artifact `video-hasil` berisi `persia-ditaklukkan.mp4` + `contact-sheet-qa.png`. Belum commit/render/upload — proyek lokal, menunggu persetujuan Febry.
- Watermark @Echoes_History_88 putih 50% transparan tengah frame 56px. Label "warna dan garis = skema sederhana, bukan peta resmi" semua frame. Subtitle karaoke satu kata. Kanvas 18–80 BT, 50 LU–14 LU agar Mesir sampai Lembah Indus muat. Peta berhenti di masa sejarah, tanpa batas/sengketa masa kini.
- Cek fakta: terverifikasi, detail di `naskah-final.txt`.
- `py_compile` OK, AST unknown calls = [] (selain `__file__` bawaan modul). QA visual belum — cek contact sheet sesudah render (retakan hook, kapsul tahun, label Mesir/Indus/Romawi/Kaukasus tidak bertabrakan, pergantian fase Safawi→Qajar adegan 5 jelas).
