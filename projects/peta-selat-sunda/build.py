#!/usr/bin/env python3
"""Kenapa Namanya Selat Sunda, Bukan Selat Jawa? — peta animasi.

Render HANYA di GitHub Actions (workflow render-peta.yml, input
project=peta-selat-sunda). Untuk persetujuan Febry dulu; TIDAK upload
otomatis. Narasi Muse TTS bahasa Indonesia speed 108 (suara Benua Asia),
segmen pre-generated audio/seg1-8.mp3. Watermark @Echoes_History_88
putih 50% transparan tengah frame, 56px, semua frame.
Fakta: Sunda nama wilayah/kerajaan barat Jawa; Jawa disebut Yavadvipa di
Ramayana; Portugis abad ke-16 membagi Sunda Besar (barat) dan Sunda Kecil
(Bali-Timor); Paparan Sunda dinamai Molengraaff dan Weber 1919; asal kata
Sanskerta suddha masih diperdebatkan; Panthera tigris sondaica dan
Rhinoceros sondaicus. Warna/garis SKEMA sederhana poligon modern, bukan
peta resmi. Stickman ekspresif vektor PIL per adegan (permintaan Febry
26 Des 2026), pojok kanan area aman, tidak menutup caption/panel/WM.
Data Natural Earth admin-0 50m. PIL + numpy, ffmpeg.
1080x1920, 24 fps.
"""

import json, math, os, subprocess, sys, time, urllib.request, wave
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).resolve().parent
OUT = BASE / "out"
AUDIO = BASE / "audio"
W, H, FPS = 1080, 1920, 24
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
ATEMPO = 1.00
PAUSE, TAIL = 0.28, 1.0

DATA = {"ne_50m_admin_0_countries.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"}

# Naskah Febry 25 Des 2026, dipadatkan; perbatasan darat dilabeli.
SCENES = [
    dict(hl="strait", cam=(106.5,-6.2,26), title="SELAT SUNDA", giant=("SELAT SUNDA","BUKAN JAWA?"),
         labels=[("SUMATRA",103.5,-4.5,44),("PULAU JAWA",109.0,-7.3,44)],
         text="Selat Sunda, tapi pulaunya Jawa. Kok bisa beda nama?"),
    dict(hl="west", cam=(107.5,-6.8,22), title="KERAJAAN SUNDA",
         labels=[("BARAT JAWA",107.0,-6.9,48),("SELAT SUNDA",105.8,-5.9,42)],
         text="Sunda awalnya nama wilayah dan kerajaan di barat Pulau Jawa."),
    dict(hl="java", cam=(110.0,-7.2,30), title="NAMA JAWA LEBIH TUA",
         panels=[("YAVADVIPA","disebut di epos\nRamayana",0.08,(250,204,21))],
         text="Padahal Pulau Jawa sudah dikenal sebagai Yavadvipa di epos Ramayana."),
    dict(hl="besar", cam=(112.0,-3.0,52), title="PORTUGIS · ABAD KE-16",
         labels=[("SUNDA BESAR",108.0,-1.0,52),("SUNDA KECIL",122.0,-9.0,48)],
         text="Abad ke-16, Portugis berhubungan dengan Kerajaan Sunda, lalu menyebut kepulauan ini Sunda: Sunda Besar di barat, Sunda Kecil di timur."),
    dict(hl="kecil", cam=(120.0,-8.8,34), title="SUNDA KECIL",
         labels=[("BALI",115.2,-8.3,44),("TIMOR",125.5,-9.8,44)],
         panels=[("BALI SAMPAI TIMOR","kira-kira Nusa Tenggara\nsekarang",0.08,(192,132,252))],
         text="Sunda Kecil itu rantai pulau dari Bali sampai Timor, kira-kira Nusa Tenggara sekarang."),
    dict(hl="paparan", cam=(110.0,-1.0,54), title="PAPARAN SUNDA · 1919",
         labels=[("SEMENANJUNG MALAKA",101.5,4.5,40),("SUMATRA",102.0,-1.5,42),("KALIMANTAN",113.5,1.0,42),("JAWA",110.0,-7.5,42)],
         text="Tahun 1919, Molengraaff dan Weber menamai paparan dangkal penyatu Malaka, Sumatra, Jawa, dan Kalimantan: Paparan Sunda."),
    dict(hl="west", cam=(107.5,-6.8,26), title="JEJAK NAMA SUNDA",
         panels=[("SONDAICA · SONDAICUS","harimau dan badak Jawa\nbernama Latin Sunda",0.08,(34,197,94))],
         text="Jejaknya sampai nama Latin: harimau sondaica dan badak Jawa sondaicus. Asal katanya dari Sanskerta suddha masih diperdebatkan."),
    dict(hl="besar", cam=(112.0,-3.0,56), title="SATU NAMA, KAWASAN RAKSASA",
         cta="Menurut lo, kenapa namanya bisa menyebar sejauh itu?",
         text="Nama kerajaan di barat Jawa akhirnya dipakai untuk kawasan raksasa. Menurut lo, kenapa bisa menyebar sejauh itu?"),
]

