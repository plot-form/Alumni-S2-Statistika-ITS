#!/usr/bin/env python3
"""Pembangkit data KEMENKES -> js/instansi/kemenkes.js

Sumber: PDF "Rincian Formasi CPNS Kementerian Kesehatan 2026" (rekrutmencpns.id, data casn.kemkes.go.id 30 Nov 2026).
  A. Tenaga Medis       : 8.560 baris, total alokasi 10.873
  B. Tenaga Kesehatan   : 1.362 baris, total alokasi  1.739
Kolom PDF: NO | JABATAN | KUALIFIKASI PENDIDIKAN (prodi dipisah " | ") | ALOKASI | SATUAN KERJA (tingkat dipisah " | ").
PDF tidak memuat rincian jalur, jadi seluruh alokasi dicatat sebagai jalur umum.

Pemakaian:  python3 tools/build_data_kemenkes.py <path-pdf> [js/instansi/kemenkes.js]
Total dan urutan nomor divalidasi terhadap angka pada header PDF.
"""
import json, re, sys
import pdfplumber

PDF = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else 'js/instansi/kemenkes.js'
EXPECT = {'A': (8560, 10873), 'B': (1362, 1739)}
JENIS = {'A': 'Tenaga Medis', 'B': 'Tenaga Kesehatan'}
CHUNK = 60

flat = lambda s: re.sub(r'\s*\n\s*', ' ', s or '').strip()

rows, sec, prev = [], 'A', 0          # (sec, no, jabatan, [prodi], alokasi, satker, unit, hal)
with pdfplumber.open(PDF) as probe:
    npages = len(probe.pages)
for a in range(0, npages, CHUNK):      # dibuka ulang per potongan agar memori tidak membengkak
    with pdfplumber.open(PDF) as pdf:
        for i in range(a, min(a + CHUNK, npages)):
            pg = pdf.pages[i]
            for tb in pg.extract_tables():
                for r in tb:
                    if not r or r[0] == 'NO': continue
                    no = int(r[0])
                    if no == 1 and prev > 1: sec = 'B'
                    prev = no
                    parts = [x.strip() for x in flat(r[4]).split(' | ')]
                    rows.append((sec, no, flat(r[1]), [x.strip() for x in flat(r[2]).split(' | ') if x.strip()],
                                 int(r[3]), parts[0], ' › '.join(parts[1:]), i + 1))
            pg.flush_cache()

# validasi
for s, (n, tot) in EXPECT.items():
    rs = [r for r in rows if r[0] == s]
    assert [r[1] for r in rs] == list(range(1, len(rs) + 1)), f'urutan nomor {s} tidak berurutan'
    assert len(rs) == n and sum(r[4] for r in rs) == tot, f'{s}: {len(rs)} baris / {sum(r[4] for r in rs)} (harap {n} / {tot})'

# tabel acuan agar file kecil
J, JI, S, SI = [], {}, [], {}
for s, no, jab, kual, al, sat, unit, hal in rows:
    k = (s, jab)
    if k not in JI:
        JI[k] = len(J); J.append([jab, JENIS[s], [{'p': p} for p in kual]])
    else:
        assert J[JI[k]][2] == [{'p': p} for p in kual], f'kualifikasi berbeda untuk {jab}'
    if sat not in SI: SI[sat] = len(S); S.append(sat)
# Baris dengan jabatan + penempatan yang sama (muncul lebih dari sekali di PDF) digabung: alokasi dijumlahkan,
# id & halaman memakai baris pertama, id baris lain dicantumkan di id (mis. 'A-12+A-340'). Total tetap sama.
M = {}
for s, no, jab, kual, al, sat, unit, hal in rows:
    k = (s, jab, sat, unit)
    if k in M: M[k][0] += '+' + f'{s}-{no}'; M[k][4] += al
    else: M[k] = [f'{s}-{no}', JI[(s, jab)], SI[sat], unit, al, hal]
R = list(M.values())
assert sum(r[4] for r in R) == 12612
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))

js = f"""// KEMENKES - dibangkitkan oleh tools/build_data_kemenkes.py (jangan diedit manual).
// {len(rows)} baris PDF digabung menjadi {len(R)} formasi (baris kembar jabatan+penempatan dijumlahkan): Tenaga Medis 8.560 baris / 10.873 formasi, Tenaga Kesehatan 1.362 baris / 1.739 formasi (total 12.612). Seluruhnya jalur umum (PDF tidak merinci jalur).
// id formasi: A-<no> = Tenaga Medis, B-<no> = Tenaga Kesehatan (nomor sesuai PDF sumber).
CPNS.register((function () {{
  const J = {dump(J)};   // [jabatan, jenis, kualifikasi]
  const S = {dump(S)};   // satuan kerja tingkat 1
  const R = {dump(R)};   // [id, indeks jabatan, indeks satker, unit, alokasi, halaman PDF]
  return {{
    meta: {{ id: 'kemenkes', nama: 'Kementerian Kesehatan', singkatan: 'KEMENKES', tahun: 2026, sumber: 'https://casn.kemkes.go.id' }},
    kualSets: J.map(j => j[2]),
    formasi: R.map(r => ({{ id: r[0], jabatan: J[r[1]][0], jenis: J[r[1]][1], satker: S[r[2]], unit: r[3], kq: r[1], kuota: {{ umum: r[4] }}, hal: r[5] }}))
  }};
}})());
"""
open(OUT, 'w', encoding='utf-8').write(js)
print(f'OK: {len(rows)} baris PDF -> {len(R)} formasi, {len(J)} jabatan, {len(S)} satker -> {OUT} ({len(js)//1024} KB)')
