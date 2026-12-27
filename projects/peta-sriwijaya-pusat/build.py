#!/usr/bin/env python3
"""Di Mana Pusat Sriwijaya? peta animasi. Render HANYA GitHub Actions project=peta-sriwijaya-pusat, persetujuan Febry dulu, TIDAK upload otomatis. Narasi Muse TTS id speed108 audio/seg1-7.mp3. WM @Echoes_History_88 50% tengah 56px. Judul persisten SRIWIJAYA: PUSATNYA DI MANA? Fakta netral antar teori: abad 7-13 jalur India-Tiongkok Selat Malaka; Palembang kandidat terkuat, Kedukan Bukit 682 (605 Saka kadang 683) Talang Tuwo 684; Muaro Jambi Hindu-Buddha luas tepi Batanghari dugaan pusat pernah/berpindah; teori Muara Takus Riau, Kedah Malaysia, Chaiya Thailand; dugaan kayu tepi sungai. Tanpa orang/stickman. Skema sederhana bukan peta resmi. Natural Earth admin-0 50m, PIL+numpy+ffmpeg 1080x1920 24fps."""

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

# Naskah Febry 28 Des 2026 persis, 7 adegan.
SCENES = [
    dict(hl="semua", cam=(102.0,2.2,34), title="ABAD KE-7–13", giant=("SRIWIJAYA","DI MANA?"),
         dots=[(104.76,-2.99),(103.65,-1.48),(100.64,0.34),(100.37,6.12),(99.18,9.38)],
         labels=[("PALEMBANG?",104.76,-1.6,40),("JAMBI?",102.2,-0.2,40),("KEDAH?",101.8,6.6,40)],
         text="Sriwijaya pernah jadi raksasa lautan selama berabad-abad. Tapi sampai sekarang orang masih berdebat: ibu kotanya sebenarnya di mana?"),
    dict(hl="dagang", cam=(98.0,11.0,50), title="JALUR DAGANG",
         lines=[(77.5,8.0,100.8,3.2,""),(100.8,3.2,114.0,22.5,"")],
         labels=[("INDIA",78.5,15.0,48),("SELAT MALAKA",98.0,0.2,42),("TIONGKOK",111.0,27.0,48)],
         text="Kekuatannya ada di laut. Sriwijaya mengawasi jalur dagang antara India dan Tiongkok, termasuk kawasan Selat Malaka yang super ramai. Kapal-kapal dagang harus lewat kawasan yang diawasinya."),
    dict(hl="palembang", cam=(104.7,-2.4,15), title="PALEMBANG", capsule=("682 · 684",106.6,-1.2),
         panels=[("PRASASTI","KEDUKAN BUKIT 682\nTALANG TUWO 684",0.3,(250,204,21))],
         labels=[("PALEMBANG",104.76,-1.55,50)],
         text="Kandidat terkuat: Palembang. Di sana ditemukan Prasasti Kedukan Bukit bertahun 682 dan Talang Tuwo bertahun 684, yang berkaitan erat dengan awal Sriwijaya."),
    dict(hl="jambi", cam=(103.65,-0.9,15), title="MUARO JAMBI", candi=True,
         labels=[("MUARO JAMBI",103.65,-0.15,48),("SUNGAI BATANGHARI",103.65,-2.9,38)],
         text="Tapi ada Muaro Jambi, kompleks percandian Hindu-Buddha yang sangat luas di tepi Sungai Batanghari. Sebagian peneliti menduga pusat kekuasaan pernah berada atau berpindah ke Jambi."),
    dict(hl="lain", cam=(100.6,4.6,24), title="MASIH ADA LAGI",
         dots=[(100.64,0.34),(100.37,6.12),(99.18,9.38)],
         labels=[("MUARA TAKUS · RIAU",102.6,0.5,40),("KEDAH · MALAYSIA",102.9,6.3,40),("CHAIYA · THAILAND",101.9,9.7,40)],
         text="Ada juga yang mengusulkan sekitar Muara Takus di Riau, Kedah di Malaysia, sampai Chaiya di Thailand. Masing-masing punya argumen dari peninggalan dan catatan lama."),
    dict(hl="jejak", cam=(104.5,-2.6,17), title="JEJAK YANG HILANG", rumah=True,
         labels=[("TEPI SUNGAI",104.5,-1.3,46)],
         text="Salah satu dugaan: banyak bangunannya dari kayu dan berada di tepi sungai, jadi jejaknya sulit bertahan berabad-abad. Batu prasasti bertahan, bangunannya hilang."),
    dict(hl="semua", cam=(101.8,2.6,36), title="MENURUT LO?",
         cta="Menurut lo, teori mana yang paling masuk akal, dan apa alasannya?",
         dots=[(104.76,-2.99),(103.65,-1.48),(100.64,0.34),(100.37,6.12),(99.18,9.38)],
         labels=[("PALEMBANG",105.6,-1.7,38),("MUARO JAMBI",102.0,-0.6,38),("MUARA TAKUS",102.8,0.6,38),("KEDAH",102.9,6.4,38),("CHAIYA",101.9,9.8,38)],
         text="Menurut lo, teori mana yang paling masuk akal, dan apa alasannya?"),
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
S, X0, X1, YTOP, YBOT, YS = 40.0, 68.0, 128.0, 36.0, -12.0, 1.25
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
SUMATRA=(94.8,-6.2,106.2,6.2); SUMSEL=(102.5,-5.5,106.2,-1.8)
SUMJAMBI=(101.5,-3.2,105.0,0.2); SUMRIAU=(99.0,-1.5,103.5,2.5)
ORANYE=(249,115,22); HIJAU=(34,197,94); UNGU=(192,132,252)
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
        "semua": [(SUMATRA,ORANYE)],
        "dagang": [(SUMATRA,ORANYE)],
        "palembang": [(SUMSEL,ORANYE)],
        "jambi": [(SUMJAMBI,HIJAU)],
        "lain": [(SUMRIAU,UNGU)],
        "jejak": [(SUMSEL,ORANYE)],
    }.get(hl, [])
    for r, col in regions:
        img = region_overlay(img, r, color=col)
    d = ImageDraw.Draw(img, "RGBA")
    def ring(lon, lat, r, col=(250,204,21,255)):
        x, y = proj(lon, lat)
        d.ellipse([x-r, y-r, x+r, y+r], outline=col, width=10)
        d.ellipse([x-16, y-16, x+16, y+16], fill=(220,38,38,255), outline=(255,255,255,255), width=5)
    CAND = {"palembang": (104.76,-2.99), "jambi": (103.65,-1.48), "jejak": (104.76,-2.99)}
    if hl in CAND:
        ring(CAND[hl][0], CAND[hl][1], 80, col=(250,204,21,255))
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
    out_mp4 = OUT / "sriwijaya-pusatnya-di-mana.mp4"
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
        d.text((84, 98), "SRIWIJAYA: PUSATNYA", font=font(40), fill=(255,255,255), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
        d.text((84, 156), "DI MANA?", font=font(40), fill=(250,204,21), anchor="lm", stroke_width=5, stroke_fill=(10,10,12))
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
        if sc.get("candi") and ts > SEG[i] * 0.15:
            # siluet candi bata bertingkat (tanpa gambar orang)
            base_y, cx = 1470, W // 2
            for k, (ww, hh) in enumerate([(560,90),(440,90),(320,90),(200,110)]):
                y1 = base_y - k * 92
                d.rectangle([cx-ww//2, y1-hh, cx+ww//2, y1], fill=(146,64,36), outline=(255,255,255), width=4)
            d.polygon([(cx-70, base_y-368), (cx+70, base_y-368), (cx, base_y-500)], fill=(146,64,36), outline=(255,255,255))
            d.rectangle([cx-42, base_y-150, cx+42, base_y], fill=(40,20,12))
        if sc.get("rumah"):
            # rumah panggung tepi sungai yang memudar
            fade = max(0.12, 1.0 - ts / max(0.1, SEG[i]) * 0.85)
            col = tuple(int(c * fade + 16 * (1 - fade)) for c in (120, 72, 40))
            cx, base_y = W // 2, 1420
            d.polygon([(cx-330, base_y-330), (cx+330, base_y-330), (cx, base_y-540)], fill=col, outline=(255,255,255))
            d.rectangle([cx-240, base_y-330, cx+240, base_y-120], fill=col, outline=(255,255,255), width=4)
            for dx in (-200, -70, 70, 200):
                d.line([cx+dx, base_y-120, cx+dx, base_y], fill=col, width=22)
            d.line([60, base_y+30, W-60, base_y+30], fill=(125,211,252), width=10)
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
