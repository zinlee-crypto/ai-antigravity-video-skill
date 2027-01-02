#!/usr/bin/env python3
"""Jakarta 500: Empat Nama, Satu Kota. Echoes peta animasi. Render
HANYA GitHub Actions project=peta-jakarta-500. Narasi Muse TTS id
speed108 audio/seg1-7.mp3. WM @Echoes_History_88 50% tengah 56px,
judul persisten x>=84. Fakta (cek web 2 Jan 2027, sumber di
naskah-final.txt): Sunda Kelapa pelabuhan Kerajaan Sunda/Pajajaran di
muara Ciliwung; 22 Juni 1527 Fatahillah (Faletehan) mengusir Portugis,
nama jadi Jayakarta = kemenangan yang sempurna, tanggal itu Hari
Kelahiran Jakarta (SK 23 Feb 1956) sehingga genap 500 tahun pada
22 Juni 2027, BUKAN sudah genap di Januari 2027; 28-30 Mei 1619 Coen
membumihanguskan Jayakarta, nama Batavia resmi dipakai 1621 (upacara
penamaan 18 Jan 1621, Stad Batavia 4 Mar 1621) -- jangan klaim 1619
penamaan resmi; nama Jakarta dipakai lagi masa pendudukan Jepang
1942 (tanggal persis beda antar sumber resmi, hanya tahun disebut).
Koreksi terbuka dari paket: narasi "tahun ini genap" diubah jadi
"menuju/genapnya 22 Juni 2027", dan "kota baru bernama Batavia"
(1619) dipisah jadi hancur 1619 + nama resmi 1621. Peta vektor
skematis buatan sendiri (pesisir utara Jawa, muara Ciliwung, blob
kota membesar per era), BUKAN peta resmi. Tanpa orang/stickman.
PIL+numpy+ffmpeg 1080x1920."""

import json, math, subprocess, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
OUT = BASE / "out"
AUDIO = BASE / "audio"
W, H, FPS = 1080, 1920, 24
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
PAUSE, TAIL = 0.28, 1.0

SCENES = [
    dict(hl="jakarta", cam=(106.85, -6.35, 1.35), title="MENUJU 500 TAHUN",
         capsule="22 JUNI 2027", giant=("4 NAMA", "1 KOTA"),
         labels=[("LAUT JAWA", 106.85, -5.82, 40), ("MUARA CILIWUNG", 106.85, -6.62, 38)],
         text="Tahun ini, Jakarta menuju lima ratus tahun. Genapnya nanti, dua puluh dua Juni dua ribu dua puluh tujuh. Tapi kota ini pernah punya empat nama."),
    dict(hl="sunda", cam=(106.85, -6.30, 1.05), title="SUNDA KELAPA",
         capsule="PELABUHAN KERAJAAN SUNDA",
         labels=[("SUNDA KELAPA", 106.85, -6.02, 44), ("SUNGAI CILIWUNG", 106.62, -6.72, 38),
                 ("PESISIR UTARA JAWA", 106.85, -6.88, 38)],
         text="Awalnya, di muara Sungai Ciliwung di pesisir utara Jawa, ada pelabuhan penting Kerajaan Sunda bernama Sunda Kelapa."),
    dict(hl="jaya", cam=(106.85, -6.30, 1.05), title="JAYAKARTA",
         capsule="22 JUNI 1527",
         labels=[("JAYAKARTA", 106.85, -6.02, 48), ("KEMENANGAN YANG SEMPURNA", 106.85, -6.80, 38)],
         text="Dua puluh dua Juni seribu lima ratus dua puluh tujuh, pasukan Fatahillah mengusir Portugis, lalu mengganti namanya jadi Jayakarta: kemenangan yang sempurna."),
    dict(hl="jaya", cam=(106.85, -6.38, 1.25), title="HARI LAHIR JAKARTA",
         capsule="DIHITUNG DARI 1527",
         labels=[("22 JUNI 1527", 106.85, -6.02, 46), ("BUKAN DARI NAMA JAKARTA", 106.85, -6.82, 38)],
         text="Tanggal itu yang sekarang dihitung sebagai hari lahir Jakarta. Jadi umur lima ratus tahunnya dihitung dari Jayakarta, bukan dari nama Jakarta."),
    dict(hl="hancur", cam=(106.85, -6.30, 1.05), title="JAYAKARTA HANCUR",
         capsule="1619",
         labels=[("JAYAKARTA DIBUMIHANGUSKAN", 106.85, -6.02, 38), ("VOC", 106.55, -6.70, 44)],
         text="Tapi nama itu tidak bertahan lama. Tahun seribu enam ratus sembilan belas, Jan Pieterszoon Coen dan VOC membumihanguskan Jayakarta."),
    dict(hl="batavia", cam=(106.85, -6.35, 1.20), title="BATAVIA",
         capsule="NAMA RESMI 1621",
         labels=[("BATAVIA", 106.85, -6.02, 50), ("LEBIH DARI TIGA ABAD", 106.85, -6.82, 40)],
         text="Di atas reruntuhannya dibangun kota benteng baru, yang nama resminya, Batavia, dipakai sejak seribu enam ratus dua puluh satu, lebih dari tiga abad."),
    dict(hl="jakarta", cam=(106.85, -6.38, 1.35), title="JAKARTA LAGI",
         capsule="1942",
         cta="Menurut lo, kota yang sama, atau empat kota berbeda?",
         labels=[("SUNDA KELAPA - JAYAKARTA", 106.85, -5.95, 36),
                 ("BATAVIA - JAKARTA", 106.85, -6.78, 40)],
         text="Baru pada masa pendudukan Jepang, tahun seribu sembilan ratus empat puluh dua, nama Jakarta dipakai lagi. Empat nama, satu muara. Menurut lo, ini kota yang sama, atau empat kota berbeda?"),
]


