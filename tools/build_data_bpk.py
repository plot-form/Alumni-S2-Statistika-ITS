# Ekstraksi Lampiran 2 Pengumuman Pengadaan CPNS BPK TA 2026 (No. 01/B/S.Peng/SETJEN/KPG.02.01/11/2026) -> js/instansi/bpk.js
# Lampiran 2 (hal. 13-31) memuat rincian penempatan per jabatan: Pemeriksa (hal. 13-18), JF selain Pemeriksa (hal. 19-23), Jabatan Pelaksana (hal. 24-31).
# Kualifikasi per jabatan diambil dari tabel utama (hal. 1-2) dan Lampiran 1. Total divalidasi: 920 umum + 12 Papua + 20 disabilitas = 952,
# dan jumlah per jabatan/regional terhadap Lampiran 1.
# Pakai: python3 tools/build_data_bpk.py <Formasi_BPK.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()
num = lambda s: int(s) if re.match(r'^\d+$', (s or '').strip()) else 0
JAL = {'Umum': 'umum', 'Putra/Putri Papua': 'papua', 'Penyandang Disabilitas': 'disabilitas'}

# ---- kualifikasi ----
PEM_COLS = [  # (indeks kolom tabel, daftar prodi)
    (3, ['S-1 AKUNTANSI', 'D-IV AKUNTANSI SEKTOR PUBLIK']),
    (5, ['S-1 HUKUM', 'S-1 ILMU HUKUM']),
    (6, ['S-1 ILMU EKONOMI', 'S-1 EKONOMI PEMBANGUNAN']),
    (7, ['S-1 TEKNIK LINGKUNGAN']), (8, ['S-1 MANAJEMEN']), (9, ['S-1 SISTEM INFORMASI']),
    (10, ['S-1 TEKNIK KOMPUTER']), (11, ['S-1 TEKNIK SIPIL']), (12, ['S-1 TEKNIK INDUSTRI'])]
AKT = ['S-1 AKUNTANSI', 'D-IV AKUNTANSI SEKTOR PUBLIK']; HUK = ['S-1 ILMU HUKUM', 'S-1 HUKUM']
KOM = ['S-1 JURNALISTIK', 'S-1 ILMU KOMUNIKASI', 'S-1 KOMUNIKASI']
Q = {  # jabatan (nama kanonik) -> prodi
    'JF Analis Hukum Ahli Pertama': HUK, 'JF Perancang Perundang-undangan Ahli Pertama': HUK,
    'JF Analis Kebijakan Ahli Pertama': ['S-1 ILMU KEBIJAKAN PUBLIK', 'S-1 ILMU SOSIAL POLITIK', 'S-1 ILMU PEMERINTAHAN', 'S-1 PEMERINTAHAN'],
    'JF Analis Kerja Sama Ahli Pertama': ['S-1 HUBUNGAN INTERNASIONAL', 'S-1 ILMU POLITIK', 'S-1 ILMU KOMUNIKASI'],
    'JF Analis Pengelola Keuangan APBN Ahli Pertama': AKT,
    'JF Pengelola Pengadaan Barang/Jasa Ahli Pertama': AKT + HUK,
    'JF Pranata Hubungan Masyarakat Ahli Pertama': KOM,
    'JF Pranata Komputer Ahli Pertama': ['S-1 SISTEM INFORMASI', 'S-1 TEKNIK KOMPUTER'],
    'JF Asesor SDM Aparatur Ahli Pertama': ['S-1 PSIKOLOGI'],
    'JF Pranata Keuangan APBN Terampil': ['D-III AKUNTANSI'],
    'JF Pranata Komputer Terampil': ['D-III TEKNIK KOMPUTER'],
    'Jabatan Pengolah Data dan Informasi': ['D-III AKUNTANSI', 'D-III AKUNTANSI SEKTOR PUBLIK', 'D-III MANAJEMEN', 'D-III ADMINISTRASI PUBLIK', 'D-III ADMINISTRASI BISNIS', 'D-III ADMINISTRASI NEGARA'],
    'Jabatan Pengelola Keprotokolan': ['D-III ILMU KOMUNIKASI', 'D-III KOMUNIKASI']}
