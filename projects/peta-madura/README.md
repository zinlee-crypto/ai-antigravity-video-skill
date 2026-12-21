# Peta Madura — "Madura Pernah Jadi Negara?!"

Video peta animasi bahasa Indonesia (~80 detik, 1080x1920) untuk
Echoes of History. Render **hanya di GitHub Actions**, bukan di laptop/VM.
Video ini untuk dinilai Febry dulu — tidak ada upload otomatis ke YouTube.

## Cara trigger render

1. Buka repo `zinlee-crypto/ai-antigravity-video-skill` → tab **Actions**.
2. Pilih workflow **Render Peta** → **Run workflow**.
3. Input `project` biarkan `peta-madura` → Run.
4. Tunggu run **Success**, lalu download artifact **`video-hasil`**
   (isi: `madura-pernah-jadi-negara.mp4` + `contact-sheet-qa.png`).
5. Klaim berhasil hanya setelah run Success **dan** artifact `video-hasil` ada.

Workflow: `.github/workflows/render-peta.yml` (timeout 30 menit).
Build: `projects/peta-madura/build.py` — Python PIL + numpy + ffmpeg,
data peta Natural Earth (public domain) diunduh saat render,
musik latar digenerate sendiri, caption karaoke satu kata per adegan.

## Suara narasi

edge-tts `id-ID-ArdiNeural` (tanpa API key, tanpa biaya).
**Suaranya beda** dari TTS bawaan VM di tes Benua Asia — nilai lagi
pengucapan/temponya setelah render pertama. Ganti suara lewat env
`TTS_VOICE` (mis. `id-ID-GadisNeural`) / `TTS_RATE` di `build.py`.

## Isolasi Pulau Madura

Di Natural Earth 50m admin-1, Madura adalah cincin poligon terpisah di
dalam fitur Jawa Timur (bbox lon 112.73–114.08, lat −7.22..−6.87).
`build.py` mengambil cincin yang bbox-nya utuh di dalam kotak
lon 112.6–114.7, lat −7.35..−6.65; daratan Jawa dan Bawean tersisih.
Warna federasi (Pasundan/Jawa Timur/Indonesia Timur) adalah pendekatan
visual dari kelompok provinsi sekarang, bukan batas persis 1949.

## Sumber fakta

- Plebisit 23 Januari 1948 di bawah tekanan/intimidasi Belanda, hasil
  diklaim 90,82% setuju; diakui Belanda 20 Februari 1948.
- Wali Negara R.A.A. Tjakraningrat XII; ibu kota administratif Pamekasan.
- Negara Madura adalah negara bagian bentukan Belanda, bukan negara
  merdeka penuh di luar Indonesia.
- Republik Indonesia Serikat lahir akhir 1949 (penyerahan kedaulatan
  27 Desember 1949).
- Demonstrasi besar memuncak 15 Februari 1950 di Pamekasan mengepung
  gedung dewan & kediaman Wali Negara.
- Negara Madura dibubarkan 9 Maret 1950, bergabung ke Republik Indonesia:
  Tirto, https://tirto.id/negara-madura-pernah-ada-clbW
- 17 Agustus 1950 RIS berakhir, Indonesia kembali negara kesatuan.

Naskah final: `naskah-final.txt`. Judul/deskripsi: `paket-judul-deskripsi.txt`.
## Catatan QA render #1 (21 Des 2026)
Run #1 Success, 91,2 dtk, tapi contact sheet menunjukkan kata raksasa/
label/CTA terpotong tepi dan bertumpuk di adegan 1/2/4/7. Perbaikan:
auto-fit semua teks ke lebar aman 92% frame, label adegan lebar 44-56px
layar final (tanpa faktor skala kamera), kamera adegan lebar lebih rapat
+ ystretch 1,7 agar peta mengisi frame, ring penanda Madura, TTS rate
+12% + target 80,5 dtk (atempo clamp maks 1,25). Perlu re-render GitHub
untuk verifikasi visual + durasi final.
