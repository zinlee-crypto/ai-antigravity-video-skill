#!/usr/bin/env python3
"""Jepang: Meluas 50 Tahun, Menyusut pada 1945. Echoes peta animasi.
Render HANYA GitHub Actions project=peta-jepang-menyusut. Narasi Muse
TTS id speed108 audio/seg1-7.mp3. WM @Echoes_History_88 50% tengah 56px,
judul persisten x>=84. KOREKSI TERBUKA dari paket 30 Des 2026: judul
"Meluas 35 Tahun" SALAH untuk rentang ekspansi 1895-1945 (=50 tahun);
35 tahun adalah lama Korea dianeksasi/dijajah 1910-1945. Judul dan
narasi dikoreksi jadi 50 tahun, dan koreksinya disebut di adegan 1-2.
Fakta: Taiwan diserahkan Tiongkok Qing ke Jepang via Shimonoseki 1895;
Korea aneksasi 1910; Manchuria direbut 1931, Manchukuo 1932; pendudukan
Asia Tenggara+Pasifik awal 1940-an (korban sipil disebut jujur ringkas:
kekerasan, kerja paksa, kelaparan; tanpa gore/angka diperdebatkan, tanpa
glorifikasi); pengumuman menyerah Agustus 1945, resmi 2 Sep 1945,
wilayah seberang laut lepas/hilang; San Francisco berlaku 28 Apr 1952
kedaulatan pulih; Okinawa kembali dari administrasi AS 15 Mei 1972.
Sengketa pulau modern TIDAK disebut. Peta Asia-Pasifik skema sederhana
BUKAN peta resmi, wilayah pendudukan digambar skematis, garis
putus-putus. Tanpa orang/stickman. Natural Earth 50m, PIL+numpy+ffmpeg
1080x1920."""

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
    dict(hl="puncak", cam=(128, 24, 62), title="MELUAS 50 TAHUN",
         giant=("JEPANG", "50 TAHUN"),
         labels=[("JEPANG", 140, 38, 42), ("ASIA TENGGARA", 104, 8, 40),
                 ("PASIFIK", 152, 12, 42)],
         text="Jepang meluas lima puluh tahun, lalu menyusut ke kepulauannya sendiri. Bukan tiga puluh lima: hitungannya mulai seribu delapan ratus sembilan puluh lima."),
    dict(hl="taiwan_korea", cam=(128, 31, 42), title="TAIWAN, LALU KOREA", capsule="1895 \u2192 1910",
         labels=[("TAIWAN 1895", 121, 20, 40), ("KOREA 1910", 127.5, 40, 40), ("JEPANG", 140, 36, 42)],
         text="Tahun itu, Perjanjian Shimonoseki menyerahkan Taiwan dari Tiongkok ke Jepang. Tahun seribu sembilan ratus sepuluh, Korea dianeksasi, lalu dijajah tiga puluh lima tahun."),
    dict(hl="manchuria", cam=(128, 36, 48), title="MANCHURIA DIREBUT", capsule="1931 \u2192 1932",
         labels=[("MANCHUKUO", 124, 45, 42), ("KOREA", 128, 36, 38), ("TAIWAN", 121, 21, 38)],
         text="Tahun seribu sembilan ratus tiga puluh satu, Manchuria direbut. Setahun kemudian, Jepang mendirikan negara boneka Manchukuo di timur laut Tiongkok."),
    dict(hl="puncak", cam=(128, 18, 68), title="PENDUDUKAN MELUAS", capsule="AWAL 1940-AN",
         labels=[("ASIA TENGGARA", 103, 4, 40), ("FILIPINA", 122, 13, 40), ("PASIFIK", 150, 8, 42)],
         text="Awal seribu sembilan ratus empat puluhan, pendudukan Jepang sampai Asia Tenggara dan Pasifik. Warga sipil Asia mengalami kekerasan, kerja paksa, dan kelaparan."),
    dict(hl="menyusut", cam=(132, 30, 52), title="MENYERAH, WILAYAH LEPAS", capsule="1945",
         labels=[("KOREA LEPAS", 127.5, 40, 38), ("TAIWAN LEPAS", 121, 20, 38), ("JEPANG", 140, 37, 42)],
         text="Agustus seribu sembilan ratus empat puluh lima, Jepang mengumumkan menyerah; resmi dua September. Korea, Taiwan, dan Manchuria lepas, wilayah seberang lautnya hilang."),
    dict(hl="pulih", cam=(134, 31, 44), title="KEDAULATAN PULIH", capsule="1952 \u2192 1972",
         labels=[("JEPANG 1952", 140, 38, 40), ("OKINAWA 1972", 128, 24, 40)],
         text="Seribu sembilan ratus lima puluh dua, Perjanjian San Francisco memulihkan kedaulatan Jepang. Okinawa baru kembali tahun seribu sembilan ratus tujuh puluh dua."),
    dict(hl="menyusut", cam=(136, 33, 46), title="MENURUTMU?",
         cta="Menurutmu, ekspansi secepat itu memang tidak pernah bisa bertahan?",
         labels=[("50 TAHUN MELUAS", 124, 42, 40), ("RUNTUH 1945", 140, 27, 40)],
         text="Lima puluh tahun meluas, runtuh pada seribu sembilan ratus empat puluh lima. Menurutmu, ekspansi secepat itu memang tidak pernah bisa bertahan?"),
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