# ---------- kanvas peta skematis buatan sendiri ----------
# Koordinat semu lon/lat sekitar Jakarta; garis pantai, sungai, dan blob
# kota digambar tangan sebagai skema, bukan batas/peta resmi.
S, X0, X1, YTOP, YBOT, YS = 700.0, 105.9, 107.8, -5.65, -7.15, 1.25
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)


def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)


SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
ORANYE, BIRU, HIJAU, UNGU, MERAH = (249, 115, 22), (59, 130, 246), (34, 197, 94), (192, 132, 252), (220, 38, 38)
ABU = (120, 116, 108)

# Daratan: pesisir utara Jawa melengkung, laut di atas (utara).
COAST = [(105.9, -6.02), (106.2, -6.00), (106.5, -6.06), (106.75, -6.10),
         (106.85, -6.11), (107.0, -6.08), (107.3, -6.02), (107.8, -5.98)]
LAND_POLY = COAST + [(107.8, -7.15), (105.9, -7.15)]
# Sungai Ciliwung: dari selatan berliku ke muara di titik kota.
RIVER = [(106.80, -7.15), (106.86, -6.95), (106.78, -6.78), (106.88, -6.60),
         (106.80, -6.45), (106.87, -6.30), (106.85, -6.11)]
PORT = (106.85, -6.13)
# Pulau-pulau kecil skematis di laut (Kepulauan Seribu, bukan posisi resmi).
ISLANDS = [(106.55, -5.82), (106.75, -5.76), (106.98, -5.84), (107.15, -5.78)]


def blob(cx, cy, rx, ry, wob=0.12):
    pts = []
    for k in range(28):
        a = 2 * math.pi * k / 28
        r = 1 + wob * math.sin(3 * a + 0.7)
        pts.append((cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)))
    return pts


# Blob kota per era: kecil di muara, membesar ke selatan seiring zaman.
ERAS = {
    "sunda": [(blob(106.85, -6.16, 0.10, 0.055), HIJAU, 210)],
    "jaya": [(blob(106.85, -6.18, 0.13, 0.075), ORANYE, 215)],
    "hancur": [(blob(106.85, -6.18, 0.13, 0.075), ABU, 200)],
    "batavia": [(blob(106.85, -6.22, 0.17, 0.11), UNGU, 215)],
    "jakarta": [(blob(106.85, -6.32, 0.24, 0.20), MERAH, 200)],
}


