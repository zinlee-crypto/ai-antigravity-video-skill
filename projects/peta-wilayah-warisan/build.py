#!/usr/bin/env python3
"""Wilayah Indonesia Itu Kebetulan atau Warisan? — peta animasi.

Render HANYA di GitHub Actions (workflow render-peta.yml, input
project=peta-wilayah-warisan). Untuk persetujuan Febry dulu; TIDAK
upload otomatis. Narasi suara bawaan Muse TTS bahasa Indonesia speed 108 (suara video
Benua Asia gMYkMajAYwA), pilihan Febry 24 Des 2026: Gadis terlalu kaku.
Segmen pre-generated audio/seg1-8.mp3. Watermark @Echoes_History_88 putih 50% transparan di
tengah frame, 56px, semua frame (perintah Febry 22 Des 2026).
Lapisan Sriwijaya/Majapahit adalah SKEMA pengaruh (mandala kesetiaan),
bukan batas resmi; Hindia Belanda digambar dari poligon Indonesia
modern sebagai pendekatan visual. Data Natural Earth admin-0 50m.
Visual: PIL + numpy, mux ffmpeg. 1080x1920, 24 fps.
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

# Naskah Febry dipadatkan jadi 766 karakter (kredit Putra).
# Nuance BPUPKI: Yamin+Sukarno usul lebih luas ala Majapahit, Hatta
# ingatkan kehendak rakyat wilayah terkait; hasil akhir bekas Hindia
# Belanda. Tanpa kata "klaim"/"seharusnya milik kita" (perintah Febry).
CAM=(117.0,-2.0,52)
SCENES = [
    dict(hl="now", cam=CAM, title="SABANG - MERAUKE", giant=("KEBETULAN", "ATAU WARISAN?"),
         labels=[("SABANG",95.3,7.5,40),("MERAUKE",140.4,-6.5,40)],
         text="Sabang sampai Merauke. Tapi batas ini bukan batas kerajaan kuno kita?"),
    dict(hl="sriwijaya", cam=(104.0,1.0,30), title="SRIWIJAYA · ABAD KE-7",
         labels=[("SUMATRA",101.5,-1.5,42),("SEMENANJUNG MALAYA",102.5,6.5,38),("PALEMBANG",104.8,-3.5,40)],
         text="Sriwijaya, kerajaan maritim dari abad ketujuh, pengaruhnya menjangkau jalur dagang sampai Semenanjung Malaya."),
    dict(hl="majapahit", cam=CAM, title="MAJAPAHIT · 1365",
         labels=[("98 DAERAH BAWAHAN",117.0,7.0,48),("SUMATRA",101.5,-2.5,40),("PAPUA",138.0,-5.5,40)],
         text="Kitab Nagarakretagama tahun 1365 menyebut 98 daerah bawahan Majapahit, dari Sumatra sampai Papua."),
    dict(hl="both", cam=CAM, title="KESETIAAN, BUKAN GARIS", note=True,
         text="Tapi kerajaan kuno mementingkan kesetiaan, bukan garis batas tegas. Luasnya masih diperdebatkan sejarawan."),
    dict(hl="dutch", cam=CAM, title="HINDIA BELANDA",
         labels=[("BATAS ADMINISTRATIF JELAS",117.0,7.0,44)],
         text="Hindia Belanda berbeda: batas administratifnya jelas, hampir seperti peta Indonesia sekarang."),
    dict(hl="bpupki", cam=CAM, title="BPUPKI · 1945", options=True,
         text="Di BPUPKI 1945, Yamin dan Sukarno mengusulkan wilayah lebih luas ala Majapahit. Hatta mengingatkan kehendak rakyat wilayah terkait."),
    dict(hl="now", cam=CAM, title="BEKAS HINDIA BELANDA",
         labels=[("INDONESIA",117.0,7.0,52)],
         text="Akhirnya Indonesia mengikuti bekas Hindia Belanda, batas yang paling jelas diakui dunia."),
    dict(hl="majapahit", cam=CAM, title="KALAU IKUT MAJAPAHIT?",
         cta="Menurut lo, kalau dulu ikut luas Majapahit, Indonesia bakal kayak gimana?",
         text="Menurut lo, kalau dulu ikut luas Majapahit, Indonesia bakal kayak gimana?"),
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
S, X0, X1, YTOP, YBOT, YS = 40.0, 88.0, 148.0, 16.0, -14.0, 1.25
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)
def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)

SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
COLORS = {"Malaysia": (250, 204, 21), "Brunei": (45, 212, 191),
          "Philippines": (192, 132, 252), "Papua New Guinea": (148, 163, 184)}

# Lapisan SKEMA pengaruh kerajaan kuno (mandala), bukan batas resmi.
SRIWIJAYA = [(94.5,5.8),(97.5,5.5),(100.0,3.0),(102.0,0.5),(104.5,-2.5),
             (106.0,-5.5),(104.0,-6.0),(101.0,-3.5),(98.0,0.0),(95.5,3.0)]
MALAYA = [(99.5,7.5),(101.5,7.0),(103.5,4.5),(104.0,1.5),(102.5,1.0),(100.5,4.0),(99.8,6.0)]
MAJAPAHIT = [(94.0,6.5),(99.0,7.5),(104.0,6.0),(108.0,4.0),(113.0,6.5),
             (119.0,7.0),(124.0,4.0),(130.0,1.0),(138.0,-1.0),(143.0,-3.5),
             (141.0,-7.5),(134.0,-6.5),(126.0,-8.5),(118.0,-9.5),(110.0,-8.5),
             (103.0,-7.0),(97.0,-3.0),(94.5,1.5)]

def blob(d, pts, fill, outline):
    pp=[proj(lon,lat) for lon,lat in pts]
    d.polygon(pp, fill=fill)
    d.line(pp+[pp[0]], fill=outline, width=7, joint="curve")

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
        if name not in ("Antarctica", "Indonesia"):
            draw_rings(d, rings, COLORS.get(name, LAND), outline=LAND_OUT, width=2)
    indo = COUNTRIES.get("Indonesia", [])
    if hl in ("sriwijaya", "both"):
        blob(d, SRIWIJAYA, (249,115,22,150), (255,237,213,230))
        blob(d, MALAYA, (249,115,22,150), (255,237,213,230))
    if hl in ("majapahit", "both", "bpupki"):
        blob(d, MAJAPAHIT, (34,197,94,105), (220,252,231,220))
    if hl == "dutch":
        draw_rings(d, indo, (59,130,246), outline=(255,255,255), width=4)
    elif hl == "now":
        draw_rings(d, indo, (34,197,94), outline=(250,204,21), width=6)
    else:
        draw_rings(d, indo, (226,232,240), outline=(255,255,255), width=3)
    return img

# ---------- audio: seg Muse TTS pre-generated ----------
def ensure_audio():
    AUDIO.mkdir(exist_ok=True)
    for i, sc in enumerate(SCENES, 1):
        out = AUDIO / f"seg{i}.mp3"
        if out.exists() and out.stat().st_size > 1000:
            continue
        for attempt in range(3):
            r = subprocess.run([sys.executable, "-m", "edge_tts", "--voice",
                                "id-ID-GadisNeural", "--rate=+0%",
                                "--text", sc["text"], "--write-media", str(out)])
            if r.returncode == 0 and out.exists() and out.stat().st_size > 1000:
                break
            print("TTS gagal, coba lagi", attempt + 1, flush=True); time.sleep(3)
        else:
            raise RuntimeError(f"edge-tts seg{i} gagal")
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
    out_mp4 = OUT / "wilayah-kebetulan-warisan.mp4"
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
        if sc.get("options"):
            panels = [("USULAN LEBIH LUAS", "Yamin + Sukarno:\nala Majapahit", 0.4, (34,197,94)),
                      ("HATTA MENGINGATKAN", "Kehendak rakyat\nwilayah terkait", SEG[i]*0.58, (250,204,21))]
            for k, (head, body, appear, col) in enumerate(panels):
                if ts < appear:
                    continue
                y0 = 330 + k * 520
                d.rounded_rectangle([70, y0, W-70, y0+430], 36, fill=(8,47,73), outline=(255,255,255), width=5)
                text_fit(d, (W/2, y0+95), head, 68, fill=col, ow=6)
                for li, ln in enumerate(body.split("\n")):
                    text_fit(d, (W/2, y0+215+li*105), ln, 64, ow=6)
        if sc.get("note") and ts > 0.4:
            d.rounded_rectangle([70, 1080, W-70, 1420], 36, fill=(8,47,73), outline=(255,255,255), width=5)
            for li, ln in enumerate(["Kesetiaan, bukan garis tegas.", "Luasnya masih", "diperdebatkan sejarawan."]):
                text_fit(d, (W/2, 1175+li*100), ln, 60, fill=(250,204,21) if li==0 else (255,255,255), ow=6)
        if sc.get("cta") and ts > SEG[i] * 0.35:
            for li, ln in enumerate(wrap_fit(d, sc["cta"], 64)):
                text_fit(d, (W / 2, 1150 + li * 92), ln, 64,
                         fill=(250, 204, 21), ow=9)
        if i in (1,2,3,5,7):
            text_fit(d, (W / 2, 1565), "lapisan kerajaan = skema pengaruh, bukan batas resmi", 32, ow=5)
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
