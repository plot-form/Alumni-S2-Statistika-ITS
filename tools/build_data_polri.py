# Ekstraksi Lampiran "A" Pengumuman Kapolri No. Peng/33/XI/KEP./2026 (formasi CPNS Polri TA 2026)
# Hal. 12-123 PDF = teks (tabel); hal. 11 (no. 1-5) dan hal. 124 (no. 603-605) = scan, ditranskripsi manual di SCAN di bawah.
import pdfplumber, json, re, sys
from collections import Counter
PDF='/mnt/user-data/uploads/Peng_33_XI_KEP_2026_Pengadaan_CPNS_POLRI_T_A_20_261128_064252.pdf'
cl=lambda s: re.sub(r'\s+',' ',s or '').strip()
def n(s):
    s=cl(s); return int(s) if s.isdigit() else 0
KOMP_AP='S-1 TEKNOLOGI REKAYASA PERANGKAT LUNAK | S-1 REKAYASA PERANGKAT LUNAK | S-1 TEKNOLOGI KOMPUTER | D-IV TEKNOLOGI REKAYASA PERANGKAT LUNAK | D-IV REKAYASA PERANGKAT LUNAK | D-IV TEKNIK KOMPUTER | S-1 TEKNIK INFORMATIKA | D-IV TEKNIK INFORMATIKA | S-1 KOMPUTER | D-IV KOMPUTER | S-1 SISTEM INFORMASI | D-IV SISTEM INFORMASI | S-1 TEKNIK KOMPUTER | S-1 TEKNIK KOMPUTER DAN JARINGAN | D-IV TEKNIK KOMPUTER DAN JARINGAN'
KOMP_AP2='D-IV TEKNOLOGI REKAYASA PERANGKAT LUNAK | S-1 TEKNOLOGI REKAYASA PERANGKAT LUNAK | D-IV REKAYASA PERANGKAT LUNAK | S-1 REKAYASA PERANGKAT LUNAK | S-1 TEKNIK INFORMATIKA | D-IV TEKNIK INFORMATIKA | S-1 KOMPUTER | D-IV KOMPUTER | S-1 SISTEM INFORMASI | D-IV SISTEM INFORMASI | S-1 TEKNIK KOMPUTER | D-IV TEKNIK KOMPUTER | S-1 TEKNIK KOMPUTER DAN JARINGAN | D-IV TEKNIK KOMPUTER DAN JARINGAN | S-1 TEKNOLOGI KOMPUTER'
SCAN={ # no: (jabatan, unit, kualifikasi, hal, umum)
 1:('APOTEKER AHLI PERTAMA','BIDDOKKES POLDA ACEH','PROFESI APOTEKER',11,1),
 2:('DOKTER AHLI PERTAMA','BIDDOKKES POLDA ACEH','PROFESI DOKTER',11,1),
 3:('PRANATA KOMPUTER AHLI PERTAMA','BID TIK POLDA ACEH',KOMP_AP,11,1),
 4:('ANALIS HUKUM AHLI PERTAMA','BIDKUM POLDA ACEH','S-1 HUKUM',11,1),
 5:('ANALIS KEUANGAN PUSAT DAN DAERAH AHLI PERTAMA','BIDKEU POLDA ACEH','S-1 EKONOMI SYARIAH | S-1 EKONOMI',11,1),
 603:('PRANATA SUMBER DAYA MANUSIA APARATUR TERAMPIL','SUBBAGRENMIN YANMA POLRI','D-III MANAJEMEN | D-III MANAJEMEN SUMBER DAYA MANUSIA',124,1),
 604:('PRANATA KOMPUTER AHLI PERTAMA','SUBBAGREN SET PUSJARAH POLRI',KOMP_AP2,124,1),
 605:('PUSTAKAWAN AHLI PERTAMA','BIDPUSTAKA PUSJARAH POLRI','S-1 PERPUSTAKAAN | S-1 SEJARAH',124,1),
}
rows={}
for no,(j,u,k,h,um) in SCAN.items():
    rows[no]=dict(no=no,jabatan=j,unit=u,kual=k,cumlaude=0,papua=0,disabilitas=0,umum=um,total=um,hal=h)
pdf=pdfplumber.open(PDF)
for pi in range(11,123):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            if not r or len(r)<9: continue
            c0=cl(r[0]).rstrip('.')
            if not c0.isdigit() or cl(r[1])=='2': continue
            no=int(c0)
            if no in rows: print('dup',no,file=sys.stderr)
            rows[no]=dict(no=no,jabatan=cl(r[1]),unit=cl(r[2]),kual=cl(r[3]),cumlaude=n(r[4]),papua=n(r[5]),disabilitas=n(r[6]),umum=n(r[7]),total=n(r[8]),hal=pi+1)
R=[rows[k] for k in sorted(rows)]
print('rows',len(R),'missing',sorted(set(range(1,606))-set(rows)))
T={a:sum(r[a] for r in R) for a in ('cumlaude','papua','disabilitas','umum','total')}
print('TOTAL',T,'(target 9/4/15/722/750)')
print('baris yg jumlah != jalur:',[r['no'] for r in R if r['total']!=r['cumlaude']+r['papua']+r['disabilitas']+r['umum']])
FUNG=re.compile(r'(AHLI (PERTAMA|MUDA|MADYA|UTAMA)|TERAMPIL|MAHIR|PENYELIA)$')
fixq=lambda q: re.sub(r'\b([SD])- ?(\d|IV|III)\b',r'\1-\2',cl(q))
out=[];bad=[]
for r in R:
    quals=[]
    for q in re.split(r'\s*\|\s*',r['kual']):
        q=fixq(q)
        if q and q not in [x['p'] for x in quals]: quals.append({'p':q})
        if q and not re.match(r'^(D-III|D-IV|S-1|S-2|S-3|PROFESI|SPESIALIS)\b',q): bad.append((r['no'],q))
    k={a:r[a] for a in ('umum','cumlaude','disabilitas','papua') if r[a]}
    out.append({'id':str(r['no']),'jabatan':r['jabatan'],'jenis':'Dosen' if r['jabatan'].startswith('DOSEN') else ('Fungsional' if FUNG.search(r['jabatan']) else 'Lainnya'),
      'satker':r['unit'],'unit':'','kualifikasi':quals,'kuota':k,'hal':r['hal']})
print('kualifikasi tanpa jenjang:',bad[:15],len(bad))
print(Counter(f['jenis'] for f in out)); print(Counter(f['jabatan'] for f in out).most_common(12))
meta=dict(id='polri',nama='Kepolisian Negara Republik Indonesia',singkatan='Polri',tahun=2026,
 nomorPengumuman='Peng/33/XI/KEP./2026',
 sumber='https://penerimaan.polri.go.id',
 catatan='Data diekstrak dari Lampiran A Pengumuman Kapolri No. Peng/33/XI/KEP./2026 tanggal 27 November 2026 (formasi jabatan ASN Polri, 605 formasi). Unit penempatan ditulis sesuai lampiran (singkatan satker Polri). Lokasi SKB di Lampiran C.')
js=['/* ================================================================',' * DATA FORMASI CPNS — Polri TA 2026',
 ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.',' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
 ' * ================================================================ */','CPNS.register({',' meta: '+json.dumps(meta,ensure_ascii=False)+',',' formasi: [']
js+=['  '+json.dumps(f,ensure_ascii=False,separators=(',',':'))+',' for f in out]+[' ]','});','']
open('js/instansi/polri.js','w').write('\n'.join(js))