def canon(j):
    j = sp(j)
    for k in Q:
        if re.sub(r'[\s]', '', k) == re.sub(r'[\s]', '', j): return k
    raise Exception('jabatan tak dikenal: ' + j)

REG = {'A': 'Regional Jawa', 'B': 'Regional Sumatera', 'C': 'Regional Kalimantan', 'D': 'Regional Sulawesi, Maluku, Papua, Bali, dan Nusa Tenggara'}
def rows_of(pi, minlen):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            if len(r) >= minlen: yield r

out = []   # (jabatan, regional, satker, kualifikasi, jalur->jml, hal)
def add(jab, reg, sat, quals, jalur, jml, hal):
    out.append(dict(jab=jab, reg=reg, sat=sat, q=quals, jalur=jalur, jml=jml, hal=hal))

# ---- Pemeriksa (hal. 13-18) ----
reg = pl = None
for pi in range(12, 18):
    for r in rows_of(pi, 13):
        c0, c1, c2 = (r[0] or '').strip(), sp(r[1]), (r[2] or '').strip()
        if c0 in REG: reg = REG[c0]; continue
        if re.match(r'^\d+$', c0): pl = c1; continue
        if c2 in JAL:
            for ci, quals in PEM_COLS:
                v = num(r[ci])
                if v: add('JF Pemeriksa Ahli Pertama', reg, pl, quals, JAL[c2], v, pi + 1)
# ---- JF selain Pemeriksa (hal. 19-23) ----
reg = pl = jab = None
for pi in range(18, 23):
    for r in rows_of(pi, 16):
        c0, c1, c2, c3 = (r[0] or '').strip(), sp(r[1]), sp(r[2]), (r[3] or '').strip()
        if c0 == 'No.' or (c0 == '' and c1 == '' and c2 == '' and c3 == ''): continue
        if c0 in REG: reg = REG[c0]; continue
        if re.match(r'^\d+$', c0): pl = c1
        if c2: jab = canon(c2)
        if c3 in JAL:
            v = sum(num(r[ci]) for ci in (4, 6, 7, 8, 9, 10, 11, 12, 13, 14))
            assert v == num(r[16]) or not (r[16] or '').strip(), (pi + 1, r)
            if v: add(jab, reg, pl, Q[jab], JAL[c3], v, pi + 1)
# ---- Jabatan Pelaksana (hal. 24-31) ----
reg = pl = jab = None
for pi in range(23, 31):
    for r in rows_of(pi, 9):
        c0, c1, c2, c3 = (r[0] or '').strip(), sp(r[1]), sp(r[2]), (r[3] or '').strip()
        if c0 == 'No.' or (c0 == '' and c1 == '' and c2 == '' and c3 == ''): continue
        if re.match(r'^[A-D]$', c0): reg = REG[c0]; continue
        if re.match(r'^\d+$', c0): pl = c1
        if c2: jab = canon(c2)
        if c3 in JAL:
            v = num(r[4]) + num(r[6])
            if v: add(jab, reg, pl, Q[jab], JAL[c3], v, pi + 1)

# ---- validasi ----
tot = collections.Counter()
for o in out: tot[o['jalur']] += o['jml']
print(dict(tot), sum(tot.values()))
assert tot == {'umum': 920, 'papua': 12, 'disabilitas': 20}, tot
byj = collections.Counter(); byr = collections.Counter()
for o in out: byj[o['jab']] += o['jml']; byr[(o['jab'] == 'JF Pemeriksa Ahli Pertama', o['reg'])] += o['jml']
EXPJ = {'JF Pemeriksa Ahli Pertama': 570, 'JF Analis Hukum Ahli Pertama': 9, 'JF Analis Kebijakan Ahli Pertama': 10, 'JF Analis Kerja Sama Ahli Pertama': 5,
        'JF Analis Pengelola Keuangan APBN Ahli Pertama': 9, 'JF Pengelola Pengadaan Barang/Jasa Ahli Pertama': 7, 'JF Perancang Perundang-undangan Ahli Pertama': 2,
        'JF Pranata Hubungan Masyarakat Ahli Pertama': 18, 'JF Pranata Komputer Ahli Pertama': 9, 'JF Asesor SDM Aparatur Ahli Pertama': 1,
        'JF Pranata Keuangan APBN Terampil': 6, 'JF Pranata Komputer Terampil': 5, 'Jabatan Pengolah Data dan Informasi': 299, 'Jabatan Pengelola Keprotokolan': 2}
