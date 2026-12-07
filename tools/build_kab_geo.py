"""Membuat js/peta-kab.js (batas kabupaten/kota ringan) dan js/kab-titik.js (titik di dalam tiap kabupaten/kota untuk lingkaran
penanda) dari Shapefile batas kabupaten/kota (github.com/Alf-Anas/batas-administrasi-indonesia, folder Kab_Kota).
Jalankan: python tools/build_kab_geo.py <Kab_Kota.shp> [toleransi_derajat]   (butuh numpy; .dbf harus di sebelah .shp)
Proyeksi sama dengan tools/build_peta.py. Nama kabupaten dicocokkan ke kunci js/kabupaten.js supaya wilayah.js tidak berubah."""
import json, re, struct, sys, math
import numpy as np
S = 20; LON0, LAT0 = 94.5, 6.5
TOL = float(sys.argv[2]) if len(sys.argv) > 2 else 0.03
MINAREA = 0.003                                   # cincin (derajat persegi) yang lebih kecil dibuang, kecuali cincin terbesar
norm = lambda s: re.sub(r'[^A-Z0-9]+', ' ', str(s).upper()).strip()
sq = lambda s: norm(s).replace(' DAN ', ' ').replace(' ', '')

def read_dbf(path):
    d = open(path, 'rb').read(); n, hl, rl = struct.unpack('<IHH', d[4:12]); fs = []; p = 32
    while d[p] != 0x0D: fs.append((d[p:p+11].split(b'\0')[0].decode(), d[p+16])); p += 32
    rows = []
    for i in range(n):
        r = d[hl+i*rl:hl+(i+1)*rl]; o = 1; row = {}
        for nm, ln in fs: row[nm] = r[o:o+ln].decode('utf-8', 'replace').strip(); o += ln
        rows.append(row)
    return rows

def read_shp(path):
    buf = open(path, 'rb').read(); p = 100; out = []
    while p + 8 <= len(buf):
        ln = struct.unpack('>i', buf[p+4:p+8])[0] * 2; rec = buf[p+8:p+8+ln]; p += 8 + ln
        t = struct.unpack('<i', rec[:4])[0]
        if t == 0: out.append([]); continue
        npart, npts = struct.unpack('<ii', rec[36:44])
        parts = list(struct.unpack('<%di' % npart, rec[44:44+4*npart])) + [npts]
        pts = np.frombuffer(rec, '<f8', npts*2, 44+4*npart).reshape(-1, 2)
        out.append([pts[parts[i]:parts[i+1]] for i in range(npart)])
    return out

def rdp(P, tol):
    n = len(P); keep = np.zeros(n, bool); keep[0] = keep[-1] = True; st = [(0, n-1)]
    while st:
        a, b = st.pop()
        if b <= a + 1: continue
        A, B = P[a], P[b]; seg = P[a+1:b]; d = B - A; L = math.hypot(*d)
        dist = np.hypot(*(seg - A).T) if L == 0 else np.abs(d[0]*(seg[:, 1]-A[1]) - d[1]*(seg[:, 0]-A[0])) / L
        i = int(dist.argmax())
        if dist[i] > tol: k = a + 1 + i; keep[k] = True; st += [(a, k), (k, b)]
    return P[keep]

def area(r): x, y = r[:, 0], r[:, 1]; return 0.5 * (np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))

def inside(pt, r):
    x, y = pt; x0, y0 = r[:, 0], r[:, 1]; x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
    m = (y0 > y) != (y1 > y); xi = (x1 - x0) * (y - y0) / np.where(y1 == y0, 1e-12, y1 - y0) + x0
    return bool(np.count_nonzero(m & (x < xi)) % 2)

def inside_all(pt, rings):   # genap-ganjil di semua cincin: lubang (mis. kota yang dikelilingi kabupaten) ikut diperhitungkan
    return sum(inside(pt, r) for r in rings) % 2 == 1

