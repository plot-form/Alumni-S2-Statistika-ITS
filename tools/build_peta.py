"""Membuat js/peta.js (peta provinsi Indonesia ringan + titik posisi dot) dari GeoJSON 38 provinsi.
Sumber: github.com/ardian28/GeoJson-Indonesia-38-Provinsi (Provinsi.json). Jalankan: python tools/build_peta.py <provinsi.json>"""
import json, sys, math
from shapely.geometry import shape, Point, MultiPolygon
S = 20; LON0, LAT0 = 94.5, 6.5            # skala & titik asal proyeksi (equirectangular, cukup di khatulistiwa)
px = lambda lon: round((lon - LON0) * S, 1)
py = lambda lat: round((LAT0 - lat) * S, 1)
src = json.load(open(sys.argv[1]))
out = []
for f in src['features']:
    g = shape(f['geometry']).simplify(0.03, preserve_topology=True)
    polys = [p for p in (g.geoms if isinstance(g, MultiPolygon) else [g]) if p.area > 0.004]
    g = MultiPolygon(polys) if len(polys) > 1 else polys[0]
    d = ''
    for p in polys:
        d += 'M' + 'L'.join(f'{px(x)} {py(y)}' for x, y in p.exterior.coords) + 'Z'
    # titik kandidat dot: grid di dalam provinsi, diurutkan dari titik tengah keluar
    c = g.representative_point(); inner = g.buffer(-0.03)
    inner = inner if not inner.is_empty else g
    minx, miny, maxx, maxy = inner.bounds
    step = max(0.07, min(0.38, math.sqrt(g.area / 70)))
    pts = []; y = miny
    while y <= maxy:
        x = minx
        while x <= maxx:
            if inner.contains(Point(x, y)): pts.append((x, y))
            x += step
        y += step * 0.87
    pts.sort(key=lambda t: (t[0] - c.x) ** 2 + (t[1] - c.y) ** 2)
    pts = pts[:120] or [(c.x, c.y)]
    out.append({'n': f['properties']['PROVINSI'], 'd': d, 'c': [px(c.x), py(c.y)], 'p': [[px(a), py(b)] for a, b in pts], 'r': round(step * S * 0.42, 1)})
W = round((141.2 - LON0) * S); H = round((LAT0 + 11.3) * S)
js = '/* Peta provinsi Indonesia (disederhanakan) - dibuat oleh tools/build_peta.py */\nconst PETA = ' + json.dumps({'w': W, 'h': H, 'prov': out}, separators=(',', ':')) + ';\n'
open('js/peta.js', 'w').write(js)
print(len(js) // 1024, 'KB', W, H, [ (o['n'], len(o['p'])) for o in out if len(o['p']) < 12])
