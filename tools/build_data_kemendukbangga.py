# Ekstraksi Pengumuman CPNS Kemendukbangga/BKKBN TA 2026 (No. 7608/KP.02.02/B4/2026) -> js/instansi/kemendukbangga.js
# Sumber: hal. 13-16 (Lampiran II: rincian kuota per lokasi & jabatan), hal. 17-44 (Lampiran I: kualifikasi pendidikan per lokasi & jabatan).
# Total divalidasi terhadap 1.049 (966 umum + 21 disabilitas + 52 cum laude + 10 Papua) dan terhadap baris Total di PDF.
# Pakai: python3 tools/build_data_kemendukbangga.py <KEMENDUKBANGGA.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()
def fix(s):   # sambung kata yang terpotong di akhir baris: "S- 1", "D -IV"
    return re.sub(r'\b([SD]) ?- ?(1|2|3|III|IV)\b', r'\1-\2', s).strip()
num = lambda x: 0 if sp(x) in ('-', '') else int(sp(x))

# ---- Lampiran II (hal. 13-16): No | Lokasi | Jabatan | Umum | Disabilitas | Cum Laude | Papua | Total ----
R = []; no = None; lok = ''
for pi in range(12, 16):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            c = [sp(x) for x in r]
            if c[0] == 'No' or c[3] == 'Umum' or c[3] == 'Formasi': continue
            if c[2] == '' and c[0] == '' and 'Total' in ' '.join(c): continue
            if 'Total' in c[:3] or (c[0] == '' and c[1] == '' and c[2] == '' ): 
                continue
            if c[0]: no = int(c[0]); lok = c[1]
            elif c[1]: lok = c[1]
            u, ds, cl, pp, jm = (num(x) for x in c[3:8])
            assert u + ds + cl + pp == jm, ('jumlah baris tidak cocok', pi + 1, c)
            R.append(dict(no=no, lok=lok, jab=c[2], kuota=dict(umum=u, disabilitas=ds, cumlaude=cl, papua=pp), jml=jm, hal=pi + 1))
tot = collections.Counter()
for r in R:
    for k, v in r['kuota'].items(): tot[k] += v
print('baris penempatan:', len(R), dict(tot))
assert (tot['umum'], tot['disabilitas'], tot['cumlaude'], tot['papua']) == (966, 21, 52, 10) and sum(r['jml'] for r in R) == 1049
assert sorted({r['no'] for r in R}) == list(range(1, 36))

# ---- Lampiran I (hal. 17-44): No | Lokasi | Jabatan | Nama Pendidikan ----
Q = collections.OrderedDict(); cno = None; cjab = None; clok = ''
for pi in range(16, 44):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            c = [sp(x) for x in r]
            if len(c) < 4 or c[0] == 'No' or 'Lampiran' in ' '.join(c): continue
            if c[0]: cno = int(c[0])
            if c[1]: clok = c[1]
            if c[2]: cjab = c[2]; Q.setdefault((cno, cjab), [[], pi + 1]); Q[(cno, cjab)][0].append(c[3])
            elif c[3]: Q[(cno, cjab)][0].append(c[3])         # sambungan kualifikasi lintas halaman
KQ = {k: fix(' '.join(v[0])) for k, v in Q.items()}
missing = [(r['no'], r['jab']) for r in R if (r['no'], r['jab']) not in KQ]
extra = [k for k in KQ if k not in {(r['no'], r['jab']) for r in R}]
print('tanpa kualifikasi:', missing); print('kualifikasi tanpa formasi:', extra)
assert not missing and not extra

def prov(lok):
    m = re.search(r'Provinsi (.+)$', lok)
    if m: return m.group(1)
    return {'Ambarawa': 'Jawa Tengah', 'Banyumas': 'Jawa Tengah', 'Bogor': 'Jawa Barat', 'Garut': 'Jawa Barat', 'Jember': 'Jawa Timur', 'Pati': 'Jawa Tengah'}.get(lok.split()[-1], 'DKI Jakarta' if lok == 'Pusat' else '')
def satker(lok):
    if lok == 'Pusat': return 'Pusat', ''
    m = re.match(r'Perwakilan Badan Kependudukan dan Keluarga Berencana Nasional (Provinsi .+)$', lok)
    if m: return 'Perwakilan BKKBN ' + m.group(1), ''
    m = re.match(r'Unit Pelaksana Teknis (Balai Pendidikan, dan Pelatihan Kependudukan, dan Keluarga Berencana) (.+)$', lok)
    if m: return 'Unit Pelaksana Teknis', 'Balai Pendidikan dan Pelatihan Kependudukan dan Keluarga Berencana ' + m.group(2)
    raise ValueError(lok)
def jenis(j): return 'Fungsional' if re.search(r'Ahli|Terampil', j) else 'Pelaksana'
def kual(s): return [{'p': x.strip()} for x in s.split(' | ') if x.strip()]

formasi = []
for i, r in enumerate(R, 1):
    sat, unit = satker(r['lok'])
    ks = kual(KQ[(r['no'], r['jab'])])
    assert ks, r
    formasi.append({'id': str(i), 'jabatan': r['jab'].upper(), 'jenis': jenis(r['jab']), 'satker': sat, 'unit': unit, 'provinsi': prov(r['lok']),
        'kualifikasi': ks, 'kuota': {k: v for k, v in r['kuota'].items() if v}, 'hal': r['hal']})
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1|S-2|S-3|PROFESI)\b', q['p'])})
print('kualifikasi tanpa jenjang:', bad)
print('jabatan:', len({f['jabatan'] for f in formasi}), '| provinsi kosong:', [f['id'] for f in formasi if not f['provinsi']])

meta = dict(id='kemendukbangga', nama='Kementerian Kependudukan dan Pembangunan Keluarga/BKKBN', singkatan='KEMENDUKBANGGA', tahun=2026,
  nomorPengumuman='7608/KP.02.02/B4/2026', sumber='https://sscasn.bkn.go.id',
  catatan='Data diekstrak dari Pengumuman Kemendukbangga/BKKBN No. 7608/KP.02.02/B4/2026 tanggal 28 November 2026 (Lampiran II rincian formasi & Lampiran I kualifikasi pendidikan: 35 lokasi, total 1.049 formasi = 966 umum + 21 penyandang disabilitas + 52 cum laude + 10 Putra/Putri Papua; 938 formasi JF Penyuluh KB/PLKB dan 111 formasi non-PKB/PLKB & pelaksana). Syarat umum: WNI usia 18-35 tahun, IPK minimal 3,00 (Papua 2,75), cum laude minimal IPK 3,51 dari kampus & prodi akreditasi A/Unggul, TOEFL ITP/prediction minimal 450 atau IELTS minimal 5.0 (2 tahun terakhir; dikecualikan untuk Papua). Pelamar hanya boleh melamar 1 instansi dan 1 jabatan. Pendaftaran 27 November - 21 Desember 2026 melalui sscasn.bkn.go.id; SKD 2-21 Februari 2027, bobot SKD 40% dan SKB 60%; nilai SKD TA 2024 dapat dipakai. Pelamar disabilitas boleh juga melamar kebutuhan umum/khusus lain.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - Kemendukbangga/BKKBN TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kemendukbangga.js', 'w', encoding='utf-8').write('\n'.join(js))
print('ditulis js/instansi/kemendukbangga.js:', len(formasi), 'formasi')