def interior_point(rings):   # titik di dalam wilayah: pusat massa cincin terbesar bila di dalam, jika tidak titik grid terdekat yang di dalam
    r = max(rings, key=lambda q: abs(area(q))); a = area(r); x, y = r[:, 0], r[:, 1]; w = x * np.roll(y, -1) - np.roll(x, -1) * y
    c = (np.dot(x + np.roll(x, -1), w) / (6 * a), np.dot(y + np.roll(y, -1), w) / (6 * a)) if abs(a) > 1e-12 else (x.mean(), y.mean())
    if inside_all(c, rings): return c
    best = None
    for gx in np.linspace(x.min(), x.max(), 40):
        for gy in np.linspace(y.min(), y.max(), 40):
            if inside_all((gx, gy), rings):
                dd = (gx-c[0])**2 + (gy-c[1])**2
                if best is None or dd < best[0]: best = (dd, (gx, gy))
    return best[1] if best else c

if __name__ == '__main__':
    shp = sys.argv[1]; rows = read_dbf(shp[:-4] + '.dbf'); geoms = read_shp(shp)
    assert len(rows) == len(geoms)
    px = lambda v: round((v - LON0) * S, 1); py = lambda v: round((LAT0 - v) * S, 1)
    # kunci js/kabupaten.js (nama dari berkas desa) → dicocokkan ke nama di Shapefile ini
    kab = json.loads(re.search(r'const KABUPATEN = (\{.*?\});', open('js/kabupaten.js', encoding='utf-8').read(), re.S).group(1))
    by_norm = {}; by_sq = {}
    for k in kab: by_norm.setdefault(norm(k), k); by_sq.setdefault(sq(k), k)
    feats = []; unmatched = []; used = set(); pts = {}
    for row, rings in zip(rows, geoms):
        nm = row['KAB_KOTA']; k = norm(nm)
        key = by_norm.get(k) or by_sq.get(sq(nm)) or by_norm.get(k.replace('KOTA ADMINISTRASI ', 'KOTA ')) or by_norm.get('KOTA ADMINISTRASI ' + k[5:] if k.startswith('KOTA ') else '#')
        if not key: unmatched.append((nm, row['PROVINSI'])); key = k
        key = {'ADMINISTRASI KEPULAUAN SERIBU': 'KEPULAUAN SERIBU'}.get(key, key)   # nama yang dipakai wilayah.js
        used.add(key)
        rs = [r for r in rings if len(r) >= 4]
        if not rs: continue
        big = max(rs, key=lambda r: abs(area(r)))
        keepr = [r for r in rs if abs(area(r)) >= MINAREA or r is big]
        d = ''; npt = 0; simp = []
        for r in keepr:
            q = rdp(r, TOL) if len(r) > 8 else r
            if len(q) < 4: continue
            simp.append(q)
            xy = [(px(a), py(b)) for a, b in q]
            d += 'M' + ' '.join('%g %g' % t for t in xy) + 'Z'; npt += len(xy)
        c = interior_point(simp or [big])   # diuji pada bentuk yang sudah disederhanakan, supaya titik pasti di dalam yang tergambar
        xs = [t[0] for r in keepr for t in r[:, :1]]
        feats.append({'k': key, 'n': nm, 'p': row['PROVINSI'], 'd': d, 'a': sum(abs(area(r)) for r in rs)})
        pts[key] = [px(c[0]), py(c[1])]
    feats.sort(key=lambda f: -f['a'])                # besar dulu, supaya kota kecil (yang ada di dalam kabupaten) tergambar di atasnya
    for f in feats: del f['a']
    js = '/* Batas kabupaten/kota (disederhanakan) - dibuat oleh tools/build_kab_geo.py */\nconst PETAKAB = ' + json.dumps(feats, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open('js/peta-kab.js', 'w', encoding='utf-8').write(js)
    js2 = '/* Titik di dalam tiap kabupaten/kota (x, y pada peta) - dibuat oleh tools/build_kab_geo.py */\nconst KABTITIK = ' + json.dumps(dict(sorted(pts.items())), separators=(',', ':')) + ';\n'
    open('js/kab-titik.js', 'w', encoding='utf-8').write(js2)
    print(len(feats), 'wilayah;', len(js)//1024, 'KB peta-kab;', len(js2)//1024, 'KB titik')
    print('nama shapefile tanpa padanan di kabupaten.js:', unmatched)
    print('kunci kabupaten.js tanpa geometri:', sorted(set(kab) - used))