def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    for lon, lat in ISLANDS:
        x, y = proj(lon, lat)
        d.ellipse([x - 26, y - 15, x + 26, y + 15], fill=LAND + (255,),
                  outline=LAND_OUT + (255,), width=3)
    pts = [proj(lon, lat) for lon, lat in LAND_POLY]
    d.polygon(pts, fill=LAND + (255,))
    d.line([proj(lon, lat) for lon, lat in COAST], fill=LAND_OUT + (255,),
           width=5, joint="curve")
    # Sungai di atas daratan, bermuara di titik pelabuhan.
    d.line([proj(lon, lat) for lon, lat in RIVER], fill=(37, 99, 235, 255),
           width=13, joint="curve")
    for poly, col, alpha in ERAS[hl]:
        bpts = [proj(lon, lat) for lon, lat in poly]
        d.polygon(bpts, fill=col + (alpha,))
        # Garis putus-putus: ini skema wilayah kota, bukan batas resmi.
        ring = bpts + [bpts[0]]
        for a, b in zip(ring, ring[1:]):
            seg = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) // 26))
            for k in range(seg):
                if k % 2 == 0:
                    x0 = a[0] + (b[0] - a[0]) * k / seg
                    y0 = a[1] + (b[1] - a[1]) * k / seg
                    x1 = a[0] + (b[0] - a[0]) * (k + 1) / seg
                    y1 = a[1] + (b[1] - a[1]) * (k + 1) / seg
                    d.line([x0, y0, x1, y1], fill=(255, 255, 255, 255), width=6)
    # Titik pelabuhan di muara, selalu di titik yang sama tiap era.
    px, py = proj(*PORT)
    d.ellipse([px - 17, py - 17, px + 17, py + 17], fill=(250, 204, 21, 255),
              outline=(10, 10, 12, 255), width=5)
    return img


# ---------- audio: seg Muse TTS pre-generated ----------
def ensure_audio():
    AUDIO.mkdir(exist_ok=True)
    for i in range(1, len(SCENES) + 1):
        out = AUDIO / f"seg{i}.mp3"
        if not out.exists() or out.stat().st_size < 1000:
            raise RuntimeError(f"audio/seg{i}.mp3 belum ada — generate Muse TTS dulu")


ensure_audio()


def durations():
    out = []
    for i in range(1, len(SCENES) + 1):
        p = AUDIO / f"seg{i}.mp3"
        o = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                     "format=duration", "-of", "json", str(p)])
        out.append(float(json.loads(o)["format"]["duration"]))
    return out


RAW = durations()
SEG = list(RAW)
SCENE_DUR = [d + PAUSE for d in SEG]
SCENE_DUR[-1] = SEG[-1] + TAIL
STARTS = np.cumsum([0] + SCENE_DUR[:-1]).tolist()
TOTAL = sum(SCENE_DUR)
print("raw", [round(x, 1) for x in RAW], "total", round(TOTAL, 1), flush=True)


def build_audio():
    parts = []
    pause = AUDIO / "pause.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                    "anullsrc=r=44100:cl=stereo", "-t", str(PAUSE), str(pause)], check=True)
    for i in range(1, len(SCENES) + 1):
        wav = AUDIO / f"seg{i}.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AUDIO / f"seg{i}.mp3"),
                        "-ar", "44100", "-ac", "2", str(wav)], check=True)
        parts.append(wav)
        if i < len(SCENES):
            parts.append(pause)
    tail = AUDIO / "tail.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                    "anullsrc=r=44100:cl=stereo", "-t", str(TAIL), str(tail)], check=True)
    parts.append(tail)
    concat = AUDIO / "concat.txt"
    concat.write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
                    "-i", str(concat), "-c:a", "pcm_s16le",
                    str(AUDIO / "narration.wav")], check=True)
    sr = 44100
    n = int(TOTAL * sr)
    t = np.arange(n) / sr
    chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63),
              (196.0, 246.94, 293.66), (164.81, 196.0, 246.94)]
    music = np.zeros(n)
    bar = TOTAL / (len(chords) * 3)
    for k in range(len(chords) * 3):
        s0, s1 = int(k * bar * sr), int(min(n, (k + 1) * bar * sr))
        env = np.hanning(s1 - s0) ** 0.5
        for fr in chords[k % len(chords)]:
            music[s0:s1] += env * (np.sin(2 * np.pi * fr * t[s0:s1])
                                   + 0.4 * np.sin(2 * np.pi * fr * 2 * t[s0:s1]))
    music *= 0.045 / max(1e-9, np.abs(music).max())
    fade = int(1.5 * sr)
    music[-fade:] *= np.linspace(1, 0, fade)
    stereo = np.stack([music, music], axis=1)
    with wave.open(str(AUDIO / "music.wav"), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((stereo * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AUDIO / "narration.wav"),
                    "-i", str(AUDIO / "music.wav"), "-filter_complex",
                    "[0:a]volume=1.0[v];[1:a]volume=0.55[m];"
                    "[v][m]amix=inputs=2:duration=first:normalize=0[a]",
                    "-map", "[a]", "-c:a", "aac", "-b:a", "160k",
                    str(AUDIO / "final.m4a")], check=True)


build_audio()