# Stickman per adegan: (ekspresi, cx, cy). Kanan bawah (cy~1380, di atas
# label skema 1565 & caption 1710); adegan giant/panel (1,3,5,7) naik ke
# cy~720 supaya tidak menutup teks raksasa/panel 1080-1510. WM tengah aman.
STICK = [("kaget", 885, 720), ("nunjuk", 885, 1380), ("wow", 885, 720),
         ("mikir", 885, 1380), ("nunjuk", 885, 720), ("wow", 885, 1380),
         ("kaget", 885, 720), ("mikir", 885, 1400)]


def ensure_data():
    for name, url in DATA.items():
        p = BASE / name
        if p.exists() and p.stat().st_size > 100_000:
            continue
        for attempt in range(3):
            try:
                urllib.request.urlretrieve(url, p); break
            except Exception as e:
                print("download gagal", attempt + 1, e, flush=True); time.sleep(3)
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
                simp.append((float(lon), float(lat))); last = (lon, lat)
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

# ---------- kanvas peta ----------
S, X0, X1, YTOP, YBOT, YS = 40.0, 92.0, 150.0, 24.0, -13.0, 1.25
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)
def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)

SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
COLORS = {"Malaysia": (250, 204, 21), "Papua New Guinea": (249, 115, 22),
          "Timor-Leste": (192, 132, 252), "Philippines": (59, 130, 246)}
INDO_GREEN=(34,197,94)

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
    for name, rings in COUNTRIES.items():
        if name in ("Antarctica", "Indonesia"):
            continue
        draw_rings(d, rings, COLORS.get(name, LAND), outline=LAND_OUT, width=2)
    draw_rings(d, COUNTRIES.get("Indonesia", []), INDO_GREEN, width=5)
    d = ImageDraw.Draw(img, "RGBA")
    def box(lon1, lat1, lon2, lat2, fill):
        x1, y1 = proj(lon1, lat1); x2, y2 = proj(lon2, lat2)
        d.rounded_rectangle([x1, y1, x2, y2], 60, fill=fill)
    def ring(lon, lat, r, col=(250,204,21,255)):
        x, y = proj(lon, lat)
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=10)
        d.ellipse([x-16, y-16, x+16, y+16], fill=(220,38,38,255),
                  outline=(255,255,255,255), width=5)
    if hl == "strait":
        ring(105.8, -6.0, 90)
    elif hl == "west":
        box(104.9, -5.7, 108.9, -7.9, (249,115,22,150))
        ring(105.8, -6.0, 70)
    elif hl == "java":
        box(105.0, -5.8, 114.6, -8.9, (250,204,21,110))
    elif hl in ("besar", "kecil"):
        box(94.5, 6.5, 120.0, -11.5, (250,204,21,95))
        box(114.0, -7.6, 132.0, -11.5, (192,132,252,140))
    elif hl == "paparan":
        x1, y1 = proj(96.0, 8.0); x2, y2 = proj(121.0, -10.0)
        d.ellipse([x1, y1, x2, y2], fill=(125,211,252,105),
                  outline=(255,255,255,220), width=6)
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
        if not p.exists() or p.stat().st_size < 1000:
            raise RuntimeError(f"audio/seg{i}.mp3 belum ada")
        o = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                     "format=duration", "-of", "json", str(p)])
        out.append(float(json.loads(o)["format"]["duration"]))
    return out

