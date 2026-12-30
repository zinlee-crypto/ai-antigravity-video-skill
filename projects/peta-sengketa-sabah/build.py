#!/usr/bin/env python3
"""Sengketa Sabah: Diklaim Dua Negara. Echoes peta animasi, tayang Rabu
30 Des 2026 22.00 WIB menggantikan Rusia (keputusan Febry). Render HANYA
GitHub Actions project=peta-sengketa-sabah. Narasi Muse TTS id speed108
audio/seg1-7.mp3. WM @Echoes_History_88 50% tengah 56px, judul persisten
x>=84. NETRAL dua sisi, atribusi tiap klaim: perjanjian 1878 Sultan Sulu-
British North Borneo Company tafsir sewa vs serah diperdebatkan; Sabah
masuk Malaysia 16 Sep 1963; Filipina klaim penerus Sulu, Malaysia status
final. Kronologi Des 2026 terverifikasi: 8 Des 7 warga Filipina (2 polisi)
ditangkap Lahad Datu bersama senjata; 17 Des Pengadilan Sesyen Lahad Datu
15 tahun, 5 orang juga 24 cambuk (tidak disebut di narasi); 23 Des DFA
Filipina tegaskan klaim + bantuan konsuler; 25 Des Wisma Putra tolak,
Panglima ATM Malek Razak Sulaiman siaga tinggi pantai timur; 26 Des Ketua
Menteri Hajiji Noor. Peta skema sederhana BUKAN peta resmi, garis klaim
digambar putus-putus sebagai klaim, bukan batas fakta. Tanpa orang/
stickman/senjata detail. Natural Earth 50m, PIL+numpy+ffmpeg 1080x1920."""

import json, math, subprocess, time, urllib.request, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
OUT = BASE / "out"
AUDIO = BASE / "audio"
W, H, FPS = 1080, 1920, 24
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
PAUSE, TAIL = 0.28, 1.0

DATA = {"ne_50m_admin_0_countries.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"}

# Naskah Febry Pergeseran Peta #2, 6 adegan (penajaman fakta terbuka di docstring).
SCENES = [
    dict(hl="hook", cam=(117.5, 6.5, 24), title="DIKLAIM DUA NEGARA",
         giant=("SABAH", "MEMANAS LAGI?"),
         labels=[("SABAH", 117.5, 5.6, 46), ("FILIPINA", 122.0, 10.5, 42),
                 ("MALAYSIA", 113.0, 3.5, 42)],
         text="Sabah diklaim dua negara, dan Desember ini sengketa lamanya memanas lagi. Kenapa klaim ratusan tahun ini muncul lagi?"),
    dict(hl="sulu", cam=(119.0, 6.5, 22), title="AKAR SULU", capsule="1878",
         labels=[("KESULTANAN SULU", 121.5, 6.0, 40), ("BORNEO UTARA", 117.0, 5.4, 42),
                 ("SEWA ATAU SERAH?", 118.5, 8.6, 40)],
         text="Akarnya Kesultanan Sulu. Tahun 1878, Sultan Sulu berjanji dengan perusahaan Inggris di Borneo Utara. Tafsirnya diperdebatkan sampai sekarang: sewa, atau penyerahan wilayah?"),
    dict(hl="1963", cam=(117.5, 6.5, 24), title="DUA CERITA", capsule="1963",
         labels=[("SABAH", 117.5, 5.6, 46), ("MENURUT MALAYSIA: FINAL", 115.0, 2.6, 38),
                 ("MENURUT FILIPINA: BELUM GUGUR", 120.5, 10.8, 38)],
         text="Tahun 1963, Sabah bergabung membentuk Malaysia. Menurut Malaysia statusnya final. Menurut Filipina, mereka penerus hak Sulu, jadi klaimnya belum gugur."),
    dict(hl="lahad", cam=(118.6, 5.4, 15), title="PEMICU DESEMBER",
         capsule="8 · 17 DES 2026",
         labels=[("LAHAD DATU", 118.3, 5.0, 44), ("7 WARGA FILIPINA", 119.8, 7.2, 40),
                 ("15 TAHUN PENJARA", 117.6, 3.2, 40)],
         text="Pemicunya delapan Desember: tujuh warga Filipina, termasuk dua polisi, ditangkap di perairan Lahad Datu bersama senjata, lalu dihukum lima belas tahun penjara."),
    dict(hl="klaim", cam=(119.5, 7.5, 24), title="MANILA MENEGASKAN",
         capsule="23 DES 2026",
         labels=[("FILIPINA", 122.0, 10.5, 44), ("KLAIM SEBAGIAN SABAH", 117.8, 5.4, 40)],
         text="Dua puluh tiga Desember, Filipina menegaskan lagi klaim atas sebagian Sabah, sambil membantu konsuler warganya."),
    dict(hl="siaga", cam=(118.0, 5.8, 19), title="KUALA LUMPUR MENOLAK",
         capsule="25 DES 2026",
         labels=[("STATUS FINAL", 116.2, 3.4, 42), ("SIAGA PANTAI TIMUR", 119.6, 6.8, 40)],
         text="Malaysia menolak: klaim itu disebut tidak berdasar, status Sabah final. Tentaranya siaga tinggi di pantai timur Sabah."),
    dict(hl="hook", cam=(117.5, 6.5, 24), title="MENURUT LO?",
         cta="Menurut lo, ini diselesaikan lewat dialog atau hukum internasional?",
         labels=[("DIALOG?", 114.5, 8.8, 44), ("HUKUM INTERNASIONAL?", 120.8, 3.2, 40)],
         text="Dua negara, satu peta, dua cerita. Menurut lo, ini diselesaikan lewat dialog atau hukum internasional?"),
]