# ---------- teks layar & kamera ----------
def font(sz):
    return ImageFont.truetype(FONT_B, int(sz))


def text_out(d, xy, s, f, fill=(255, 255, 255), ow=6):
    d.text(xy, s, font=f, fill=fill, anchor="mm", stroke_width=ow,
           stroke_fill=(10, 10, 12))


SAFE_W = W * 0.92


def fit_font(d, s, start, max_w=SAFE_W, min_sz=26):
    sz = int(start)
    while sz > min_sz and d.textlength(s, font=font(sz)) > max_w:
        sz -= 4
    return font(sz), sz


def text_fit(d, xy, s, start, max_w=SAFE_W, fill=(255, 255, 255), ow=6):
    f, sz = fit_font(d, s, start, max_w)
    text_out(d, xy, s, f, fill=fill, ow=ow)
    return sz


def wrap_fit(d, s, start, max_w=SAFE_W):
    lines, cur = [], ""
    for w in s.split():
        trial = f"{cur} {w}".strip()
        if cur and d.textlength(trial, font=font(start)) > max_w:
            lines.append(cur)
            cur = w
        else:
            cur = trial
    if cur:
        lines.append(cur)
    return lines


def ease(f):
    return f * f * (3 - 2 * f)


def cam_at(i, ts):
    lon, lat, wid = SCENES[i]["cam"]
    wid *= 1.06 - 0.10 * min(1.0, ts / max(1.0, SCENE_DUR[i]))
    if i > 0 and ts < 0.85:
        plon, plat, pwid = SCENES[i - 1]["cam"]
        f = ease(ts / 0.85)
        lon = plon + (lon - plon) * f
        lat = plat + (lat - plat) * f
        wid = pwid + (wid - pwid) * f
    return lon, lat, wid


def crop_map(canvas, cam):
    lon, lat, wid = cam
    cw = wid * S
    ch = cw * H / W / YS
    cx, cy = proj(lon, lat)
    box = (int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))
    bg = Image.new("RGB", (box[2] - box[0], box[3] - box[1]), (16, 120, 150))
    ix0, iy0 = max(0, box[0]), max(0, box[1])
    ix1, iy1 = min(CW, box[2]), min(CH, box[3])
    if ix1 > ix0 and iy1 > iy0:
        bg.paste(canvas.crop((ix0, iy0, ix1, iy1)), (ix0 - box[0], iy0 - box[1]))
    return bg.resize((W, H), Image.BILINEAR), box


def to_screen(lon, lat, box):
    x, y = proj(lon, lat)
    return ((x - box[0]) / (box[2] - box[0]) * W,
            (y - box[1]) / (box[3] - box[1]) * H)


def word_at(i, ts):
    words = SCENES[i]["text"].split()
    weights = [len(w) + 2 for w in words]
    total_w = sum(weights)
    acc = 0
    for w, wt in zip(words, weights):
        dur = SEG[i] * wt / total_w
        if ts < acc + dur:
            return w.strip(",.!?:").upper()
        acc += dur
    return None


def draw_capsule(d, cap, cx, cy):
    f = font(56)
    tw = d.textlength(cap, font=f)
    d.rounded_rectangle([cx - tw / 2 - 36, cy - 50, cx + tw / 2 + 36, cy + 50],
                        50, fill=(255, 255, 255), outline=(10, 10, 12), width=4)
    d.text((cx, cy), cap, font=f, fill=(10, 10, 12), anchor="mm")


