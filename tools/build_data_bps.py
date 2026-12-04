# Ekstraksi Lampiran 1 Pengumuman BPS No. B-2/02000/KP.100/2026 (formasi CPNS BPS TA 2026) -> js/instansi/bps.js
# Input: hasil konversi PDF ke teks (kolom tabel tercampur antar baris/halaman, jadi dirapikan di sini).
# Pakai: python3 tools/build_data_bps.py <lampiran.pdf.txt>   (dijalankan dari root proyek)
import re, sys, json, difflib, collections
SRC = sys.argv[1]
t = open(SRC, encoding='utf-8', errors='replace').read().replace('\r', '').replace('\x08', ' ').replace('\x02', ' ')
H = r'\(1\) \(2\) \(3\) \(4\) \(5\) \(6\) \(7\) \(8\) \(9\)'
t = re.sub(r'^-\d+-\s*$', '', t, flags=re.M)  # nomor halaman
t = re.sub(r'Lampiran 1 Pengumuman\s*Nomor : B-2/02000/KP\.100/2026\s*Tanggal : 29 November 2026\s*RINCIAN ALOKASI.*?' + H, '', t, flags=re.S)
t = re.sub(r'NO JABATAN KUALIFIKASI.*?' + H, '', t, flags=re.S)  # header tabel berulang
t = re.sub(r'JUMLAH SELURUHNYA 6\.610 148 527 7\.285', '', t)
flat = re.sub(r'\s+', ' ', t).strip()

# 1) pecah per nomor urut (1..799, berurutan)
pos, i, n = [], 0, 1
while True:
    m = re.compile(r'(?:^| )%d (?=Pranata|Statistisi)' % n).search(flat, i)
    if not m: break
    pos.append(m.start()); i = m.end(); n += 1
N = len(pos)
chunks = [flat[pos[k]:pos[k + 1]] if k + 1 < N else flat[pos[k]:] for k in range(N)]
rows = []
for c in chunks:
    m = re.match(r'\s*(\d+) (Pranata Komputer|Statistisi)\s*(.*)$', c, re.S)
    rows.append((int(m.group(1)), m.group(2), m.group(3)))

# 2) kualifikasi sama untuk semua baris satu jabatan; teksnya terselip di antara kolom lain, jadi
#    ambil dari baris acuan (baris 1 & 284) lalu selisih (diff kata) = lokasi + kuota + unit.
def refq(no):
    b = dict((r[0], r[2]) for r in rows)[no]
    b = re.sub(r'^Ahli Pertama ', '', b)
    return re.sub(r' (Pusat|\w[\w ]*?) (\d+|-) (-|\d+) (-|\d+) (\d+) Badan Pusat Statistik \|.*$', '', b) + ' Teknik Sipil'
Q = {'Pranata Komputer': refq(1), 'Statistisi': refq(284)}
QR = re.compile(r'(\d+|-) (-|\d+) (-|\d+) (\d+)(?= |$)')
FIX = {'Penyelenggara an': 'Penyelenggaraan', 'Ketenagakerjaa n': 'Ketenagakerjaan', 'D I Yogyakarta': 'DI Yogyakarta'}

def quals(q):
    out = []
    for it in q.split(' / '):
        it = re.sub(r'^D[- ]?IV\b', 'D-IV', it.strip()); it = re.sub(r'^S[- ]?1\b', 'S-1', it)
        it = it.upper()
        if it and it not in out: out.append(it)
    return out
QUAL = {j: [{'p': p} for p in quals(q)] for j, q in Q.items()}
JAB = {'Pranata Komputer': 'PRANATA KOMPUTER AHLI PERTAMA', 'Statistisi': 'STATISTISI AHLI PERTAMA'}

formasi, T = [], [0, 0, 0, 0]
for no, j, b in rows:
    qt, bt = Q[j].split(), b.split()
    ex = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, qt, bt, autojunk=False).get_opcodes():
        if tag in ('insert', 'replace'): ex += bt[j1:j2]
    s = re.sub(r'\s+', ' ', re.sub(r'Ahli Pertama', '', ' '.join(ex))).strip()
    ms = list(QR.finditer(s)); assert len(ms) == 1, (no, s)
    q = ms[0]; nums = [0 if x == '-' else int(x) for x in q.groups()]
    assert sum(nums[:3]) == nums[3], no
    unit = s[q.end():]
    unit = re.sub(r'\bIV\b', '', unit); unit = re.sub(r' \d+$', '', unit); unit = re.sub(r'\s+', ' ', unit).strip()
    for a, z in FIX.items(): unit = unit.replace(a, z)
    unit = re.sub(r'^Sulawesi Tengah \| ', '', unit)
    assert unit.startswith('Badan Pusat Statistik | '), (no, unit)
    parts = [p.strip() for p in unit.split('|')][1:]
    if parts[0].startswith('BPS Provinsi'):
        prov = parts[0].replace('BPS Provinsi ', ''); satker = parts[1] if len(parts) > 1 else parts[0]; u = ''
    else:  # kantor pusat
        prov = ''; satker = 'BPS Pusat - ' + parts[0]; u = parts[1] if len(parts) > 1 else ''
    k = {a: v for a, v in zip(('umum', 'disabilitas', 'papua'), nums[:3]) if v}
    f = {'id': str(no), 'jabatan': JAB[j], 'jenis': 'Fungsional', 'satker': satker, 'unit': u}
    if prov: f['provinsi'] = prov
    f['kualifikasi'] = QUAL[j]; f['kuota'] = k
    formasi.append(f)
    for x in range(4): T[x] += nums[x]
print('baris', len(formasi), 'total', T, '(target 6610/148/527/7285)')
assert T == [6610, 148, 527, 7285] and len(formasi) == 799
print(collections.Counter(f['jabatan'] for f in formasi))
meta = dict(id='bps', nama='Badan Pusat Statistik', singkatan='BPS', tahun=2026, nomorPengumuman='B-2/02000/KP.100/2026',
  sumber='https://casn.bps.go.id',
  catatan='Data diekstrak dari Lampiran 1 Pengumuman Seleksi CPNS BPS TA 2026 No. B-2/02000/KP.100/2026 tanggal 29 November 2026 (799 formasi: Pranata Komputer Ahli Pertama dan Statistisi Ahli Pertama; 6.610 umum, 148 disabilitas, 527 Putra/Putri Papua). Penempatan: kantor pusat (satker + unit) atau BPS kabupaten/kota (satker + provinsi). Kualifikasi prodi sama untuk semua formasi satu jabatan.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - BPS TA 2026',
 ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
 ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/bps.js', 'w').write('\n'.join(js))
