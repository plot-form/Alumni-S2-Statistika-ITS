import pdfplumber, json, re, sys
PDF='/mnt/user-data/uploads/Lampiran_II_Pengumuman_CPNS_Tahun_Anggaran_2026_261130_154151.pdf'
pdf=pdfplumber.open(PDF)
cl=lambda s: re.sub(r'\s+',' ',(s or '')).strip()
num=lambda s: int(cl(s).replace('.','')) if cl(s).replace('.','').isdigit() else 0
rows=[];orph=0
for pi,p in enumerate(pdf.pages):
    for t in p.extract_tables():
        for r in t:
            if not r or len(r)<7: continue
            c0=cl(r[0])
            if c0=='NO' or not c0.isdigit():
                if c0 not in('NO','') and not c0.upper().startswith('TOTAL'): print('skip',pi+1,r[:3],file=sys.stderr)
                if c0=='' and rows and any(cl(x) for x in r):
                    orph+=1; print('continuation',pi+1,r,file=sys.stderr)
                continue
            rows.append(dict(no=int(c0),jabatan=cl(r[1]),umum=num(r[2]),disabilitas=num(r[3]),papua=num(r[4]),
                penempatan=cl(r[5]),kual=cl(r[6]),hal=pi+1))
json.dump(rows,open('raw_kemenag.json','w'),ensure_ascii=False)
print(len(rows),'rows; umum',sum(r['umum'] for r in rows),'disab',sum(r['disabilitas'] for r in rows),'papua',sum(r['papua'] for r in rows),'continuations',orph)
nos=[r['no'] for r in rows]; print('max no',max(nos),'unique',len(set(nos)),'missing',sorted(set(range(1,max(nos)+1))-set(nos))[:20])
