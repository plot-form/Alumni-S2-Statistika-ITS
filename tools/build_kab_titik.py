"""Membuat js/kab-titik.js: satu titik (x, y pada peta) di dalam tiap kabupaten/kota, dipakai untuk menaruh dot formasi
pada tingkat kabupaten/kota. Jalankan: python tools/build_kab_titik.py <kabupaten.json>
Catatan: berkas sumber (38_Provinsi_Indonesia_-_Kabupaten.json) berisi SATU poligon desa per kabupaten/kota, bukan batas
kabupaten utuh, jadi yang dipakai hanya titik tengah poligon desa itu (selalu berada di dalam kabupatennya).
Proyeksi sama dengan tools/build_peta.py."""
import json, re, sys
S = 20; LON0, LAT0 = 94.5, 6.5
px = lambda lon: round((lon - LON0) * S, 1)
py = lambda lat: round((LAT0 - lat) * S, 1)
norm = lambda s: re.sub(r'[^A-Z0-9]+', ' ', s.upper()).strip()

def rings(g):
    if g['type'] == 'Polygon': return [g['coordinates'][0]]
    return [p[0] for p in g['coordinates']]

def centroid(r):
    a = cx = cy = 0.0
    for (x0, y0), (x1, y1) in zip(r, r[1:] + r[:1]):
        c = x0 * y1 - x1 * y0; a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c
    if abs(a) < 1e-12: return sum(p[0] for p in r) / len(r), sum(p[1] for p in r) / len(r), 0
    return cx / (3 * a), cy / (3 * a), abs(a) / 2

d = json.load(open(sys.argv[1])); out = {}; skip = []
for f in d['features']:
    p = f['properties']; n = p.get('WADMKK'); pr = p.get('WADMPR')
    if not n or not f.get('geometry'):
        skip.append((n, pr)); continue
    x, y, _ = max((centroid(r) for r in rings(f['geometry'])), key=lambda t: t[2])
    out[norm(n)] = [px(x), py(y)]
# Kabupaten/kota yang geometrinya kosong di berkas sumber: koordinat (lon, lat) perkiraan pusat kotanya, ditambahkan manual.
MANUAL = {'KOTA BUKITTINGGI': (100.369, -0.305), 'KOTA PADANG PANJANG': (100.400, -0.460), 'KOTA SIBOLGA': (98.780, 1.740),
          'KOTA TEBING TINGGI': (99.160, 3.330), 'KOTA MAGELANG': (110.220, -7.470), 'KOTA MOJOKERTO': (112.430, -7.470),
          'KEPULAUAN SERIBU': (106.510, -5.610), 'ADMINISTRASI KEPULAUAN SERIBU': (106.510, -5.610), 'PAHUWATO': (121.900, 0.500)}
for k, (lo, la) in MANUAL.items(): out.setdefault(k, [px(lo), py(la)])
js = '/* Titik per kabupaten/kota (x, y pada peta) - dibuat oleh tools/build_kab_titik.py */\nconst KABTITIK = ' + json.dumps(dict(sorted(out.items())), separators=(',', ':')) + ';\n'
open('js/kab-titik.js', 'w').write(js)
print(len(out), 'titik,', len(js) // 1024, 'KB; tanpa geometri:', skip)
