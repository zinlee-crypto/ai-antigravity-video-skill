#!/usr/bin/env python3
"""Dari 8 Jadi 38 Provinsi?! — peta animasi bahasa Indonesia (~80 detik).

Render HANYA di GitHub Actions (workflow render-peta.yml, input
project=peta-provinsi), bukan di laptop/VM. Untuk dinilai Febry dulu;
TIDAK ada upload otomatis ke YouTube.

Data peta: Natural Earth (public domain) admin-0 50m + admin-1 50m,
diunduh saat render bila belum ada di folder proyek. Warna/batas era
adalah PENDEKATAN VISUAL dari poligon provinsi modern (dikelompokkan /
dipotong kasar), bukan batas persis tahun tersebut.

Narasi: edge-tts id-ID-GadisNeural (cewek) TEMPO NORMAL.
Keputusan Febry 2026-12-21: suara Madura (Ardi dipercepat ~1,35x)
terdengar jelek, jadi di sini rate +0% dan atempo akhir MAKSIMAL 1,10;
durasi diatur lewat naskah padat (173 kata), bukan mempercepat suara.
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
VOICE = os.environ.get("TTS_VOICE", "id-ID-GadisNeural")
RATE = os.environ.get("TTS_RATE", "+0%")   # tempo normal, jangan dicepetin
TARGET = 82.0
ATEMPO_MAX = 1.10                          # batas keras percepatan suara
PAUSE, TAIL = 0.28, 1.0

DATA = {
    "ne_50m_admin_0_countries.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson",
    "ne_50m_admin_1_states_provinces.geojson":
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson",
}

# ---------- naskah final (8 adegan, struktur Febry, dipadatkan) ----------
# 173 kata; asumsi konservatif ~2,0 kata/dtk (Madura Ardi 206 kata =
# 104,5 dtk mentah) -> mentah ~86 dtk, atempo <=1,10 -> total ~82 dtk.
# Koreksi fakta dari draf Febry: 1965 = 25 provinsi (BPS/GoodStats),
# bukan 24 di akhir Orde Lama.
# cam=(lon,lat,lebar derajat); counter=(dari,ke) angka raksasa provinsi.
WIDE = (117.5, -2.8, 46)
SCENES = [
    dict(hl="hook", cam=WIDE, ystretch=1.7, counter=(8, 38),
         giant=("8 → 38", "PROVINSI?!"),
         text="Waktu merdeka, Indonesia cuma punya delapan provinsi. Sekarang? Tiga puluh delapan! Kok bisa nambah sebanyak itu? Peta kita berubah terus."),
    dict(hl="y1945", cam=WIDE, ystretch=1.7, counter=(8, 8), title="1945",
         labels=[("SUMATRA", 101.5, 0.8, 40), ("KALIMANTAN", 113.5, 0.8, 40),
                 ("SULAWESI", 120.5, -1.2, 38), ("MALUKU", 128.5, -2.2, 38),
                 ("JAWA BARAT", 106.8, -5.2, 34), ("JAWA TENGAH", 110.2, -5.4, 34),
                 ("JAWA TIMUR", 113.2, -5.6, 34), ("SUNDA KECIL", 118.5, -7.6, 36),
                 ("Papua belum termasuk", 136.5, -5.6, 34)],
         text="Tahun 1945, PPKI menetapkan delapan provinsi: Sumatra, Jawa Barat, Jawa Tengah, Jawa Timur, Sunda Kecil, Kalimantan, Sulawesi, dan Maluku. Papua belum termasuk."),
    dict(hl="y1965", cam=WIDE, ystretch=1.7, counter=(8, 25), title="1950-1965",
         labels=[("SUMATRA TERBELAH", 101.5, 0.8, 38),
                 ("KALIMANTAN JADI 4", 113.5, 0.8, 38),
                 ("BALI · NTB · NTT", 117.5, -7.4, 38)],
         text="Lalu pulau-pulau besar mulai dipecah. Sumatra terbelah, Aceh, Riau, Jambi juga lahir. Kalimantan jadi empat, Sunda Kecil jadi Bali, NTB, dan NTT. Tahun 1965, jumlahnya sudah dua puluh lima."),
    dict(hl="y1976", cam=WIDE, ystretch=1.7, counter=(25, 27), title="1967-1976",
         labels=[("BENGKULU 1967", 102.3, -1.6, 36),
                 ("IRIAN BARAT 1969", 136.5, -2.2, 38),
                 ("TIMOR TIMUR 1976", 125.8, -7.4, 38)],
         text="Bengkulu menyusul tahun 1967, Irian Barat resmi jadi provinsi ke-26 tahun 1969, lalu Timor Timur jadi yang ke-27 tahun 1976."),
    dict(hl="y2004", cam=WIDE, ystretch=1.7, counter=(27, 33), title="1999-2004",
         labels=[("TIMOR TIMUR LEPAS", 125.8, -7.4, 36),
                 ("BANTEN · BABEL · GORONTALO", 109.5, -4.6, 36),
                 ("MALUKU UTARA", 127.8, 0.6, 36)],
         text="Tahun 1999 Timor Timur lepas, jumlahnya turun. Tapi era Reformasi pemekaran ngebut: Maluku Utara, Banten, Gorontalo, Bangka Belitung, Kepulauan Riau, Papua Barat, Sulawesi Barat. Tahun 2004 totalnya tiga puluh tiga."),
    dict(hl="y2012", cam=(113.5, 0.5, 30), ystretch=1.55, counter=(33, 34),
         title="2012", marker=(116.8, 2.6, (250, 204, 21)),
         labels=[("KALIMANTAN UTARA", 116.8, 4.3, 44),
                 ("dari Kalimantan Timur", 116.8, -1.8, 36)],
         text="Tahun 2012, Kalimantan Utara dimekarkan dari Kalimantan Timur, jadi provinsi ke-34."),
    dict(hl="papua2022", cam=(136.8, -4.0, 17), ystretch=1.25, counter=(34, 38),
         title="2022 · PAPUA",
         labels=[("PAPUA BARAT", 132.3, -1.5, 36),
                 ("PAPUA BARAT DAYA", 132.0, -3.4, 36),
                 ("termuda!", 132.0, -4.6, 36),
                 ("PAPUA TENGAH", 136.6, -3.2, 36),
                 ("PAPUA", 139.6, -2.2, 38),
                 ("PAPUA PEGUNUNGAN", 139.3, -4.6, 34),
                 ("PAPUA SELATAN", 138.8, -6.8, 36)],
         text="Terakhir, tahun 2022 Papua dimekarkan jadi enam provinsi. Papua Selatan, Papua Tengah, Papua Pegunungan, dan Papua Barat Daya yang termuda. Total Indonesia: tiga puluh delapan!"),
    dict(hl="ending38", cam=WIDE, ystretch=1.7, counter=(38, 38),
         title="38 PROVINSI",
         cta="Provinsi lo dulu gabung sama provinsi mana?",
         text="Dari delapan jadi tiga puluh delapan. Provinsi lo dulu gabung sama provinsi mana? Tulis di komentar!"),
]

# ---------- kelompok provinsi modern (pendekatan visual per era) ----------
SUMATRA = ["Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau",
           "Jambi", "Sumatera Selatan", "Kepulauan Bangka Belitung",
           "Bengkulu", "Lampung"]
KALIMANTAN = ["Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan",
              "Kalimantan Timur", "Kalimantan Utara"]
SULAWESI = ["Sulawesi Utara", "Gorontalo", "Sulawesi Tengah",
            "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara"]
SUNDA_KECIL = ["Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur"]
MALUKU = ["Maluku", "Maluku Utara"]
PAPUA = ["Papua", "Papua Barat"]
ALL_PROV = (SUMATRA + ["Banten", "Jakarta Raya", "Jawa Barat", "Jawa Tengah",
                       "Yogyakarta", "Jawa Timur"] + SUNDA_KECIL + KALIMANTAN
            + SULAWESI + MALUKU + PAPUA)
# Provinsi yang pada era tertentu masih gabung induknya -> warna induk.
MERGE_1965 = {"Banten": "Jawa Barat", "Kepulauan Riau": "Riau",
              "Kepulauan Bangka Belitung": "Sumatera Selatan",
              "Bengkulu": "Sumatera Selatan", "Gorontalo": "Sulawesi Utara",
              "Sulawesi Barat": "Sulawesi Selatan",
              "Maluku Utara": "Maluku", "Kalimantan Utara": "Kalimantan Timur",
              "Papua Barat": "Papua"}
MERGE_1976 = {k: v for k, v in MERGE_1965.items() if k != "Bengkulu"}
MERGE_2004 = {"Kalimantan Utara": "Kalimantan Timur"}
MERGE_2012 = {}
GROUPS_1945 = [
    (SUMATRA, (239, 68, 68)), (["Banten", "Jakarta Raya", "Jawa Barat"], (249, 115, 22)),
    (["Jawa Tengah", "Yogyakarta"], (234, 179, 8)), (["Jawa Timur"], (34, 197, 94)),
    (SUNDA_KECIL, (20, 184, 166)), (KALIMANTAN, (59, 130, 246)),
    (SULAWESI, (139, 92, 246)), (MALUKU, (236, 72, 153)),
]
PALETTE = [(239, 68, 68), (249, 115, 22), (234, 179, 8), (34, 197, 94),
           (20, 184, 166), (59, 130, 246), (139, 92, 246), (236, 72, 153),
           (163, 230, 53), (56, 189, 248), (251, 113, 133), (45, 212, 191)]
GREY = (148, 163, 184)      # belum termasuk / sudah lepas
TLS_COLOR = (220, 38, 38)   # Timor Timur saat jadi provinsi
KALTARA_COLOR = (250, 204, 21)
# Blok Papua 2022: potongan lon/lat kasar di atas poligon Papua+Papua Barat
# (Natural Earth belum tentu punya 4 provinsi baru) — pendekatan visual.
PAPUA_BLOCKS = [  # (nama, warna, lon_min, lon_max, lat_min, lat_max)
    ("Papua", (34, 197, 94), 134.6, 141.5, -3.6, 1.0),
    ("Papua Pegunungan", (139, 92, 246), 137.8, 141.5, -5.4, -3.6),
    ("Papua Selatan", (249, 115, 22), 137.0, 141.5, -9.5, -5.4),
    ("Papua Tengah", (59, 130, 246), 134.6, 137.8, -5.6, -1.6),
    ("Papua Barat", (20, 184, 166), 130.5, 134.6, -1.6, 1.0),
    ("Papua Barat Daya", (250, 204, 21), 130.5, 133.9, -5.0, -1.6),
]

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
        ring = poly[0]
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
print("provinsi NE:", sorted(PROVINCES), flush=True)

ALIASES = {"Jakarta Raya": ["Jakarta Raya", "DKI Jakarta", "Jakarta"],
           "Yogyakarta": ["Yogyakarta", "DI Yogyakarta", "Daerah Istimewa Yogyakarta"],
           "Kepulauan Bangka Belitung": ["Kepulauan Bangka Belitung", "Bangka Belitung"],
           "Kepulauan Riau": ["Kepulauan Riau", "Riau Islands"]}
def prov_rings(name):
    for cand in ALIASES.get(name, [name]):
        if PROVINCES.get(cand):
            return PROVINCES[cand]
    return []

def clip_ring(ring, lon0, lon1, lat0, lat1):
    """Sutherland-Hodgman: potong cincin ke kotak lon/lat (pendekatan blok)."""
    def clip(poly, inside, intersect):
        if not poly:
            return poly
        out, prev = [], poly[-1]
        for cur in poly:
            if inside(cur):
                if not inside(prev):
                    out.append(intersect(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(intersect(prev, cur))
            prev = cur
        return out
    def ix(c):
        return lambda a, b: (c, a[1] + (b[1] - a[1]) * (c - a[0]) / (b[0] - a[0] or 1e-9))
    def iy(c):
        return lambda a, b: (a[0] + (b[0] - a[0]) * (c - a[1]) / (b[1] - a[1] or 1e-9), c)
    poly = list(ring)
    poly = clip(poly, lambda p: p[0] >= lon0, ix(lon0))
    poly = clip(poly, lambda p: p[0] <= lon1, ix(lon1))
    poly = clip(poly, lambda p: p[1] >= lat0, iy(lat0))
    poly = clip(poly, lambda p: p[1] <= lat1, iy(lat1))
    return poly if len(poly) >= 3 else []

def clip_rings(rings, box):
    return [r for r in (clip_ring(r, *box) for r in rings) if r]

def kaltara_rings():
    """Kaltara dari NE bila ada; bila belum ada, potong Kaltim bagian utara
    (lat >= ~0,9) sebagai pendekatan visual."""
    r = prov_rings("Kalimantan Utara")
    if r:
        return r
    print("Kaltara tidak ada di NE, pakai potongan utara Kaltim", flush=True)
    return clip_rings(prov_rings("Kalimantan Timur"), (115.5, 119.5, 0.9, 4.6))

def papua_block_rings(box):
    base = prov_rings("Papua") + prov_rings("Papua Barat")
    return clip_rings(base, box)

# ---------- proyeksi & kanvas ----------
S = 36.0
X0, X1 = 93.0, 142.0
YTOP, YBOT = 13.0, -12.0
YS = 1.6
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

def color_of(name, merge):
    base = merge.get(name, name)
    return PALETTE[ALL_PROV.index(base) % len(PALETTE)] if base in ALL_PROV else PALETTE[0]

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
    tls = COUNTRIES.get("East Timor", []) or COUNTRIES.get("Timor-Leste", [])
    def paint_modern(merge, papua_grey=False, papua_blocks=False):
        for name in ALL_PROV:
            if name in PAPUA and papua_grey:
                paint(prov_rings(name), GREY)
            elif name == "Kalimantan Utara":
                paint(kaltara_rings(), color_of("Kalimantan Timur", merge)
                      if "Kalimantan Utara" in merge else KALTARA_COLOR, width=4)
            elif name in PAPUA and papua_blocks:
                pass  # digambar sebagai 6 blok di bawah
            else:
                paint(prov_rings(name), color_of(name, merge))
        if papua_blocks:
            for _n, col, lo0, lo1, la0, la1 in PAPUA_BLOCKS:
                paint(papua_block_rings((lo0, lo1, la0, la1)), col, width=4)
    if hl == "y1945":
        for provs, col in GROUPS_1945:
            for name in provs:
                paint(prov_rings(name), col)
        paint(tls, (20, 184, 166))            # Timor masuk Sunda Kecil
        for name in PAPUA:
            paint(prov_rings(name), GREY)      # Papua belum termasuk
    elif hl == "y1965":
        paint_modern(MERGE_1965, papua_grey=True)
        paint(tls, color_of("Nusa Tenggara Timur", MERGE_1965))
    elif hl == "y1976":
        paint_modern(MERGE_1976)
        paint(tls, TLS_COLOR, width=4)
    elif hl == "y2004":
        paint_modern(MERGE_2004)
        paint(tls, GREY)                      # Timor Timur sudah lepas
    elif hl == "y2012":
        paint_modern(MERGE_2012)
        paint(tls, GREY)
    elif hl == "papua2022":
        paint_modern(MERGE_2012, papua_blocks=True)
        paint(tls, GREY)
    elif hl == "ending38":
        paint_modern(MERGE_2012, papua_blocks=True)
        paint(tls, GREY)
    hatch(img, mask)
    return img

# ---------- audio (edge-tts di runner, tempo normal) ----------
def ensure_audio():
    AUDIO.mkdir(parents=True, exist_ok=True)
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
# Tempo normal: atempo hanya menutup selisih kecil, MAKS 1,10, tidak
# pernah memperlambat di bawah 1,00. Bila mentah kepanjangan, total
# boleh lewat target daripada suara dicepetin (Febry: suara jangan jelek).
ATEMPO = max(1.0, min(ATEMPO_MAX,
                      sum(RAW) / (TARGET - PAUSE * (len(SCENES) - 1) - TAIL)))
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

# ---------- teks layar & kamera (auto-fit sama pola Madura) ----------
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

def counter_value(sc, ts, seg_dur):
    a, b = sc["counter"]
    if a == b:
        return b
    f = ease(min(1.0, max(0.0, (ts - 0.4) / max(1.0, seg_dur * 0.62))))
    return round(a + (b - a) * f)

def render():
    OUT.mkdir(parents=True, exist_ok=True)
    canvases = {}
    def get_canvas(hl):
        if hl not in canvases:
            canvases[hl] = make_canvas(hl)
        return canvases[hl]
    out_mp4 = OUT / "dari-8-jadi-38-provinsi.mp4"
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
        if sc["hl"] == "hook":
            # peta berkedip: 8 warna 1945 <-> 38 warna sekarang
            a, box = crop_map(get_canvas("y1945"), cam)
            b, _ = crop_map(get_canvas("ending38"), cam)
            blink = 0.5 + 0.5 * math.sin(ts * 2 * math.pi / 1.15)
            frame = Image.blend(a, b, ease(blink))
        else:
            frame, box = crop_map(get_canvas(sc["hl"]), cam)
        if i > 0 and ts < 0.5 and sc["hl"] != "hook":
            prev_hl = SCENES[i - 1]["hl"]
            prev, _ = crop_map(get_canvas("ending38" if prev_hl == "hook" else prev_hl), cam)
            frame = Image.blend(prev, frame, ease(ts / 0.5))
        d = ImageDraw.Draw(frame)
        if sc.get("title"):
            f, _ = fit_font(d, sc["title"], 58, max_w=W * 0.86)
            tw = d.textlength(sc["title"], font=f)
            d.rounded_rectangle([(W - tw) / 2 - 34, 84, (W + tw) / 2 + 34, 180],
                                28, fill=(8, 47, 73))
            text_out(d, (W / 2, 134), sc["title"], f, ow=3)
        # counter angka raksasa: bintang utama, naik 8->25->27->33->34->38
        val = counter_value(sc, ts, SEG[i])
        pop = 1 + 0.10 * max(0.0, 1 - ts * 2.0)
        text_fit(d, (W / 2, 392), str(val), 215 * pop,
                 fill=(250, 204, 21), ow=16)
        text_fit(d, (W / 2, 545), "PROVINSI", 58, ow=8)
        if sc.get("giant"):
            pop = 1 + 0.22 * max(0.0, 1 - ts * 2.2)
            text_fit(d, (W / 2, 1180), sc["giant"][0], 240 * pop, ow=16)
            text_fit(d, (W / 2, 1440), sc["giant"][1], 240 * pop,
                     fill=(250, 204, 21), ow=16)
        if sc.get("marker") and ts >= 0.9:
            mlon, mlat, mcol = sc["marker"]
            mx, my = to_screen(mlon, mlat, box)
            r = 52 + 10 * math.sin(ts * 2 * math.pi / 1.1)
            d.ellipse([mx - r, my - r, mx + r, my + r], outline=mcol, width=8)
        labels = sc.get("labels", [])
        for li, (txt, lon, lat, sz) in enumerate(labels):
            appear = (0.35 if i == 0 else 0.95) + li * (SEG[i] * 0.55 / max(1, len(labels)))
            if ts < appear:
                continue
            x, y = to_screen(lon, lat, box)
            if not (-80 < x < W + 80 and 600 < y < 1560):
                continue
            grow = min(1.0, (ts - appear) * 5)
            f, _ = fit_font(d, txt, sz * (0.6 + 0.4 * grow))
            tw = d.textlength(txt, font=f)
            x = min(max(x, tw / 2 + 24), W - tw / 2 - 24)
            y = min(max(y, 640), 1500)
            text_out(d, (x, y), txt, f, ow=6)
        if sc.get("cta") and ts > SEG[i] * 0.42:
            lines = wrap_fit(d, sc["cta"], 64)
            for li, ln in enumerate(lines):
                text_fit(d, (W / 2, 1240 + li * 88), ln, 64,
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
    if thumbs:
        sheet = Image.new("RGB", (270 * len(thumbs), 480), (20, 20, 20))
        for k, th in enumerate(thumbs):
            sheet.paste(th, (270 * k, 0))
        sheet.save(OUT / "contact-sheet-qa.png")
    print("render done:", out_mp4, out_mp4.stat().st_size, "bytes, total",
          round(TOTAL, 1), "s", flush=True)

if __name__ == "__main__":
    render()
