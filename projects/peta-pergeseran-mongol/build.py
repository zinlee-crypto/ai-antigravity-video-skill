#!/usr/bin/env python3
"""Mongol: Penghancur atau Penghubung Dunia? Pergeseran Peta #3, peta animasi. Render HANYA GitHub Actions project=peta-pergeseran-mongol, persetujuan Febry dulu, TIDAK upload otomatis. Narasi Muse TTS id speed108 audio/seg1-6.mp3. WM @Echoes_History_88 50% tengah 56px. Judul persisten MONGOL: PENGHANCUR / ATAU PENGHUBUNG? Fakta: 1206 Temujin diangkat Jenghis Khan menyatukan suku stepa; 1258 Baghdad dihancurkan pasukan Mongol (Hulagu), kekhalifahan Abbasiyah runtuh, korban sangat banyak tanpa angka pasti; 1260 Ain Jalut Mamluk Mesir menahan laju ke barat; 1293 ekspedisi Yuan ke Jawa gagal; kekaisaran terbelah empat (Yuan/Ilkhanat/Chagatai/Gerombolan Emas, bertahap sesudah 1259-1260, jelas pada 1294) sementara jalur dagang lintas benua ramai (Pax Mongolica). Tanpa orang/stickman/gore. Skema sederhana bukan peta resmi, peta berhenti di masa sejarah (poligon modern hanya alas skema). Natural Earth admin-0 50m, PIL+numpy+ffmpeg 1080x1920 24fps."""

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

# Naskah Febry Pergeseran Peta #3, 6 adegan persis + kalimat faktual pendek agar durasi 50-65 dtk.
SCENES = [
    dict(hl="empire", cam=(68.0,38.0,100), title="DUA SISI MONGOL", giant=("MONGOL","PENGHUBUNG?"),
         arrows=[(105,47,42,44,(220,38,38),""),(105,47,114,27,(220,38,38),""),(105,47,56,34,(220,38,38),""),(105,47,62,54,(220,38,38),"")],
         dots=[(105,47)],
         labels=[("STEPA",105,52,40),("TIMUR",116,22,44),("BARAT",30,50,44)],
         text="Mereka meninggalkan kota hancur dan korban sangat banyak. Tapi mereka juga menyambung Timur dan Barat. Satu kekaisaran akhirnya membentang dari Tiongkok sampai Eropa Timur."),
    dict(hl="stepa", cam=(103.0,46.0,58), title="1206 \u00b7 STEPA", capsule=("1206",105,40),
         arrows=[(105,47,88,50,(220,38,38),""),(105,47,120,42,(220,38,38),""),(105,47,102,34,(220,38,38),"")],
         dots=[(105,47)],
         labels=[("SUKU-SUKU STEPA",105,53.5,42),("JENGHIS KHAN",105,36.5,46)],
         text="Tahun 1206, Temujin diangkat jadi Jenghis Khan setelah menyatukan suku-suku stepa. Dari titik kecil di padang rumput itu, pasukannya bergerak ke segala arah."),
    dict(hl="baghdad", cam=(62.0,38.0,70), title="1258 \u00b7 BAGHDAD", capsule=("1258",44.4,27.5),
         arrows=[(72,43,44.4,33.3,(220,38,38),"")],
         dots=[(44.4,33.3)],
         labels=[("BAGHDAD",44.4,37.5,50),("ABBASIYAH RUNTUH",52,24,40)],
         text="Tahun 1258, pasukan Mongol menghancurkan Baghdad, pukulan besar bagi dunia ilmu saat itu. Kekhalifahan Abbasiyah yang berabad-abad berdiri pun runtuh."),
    dict(hl="tertahan", cam=(72.0,14.0,98), title="1260 \u00b7 1293 TERTAHAN",
         capsules=[("1260",35.4,40),("1293",112,3)],
         arrows=[(50,35,35.4,32.6,(220,38,38),""),(118,26,112,-6.5,(220,38,38),"")],
         crosses=[(35.4,32.6),(112,-7.5)],
         labels=[("AIN JALUT",35.4,45,44),("JAWA",104,-12,46)],
         text="Tapi lajunya tertahan di Ain Jalut tahun 1260, saat pasukan Mamluk Mesir mengalahkan pasukan Mongol. Ekspedisi ke Jawa tahun 1293 juga gagal, dan armadanya pulang tanpa menaklukkan Jawa."),
    dict(hl="empat", cam=(68.0,40.0,100), title="PECAH JADI EMPAT",
         lines=[(116,31,88,42,""),(88,42,58,36,""),(58,36,30,47,"")],
         labels=[("YUAN",108,30,46),("ILKHANAT",52,30,42),("CHAGATAI",76,46,42),("GEROMBOLAN EMAS",38,55,40)],
         text="Kekaisarannya kemudian terbelah jadi empat: Yuan di Tiongkok, Ilkhanat di Persia, Chagatai di Asia Tengah, dan Gerombolan Emas di barat laut. Sementara itu, jalur dagang lintas benua sempat ramai."),
    dict(hl="empat", cam=(68.0,38.0,100), title="MENURUT LO?",
         lines=[(116,31,88,42,""),(88,42,58,36,""),(58,36,30,47,"")],
         cta="Menurut lo, manfaat jalur dagang bisa dibandingkan dengan harga nyawanya?",
         labels=[("TIMUR",114,24,44),("BARAT",28,52,44)],
         text="Menurut lo, manfaat jalur dagang bisa dibandingkan dengan harga nyawanya? Penghancur, penghubung, atau dua-duanya sekaligus?"),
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
S, X0, X1, YTOP, YBOT, YS = 22.0, -12.0, 150.0, 78.0, -16.0, 1.7
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)
def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)

SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)

def draw_rings(d, rings, fill, outline=(255, 255, 255), width=2):
    for ring in rings:
        pts = [proj(lon, lat) for lon, lat in ring]
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=outline, width=width, joint="curve")

def region_overlay(img, names, box_ll=None, color=(249,115,22), alpha=215):
    """Warnai poligon negara modern (alas skema), opsional hanya di dalam kotak lon/lat."""
    over = Image.new("RGBA", (CW, CH), (0,0,0,0))
    od = ImageDraw.Draw(over)
    for n in names:
        draw_rings(od, COUNTRIES.get(n, []), color+(alpha,), outline=(255,255,255,255), width=3)
    if box_ll is None:
        return Image.alpha_composite(img.convert("RGBA"), over).convert("RGB")
    mask = Image.new("L", (CW, CH), 0)
    md = ImageDraw.Draw(mask)
    x1,y1 = proj(box_ll[0], box_ll[3]); x2,y2 = proj(box_ll[2], box_ll[1])
    md.rectangle([x1,y1,x2,y2], fill=255)
    img.paste(Image.alpha_composite(img.convert("RGBA"), Image.composite(over, Image.new("RGBA",(CW,CH),(0,0,0,0)), mask)).convert("RGB"), (0,0))
    return img

ORANYE=(249,115,22); HIJAU=(34,197,94); UNGU=(192,132,252)
MERAH=(220,38,38); KUNING=(250,204,21); BIRU=(59,130,246)
EMPIRE=["China","Mongolia","Kazakhstan","Uzbekistan","Turkmenistan","Kyrgyzstan",
        "Tajikistan","Afghanistan","Iran","Iraq","Azerbaijan","Georgia","Armenia",
        "Ukraine","North Korea","South Korea"]
