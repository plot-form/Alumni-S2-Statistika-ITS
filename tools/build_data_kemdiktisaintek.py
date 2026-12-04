import json,re
from collections import Counter
R=json.load(open('raw.json'))
FUNG=re.compile(r'(AHLI (PERTAMA|MUDA|MADYA|UTAMA)|TERAMPIL|MAHIR|PENYELIA)$')
def jenis(r):
    j=r['jabatan']
    if r['lamp']=='I':
        return 'Guru SMA Unggul Garuda' if j.startswith('GURU') else 'Tendik, Kesehatan & Pelaksana SMA Unggul Garuda'
    if j.startswith('DOSEN'): return 'Dosen'
    return 'Fungsional Non-Dosen' if FUNG.search(j) else 'Pelaksana'
out=[]
for r in R:
    pen=r['penempatan']
    parts=[x.strip() for x in pen.split('|')]
    f={}
    f['id']=('G' if r['lamp']=='I' else 'U')+str(r['no'])
    f['jabatan']=r['jabatan']; f['jenis']=jenis(r)
    if r['lamp']=='I':
        sat,_,prov=parts[1].partition(', Provinsi ')
        f['satker']=sat; f['provinsi']=prov; f['unit']=''
    else:
        f['kode']=parts[0]; f['satker']=parts[1]; f['unit']=' › '.join(parts[2:])
    f['kualifikasi']=[{k:v for k,v in q.items() if v} for q in r['kualifikasi']]
    k={}
    for a,b in (('umum','umum'),('cumlaude','cumlaude'),('papua','papua'),('disabilitas','disabilitas')):
        if r[a]: k[b]=r[a]
    f['kuota']=k; f['hal']=r['page']
    out.append(f)
print(Counter(f['jenis'] for f in out)); 
print({j:sum(sum(f['kuota'].values()) for f in out if f['jenis']==j) for j in set(f['jenis'] for f in out)})
pre=Counter(re.match(r'^(\S+)',q['p']).group(1) for f in out for q in f['kualifikasi']); print(pre)
meta=dict(id='kemdiktisaintek',nama='Kementerian Pendidikan Tinggi, Sains, dan Teknologi',singkatan='KEMDIKTISAINTEK',tahun=2026,
  nomorPengumuman='4471/DST/A3/KP.01.00/2026',
  sumber='https://osdm.kemdiktisaintek.go.id/pengadaan',
  catatan='Data diekstrak dari Lampiran I (Guru/Tendik SMA Unggul Garuda Baru) dan Lampiran II (Dosen, Fungsional, Pelaksana) Pengumuman Seleksi CPNS Kemdiktisaintek TA 2026.')
js=['/* ================================================================',
' * DATA FORMASI CPNS - Kemdiktisaintek TA 2026',
' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.',
' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
' * ================================================================ */',
'CPNS.register({',
' meta: '+json.dumps(meta,ensure_ascii=False)+',',
' formasi: [']
js+=['  '+json.dumps(f,ensure_ascii=False,separators=(',',':'))+',' for f in out]
js+=[' ]','});','']
open('site/js/instansi/kemdiktisaintek.js','w').write('\n'.join(js))
import os;print(os.path.getsize('site/js/instansi/kemdiktisaintek.js')/1e6,'MB')
