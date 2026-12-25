#!/usr/bin/env python3
"""Rusia Pernah Punya Wilayah di Amerika, Lalu Menjualnya — peta animasi.
Render HANYA GitHub Actions (render-peta.yml, project=peta-alaska-rusia).
Persetujuan Febry dulu; TIDAK upload otomatis. Narasi Muse TTS id speed108
(suara Benua Asia), audio/seg1-9.mp3. WM @Echoes_History_88 50% tengah 56px.
Fakta terverifikasi 25 Des 2026: $7,2 jt, tanda tangan 04.00 30 Mar 1867,
586.412 mil persegi = 1.518.800 km2 (Britannica), serah terima Sitka
18 Okt 1867, cek pembayaran 1 Agu 1868. Indonesia 1.904.569 km2, jadi
Alaska sekitar 80% luas Indonesia. TANPA tanggal ratifikasi Senat (perintah
Febry). Satu satuan di layar: km2. Warna/garis SKEMA dari poligon modern,
bukan peta resmi. Natural Earth admin-0 50m. PIL+numpy+ffmpeg 1080x1920.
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

CAM=(-152.0,64.0,52)
SCENES = [
    dict(hl="hook", cam=(75.0,52.0,230), title="RUSIA DI AMERIKA?", giant=("DIJUAL!", "2 SEN / ACRE"),
         labels=[("RUSIA",95.0,62.0,44),("ALASKA",-152.0,64.0,44)],
         text="Rusia pernah punya wilayah di benua Amerika. Lalu dijual, harganya cuma dua sen per acre."),
    dict(hl="size", cam=(112.0,28.0,150), title="SEBESAR APA?",
         labels=[("ALASKA",-152.0,66.0,42),("INDONESIA",113.0,-2.0,42)],
         panels=[("ALASKA \u00b11,52 JUTA KM\u00b2","sekitar 80% luas Indonesia\n(\u00b11,90 juta km\u00b2)",0.05,(250,204,21))],
         text="Luasnya sekitar 1,52 juta kilometer persegi, kira-kira 80 persen luas Indonesia."),
    dict(hl="crimean", cam=(45.0,48.0,95), title="KENAPA DIJUAL?",
         labels=[("RUSIA",60.0,58.0,44),("INGGRIS",-2.0,53.0,40)],
         panels=[("KALAH PERANG KRIMEA","kas negara kosong\ntakut Inggris merebut Alaska",0.05,(249,115,22))],
         text="Setelah kalah di Perang Krimea, Rusia kehabisan uang, dan yakin Inggris akan merebut Alaska kalau perang lagi."),
    dict(hl="buyer", cam=(-120.0,52.0,130), title="SIAPA PEMBELINYA?",
         labels=[("ALASKA",-152.0,66.0,42),("AMERIKA SERIKAT",-98.0,39.0,42),("INGGRIS? MUSTAHIL",-95.0,58.0,36)],
         text="Jual ke Inggris? Mustahil, mereka saingan. Itu menyisakan Amerika Serikat."),
    dict(hl="sign", cam=(-120.0,52.0,130), title="SEMALAM SUNTUK \u00b7 1867",
         panels=[("PUKUL 04.00 PAGI","30 Maret 1867\nperjanjian ditandatangani",0.05,(250,204,21))],
         text="Perjanjiannya diselesaikan semalam suntuk, lalu ditandatangani pukul 4 pagi, 30 Maret 1867."),
    dict(hl="price", cam=CAM, title="HARGANYA", giant=("$7,2 JUTA", "2 SEN / ACRE"),
         labels=[("ALASKA",-152.0,66.0,44)],
         text="Harganya 7,2 juta dolar, sekitar dua sen per acre. Cek pembayarannya baru keluar 1 Agustus 1868."),
    dict(hl="folly", cam=(-120.0,52.0,130), title="DIEJEK HABIS-HABISAN",
         panels=[("SEWARD\u2019S FOLLY","\u201ckebodohan Seward\u201d\natau \u201clemari es Seward\u201d",0.05,(192,132,252))],
         text="Banyak orang Amerika mengejeknya sebagai Seward\u2019s Folly, kebodohan Seward, atau lemari es Seward."),
    dict(hl="sitka", cam=(-140.0,60.0,42), title="SERAH TERIMA \u00b7 1867",
         labels=[("SITKA",-135.3,57.05,46),("18 OKTOBER 1867",-148.0,66.0,38)],
         text="Serah terima resmi di Sitka, 18 Oktober 1867. Bendera Rusia turun, bendera Amerika naik."),
    dict(hl="ending", cam=(-172.0,65.0,62), title="SELAT SEMPIT",
         labels=[("RUSIA",178.0,66.0,42),("ALASKA",-158.0,65.0,42)],
         cta="Menurut lo, menjual Alaska itu salah atau pintar?",
         text="Hari ini dua negara itu hanya dipisah selat sempit. Menurut lo, menjual Alaska itu salah atau pintar?"),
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
S, X0, X1, YTOP, YBOT, YS = 14.0, -205.0, 205.0, 84.0, -58.0, 1.25
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)
def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)

SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
COLORS = {"Malaysia": (250, 204, 21), "Brunei": (45, 212, 191),
          "Philippines": (192, 132, 252), "Papua New Guinea": (148, 163, 184)}

RU=(220,38,38); US=(59,130,246); AK=(250,204,21); IDG=(34,197,94)
# Blob Alaska kasar (skema) di atas poligon AS modern.
ALASKA=[(-168,66),(-161,70),(-145,70),(-141,70),(-141,60),(-152,58),(-158,56),(-162,58),(-165,60),(-168,63)]
def draw_rings(d, rings, fill, outline=(255, 255, 255), width=2):
    for ring in rings:
        pts = [proj(lon, lat) for lon, lat in ring]
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=outline, width=width, joint="curve")
def blob(d, pts, fill, outline=(255,255,255), width=5):
    pp=[proj(lon,lat) for lon,lat in pts]
    d.polygon(pp, fill=fill); d.line(pp+[pp[0]], fill=outline, width=width, joint="curve")
def arrow(d, a, b, color):
    pa, pb = proj(*a), proj(*b)
    d.line([pa,pb], fill=color+(235,), width=13)
    ang=math.atan2(pb[1]-pa[1], pb[0]-pa[0])
    for da in (2.65,-2.65):
        tip=(pb[0]+52*math.cos(ang+da), pb[1]+52*math.sin(ang+da))
        d.line([pb,tip], fill=color+(235,), width=13)
def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    fills={"Russia":RU,"United States of America":US}
    if hl=="size": fills["Indonesia"]=IDG
    if hl in ("folly","sitka","ending"): fills["United States of America"]=(34,197,94)
    for name, rings in COUNTRIES.items():
        if name == "Antarctica": continue
        draw_rings(d, rings, fills.get(name, LAND),
                   outline=(255,255,255) if name in fills else LAND_OUT,
                   width=4 if name in fills else 1)
    blob(d, ALASKA, AK+(235,))
    if hl=="buyer": arrow(d,(-150,62),(-105,42),AK)
    if hl=="sitka":
        x,y=proj(-135.3,57.05)
        d.ellipse([x-30,y-30,x+30,y+30], outline=(250,204,21,255), width=9)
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
    out_mp4 = OUT / "alaska-rusia-dijual.mp4"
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
