# Jalankan setelah extract_kemenag.py (butuh raw_kemenag2.json dari langkah koreksi penempatan)
import json,re
from collections import Counter
R=json.load(open('raw_kemenag2.json'))
fixq=lambda q: re.sub(r'^S[- ]+(\d)\b',r'S-\1',q.strip())
out=[];seen=set()
for r in R:
    parts=[x.strip() for x in r['penempatan'].split(' | ')]
    assert parts[0]=='KEMENTERIAN AGAMA'
    quals=[];
    for q in r['kual'].split(' ; '):
        q=fixq(q)
        if q and q not in seen|set(x['p'] for x in quals): quals.append({'p':q})
    k={a:r[a] for a in ('umum','disabilitas','papua') if r[a]}
    out.append({'id':str(r['no']),'jabatan':r['jabatan'],'jenis':'Dosen','satker':parts[1],
        'unit':' › '.join(parts[2:]),'kualifikasi':quals,'kuota':k,'hal':r['hal']})
meta=dict(id='kemenag',nama='Kementerian Agama',singkatan='Kemenag',tahun=2026,
  nomorPengumuman='1/SJ/KP.00.1/Peng/11/2026',
  catatan='Data diekstrak dari Lampiran II Pengumuman Seleksi CPNS Kementerian Agama TA 2026 (tanggal 27 November 2026): rincian formasi Dosen Asisten Ahli dan Dosen Lektor di PTKN. Jalur: Umum, Penyandang Disabilitas, Putra/Putri Papua.')
js=['/* ================================================================',
' * DATA FORMASI CPNS — Kementerian Agama TA 2026',
' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.',
' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
' * ================================================================ */',
'CPNS.register({',' meta: '+json.dumps(meta,ensure_ascii=False)+',',' formasi: [']
js+=['  '+json.dumps(f,ensure_ascii=False,separators=(',',':'))+',' for f in out]
js+=[' ]','});','']
open('js/instansi/kemenag.js','w').write('\n'.join(js))
tot=Counter()
for f in out:
    for a,b in f['kuota'].items(): tot[a]+=b
print(len(out),dict(tot),Counter(re.match(r'^\S+',q['p']).group(0) for f in out for q in f['kualifikasi']))
print(len({f['satker'] for f in out}),'satker')
