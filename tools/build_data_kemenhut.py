# Bangun js/instansi/kemenhut.js dari raw_kemenhut.json (hasil tools/extract_kemenhut.py).
# Lampiran Pengumuman Sekjen Kemenhut No. PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026 (27 Nov 2026): 3.281 baris, total 70.000 (69.274 umum, 26 disabilitas, 700 Papua).
# Catatan pembersihan:
#  - 31 baris bertanda "-" (tanpa kuota) di PDF (Juru Mudi Kapal Kelas III & Medik Veteriner) tidak dimasukkan.
#  - Sel kualifikasi Arsiparis Ahli Pertama digabung vertikal di PDF (hanya baris pertama terisi) -> diwariskan ke baris di bawahnya.
#  - Daftar kualifikasi identik dipakai bersama (meta kualSets + kq) agar file kecil.
# Pakai (dari root proyek): python3 tools/build_data_kemenhut.py
import json, re, collections
R = sorted(json.load(open('raw_kemenhut.json')), key=lambda r: r['no'])
assert [r['no'] for r in R] == list(range(1, 3282))
TOT = (sum(r['umum'] for r in R), sum(r['disabilitas'] for r in R), sum(r['papua'] for r in R))
assert TOT == (69274, 26, 700), TOT

def fixq(q):
    q = re.sub(r'\s+', ' ', q).strip()
    return re.sub(r'^(D|S)\s*-\s*(\d|IV|III|II|I)\b', r'\1-\2', q)
def quals(s):
    out = []
    for q in s.split(';'):
        q = fixq(q)
        if q and q not in out: out.append(q)
    return out

last = {}
for r in R:                       # warisi sel kualifikasi yang tergabung
    if r['kual']: last[r['jabatan']] = r['kual']
    else: r['kual'] = last[r['jabatan']]
    assert r['kual']

def jenis(j):
    if re.search(r'AHLI (PERTAMA|MUDA)', j): return 'Fungsional Keahlian'
    if re.search(r'TERAMPIL|PEMULA', j): return 'Fungsional Keterampilan'
    return 'Fungsional'

sets, idx, formasi, skip = [], {}, [], 0
for r in R:
    k = {a: r[a] for a in ('umum', 'disabilitas', 'papua') if r[a]}
    if not k: skip += 1; continue
    parts = [x.strip() for x in r['penempatan'].split(' | ')]
    assert parts[0] == 'KEMENTERIAN KEHUTANAN' and len(parts) >= 3
    q = tuple(quals(r['kual']))
    if q not in idx: idx[q] = len(sets); sets.append([{'p': x} for x in q])
    formasi.append({'id': str(r['no']), 'jabatan': r['jabatan'], 'jenis': jenis(r['jabatan']), 'satker': parts[1],
                    'unit': ' › '.join(parts[2:]), 'kq': idx[q], 'kuota': k, 'hal': r['hal']})
tot = collections.Counter()
for f in formasi:
    for a, b in f['kuota'].items(): tot[a] += b
assert (tot['umum'], tot['disabilitas'], tot['papua']) == TOT
print(len(formasi), 'formasi;', skip, 'baris tanpa kuota dilewati;', len(sets), 'set kualifikasi;', dict(tot))

meta = dict(id='kemenhut', nama='Kementerian Kehutanan', singkatan='KEMENHUT', tahun=2026,
  nomorPengumuman='PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026',
  catatan='Data diekstrak dari Lampiran Pengumuman Sekretaris Jenderal Kementerian Kehutanan No. PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026 tanggal 27 November 2026 (Rincian Kebutuhan CPNS Kemenhut TA 2026): 3.281 baris, total 70.000 formasi (69.274 umum, 26 penyandang disabilitas, 700 Putra/i Papua). 31 baris yang tertulis "-" (tanpa kuota) tidak dimasukkan sehingga tersisa %d formasi. Jabatan Pelaksana-level/SMK/SLTA memuat kualifikasi seperti "SMK KEHUTANAN", "SLTA SEDERAJAT" apa adanya dari PDF.' % len(formasi))
js = ['/* ================================================================', ' * DATA FORMASI CPNS - Kementerian Kehutanan TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * kualSets = daftar kualifikasi yang dipakai bersama; formasi merujuknya lewat kq (indeks).',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' kualSets: [']
js += ['  ' + json.dumps(s, ensure_ascii=False, separators=(',', ':')) + ',' for s in sets] + [' ],', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kemenhut.js', 'w').write('\n'.join(js))