def ensure_data():
    for name, url in DATA.items():
        p = BASE / name
        if p.exists() and p.stat().st_size > 100_000:
            continue
        for attempt in range(3):
            try:
                urllib.request.urlretrieve(url, p)
                break
            except Exception as e:
                print("download gagal", attempt + 1, e, flush=True)
                time.sleep(3)
        else:
            raise RuntimeError(f"gagal unduh {url}")


def rings_of(geom, simplify=0.02):
    if not geom:
        return []
    polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    out = []
    for poly in polys:
        simp, last = [], None
        for lon, lat in poly[0]:
            if lon > 190:
                lon -= 360
            if last is None or abs(lon - last[0]) + abs(lat - last[1]) > simplify:
                simp.append((float(lon), float(lat)))
                last = (lon, lat)
        if len(simp) >= 3:
            out.append(simp)
    return out


ensure_data()
COUNTRIES = {}
_j = json.loads((BASE / "ne_50m_admin_0_countries.geojson").read_text())
for _f in _j["features"]:
    _n = _f["properties"].get("NAME")
    if _n:
        COUNTRIES.setdefault(_n, []).extend(rings_of(_f["geometry"]))

# ---------- kanvas peta: Mesir (barat) sampai Indus (timur) ----------
S, X0, X1, YTOP, YBOT, YS = 60.0, 92.0, 132.0, 24.0, -6.0, 1.25
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)


def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)


SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
ORANYE, BIRU, HIJAU, UNGU, MERAH = (249, 115, 22), (59, 130, 246), (34, 197, 94), (192, 132, 252), (220, 38, 38)

# Poligon skematis Sabah (lon, lat) — pendekatan visual, bukan batas resmi.
SABAH = [(115.9, 6.9), (116.9, 7.4), (118.2, 7.0), (119.3, 6.1),
         (118.7, 4.9), (117.9, 4.2), (116.6, 4.7), (115.8, 5.8)]
SULU = [(119.6, 6.8), (121.0, 7.2), (122.3, 6.6), (122.0, 5.5),
        (120.6, 5.1), (119.7, 5.8)]
LAHAD = [(118.15, 5.15), (118.45, 5.25), (118.5, 4.95), (118.2, 4.85)]
# mode -> daftar (poligon, warna, alpha)
ERAS = {
    "hook": [(SABAH, ORANYE, 215)],
    "sulu": [(SABAH, ORANYE, 170), (SULU, UNGU, 200)],
    "1963": [(SABAH, HIJAU, 190)],
    "lahad": [(SABAH, ORANYE, 150), (LAHAD, MERAH, 230)],
    "klaim": [(SABAH, BIRU, 190)],
    "siaga": [(SABAH, HIJAU, 200)],
}

def draw_rings(d, rings, fill, outline=(255, 255, 255), width=2):
    for ring in rings:
        pts = [proj(lon, lat) for lon, lat in ring]
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=outline, width=width, joint="curve")


def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    country_col = {"Malaysia": (150, 190, 150), "Philippines": (150, 180, 225),
                   "Indonesia": LAND, "Brunei": (235, 215, 150)}
    for name, rings in COUNTRIES.items():
        if name == "Antarctica":
            continue
        draw_rings(d, rings, country_col.get(name, LAND),
                   outline=LAND_OUT, width=2)
    for poly, col, alpha in ERAS[hl]:
        pts = [proj(lon, lat) for lon, lat in poly]
        d.polygon(pts, fill=col + (alpha,))
        # Garis putus-putus: ini wilayah klaim/skema, bukan batas resmi.
        ring = pts + [pts[0]]
        for a, b in zip(ring, ring[1:]):
            seg = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) // 26))
            for k in range(seg):
                if k % 2 == 0:
                    x0 = a[0] + (b[0] - a[0]) * k / seg
                    y0 = a[1] + (b[1] - a[1]) * k / seg
                    x1 = a[0] + (b[0] - a[0]) * (k + 1) / seg
                    y1 = a[1] + (b[1] - a[1]) * (k + 1) / seg
                    d.line([x0, y0, x1, y1], fill=(255, 255, 255, 255), width=6)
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

    out_mp4 = OUT / "sengketa-sabah.mp4"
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
        d.text((84, 98), "SENGKETA SABAH:", font=font(40),
               fill=(255, 255, 255), anchor="lm", stroke_width=5,
               stroke_fill=(10, 10, 12))
        d.text((84, 156), "DIKLAIM DUA NEGARA", font=font(40),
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
