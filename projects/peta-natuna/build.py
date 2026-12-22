#!/usr/bin/env python3
"""Natuna: Pulau Kita, Laut Diperebutkan? — peta animasi Indonesia.

Render HANYA di GitHub Actions (workflow render-peta.yml, input
project=peta-natuna). Untuk persetujuan Febry dulu; TIDAK upload otomatis.
Narasi: ElevenLabs Putra pre-generated audio/seg1-8.mp3, tempo asli
(atempo 1.00, jangan dicepetin). Data peta Natural Earth admin-0 50m.
Garis sembilan putus-putus dan area ZEE adalah SKEMA visual, bukan
peta resmi/batas hukum persis.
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

# Naskah Febry dipadatkan 1075 -> 741 karakter (kredit Putra).
# Perubahan: "Singapura" dibuang (Natuna berbatasan laut Malaysia &
# Vietnam, bukan Singapura); ZEE "dari garis pangkal".
SCENES = [
    dict(hl="base", cam=(110.0, 8.0, 27), title="NATUNA", giant=("NATUNA", "MILIK KITA?"),
         text="Natuna jelas wilayah Indonesia. Tapi laut di utaranya diperebutkan."),
    dict(hl="zee", cam=(108.5, 5.0, 17), title="ZEE 200 MIL LAUT",
         labels=[("MALAYSIA", 104.5, 2.0, 40), ("VIETNAM", 107.0, 11.5, 40),
                 ("NATUNA", 108.2, 2.6, 46), ("ZEE INDONESIA", 108.2, 7.6, 42)],
         text="Di ujung utara Indonesia, Natuna berbatasan dengan Malaysia dan Vietnam. ZEE-nya 200 mil laut dari garis pangkal."),
    dict(hl="dash", cam=(112.0, 11.0, 25), title="SEMBILAN GARIS PUTUS-PUTUS",
         labels=[("LAUT CINA SELATAN", 112.0, 13.5, 44), ("TIONGKOK", 110.0, 21.5, 44)],
         text="Sembilan garis putus-putus Tiongkok, dari klaim sejarah, mencakup hampir seluruh Laut Cina Selatan."),
    dict(hl="overlap", cam=(109.0, 6.0, 19), title="TUMPANG TINDIH",
         labels=[("NATUNA", 108.2, 2.6, 44), ("AREA TUMPANG TINDIH", 108.6, 8.6, 40)],
         text="Sebagian garis itu menimpa ZEE Indonesia di utara Natuna."),
    dict(hl="two", cam=(110.0, 8.0, 27), title="DUA VERSI", two=True,
         text="Versi Indonesia: klaim itu tak berdasar UNCLOS 1982, dan Indonesia bukan pihak bersengketa. Versi Tiongkok: berpegang pada klaim historis."),
    dict(hl="dash", cam=(112.0, 11.0, 25), title="2016 · ARBITRASE",
         labels=[("FILIPINA", 121.5, 14.0, 42), ("TIONGKOK MENOLAK", 112.0, 8.0, 42)],
         text="Arbitrase 2016, Filipina melawan Tiongkok, menyatakan klaim historis itu tak berdasar hukum. Tiongkok menolaknya."),
    dict(hl="name", cam=(108.5, 6.0, 19), title="2017",
         labels=[("LAUT NATUNA UTARA", 108.4, 8.8, 48), ("NATUNA", 108.2, 2.6, 44)],
         text="Tahun 2017, Indonesia menamai wilayah itu Laut Natuna Utara."),
    dict(hl="ending", cam=(110.0, 8.0, 27), title="LAUT NATUNA UTARA",
         cta="Menurut lo, gimana cara terbaik menyelesaikannya?",
         text="Garis bisa digambar siapa saja. Hukum laut jadi pegangan. Menurut lo, gimana menyelesaikannya?"),
]
NATUNA = (108.2, 4.0)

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
S, X0, X1, YTOP, YBOT, YS = 54.0, 94.0, 126.0, 25.0, -7.0, 1.35
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)
def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)

SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
COLORS = {"Indonesia": (34, 197, 94), "China": (248, 113, 113),
          "Malaysia": (250, 204, 21), "Vietnam": (56, 189, 248),
          "Philippines": (192, 132, 252), "Brunei": (45, 212, 191)}

# Sembilan garis putus-putus: poliline bentuk U SKEMATIS.
DASH_LINE = [(108.0, 17.5), (108.6, 14.0), (109.2, 10.5), (110.0, 7.5),
             (111.5, 5.2), (113.5, 4.2), (115.5, 4.6), (117.0, 6.5),
             (117.8, 9.5), (117.6, 13.0), (116.8, 16.5), (115.8, 19.5)]

def draw_rings(d, rings, fill, outline=(255, 255, 255), width=2):
    for ring in rings:
        pts = [proj(lon, lat) for lon, lat in ring]
        d.polygon(pts, fill=fill)
        d.line(pts + [pts[0]], fill=outline, width=width, joint="curve")

def zee_ellipse():
    cx, cy = proj(*NATUNA)
    rx, ry = 3.3 * S, 3.3 * S * YS   # 200 mil laut ~ 3,3 derajat (skema)
    return [cx - rx, cy - ry, cx + rx, cy + ry]

def draw_dash(d, color=(239, 68, 68), width=14):
    pts = [proj(lon, lat) for lon, lat in DASH_LINE]
    # 9 segmen putus-putus sepanjang poliline
    segs = []
    for a, b in zip(pts, pts[1:]):
        segs.append((a, b, math.hypot(b[0] - a[0], b[1] - a[1])))
    total = sum(s[2] for s in segs)
    dash, gap = total / 9 * 0.62, total / 9 * 0.38
    pos, on = 0.0, True
    for a, b, ln in segs:
        t = 0.0
        while t < ln:
            step = min((dash if on else gap) - pos, ln - t)
            if on and step > 1:
                p0 = (a[0] + (b[0] - a[0]) * t / ln, a[1] + (b[1] - a[1]) * t / ln)
                p1 = (a[0] + (b[0] - a[0]) * (t + step) / ln,
                      a[1] + (b[1] - a[1]) * (t + step) / ln)
                d.line([p0, p1], fill=color, width=width)
                for p in (p0, p1):
                    d.ellipse([p[0] - width / 2, p[1] - width / 2,
                               p[0] + width / 2, p[1] + width / 2], fill=color)
            t += step; pos += step
            if pos >= (dash if on else gap) - 1e-6:
                pos, on = 0.0, not on

def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    for name, rings in COUNTRIES.items():
        if name != "Antarctica":
            draw_rings(d, rings, COLORS.get(name, LAND), outline=LAND_OUT, width=2)
    if hl in ("zee", "overlap", "name"):
        d.ellipse(zee_ellipse(), fill=(56, 189, 248, 90),
                  outline=(125, 211, 252, 255), width=7)
    if hl in ("dash", "overlap", "two", "ending"):
        draw_dash(d, width=16 if hl == "ending" else 14)
    if hl == "overlap":
        # arsir area tumpang tindih skematis di utara Natuna
        box = [proj(105.2, 7.6), proj(111.4, 4.6)]
        mask = Image.new("L", (CW, CH), 0)
        ImageDraw.Draw(mask).ellipse(zee_ellipse(), fill=255)
        hatch = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        hd = ImageDraw.Draw(hatch)
        for k in range(-CH, CW, 34):
            hd.line([(k, CH), (k + CH, 0)], fill=(250, 204, 21, 170), width=9)
        region = Image.new("L", (CW, CH), 0)
        ImageDraw.Draw(region).rectangle([box[0][0], box[0][1], box[1][0], box[1][1]], fill=255)
        both = Image.fromarray(np.minimum(np.array(mask), np.array(region)))
        img.paste(Image.alpha_composite(img.convert("RGBA"), hatch).convert("RGB"), (0, 0), both)
        d = ImageDraw.Draw(img, "RGBA")
        d.ellipse(zee_ellipse(), outline=(125, 211, 252, 255), width=7)
        draw_dash(d)
    # titik Natuna selalu terlihat
    nx, ny = proj(*NATUNA)
    d.ellipse([nx - 13, ny - 13, nx + 13, ny + 13], fill=(255, 255, 255),
              outline=(220, 38, 38), width=6)
    return img

# ---------- audio: seg Putra pre-generated, tempo asli ----------
def durations():
    out = []
    for i in range(1, len(SCENES) + 1):
        p = AUDIO / f"seg{i}.mp3"
        if not p.exists() or p.stat().st_size < 1000:
            raise RuntimeError(f"audio/seg{i}.mp3 belum ada — generate Putra dulu")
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
    out_mp4 = OUT / "natuna-laut-diperebutkan.mp4"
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
        # Natuna berkedip: cincin berdenyut
        nx, ny = to_screen(*NATUNA, box)
        if -60 < nx < W + 60 and 0 < ny < H:
            r = 44 + 16 * math.sin(ts * 2 * math.pi / 1.1)
            d.ellipse([nx - r, ny - r, nx + r, ny + r], outline=(250, 204, 21), width=8)
            d.ellipse([nx - 10, ny - 10, nx + 10, ny + 10], fill=(255, 255, 255),
                      outline=(220, 38, 38), width=5)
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
        if sc.get("two"):
            # dua panel versi, netral, muncul bergantian mengikuti narasi
            panels = [("VERSI INDONESIA", "Tak berdasar UNCLOS 1982.\nBukan pihak bersengketa.", 0.4),
                      ("VERSI TIONGKOK", "Berpegang pada\nklaim historis.", SEG[i] * 0.62)]
            for k, (head, body, appear) in enumerate(panels):
                if ts < appear:
                    continue
                y0 = 330 + k * 520
                d.rounded_rectangle([70, y0, W - 70, y0 + 430], 36,
                                    fill=(8, 47, 73), outline=(255, 255, 255), width=5)
                text_fit(d, (W / 2, y0 + 95), head, 72,
                         fill=(250, 204, 21) if k == 0 else (248, 113, 113), ow=6)
                for li, ln in enumerate(body.split("\n")):
                    text_fit(d, (W / 2, y0 + 215 + li * 105), ln, 64, ow=6)
        if sc.get("cta") and ts > SEG[i] * 0.35:
            for li, ln in enumerate(wrap_fit(d, sc["cta"], 64)):
                text_fit(d, (W / 2, 1150 + li * 92), ln, 64,
                         fill=(250, 204, 21), ow=9)
        if i >= 2:
            text_fit(d, (W / 2, 1565), "garis & ZEE skema, bukan peta resmi", 34, ow=5)
        w = word_at(i, ts)
        if w:
            sz = 118 if len(w) <= 7 else (96 if len(w) <= 10 else 76)
            text_fit(d, (W / 2, 1710), w, sz, ow=13)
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