# ---------- kanvas peta: Asia-Pasifik skematis ----------
S, X0, X1, YTOP, YBOT, YS = 34.0, 88.0, 172.0, 56.0, -14.0, 1.15
CW, CH = int((X1 - X0) * S), int((YTOP - YBOT) * S * YS)


def proj(lon, lat):
    return ((lon - X0) * S, (YTOP - lat) * S * YS)


SEA_TOP, SEA_BOT = (10, 95, 130), (20, 140, 165)
LAND, LAND_OUT = (203, 196, 172), (240, 238, 228)
ORANYE, BIRU, HIJAU, UNGU, MERAH = (249, 115, 22), (59, 130, 246), (34, 197, 94), (192, 132, 252), (220, 38, 38)

# Wilayah skematis (lon, lat) — bukan batas resmi. Negara diambil dari
# Natural Earth; Manchuria & gugus Pasifik poligon skema kasar.
MANCHURIA = [(119, 42), (122, 48), (127, 50), (132, 48), (134, 44),
             (130, 42), (126, 41), (121, 40)]
PASIFIK = [(140, 22), (150, 20), (158, 12), (155, 2), (145, 4), (140, 12)]
OKINAWA = [(126.5, 27.5), (129, 27.5), (129, 25.5), (126.5, 25.5)]
# hl -> (negara diwarnai merah pendudukan, poligon skema tambahan)
ERAS = {
    "puncak": (["Japan", "Taiwan", "North Korea", "South Korea", "Philippines",
                "Malaysia", "Indonesia", "Thailand", "Vietnam", "Myanmar",
                "Cambodia", "Laos", "Papua New Guinea"],
               [(MANCHURIA, MERAH, 170), (PASIFIK, MERAH, 110)]),
    "taiwan_korea": (["Japan", "Taiwan", "North Korea", "South Korea"], []),
    "manchuria": (["Japan", "Taiwan", "North Korea", "South Korea"],
                  [(MANCHURIA, ORANYE, 200)]),
    "menyusut": (["Japan"], [(OKINAWA, BIRU, 180)]),
    "pulih": (["Japan"], [(OKINAWA, ORANYE, 210)]),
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
    occupied, polys = ERAS[hl]
    for name, rings in COUNTRIES.items():
        if name == "Antarctica":
            continue
        col = MERAH if name in occupied else LAND
        if name == "Japan":
            col = (185, 28, 28)
        draw_rings(d, rings, col, outline=LAND_OUT, width=2)
    for poly, col, alpha in polys:
        pts = [proj(lon, lat) for lon, lat in poly]
        d.polygon(pts, fill=col + (alpha,))
        # Garis putus-putus: ini wilayah klaim/skema, bukan batas resmi.
        ring = pts + [pts[0]]
        for a, b in zip(ring, ring[1:]):
            seg = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) // 14))
            for k in range(seg):
                if k % 2 == 0:
                    x0 = a[0] + (b[0] - a[0]) * k / seg
                    y0 = a[1] + (b[1] - a[1]) * k / seg
                    x1 = a[0] + (b[0] - a[0]) * (k + 1) / seg
                    y1 = a[1] + (b[1] - a[1]) * (k + 1) / seg
                    d.line([x0, y0, x1, y1], fill=(255, 255, 255, 255), width=4)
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

    out_mp4 = OUT / "jepang-menyusut.mp4"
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
            # hl_seq opsional (tidak dipakai proyek ini).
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
        d.text((84, 98), "JEPANG:", font=font(40),
               fill=(255, 255, 255), anchor="lm", stroke_width=5,
               stroke_fill=(10, 10, 12))
        d.text((84, 156), "MELUAS 50 TAHUN", font=font(40),
               fill=(250, 204, 21), anchor="lm", stroke_width=5,
               stroke_fill=(10, 10, 12))
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 52, max_w=W * 0.7)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 226, (W + tw) / 2 + 34, 316],
                                28, fill=(8, 47, 73))
            text_out(d, (W / 2, 272), sc["title"], f, ow=3)
        # Kapsul label tahun.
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