RAW = durations()
SEG = list(RAW)
SCENE_DUR = [d + PAUSE for d in SEG]; SCENE_DUR[-1] = SEG[-1] + TAIL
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
    sr = 44100; n = int(TOTAL * sr); t = np.arange(n) / sr
    chords = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63),
              (196.0, 246.94, 293.66), (164.81, 196.0, 246.94)]
    music = np.zeros(n); bar = TOTAL / (len(chords) * 3)
    for k in range(len(chords) * 3):
        s0, s1 = int(k * bar * sr), int(min(n, (k + 1) * bar * sr))
        env = np.hanning(s1 - s0) ** 0.5
        for fr in chords[k % len(chords)]:
            music[s0:s1] += env * (np.sin(2 * np.pi * fr * t[s0:s1])
                                   + 0.4 * np.sin(2 * np.pi * fr * 2 * t[s0:s1]))
    music *= 0.045 / max(1e-9, np.abs(music).max())
    fade = int(1.5 * sr); music[-fade:] *= np.linspace(1, 0, fade)
    stereo = np.stack([music, music], axis=1)
    with wave.open(str(AUDIO / "music.wav"), "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(sr)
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
            lines.append(cur); cur = w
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
        lon = plon + (lon - plon) * f; lat = plat + (lat - plat) * f
        wid = pwid + (wid - pwid) * f
    return lon, lat, wid

def crop_map(canvas, cam):
    lon, lat, wid = cam
    cw = wid * S; ch = cw * H / W / YS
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
    total_w = sum(weights); acc = 0
    for w, wt in zip(words, weights):
        dur = SEG[i] * wt / total_w
        if ts < acc + dur:
            return w.strip(",.!?:").upper()
        acc += dur
    return None

def draw_stickman(d, cx, cy, scale, expression, t):
    """Stickman vektor PIL, tinggi ~260*scale px. t = detik dalam adegan
    (bob/goyang halus). Ekspresi: kaget, wow, mikir, nunjuk, bingung, kagum."""
    u = scale
    cx += math.sin(t * 2.3) * 4 * u
    cy += math.sin(t * 4.0) * 6 * u
    ink, paper = (12, 12, 16), (255, 255, 255)
    lw = max(5, int(13 * u))
    hr = 52 * u                       # radius kepala
    hx, hy = cx, cy - 78 * u          # pusat kepala
    neck = (cx, cy - 24 * u)
    hip = (cx, cy + 48 * u)
    tilt = 10 * u if expression == "bingung" else 0
    hx += tilt

    def limb(pts):
        d.line(pts, fill=ink, width=lw, joint="curve")
        for px, py in pts[1:]:
            d.ellipse([px - lw / 2, py - lw / 2, px + lw / 2, py + lw / 2],
                      fill=ink)

    def star(sx, sy, r):
        pts = []
        for k in range(10):
            ang = -math.pi / 2 + k * math.pi / 5
            rr = r if k % 2 == 0 else r * 0.45
            pts.append((sx + rr * math.cos(ang), sy + rr * math.sin(ang)))
        d.polygon(pts, fill=(250, 204, 21), outline=ink, width=max(2, int(3 * u)))

    # kaki + badan (di belakang kepala)
    limb([hip, (cx - 44 * u, cy + 118 * u)])
    limb([hip, (cx + 44 * u, cy + 118 * u)])
    limb([neck, hip])
    # lengan per ekspresi
    sh_l, sh_r = (cx - 6 * u, cy - 14 * u), (cx + 6 * u, cy - 14 * u)
    if expression == "kaget":        # tangan di pipi
        limb([sh_l, (cx - 62 * u, cy + 18 * u), (hx - hr - 2 * u, hy + 22 * u)])
        limb([sh_r, (cx + 62 * u, cy + 18 * u), (hx + hr + 2 * u, hy + 22 * u)])
    elif expression == "wow":        # tangan ke atas
        wave = math.sin(t * 6.0) * 8 * u
        limb([sh_l, (cx - 58 * u, cy - 52 * u), (cx - 74 * u + wave, cy - 104 * u)])
        limb([sh_r, (cx + 58 * u, cy - 52 * u), (cx + 74 * u - wave, cy - 104 * u)])
    elif expression == "nunjuk":     # tangan kiri menunjuk ke peta (kiri)
        limb([sh_l, (cx - 66 * u, cy - 34 * u), (cx - 108 * u, cy - 58 * u)])
        limb([sh_r, (cx + 52 * u, cy + 34 * u), (cx + 62 * u, cy + 78 * u)])
    elif expression in ("mikir", "bingung"):  # tangan ke dagu, satunya menyilang
        limb([sh_r, (cx + 56 * u, cy + 30 * u), (hx + 26 * u, hy + hr - 6 * u)])
        limb([sh_l, (cx - 50 * u, cy + 36 * u), (cx + 30 * u, cy + 52 * u)])
    elif expression == "kagum":      # tangan terkatup di dada
        limb([sh_l, (cx - 48 * u, cy + 40 * u), (cx - 4 * u, cy + 30 * u)])
        limb([sh_r, (cx + 48 * u, cy + 40 * u), (cx + 4 * u, cy + 30 * u)])
    else:
        limb([sh_l, (cx - 56 * u, cy + 40 * u), (cx - 64 * u, cy + 82 * u)])
        limb([sh_r, (cx + 56 * u, cy + 40 * u), (cx + 64 * u, cy + 82 * u)])
    # kepala
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=paper,
              outline=ink, width=max(4, int(8 * u)))
    ex, ey = 20 * u, hy - 8 * u       # jarak & tinggi mata
    bw = max(3, int(6 * u))           # tebal alis/mulut
    if expression == "kaget":
        for sgn in (-1, 1):
            d.arc([hx + sgn * ex - 16 * u, ey - 38 * u,
                   hx + sgn * ex + 16 * u, ey - 14 * u], 200, 340,
                  fill=ink, width=bw)
            d.ellipse([hx + sgn * ex - 13 * u, ey - 15 * u,
                       hx + sgn * ex + 13 * u, ey + 15 * u],
                      fill=paper, outline=ink, width=bw)
            d.ellipse([hx + sgn * ex - 5 * u, ey - 5 * u,
                       hx + sgn * ex + 5 * u, ey + 5 * u], fill=ink)
        d.ellipse([hx - 13 * u, hy + 16 * u, hx + 13 * u, hy + 44 * u],
                  fill=paper, outline=ink, width=bw)          # mulut O
    elif expression == "wow":
        star(hx - ex, ey, 17 * u); star(hx + ex, ey, 17 * u)
        d.arc([hx - 26 * u, hy + 2 * u, hx + 26 * u, hy + 46 * u], 15, 165,
              fill=ink, width=max(4, int(8 * u)))             # senyum lebar
    elif expression in ("mikir", "bingung"):
        d.line([hx - ex - 15 * u, ey - 26 * u, hx - ex + 15 * u, ey - 16 * u],
               fill=ink, width=bw)                            # alis miring
        d.line([hx + ex - 15 * u, ey - 16 * u, hx + ex + 15 * u, ey - 26 * u],
               fill=ink, width=bw)
        for sgn in (-1, 1):
            d.ellipse([hx + sgn * ex - 6 * u, ey - 6 * u,
                       hx + sgn * ex + 6 * u, ey + 6 * u], fill=ink)
        d.line([hx - 14 * u, hy + 32 * u, hx + 12 * u, hy + 26 * u],
               fill=ink, width=bw)                            # mulut miring
        bob_q = math.sin(t * 3.0) * 5 * u
        text_out(d, (hx + hr + 26 * u, hy - hr - 16 * u + bob_q), "?",
                 font(76 * u), fill=(250, 204, 21), ow=max(4, int(9 * u)))
    elif expression == "kagum":
        for sgn in (-1, 1):
            d.arc([hx + sgn * ex - 15 * u, ey - 36 * u,
                   hx + sgn * ex + 15 * u, ey - 14 * u], 200, 340,
                  fill=ink, width=bw)                         # alis naik
            d.ellipse([hx + sgn * ex - 6 * u, ey - 6 * u,
                       hx + sgn * ex + 6 * u, ey + 6 * u], fill=ink)
        d.ellipse([hx - 9 * u, hy + 18 * u, hx + 9 * u, hy + 38 * u],
                  fill=paper, outline=ink, width=bw)          # mulut o kecil
    else:  # nunjuk / netral: mata titik, mulut bicara
        for sgn in (-1, 1):
            d.ellipse([hx + sgn * ex - 6 * u, ey - 6 * u,
                       hx + sgn * ex + 6 * u, ey + 6 * u], fill=ink)
        d.ellipse([hx - 12 * u, hy + 16 * u, hx + 12 * u, hy + 38 * u],
                  fill=ink)