def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    for name, rings in COUNTRIES.items():
        if name == "Antarctica":
            continue
        draw_rings(d, rings, LAND, outline=LAND_OUT, width=2)
    if hl == "empire":
        img = region_overlay(img, EMPIRE, color=ORANYE)
        img = region_overlay(img, ["Russia"], box_ll=(28,42,142,62), color=ORANYE)
        img = region_overlay(img, ["Turkey"], box_ll=(38,36,46,42.5), color=ORANYE)
        img = region_overlay(img, ["Pakistan"], box_ll=(66,29,75,37), color=ORANYE)
    elif hl == "stepa":
        img = region_overlay(img, ["Mongolia"], color=ORANYE)
    elif hl == "baghdad":
        img = region_overlay(img, ["Iran","Afghanistan","Turkmenistan","Uzbekistan","Kazakhstan"], color=ORANYE)
        img = region_overlay(img, ["Iraq"], color=MERAH)
    elif hl == "tertahan":
        img = region_overlay(img, EMPIRE, color=ORANYE)
        img = region_overlay(img, ["Russia"], box_ll=(28,42,142,62), color=ORANYE)
        img = region_overlay(img, ["Egypt"], color=HIJAU)
        img = region_overlay(img, ["Indonesia"], box_ll=(104,-9.5,115,-5), color=HIJAU)
    elif hl == "empat":
        img = region_overlay(img, ["China","Mongolia","North Korea","South Korea"], color=MERAH)
        img = region_overlay(img, ["Iran","Iraq","Afghanistan","Azerbaijan","Georgia","Armenia"], color=UNGU)
        img = region_overlay(img, ["Turkey"], box_ll=(38,36,46,42.5), color=UNGU)
        img = region_overlay(img, ["Uzbekistan","Kyrgyzstan","Tajikistan","Turkmenistan"], color=HIJAU)
        img = region_overlay(img, ["Kazakhstan"], box_ll=(50,40,88,50), color=HIJAU)
        img = region_overlay(img, ["China"], box_ll=(74,35,96,49), color=HIJAU)
        img = region_overlay(img, ["Ukraine","Belarus"], color=KUNING)
        img = region_overlay(img, ["Russia"], box_ll=(28,44,95,64), color=KUNING)
        img = region_overlay(img, ["Kazakhstan"], box_ll=(46,48,88,56), color=KUNING)
    d = ImageDraw.Draw(img, "RGBA")
    def ring(lon, lat, r, col=(250,204,21,255)):
        x, y = proj(lon, lat)
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=10)
        d.ellipse([x-16, y-16, x+16, y+16], fill=(220,38,38,255), outline=(255,255,255,255), width=5)
    CAND = {"stepa": (105,47), "baghdad": (44.4,33.3)}
    if hl in CAND:
        ring(CAND[hl][0], CAND[hl][1], 70, col=(250,204,21,255))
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
    out_mp4 = OUT / "mongol-penghancur-penghubung.mp4"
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
        d.text((84, 98), "MONGOL: PENGHANCUR", font=font(40), fill=(255,255,255), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
        d.text((84, 156), "ATAU PENGHUBUNG?", font=font(40), fill=(250,204,21), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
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
        for (cap, clon, clat) in sc.get("capsules", []):
            if ts <= SEG[i] * 0.15:
                continue
            cx, cy = to_screen(clon, clat, box)
            cx = min(max(cx, 190), W-190); cy = min(max(cy, 420), 1420)
            f = font(62); tw = d.textlength(cap, font=f)
            d.rounded_rectangle([cx-tw/2-36, cy-52, cx+tw/2+36, cy+52], 52, fill=(255,255,255), outline=(10,10,12), width=4)
            d.text((cx, cy), cap, font=f, fill=(10,10,12), anchor="mm")
        for (clon, clat) in sc.get("crosses", []):
            if ts <= SEG[i] * 0.2:
                continue
            cx, cy = to_screen(clon, clat, box)
            r = 58 + 10 * math.sin(ts * 5)
            for (dx, dy) in [(1,1),(1,-1)]:
                d.line([cx-r*dx, cy-r*dy, cx+r*dx, cy+r*dy], fill=(255,255,255), width=30)
                d.line([cx-r*dx, cy-r*dy, cx+r*dx, cy+r*dy], fill=(220,38,38), width=18)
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
