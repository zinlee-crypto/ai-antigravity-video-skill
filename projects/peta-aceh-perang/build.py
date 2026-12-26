#!/usr/bin/env python3
"""Aceh: Perang Terpanjang yang Dilawan Belanda di Nusantara — peta animasi gaya referensi Reel.

Render HANYA di GitHub Actions (workflow render-peta.yml, input
project=peta-aceh-perang). Untuk persetujuan Febry dulu; TIDAK upload
otomatis. Narasi Muse TTS bahasa Indonesia speed 108 (suara Benua Asia),
segmen pre-generated audio/seg1-9.mp3. Watermark @Echoes_History_88
putih 50% transparan tengah frame, 56px, semua frame.
Fakta terverifikasi: Aceh kerajaan berdaulat, hubungan diplomatik abad ke-19 (konsul AS/Italia/Utsmaniyah di Singapura, utusan ke Turki 1871); Traktat Sumatra 2 Nov 1871 mencabut pembatasan Traktat London 1824 soal perluasan Belanda di Sumatra; Belanda menyatakan perang 26 Maret 1873; ekspedisi pertama Mayjen Köhler merebut Masjid Raya Baiturrahman 10 April 1873, Köhler gugur 14 April 1873; gerilya Teuku Umar/Panglima Polem; 1898 Van Heutsz gubernur sipil dan militer Aceh, Snouck Hurgronje penasihat; Sultan Muhammad Daud Syah menyerah 1903, perang resmi dianggap selesai 1904, perlawanan sporadis berlanjut sesudahnya. TANPA angka korban, TANPA tanggal wafat Sultan Mahmud Syah, tanpa kata menghakimi, TANPA stickman. Judul persisten kiri atas margin aman, garis putus-putus beranimasi, panah tukar Belanda-Inggris, kapsul tahun. Warna/garis SKEMA sederhana poligon modern, bukan peta resmi. Data Natural Earth admin-0 50m. PIL + numpy, ffmpeg. 1080x1920, 24 fps.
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

# Naskah Febry 27 Des 2026, dipadatkan; tanpa angka korban/tanggal wafat Mahmud Syah.
SCENES = [
    dict(hl="aceh", cam=(99.5,2.0,36), title="ACEH · 1873–1904", giant=("ACEH","30+ TAHUN"),
         labels=[("ACEH",96.8,4.9,54),("SUMATRA",101.5,-1.5,46)],
         text="Satu wilayah di ujung Sumatra bikin Belanda berperang lebih dari tiga puluh tahun."),
    dict(hl="aceh", cam=(99.5,2.5,38), title="KERAJAAN BERDAULAT", capsule=("ABAD KE-19",100.5,5.8),
         lines=[(97.5,5.0,103.8,1.4,"")],
         labels=[("ACEH",96.5,4.4,52),("SINGAPURA",104.0,0.4,40)],
         text="Aceh saat itu kerajaan berdaulat, berhubungan diplomatik dengan negara-negara penting abad ke-19."),
    dict(hl="belanda_sumatra", cam=(100.5,1.5,40), title="TRAKTAT SUMATRA", capsule=("1871",103.5,4.2),
         arrows=[(101.5,-2.5,99.0,2.8,(249,115,22),"BELANDA"),(102.5,3.8,101.8,6.8,(59,130,246),"INGGRIS")],
         labels=[("SELAT MALAKA",102.8,2.2,42),("ACEH",96.5,5.0,48)],
         text="Traktat Sumatra 1871 mencabut pembatasan Traktat London 1824, membuka jalan dominasi Belanda di Sumatra."),
    dict(hl="belanda_sumatra", cam=(98.0,3.0,32), title="PERANG DIMULAI", capsule=("26 MARET 1873",98.5,6.0),
         labels=[("ACEH",96.8,4.6,56)],
         text="26 Maret 1873, Belanda menyatakan perang kepada Aceh."),
    dict(hl="belanda_sumatra", cam=(96.8,4.8,24), title="EKSPEDISI PERTAMA", capsule=("10–14 APRIL 1873",97.5,6.3),
         arrows=[(94.8,5.9,95.3,5.55,(249,115,22),"")],
         labels=[("MASJID RAYA",96.8,5.2,44),("BAITURRAHMAN",96.8,4.55,44),("KÖHLER",95.0,4.2,44)],
         text="Ekspedisi pertama dipimpin Mayor Jenderal Köhler. Pasukannya merebut Masjid Raya Baiturrahman 10 April, Köhler gugur 14 April 1873."),
    dict(hl="belanda_sumatra", cam=(97.5,3.8,30), title="PERANG GERILYA", capsule=("1873–1904",99.5,6.2),
         dots=[(95.5,5.4),(96.5,4.8),(97.5,4.4),(96.0,3.8),(97.8,3.6),(95.8,3.0),(97.0,2.8)],
         labels=[("TEUKU UMAR",95.6,2.2,44),("PANGLIMA POLEM",98.6,5.3,42)],
         text="Perlawanan berlanjut jadi perang gerilya, dengan tokoh seperti Teuku Umar dan Panglima Polem."),
    dict(hl="aceh_barat", cam=(98.0,3.2,32), title="STRATEGI BARU", capsule=("1898",99.8,6.2),
         panels=[("1898","VAN HEUTSZ\nSNOUCK HURGRONJE",0.15,(250,204,21))],
         labels=[("ACEH",96.8,5.0,50)],
         text="Tahun 1898, Van Heutsz jadi gubernur sipil dan militer Aceh, Snouck Hurgronje penasihatnya."),
    dict(hl="aceh_oranye", cam=(98.5,2.8,34), title="MENYERAH", capsule=("1903–1904",100.0,6.2),
         labels=[("ACEH",96.8,4.7,56)],
         text="Tahun 1903, Sultan Muhammad Daud Syah dan beberapa pemimpin menyerah. Perang resmi selesai 1904, perlawanan sporadis berlanjut."),
    dict(hl="aceh_oranye", cam=(99.5,2.0,38), title="1873–1904",
         cta="Menurut lo, kenapa Aceh bisa bertahan selama itu?",
         labels=[("ACEH",96.8,5.0,54)],
         text="Wilayah yang paling lama menolak jadi salah satu yang terakhir ditaklukkan. Menurut lo, kenapa Aceh bisa bertahan selama itu?"),
]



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

def region_overlay(img, box_ll, color=(249,115,22), alpha=205):
    """Warnai poligon Indonesia hanya di dalam kotak lon/lat (skema)."""
    over = Image.new("RGBA", (CW, CH), (0,0,0,0))
    od = ImageDraw.Draw(over)
    draw_rings(od, COUNTRIES.get("Indonesia", []), color+(alpha,), outline=(255,255,255,255), width=3)
    mask = Image.new("L", (CW, CH), 0)
    md = ImageDraw.Draw(mask)
    x1,y1 = proj(box_ll[0], box_ll[3]); x2,y2 = proj(box_ll[2], box_ll[1])
    md.rectangle([x1,y1,x2,y2], fill=255)
    img.paste(Image.alpha_composite(img.convert("RGBA"), Image.composite(over, Image.new("RGBA",(CW,CH),(0,0,0,0)), mask)).convert("RGB"), (0,0))
    return img

JAVA=(104.8,-9.2,114.8,-5.4); SUM_S=(100.0,-6.0,106.5,2.0); ACEH=(94.5,2.0,98.5,6.2)
KAL=(108.5,-4.5,119.5,7.5); SUL=(118.5,-6.5,125.5,2.0); BALI_LOMBOK=(114.3,-9.2,117.0,-7.8)
NUSA=(117.0,-11.5,132.0,-7.5); MALUKU=(124.0,-4.0,132.0,3.0); PAPUA=(130.5,-9.5,141.5,-0.5)
KEPALA=(130.5,-4.5,134.5,-0.5); SUM_N=(94.5,0.0,100.5,6.2)
SUM_MID=(97.8,-1.5,102.0,3.6); ACEH_BARAT=(94.5,2.0,97.0,6.2)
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
    draw_rings(d, COUNTRIES.get("Indonesia", []), (148,163,184), width=5)  # abu-abu
    regions = {
        "aceh": [ACEH],
        "belanda_sumatra": [SUM_S, SUM_MID],
        "aceh_barat": [SUM_S, SUM_MID, ACEH_BARAT],
        "aceh_oranye": [SUM_S, SUM_MID, ACEH],
    }.get(hl, [])
    for r in regions:
        img = region_overlay(img, r)
    d = ImageDraw.Draw(img, "RGBA")
    def ring(lon, lat, r, col=(250,204,21,255)):
        x, y = proj(lon, lat)
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=10)
        d.ellipse([x-16, y-16, x+16, y+16], fill=(220,38,38,255), outline=(255,255,255,255), width=5)
    if hl == "aceh":
        ring(96.8, 5.2, 110, col=(250,204,21,255))
    elif hl == "belanda_sumatra":
        ring(96.8, 5.2, 110, col=(220,38,38,255))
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

def render():
    OUT.mkdir(parents=True, exist_ok=True)
    canvases = {}
    def get_canvas(hl):
        if hl not in canvases:
            canvases[hl] = make_canvas(hl)
        return canvases[hl]
    out_mp4 = OUT / "aceh-perang-terpanjang.mp4"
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
        seq = sc.get("hl_seq")
        cur_hl = seq[min(len(seq)-1, int(ts / max(0.1, SCENE_DUR[i]) * len(seq)))] if seq else sc["hl"]
        frame, box = crop_map(get_canvas(cur_hl), cam)
        if i > 0 and ts < 0.5:
            prev, _ = crop_map(get_canvas(SCENES[i - 1]["hl"]), cam)
            frame = Image.blend(prev, frame, ease(ts / 0.5))
        d = ImageDraw.Draw(frame)
        # Judul persisten kiri atas + garis kuning (gaya referensi)
        # Margin aman: garis di x=48, teks rata kiri mulai x=84 (font 40)
        d.rectangle([48, 70, 60, 196], fill=(250,204,21))
        d.text((84, 98), "ACEH: PERANG TERPANJANG", font=font(40), fill=(255,255,255), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
        d.text((84, 156), "BELANDA DI NUSANTARA", font=font(40), fill=(250,204,21), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 52, max_w=W * 0.7)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 226, (W + tw) / 2 + 34, 316], 28, fill=(8, 47, 73))
            text_out(d, (W / 2, 272), sc["title"], f, ow=3)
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
            prog = min(1.0, ts / max(0.1, SEG[i] * 0.7))
            ex, ey = x1 + (x2-x1)*prog, y1 + (y2-y1)*prog
            dist = max(1.0, math.hypot(ex-x1, ey-y1)); dash, gap = 34, 24
            pos = 0.0
            while pos < dist:
                a = pos/dist; b = min(1.0, (pos+dash)/dist)
                d.line([x1+(ex-x1)*a, y1+(ey-y1)*a, x1+(ex-x1)*b, y1+(ey-y1)*b], fill=(255,255,255), width=9)
                pos += dash + gap
            for (px, py) in [(x1,y1),(ex,ey)]:
                d.ellipse([px-17, py-17, px+17, py+17], fill=(250,204,21), outline=(255,255,255), width=5)
            if lab:
                text_fit(d, ((x1+x2)/2, (y1+y2)/2 - 70), lab, 76, fill=(250,204,21), ow=9)
        for (lon1, lat1, lon2, lat2, col, lab) in sc.get("arrows", []):
            x1, y1 = to_screen(lon1, lat1, box); x2, y2 = to_screen(lon2, lat2, box)
            prog = min(1.0, ts / max(0.1, SEG[i] * 0.65))
            ex, ey = x1 + (x2-x1)*prog, y1 + (y2-y1)*prog
            d.line([x1, y1, ex, ey], fill=col, width=16)
            ang = math.atan2(ey-y1, ex-x1)
            for da in (2.65, -2.65):
                d.line([ex, ey, ex + 64*math.cos(ang+da), ey + 64*math.sin(ang+da)], fill=col, width=16)
            d.ellipse([x1-16, y1-16, x1+16, y1+16], fill=(255,255,255), outline=col, width=6)
            if lab and prog > 0.55:
                text_fit(d, ((x1+ex)/2 + 90, (y1+ey)/2), lab, 54, fill=col, ow=8)
        for di, (dlon, dlat) in enumerate(sc.get("dots", [])):
            if (ts * 1.6 + di * 0.37) % 1.0 > 0.62:
                continue
            x, y = to_screen(dlon, dlat, box)
            r = 30 + 14 * math.sin(ts * 6 + di)
            d.ellipse([x-r, y-r, x+r, y+r], outline=(250,204,21), width=8)
            d.ellipse([x-13, y-13, x+13, y+13], fill=(220,38,38), outline=(255,255,255), width=4)
        if sc.get("capsule") and ts > SEG[i] * 0.15:
            cap, clon, clat = sc["capsule"]
            cx, cy = to_screen(clon, clat, box)
            cx = min(max(cx, 190), W-190); cy = min(max(cy, 420), 1420)
            f = font(62); tw = d.textlength(cap, font=f)
            d.rounded_rectangle([cx-tw/2-36, cy-52, cx+tw/2+36, cy+52], 52, fill=(255,255,255), outline=(10,10,12), width=4)
            d.text((cx, cy), cap, font=f, fill=(10,10,12), anchor="mm")
        if sc.get("cta") and ts > SEG[i] * 0.35:
            for li, ln in enumerate(wrap_fit(d, sc["cta"], 64)):
                text_fit(d, (W / 2, 1150 + li * 92), ln, 64,
                         fill=(250, 204, 21), ow=9)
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