def render():
    OUT.mkdir(parents=True, exist_ok=True)
    canvases = {}
    def get_canvas(hl):
        if hl not in canvases:
            canvases[hl] = make_canvas(hl)
        return canvases[hl]
    out_mp4 = OUT / "selat-sunda-bukan-jawa.mp4"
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
        ts = t - STARTS[i]; sc = SCENES[i]
        cam = cam_at(i, ts)
        frame, box = crop_map(get_canvas(sc["hl"]), cam)
        if i > 0 and ts < 0.5:
            prev, _ = crop_map(get_canvas(SCENES[i - 1]["hl"]), cam)
            frame = Image.blend(prev, frame, ease(ts / 0.5))
        d = ImageDraw.Draw(frame)
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 56, max_w=W * 0.86)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 84, (W + tw) / 2 + 34, 180],
                                28, fill=(8, 47, 73))
            text_out(d, (W / 2, 134), sc["title"], f, ow=3)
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
            y = min(max(y, 280), 1500)
            text_out(d, (x, y), txt, f, ow=7)
        for k, (head, body, appear, col) in enumerate(sc.get("panels", [])):
            if ts < SEG[i] * appear:
                continue
            y0 = 330 + k * 520 if len(sc["panels"]) > 1 else 1080
            d.rounded_rectangle([70, y0, W-70, y0+430], 36, fill=(8,47,73), outline=(255,255,255), width=5)
            text_fit(d, (W/2, y0+95), head, 68, fill=col, ow=6)
            for li, ln in enumerate(body.split("\n")):
                text_fit(d, (W/2, y0+215+li*105), ln, 64, ow=6)

        for k, (city, tm, sunf) in enumerate(sc.get("clocks", [])):
            if ts < SEG[i] * 0.12:
                continue
            x0 = 60 + k * (W // 2)
            y0 = 300 if sc.get("giant") else 1180
            d.rounded_rectangle([x0, y0, x0 + W//2 - 60, y0 + 300], 32,
                                fill=(8,47,73), outline=(255,255,255), width=5)
            text_fit(d, (x0 + (W//2 - 60)/2, y0 + 62), city, 52,
                     max_w=W//2 - 90, fill=(250,204,21), ow=5)
            text_fit(d, (x0 + (W//2 - 60)/2, y0 + 180), tm, 120,
                     max_w=W//2 - 90, ow=8)
            # posisi matahari: busur + titik kuning (skema)
            cx, cy, r = x0 + (W//2 - 60)/2, y0 + 285, 150
            d.arc([cx-r, cy-r, cx+r, cy+r], 180, 360, fill=(255,255,255), width=5)
            ang = math.pi * (1 - sunf)
            sx, sy = cx + r * math.cos(ang), cy - r * math.sin(ang)
            d.ellipse([sx-26, sy-26, sx+26, sy+26], fill=(250,204,21),
                      outline=(255,255,255), width=4)
        for (lon1, lat1, lon2, lat2, lab) in sc.get("lines", []):
            x1, y1 = to_screen(lon1, lat1, box); x2, y2 = to_screen(lon2, lat2, box)
            d.line([x1, y1, x2, y2], fill=(250,204,21), width=10)
            d.ellipse([x2-18, y2-18, x2+18, y2+18], fill=(250,204,21), outline=(255,255,255), width=5)
            if lab:
                text_fit(d, ((x1+x2)/2, (y1+y2)/2 - 70), lab, 76, fill=(250,204,21), ow=9)
        if sc.get("cta") and ts > SEG[i] * 0.35:
            for li, ln in enumerate(wrap_fit(d, sc["cta"], 64)):
                text_fit(d, (W / 2, 1150 + li * 92), ln, 64,
                         fill=(250, 204, 21), ow=9)
        # Stickman ekspresif (pop-in di awal adegan); caption digambar
        # sesudahnya supaya selalu di atas bila bersentuhan.
        expr, sx, sy = STICK[i]
        pop_t = min(1.0, ts / 0.4)
        s_scale = 0.55 + 0.45 * ease(pop_t) + 0.10 * math.sin(pop_t * math.pi)
        draw_stickman(d, sx, sy, s_scale, expr, ts)
        text_fit(d, (W / 2, 1565), "warna dan garis = skema sederhana, bukan peta resmi", 32, ow=5)
        w = word_at(i, ts)
        if w:
            sz = 118 if len(w) <= 7 else (96 if len(w) <= 10 else 76)
            text_fit(d, (W / 2, 1710), w, sz, ow=13)
        # Watermark @Echoes_History_88 putih 50% transparan, tengah, 56px
        wm = Image.new("RGBA", (W, H), (0,0,0,0))
        wd = ImageDraw.Draw(wm)
        wd.text((W/2, H/2), "@Echoes_History_88", font=font(56),
                fill=(255,255,255,128), anchor="mm",
                stroke_width=2, stroke_fill=(0,0,0,64))
        frame = Image.alpha_composite(frame.convert("RGBA"), wm).convert("RGB")
        d = ImageDraw.Draw(frame)
        if fr in thumb_at:
            thumbs.append(frame.resize((270, 480)))
        proc.stdin.write(frame.tobytes())
        if fr % 300 == 0:
            print("frame", fr, flush=True)
    proc.stdin.close(); proc.wait()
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
