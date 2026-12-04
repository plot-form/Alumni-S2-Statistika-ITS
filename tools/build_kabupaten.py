"""Membuat js/kabupaten.js (nama kabupaten/kota -> provinsi) dari GeoJSON kabupaten 38 provinsi.
Sumber: github.com/ardian28/GeoJson-Indonesia-38-Provinsi (Kabupaten). Jalankan: python tools/build_kabupaten.py <kabupaten.json>"""
import json, re, sys
norm = lambda s: re.sub(r'[^A-Z0-9]+', ' ', s.upper()).strip()
d = json.load(open(sys.argv[1])); m = {}
for f in d['features']:
    p = f['properties']
    if p.get('WADMKK') and p.get('WADMPR'): m[norm(p['WADMKK'])] = p['WADMPR']
m.setdefault('KEPULAUAN SERIBU', 'DKI Jakarta')
js = '/* Nama kabupaten/kota -> provinsi - dibuat oleh tools/build_kabupaten.py */\nconst KABUPATEN = ' + json.dumps(dict(sorted(m.items())), ensure_ascii=False, separators=(',', ':')) + ';\n'
open('js/kabupaten.js', 'w').write(js); print(len(m), 'nama,', len(js) // 1024, 'KB')