for j, n in EXPJ.items(): assert byj[j] == n, (j, byj[j], n)
EXPR = {(True, REG['A']): 403, (True, REG['B']): 18, (True, REG['C']): 20, (True, REG['D']): 129}
for k, n in EXPR.items(): assert byr[k] == n, (k, byr[k], n)
print('validasi OK: 14 jabatan, 952 formasi (920 umum + 12 Papua + 20 disabilitas)')

# ---- bentuk data ----
def prov(s):
    if s == 'BPK Perwakilan Daerah Istimewa Yogyakarta': return 'Daerah Istimewa Yogyakarta'
    m = re.match(r'^BPK Perwakilan (?:Provinsi )?(.+)$', s)
    return m.group(1) if m else ''
# satu baris = satu penempatan x jabatan x kelompok kualifikasi; jalur umum/papua/disabilitas digabung dalam kuota yang sama
grp = collections.OrderedDict()
for o in out:
    k = (o['jab'], o['sat'], tuple(o['q']))
    g = grp.setdefault(k, dict(o, kuota={}, hals=set()))
    g['kuota'][o['jalur']] = g['kuota'].get(o['jalur'], 0) + o['jml']; g['hals'].add(o['hal'])
ORD = list(EXPJ)
items = sorted(grp.values(), key=lambda g: (ORD.index(g['jab']), list(REG.values()).index(g['reg']), 0))
formasi = []
for i, g in enumerate(items, 1):
    f = {'id': str(i), 'jabatan': g['jab'].upper(), 'jenis': 'Fungsional' if g['jab'].startswith('JF') else 'Pelaksana',
         'satker': g['sat'], 'unit': g['reg']}
    pv = prov(g['sat'])
    if pv: f['provinsi'] = pv
    f['kualifikasi'] = [{'p': q} for q in g['q']]
    f['kuota'] = g['kuota']; f['hal'] = min(g['hals'])
    formasi.append(f)
print(len(formasi), 'baris formasi')

meta = dict(id='bpk', nama='Badan Pemeriksa Keuangan', singkatan='BPK', tahun=2026, nomorPengumuman='01/B/S.Peng/SETJEN/KPG.02.01/11/2026', sumber='https://rekrutmen-asn.bpk.go.id',
  catatan='Data diekstrak dari Lampiran 2 Pengumuman Pengadaan CPNS BPK TA 2026 No. 01/B/S.Peng/SETJEN/KPG.02.01/11/2026 tanggal 27 November 2026 (14 jabatan, total 952 formasi: 920 umum + 12 Putra/Putri Papua + 20 penyandang disabilitas). Pendaftaran 27 November s.d. 21 Desember 2026 di sscasn.bkn.go.id; hanya boleh 1 jabatan di 1 instansi. Syarat umum: usia 18-35 tahun (berdasarkan tanggal lahir di ijazah), IPK minimal 3,00, prodi/PT terakreditasi saat lulus. Pelamar memilih regional (Sumatera, Jawa, Kalimantan, atau Sulawesi-Maluku-Papua-Bali-Nusa Tenggara); formasi Putra/Putri Papua hanya di regional Sulawesi, Maluku, Papua, Bali, dan Nusa Tenggara. CPNS di regional Kalimantan atau Sulawesi/Maluku/Papua/Bali/NTT wajib berkarier di regional itu minimal 8 tahun; ikatan wajib kerja 5 tahun. Formasi Pemeriksa Putra/Putri Papua hanya pada prodi Akuntansi. Formasi disabilitas hanya Jabatan Pelaksana Pengolah Data dan Informasi. Jabatan Analis Kerja Sama dan Pranata Humas mensyaratkan bahasa Inggris aktif lisan dan tulisan (Lampiran 3).')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - BPK TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/bpk.js', 'w').write('\n'.join(js))
print('ditulis js/instansi/bpk.js')