def render():
    OUT.mkdir(parents=True, exist_ok=True)
    canvases = {}

    def get_canvas(hl):
        if hl not in canvases:
            canvases[hl] = make_canvas(hl)
        return canvases[hl]

    out_mp4 = OUT / "jakarta-500.mp4"
    proc = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", str(AUDIO / "final.m4a"),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
         "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", str(out_mp4)],
        stdin=subprocess.PIPE)
    thumbs = []
    thumb_at = {int((STARTS[i] + SCENE_DUR[i] * 0.55) * FPS) for i in range(len(SCENES))}
    for fr in range(int(TOTAL * FPS)):
        t = fr / FPS
        i = max(k for k in range(len(SCENES)) if STARTS[k] <= t)
        ts = t - STARTS[i]
        sc = SCENES[i]
        cam = cam_at(i, ts)
        seq = sc.get("hl_seq")
        if seq:
            # Fase 1 Safawi menyatukan (0-52%), fase 2 Qajar menyusut (52-100%).
            cur_hl = seq[0] if ts < SCENE_DUR[i] * 0.52 else seq[1]
        else:
            cur_hl = sc["hl"]
        frame, box = crop_map(get_canvas(cur_hl), cam)
        if i > 0 and ts < 0.5:
            prev, _ = crop_map(get_canvas(SCENES[i - 1]["hl"]), cam)
            frame = Image.blend(prev, frame, ease(ts / 0.5))
        d = ImageDraw.Draw(frame)
        # Judul persisten kiri atas + garis kuning, margin aman x>=84.
        d.rectangle([48, 70, 60, 196], fill=(250, 204, 21))
        d.text((84, 98), "JAKARTA 500:", font=font(40),
               fill=(255, 255, 255), anchor="lm", stroke_width=5,
               stroke_fill=(10, 10, 12))
        d.text((84, 156), "EMPAT NAMA, SATU KOTA", font=font(40),
               fill=(250, 204, 21), anchor="lm", stroke_width=5,
               stroke_fill=(10, 10, 12))
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 52, max_w=W * 0.7)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 226, (W + tw) / 2 + 34, 316],
                                28, fill=(8, 47, 73))
            text_out(d, (W / 2, 272), sc["title"], f, ow=3)
        # Kapsul label tahun (atau kapsul fase Safawi/Qajar adegan 5).
        cap = sc.get("capsule")
        if sc.get("phases"):
            frac = ts / max(0.1, SCENE_DUR[i])
            cap = sc["phases"][0][1]
            for start_frac, label in sc["phases"]:
                if frac >= start_frac:
                    cap = label
        if cap and ts > 0.4:
            draw_capsule(d, cap, W / 2, 405)
        if sc.get("giant"):
            pop = 1 + 0.22 * max(0.0, 1 - ts * 2.2)
            text_fit(d, (W / 2, 1080), sc["giant"][0], 230 * pop, ow=16)
            text_fit(d, (W / 2, 1330), sc["giant"][1], 200 * pop,
                     fill=(250, 204, 21), ow=16)
        labels = sc.get("labels", [])
        for li, (txt, lon, lat, sz) in enumerate(labels):
            appear = 0.5 + li * (SEG[i] * 0.5 / max(1, len(labels)))
            if ts < appear:
                continue
            x, y = to_screen(lon, lat, box)
            if not (-80 < x < W + 80 and 240 < y < 1560):
                continue
            grow = min(1.0, (ts - appear) * 5)
            f, _ = fit_font(d, txt, sz * (0.6 + 0.4 * grow) * 1.6)
            tw = d.textlength(txt, font=f)
            x = min(max(x, tw / 2 + 24), W - tw / 2 - 24)
            y = min(max(y, 500), 1500)
            text_out(d, (x, y), txt, f, ow=7)
        if sc.get("cta") and ts > SEG[i] * 0.35:
            for li, ln in enumerate(wrap_fit(d, sc["cta"], 64)):
                text_fit(d, (W / 2, 1150 + li * 92), ln, 64,
                         fill=(250, 204, 21), ow=9)
        text_fit(d, (W / 2, 1565),
                 "warna dan garis = skema sederhana, bukan peta resmi", 32, ow=5)
        w = word_at(i, ts)
        if w:
            sz = 118 if len(w) <= 7 else (96 if len(w) <= 10 else 76)
            text_fit(d, (W / 2, 1710), w, sz, ow=13)
        # Watermark @Echoes_History_88 putih 50% transparan, tengah, 56px.
        wm = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        wd = ImageDraw.Draw(wm)
        wd.text((W / 2, H / 2), "@Echoes_History_88", font=font(56),
                fill=(255, 255, 255, 128), anchor="mm",
                stroke_width=2, stroke_fill=(0, 0, 0, 64))
        frame = Image.alpha_composite(frame.convert("RGBA"), wm).convert("RGB")
        if fr in thumb_at:
            thumbs.append(frame.resize((270, 480)))
        proc.stdin.write(frame.tobytes())
        if fr % 300 == 0:
            print("frame", fr, flush=True)
    proc.stdin.close()
    proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg render gagal rc={proc.returncode}")
    if thumbs:
        sheet = Image.new("RGB", (270 * len(thumbs), 480), (20, 20, 20))
        for k, th in enumerate(thumbs):
            sheet.paste(th, (270 * k, 0))
        sheet.save(OUT / "contact-sheet-qa.png")
    print("render done:", out_mp4, out_mp4.stat().st_size, "bytes, total",
          round(TOTAL, 1), "s", flush=True)


if __name__ == "__main__":
    render()
