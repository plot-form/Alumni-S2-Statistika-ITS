# Ekstraksi Lampiran Pengumuman CPNS Kemenhut TA 2026 (PG.2/MENHUT-SETJEN/ROSDM/PEG.02/11/2026) -> raw_kemenhut.json
# Pakai (per potongan halaman agar hemat memori): python3 tools/extract_kemenhut.py <FORMASI_KEMENHUT.pdf> <awal> <akhir>  (indeks 0; ulangi per 60 halaman)   (lalu: python3 tools/build_data_kemenhut.py)
import pdfplumber, json, re, sys
pdf = pdfplumber.open(sys.argv[1])
A = int(sys.argv[2]) if len(sys.argv) > 2 else 0
B = int(sys.argv[3]) if len(sys.argv) > 3 else len(pdf.pages)
cl = lambda s: re.sub(r'\s+', ' ', (s or '')).strip()
num = lambda s: int(cl(s).replace('.', '')) if cl(s).replace('.', '').isdigit() else 0
rows = []
for pi in range(A, min(B, len(pdf.pages))):
    p = pdf.pages[pi]
    for t in p.extract_tables():
        for r in t:
            if not r or len(r) < 7: continue
            c0 = cl(r[0])
            if not c0.isdigit():
                if c0 not in ('NO', '') : print('skip', pi + 1, r[:3], file=sys.stderr)
                elif c0 == '' and any(cl(x) for x in r): print('continuation', pi + 1, [cl(x)[:40] for x in r], file=sys.stderr)
                continue
            rows.append(dict(no=int(c0), jabatan=cl(r[1]), umum=num(r[2]), disabilitas=num(r[3]), papua=num(r[4]),
                             penempatan=cl(r[5]), kual=cl(r[6]), hal=pi + 1))
    p.flush_cache()
json.dump(rows, open(f'raw_kemenhut_{A}.json', 'w'), ensure_ascii=False)
nos = [r['no'] for r in rows]
print(len(rows), 'baris; umum', sum(r['umum'] for r in rows), 'disab', sum(r['disabilitas'] for r in rows), 'papua', sum(r['papua'] for r in rows))
print('no maks', max(nos), 'unik', len(set(nos)), 'hilang', sorted(set(range(1, max(nos) + 1)) - set(nos))[:20])
