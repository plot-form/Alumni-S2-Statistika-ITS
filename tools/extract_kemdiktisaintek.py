import pdfplumber, json, re, sys
PDF='/mnt/user-data/uploads/PENGUMUMAN_SELEKSI_PENERIMAAN_CPNS_KEMDIKTISAINTEK_TA_2026-_FINAL.pdf'
pdf=pdfplumber.open(PDF)
def clean(s): return re.sub(r'\s+',' ',(s or '').replace('\n',' ')).strip()
def num(s):
    s=clean(s); return int(s) if s.isdigit() else 0
rows=[]; cur=None
def flush():
    global cur
    if cur: rows.append(cur); cur=None
for pi in range(23,len(pdf.pages)):
    p=pdf.pages[pi]
    txt=(p.extract_text() or '')[:400].upper()
    for t in p.extract_tables():
        for r in t:
            if not r or all(c is None or c=='' for c in r): continue
            c0=clean(r[0])
            if c0 in ('NO.','1','') and (clean(r[1]) in ('JABATAN','2','') and c0!=''): continue
            if c0=='NO.' or (c0=='' and clean(r[1]) in ('','JABATAN') and clean(r[2]) in ('', 'KUALIFIKASI PENDIDIKAN')and not any(clean(x) for x in r[3:]) ): continue
            if c0=='' and clean(r[3] if len(r)>3 else '') in ('UMUM',): continue
            if len(r)==8:  # guru SMA lampiran I
                if not c0.isdigit(): continue
                flush()
                cur=dict(lamp='I',no=int(c0),jabatan=clean(r[1]),kualifikasi=[],syarat='',umum=num(r[3]),cumlaude=num(r[4]),disabilitas=num(r[5]),papua=0,total=num(r[6]),penempatan=clean(r[7]),page=pi+1)
            else:
                if c0.isdigit():
                    flush()
                    cur=dict(lamp='II',no=int(c0),jabatan=clean(r[1]),kualifikasi=[dict(p=clean(r[2]),s=clean(r[3]))] if clean(r[2]) else [],syarat='',umum=num(r[4]),cumlaude=num(r[5]),papua=num(r[6]),disabilitas=num(r[7]),total=num(r[8]),penempatan=clean(r[9]),page=pi+1)
                elif c0=='' and cur is not None:
                    if clean(r[2]): cur['kualifikasi'].append(dict(p=clean(r[2]),s=clean(r[3])))
                    elif clean(r[3]) and cur['kualifikasi']: cur['kualifikasi'][-1]['s']=(cur['kualifikasi'][-1]['s']+' '+clean(r[3])).strip()
                    if clean(r[1]): cur['jabatan']+=' '+clean(r[1])
                elif c0=='' and cur is None:
                    print('orphan',pi+1,r[:4],file=sys.stderr)
flush()
json.dump(rows,open('raw.json','w'),ensure_ascii=False)
print(len(rows), sum(r['total'] for r in rows))
from collections import Counter
print(Counter(r['lamp'] for r in rows))
print({l:sum(r['total'] for r in rows if r['lamp']==l) for l in 'I II'.split()})
