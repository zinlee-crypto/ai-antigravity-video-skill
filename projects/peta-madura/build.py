#!/usr/bin/env python3
"""Madura Pernah Jadi Negara?! — peta animasi bahasa Indonesia (~80 detik).

Render HANYA di GitHub Actions (workflow render-peta.yml), bukan di laptop/VM.
Untuk dinilai Febry dulu; TIDAK ada upload otomatis ke YouTube.

Data peta: Natural Earth (public domain) admin-0 50m + admin-1 50m,
diunduh saat render bila belum ada di folder proyek.
Narasi: edge-tts suara Indonesia id-ID-ArdiNeural (tanpa API key/biaya).
Visual: Python PIL + numpy, mux ffmpeg. 1080x1920, 24 fps.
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
VOICE = os.environ.get("TTS_VOICE", "id-ID-ArdiNeural")
# Render #1: rate +0% + atempo mentok 1,18 -> 91,2 dtk (target Febry ~80).
# Rate +12% memangkas narasi mentah ~104,5 -> ~93 dtk; atempo ~1,20
# (clamp maks 1,25) lalu mendarat di TARGET 80,5 dtk.
RATE = os.environ.get("TTS_RATE", "+12%")
TARGET = 80.5
PAUSE, TAIL = 0.28, 1.0

DATA = {
    "ne_50m_admin_0_countries.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson",
    "ne_50m_admin_1_states_provinces.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson",
}

# ---------- naskah final (7 adegan, struktur & gaya bahasa Febry) ----------
# cam = (lon tengah, lat tengah, lebar derajat); hl = mode highlight kanvas
SCENES = [
    dict(hl="madura", cam=(113.4, -7.05, 7.5), giant=("MADURA", "NEGARA?!"),
         labels=[("PULAU MADURA", 113.4, -6.55, 44)],
         text="Tahu nggak? Pulau ini dulu pernah jadi negara sendiri. Bukan provinsi, bukan kabupaten. Namanya Negara Madura."),
    # Adegan lebar: kamera lebih rapat + ystretch (crop vertikal lebih pendek
    # lalu direntangkan ke 9:16) agar peta mengisi frame, bukan pita kecil
    # di tengah ruang teal. Ukuran label = px layar final (tanpa faktor skala).
    dict(hl="konteks", cam=(111.0, -2.8, 38), ystretch=1.7,
         title="BELANDA DATANG LAGI", marker=(113.4, -7.05, (250, 204, 21)),
         labels=[("INDONESIA", 107.5, 0.6, 54), ("MADURA", 113.4, -6.1, 44)],
         text="Setelah Indonesia merdeka, Belanda datang lagi pengin berkuasa. Salah satu strateginya, mecah wilayah Republik jadi negara-negara bagian bentukan Belanda, biar Indonesia lemah dan gampang diatur."),
    dict(hl="madura", cam=(113.4, -7.05, 6.5), title="23 JANUARI 1948",
         labels=[("PAMEKASAN", 113.48, -7.16, 40), ("IBU KOTA ADMINISTRATIF", 113.48, -7.62, 30)],
         stats=[("1948", "PLEBISIT"), ("90,82%", "DIKLAIM SETUJU")],
         text="Tanggal dua puluh tiga Januari 1948, digelar plebisit yang banyak dipersoalkan, di bawah tekanan dan intimidasi Belanda. Hasilnya diklaim sembilan puluh koma delapan dua persen setuju. Sebulan kemudian Belanda mengakui berdirinya Negara Madura, dipimpin Wali Negara Tjakraningrat, dengan ibu kota administratif di Pamekasan."),
    dict(hl="federasi", cam=(116.0, -3.0, 44), ystretch=1.7,
         title="REPUBLIK INDONESIA SERIKAT", marker=(113.4, -7.05, (239, 68, 68)),
         labels=[("PASUNDAN", 105.8, -7.6, 44), ("JAWA TIMUR", 112.5, -8.7, 44),
                 ("MADURA", 113.4, -5.95, 44), ("INDONESIA TIMUR", 121.5, -3.2, 46)],
         text="Akhir 1949, setelah penyerahan kedaulatan tanggal dua puluh tujuh Desember, lahir Republik Indonesia Serikat. Madura jadi salah satu negara bagiannya, bareng Pasundan, Jawa Timur, Indonesia Timur, dan lainnya. Jadi ini bukan negara merdeka penuh, tapi negara bagian dalam federasi."),
    dict(hl="penolakan", cam=(113.4, -7.05, 6.5), title="15 FEBRUARI 1950",
         labels=[("PAMEKASAN", 113.48, -7.16, 42), ("RAKYAT MENOLAK!", 113.4, -6.45, 46)],
         text="Tapi banyak rakyat Madura nolak, sampai turun ke jalan. Demonstrasi besar memuncak tanggal lima belas Februari 1950 di Pamekasan. Massa mengepung gedung dewan dan kediaman Wali Negara, menuntut Madura balik ke Republik."),
    dict(hl="bubar", cam=(112.6, -6.9, 15), title="9 MARET 1950",
         labels=[("MADURA", 113.4, -6.5, 46), ("BALIK KE REPUBLIK", 112.4, -8.3, 42)],
         text="Tekanannya nggak berhenti. Akhirnya tanggal sembilan Maret 1950, Negara Madura resmi dibubarkan, dan wilayahnya gabung lagi ke Republik Indonesia."),
    dict(hl="ending", cam=(117.5, -2.8, 46), ystretch=1.7,
         title="17 AGUSTUS 1950",
         labels=[("NEGARA KESATUAN", 117.5, 0.4, 56)],
         cta="Kalau Indonesia tetap federal, bakal gimana?",
         text="Beberapa bulan kemudian, tujuh belas Agustus 1950, Republik Indonesia Serikat berakhir dan Indonesia resmi jadi negara kesatuan lagi, sampai hari ini. Menurut lo, kalau Indonesia tetap federal, bakal gimana? Tulis di komentar!"),
]

# Kelompok provinsi pendekatan visual federasi (BUKAN batas persis 1949).
FEDERASI = {
    "pasundan": dict(color=(34, 197, 94),
                     prov=["Jawa Barat", "Banten", "Jakarta Raya"]),
    "jawa_timur": dict(color=(245, 158, 11), prov=["Jawa Timur"]),
    "indonesia_timur": dict(color=(139, 92, 246),
                            prov=["Sulawesi Utara", "Gorontalo", "Sulawesi Tengah",
                                  "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara",
                                  "Maluku", "Maluku Utara", "Nusa Tenggara Barat",
                                  "Nusa Tenggara Timur", "Bali", "Papua", "Papua Barat"]),
}
MADURA_COLOR = (239, 68, 68)
RI_COLOR = (22, 163, 74)
ID_BLUE = (37, 99, 235)
ID_DIM = (96, 140, 200)

# ---------- data peta ----------
def ensure_data():
    for name, url in DATA.items():
        p = BASE / name
        if p.exists() and p.stat().st_size > 100_000:
            continue
        print("download", url, flush=True)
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
        ring = poly[0]  # cincin luar saja
        simp, last = [], None
        for lon, lat in ring:
            if lon > 190:
                lon -= 360
            if last is None or abs(lon - last[0]) + abs(lat - last[1]) > simplify:
                simp.append((float(lon), float(lat))); last = (lon, lat)
        if len(simp) >= 3:
            out.append(simp)
    return out

def load_maps():
    ensure_data()
    countries, provinces = {}, {}
    j = json.loads((BASE / "ne_50m_admin_0_countries.geojson").read_text())
    for f in j["features"]:
        name = f["properties"].get("NAME")
        if name:
            countries.setdefault(name, []).extend(rings_of(f["geometry"]))
    j = json.loads((BASE / "ne_50m_admin_1_states_provinces.geojson").read_text())
    for f in j["features"]:
        p = f["properties"]
        if p.get("adm0_a3") == "IDN" and p.get("name"):
            provinces.setdefault(p["name"], []).extend(rings_of(f["geometry"], 0.01))
    return countries, provinces

COUNTRIES, PROVINCES = load_maps()

def madura_rings():
    """Isolasi Pulau Madura (+ pulau kecil timurnya) dari cincin Jawa Timur.

    Di Natural Earth 50m admin-1, Madura adalah cincin terpisah di dalam
    fitur Jawa Timur: bbox lon 112.73-114.08, lat -7.22..-6.87.
    Ambil cincin yang bbox-nya utuh di dalam kotak Madura; cincin daratan
    Jawa (bbox jauh lebih lebar) dan Bawean (lat ~-5.8) otomatis tersisih.
    """
    src = PROVINCES.get("Jawa Timur") or COUNTRIES.get("Indonesia", [])
    picked = []
    for ring in src:
        xs = [c[0] for c in ring]; ys = [c[1] for c in ring]
        if min(xs) >= 112.6 and max(xs) <= 114.7 and min(ys) >= -7.35 and max(ys) <= -6.65:
            picked.append(ring)
    if not picked:
        raise RuntimeError("cincin Madura tidak ditemukan di data peta")
    print("madura rings:", [(len(r), round(min(c[0] for c in r), 2), round(max(c[0] for c in r), 2),
                             round(min(c[1] for c in r), 2), round(max(c[1] for c in r), 2))
                            for r in picked], flush=True)
    return picked

MADURA = madura_rings()

# ---------- proyeksi & kanvas ----------
S = 36.0                 # px per derajat di kanvas besar
X0, X1 = 93.0, 142.0     # rentang bujur Indonesia + tetangga
YTOP, YBOT = 13.0, -12.0
YS = 1.6                 # regangan vertikal agar peta memenuhi layar 9:16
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

def hatch(img, mask):
    tile = Image.new("RGBA", (52, 52), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    for a, b in [((-10, 62), (62, -10)), ((-62, 10), (10, -62)), ((42, 114), (114, 42))]:
        td.line([a, b], fill=(255, 255, 255, 26), width=10)
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    for yy in range(0, CH, 52):
        for xx in range(0, CW, 52):
            overlay.paste(tile, (xx, yy))
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0, 0), mask)

def make_canvas(hl):
    img = Image.new("RGB", (CW, CH), SEA_TOP)
    grad = np.zeros((CH, 1, 3), dtype=np.uint8)
    for c, (a, b) in enumerate(zip(SEA_TOP, SEA_BOT)):
        grad[:, 0, c] = np.linspace(a, b, CH)
    img.paste(Image.fromarray(grad).resize((CW, CH)), (0, 0))
    d = ImageDraw.Draw(img)
    for name, rings in COUNTRIES.items():
        if name != "Antarctica":
            draw_rings(d, rings, LAND, outline=LAND_OUT, width=2)
    mask = Image.new("L", (CW, CH), 0); md = ImageDraw.Draw(mask)
    def paint(rings, color, width=3):
        draw_rings(d, rings, color, width=width)
        for ring in rings:
            md.polygon([proj(a, b) for a, b in ring], fill=255)
    id_rings = COUNTRIES.get("Indonesia", [])
    if hl in ("madura", "penolakan"):
        paint(id_rings, ID_DIM)
        paint(MADURA, MADURA_COLOR, width=5)
    elif hl == "penolakan_off":  # fase kedip mati: Madura ikut biru redup
        paint(id_rings, ID_DIM)
        paint(MADURA, ID_DIM, width=5)
    elif hl == "konteks":
        paint(id_rings, ID_BLUE)
        paint(MADURA, (250, 204, 21), width=5)
    elif hl == "federasi":
        paint(id_rings, ID_DIM)
        for grp in FEDERASI.values():
            for prov in grp["prov"]:
                paint(PROVINCES.get(prov, []), grp["color"])
        paint(MADURA, MADURA_COLOR, width=5)  # Madura di atas warna Jawa Timur
    elif hl in ("bubar", "ending"):
        paint(id_rings, RI_COLOR)
        paint(MADURA, RI_COLOR, width=4)
    hatch(img, mask)
    return img

# ---------- audio (edge-tts di runner) ----------
def ensure_audio():
    AUDIO.mkdir(parents=True, exist_ok=True)
    # Cache segmen hanya sah untuk voice+rate yang sama; ganti rate harus
    # memaksa TTS ulang, bukan memakai mp3 lama diam-diam.
    marker = AUDIO / "tts-params.txt"
    params = f"{VOICE}|{RATE}"
    if marker.exists() and marker.read_text().strip() != params:
        for old in AUDIO.glob("seg*.mp3"):
            old.unlink()
    marker.write_text(params)
    for i, sc in enumerate(SCENES, 1):
        out = AUDIO / f"seg{i}.mp3"
        if out.exists() and out.stat().st_size > 1000:
            continue
        print("TTS", i, sc["text"][:50], flush=True)
        for attempt in range(3):
            r = subprocess.run([sys.executable, "-m", "edge_tts", "--voice", VOICE,
                                f"--rate={RATE}", "--text", sc["text"],
                                "--write-media", str(out)])
            if r.returncode == 0 and out.exists() and out.stat().st_size > 1000:
                break
            print("TTS gagal, coba lagi", attempt + 1, flush=True); time.sleep(3)
        else:
            raise RuntimeError(f"edge-tts gagal di segmen {i}")

def durations():
    d = []
    for i in range(1, len(SCENES) + 1):
        o = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                     "format=duration", "-of", "json",
                                     str(AUDIO / f"seg{i}.mp3")])
        d.append(float(json.loads(o)["format"]["duration"]))
    return d

ensure_audio()
RAW = durations()
ATEMPO = max(0.95, min(1.25, sum(RAW) / (TARGET - PAUSE * (len(SCENES) - 1) - TAIL)))
SEG = [d / ATEMPO for d in RAW]
SCENE_DUR = [d + PAUSE for d in SEG]; SCENE_DUR[-1] = SEG[-1] + TAIL
STARTS = np.cumsum([0] + SCENE_DUR[:-1]).tolist()
TOTAL = sum(SCENE_DUR)
print("raw", [round(x, 1) for x in RAW], "atempo", round(ATEMPO, 3),
      "total", round(TOTAL, 1), flush=True)

def build_audio():
    parts = []
    pause = AUDIO / "pause.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                    "anullsrc=r=44100:cl=stereo", "-t", str(PAUSE), str(pause)], check=True)
    for i in range(1, len(SCENES) + 1):
        wav = AUDIO / f"seg{i}.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(AUDIO / f"seg{i}.mp3"),
                        "-filter:a", f"atempo={ATEMPO:.4f}", "-ar", "44100", "-ac", "2",
                        str(wav)], check=True)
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
    # musik latar generate sendiri: pad akor pelan (sama pola tes Benua Asia)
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

SAFE_W = W * 0.92  # lebar aman teks: margin 4% tiap tepi, tidak menyentuh pinggir
def fit_font(d, s, start, max_w=SAFE_W, min_sz=26):
    """Font terbesar <= start yang lebarnya (termasuk stroke) muat di max_w."""
    sz = int(start)
    while sz > min_sz and d.textlength(s, font=font(sz)) > max_w:
        sz -= 4
    return font(sz), sz
def text_fit(d, xy, s, start, max_w=SAFE_W, fill=(255, 255, 255), ow=6):
    f, sz = fit_font(d, s, start, max_w)
    text_out(d, xy, s, f, fill=fill, ow=ow)
    return sz
def wrap_fit(d, s, start, max_w=SAFE_W):
    """Bungkus teks jadi baris-baris yang muat max_w pada ukuran start;
    bila satu kata saja masih kepanjangan, auto-fit saat menggambar."""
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
    yst = SCENES[i].get("ystretch", 1.0)
    wid *= 1.06 - 0.10 * min(1.0, ts / max(1.0, SCENE_DUR[i]))
    if i > 0 and ts < 0.85:
        plon, plat, pwid = SCENES[i - 1]["cam"]
        pyst = SCENES[i - 1].get("ystretch", 1.0)
        f = ease(ts / 0.85)
        lon = plon + (lon - plon) * f; lat = plat + (lat - plat) * f
        wid = pwid + (wid - pwid) * f; yst = pyst + (yst - pyst) * f
    return lon, lat, wid, yst

def crop_map(canvas, cam):
    lon, lat, wid, yst = cam
    # yst > 1: crop vertikal lebih pendek dari rasio 9:16 lalu direntangkan
    # saat resize, peta lebar (Indonesia) mengisi tinggi frame lebih baik.
    cw = wid * S; ch = cw * H / W / yst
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
    words = SCENES[i]["text"].replace("—", " ").split()
    weights = [len(w) + 2 for w in words]
    total_w = sum(weights); acc = 0
    for w, wt in zip(words, weights):
        dur = SEG[i] * wt / total_w
        if ts < acc + dur:
            return w.strip(",.!?").upper()
        acc += dur
    return None

def render():
    OUT.mkdir(parents=True, exist_ok=True)
    canvases = {}
    def get_canvas(hl):
        if hl not in canvases:
            canvases[hl] = make_canvas(hl)
        return canvases[hl]
    out_mp4 = OUT / "madura-pernah-jadi-negara.mp4"
    proc = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", str(AUDIO / "final.m4a"),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
         "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", str(out_mp4)],
        stdin=subprocess.PIPE)
    thumbs = []
    thumb_at = {int((STARTS[i] + SCENE_DUR[i] * 0.55) * FPS) for i in range(len(SCENES))}
    nframes = int(TOTAL * FPS)
    for fr in range(nframes):
        t = fr / FPS
        i = max(k for k in range(len(SCENES)) if STARTS[k] <= t)
        ts = t - STARTS[i]; sc = SCENES[i]
        cam = cam_at(i, ts)
        frame, box = crop_map(get_canvas(sc["hl"]), cam)
        if sc["hl"] == "penolakan":  # Madura berkedip merah <-> biru redup
            blink = 0.5 + 0.5 * math.sin(ts * 2 * math.pi / 0.9)
            off, _ = crop_map(get_canvas("penolakan_off"), cam)
            frame = Image.blend(off, frame, 0.35 + 0.65 * blink)
        if i > 0 and ts < 0.5:
            prev, _ = crop_map(get_canvas(SCENES[i - 1]["hl"]), cam)
            frame = Image.blend(prev, frame, ease(ts / 0.5))
        d = ImageDraw.Draw(frame)
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 58, max_w=W * 0.86)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 96, (W + tw) / 2 + 34, 192],
                                28, fill=(8, 47, 73))
            text_out(d, (W / 2, 146), sc["title"], f, ow=3)
        if sc.get("giant"):
            pop = 1 + 0.25 * max(0.0, 1 - ts * 2.2)
            # auto-fit: kata raksasa utuh di lebar aman, pop tidak memotong tepi
            text_fit(d, (W / 2, 1150), sc["giant"][0], 250 * pop, ow=16)
            text_fit(d, (W / 2, 1420), sc["giant"][1], 250 * pop,
                     fill=(250, 204, 21), ow=16)
        if sc.get("marker") and ts >= 0.9:
            mlon, mlat, mcol = sc["marker"]
            mx, my = to_screen(mlon, mlat, box)
            r = 44 + 8 * math.sin(ts * 2 * math.pi / 1.1)
            d.ellipse([mx - r, my - r, mx + r, my + r], outline=mcol, width=7)
        labels = sc.get("labels", [])
        for li, (txt, lon, lat, sz) in enumerate(labels):
            # label muncul setelah transisi kamera 0,85 dtk selesai agar
            # posisinya stabil; ukuran = px layar final, auto-fit + clamp tepi
            appear = (0.35 if i == 0 else 0.95) + li * (SEG[i] * 0.55 / max(1, len(labels)))
            if ts < appear:
                continue
            x, y = to_screen(lon, lat, box)
            if not (-80 < x < W + 80 and 220 < y < 1560):
                continue
            grow = min(1.0, (ts - appear) * 5)
            f, _ = fit_font(d, txt, sz * (0.6 + 0.4 * grow))
            tw = d.textlength(txt, font=f)
            x = min(max(x, tw / 2 + 24), W - tw / 2 - 24)
            y = min(max(y, 250), 1500)
            text_out(d, (x, y), txt, f, ow=6)
        if sc.get("stats"):
            for si, (big, small) in enumerate(sc["stats"]):
                if ts < 1.2 + si * 1.6:
                    continue
                cx = W * (0.27 + 0.46 * si); cy = 1420; r = 148
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(8, 47, 73),
                          outline=(250, 204, 21), width=8)
                text_fit(d, (cx, cy - 34), big, 84, max_w=2 * r - 36,
                         fill=(250, 204, 21), ow=4)
                text_fit(d, (cx, cy + 52), small, 32, max_w=2 * r - 44, ow=3)
        if sc.get("cta") and ts > SEG[i] * 0.5:
            lines = wrap_fit(d, sc["cta"], 64)
            for li, ln in enumerate(lines):
                text_fit(d, (W / 2, 1280 + li * 88), ln, 64,
                         fill=(250, 204, 21), ow=9)
        w = word_at(i, ts)
        if w:
            sz = 118 if len(w) <= 7 else (96 if len(w) <= 10 else 76)
            text_fit(d, (W / 2, 1665), w, sz, ow=13)
        if fr in thumb_at:
            thumbs.append(frame.resize((270, 480)))
        proc.stdin.write(frame.tobytes())
        if fr % 300 == 0:
            print("frame", fr, "/", nframes, flush=True)
    proc.stdin.close(); proc.wait()
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg render gagal rc={proc.returncode}")
    if thumbs:  # contact sheet QA: satu frame tengah tiap adegan
        sheet = Image.new("RGB", (270 * len(thumbs), 480), (20, 20, 20))
        for k, th in enumerate(thumbs):
            sheet.paste(th, (270 * k, 0))
        sheet.save(OUT / "contact-sheet-qa.png")
    print("render done:", out_mp4, out_mp4.stat().st_size, "bytes, total",
          round(TOTAL, 1), "s", flush=True)

if __name__ == "__main__":
    render()
