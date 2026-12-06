# Ekstraksi Pengumuman Seleksi CPNS Badan Gizi Nasional TA 2026 (No. 001/PANSELNAS.BGN/XI/2026) -> js/instansi/bgn.js
# Sumber: hal. 1-7 (rekap per jabatan), hal. 8-10 (rincian cum laude & disabilitas), hal. 21-167 (Lampiran: 509 baris penempatan).
# Total divalidasi terhadap 1.618 (1.563 umum + 33 disabilitas + 6 Papua + 16 cum laude) dan per jabatan terhadap rekap hal. 1-7.
# Pakai: python3 tools/build_data_bgn.py <BGN.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()
def fix(s):  # sambung kembali kata yang terpotong di akhir baris ("S- 1", "D- IV", "Perundang- Undangan")
    s = re.sub(r'\b(S|D)- (\d|III|IV)\b', r'\1-\2', s)
    return re.sub(r'(\w)- (\w)', r'\1-\2', s) if False else s.replace('Perundang- Undangan', 'Perundang-Undangan')

# ---- Lampiran: 509 baris penempatan ----
R = []
for pi in range(20, 167):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            c = [sp(x) for x in r]
            if c and re.match(r'^\d+$', c[0]):
                R.append(dict(no=int(c[0]), jab=fix(c[3]), kual=fix(c[6]), unit=c[9], jml=int(c[12].replace('.', '')), hal=pi + 1))
assert [r['no'] for r in R] == list(range(1, 510)), 'nomor tidak lengkap/berurutan'
assert sum(r['jml'] for r in R) == 1618

# ---- Rekap per jabatan (hal. 1-7), dipakai untuk validasi ----
REK = {'Analis Hukum Ahli Pertama': 7, 'Analis Kebijakan Ahli Pertama': 50, 'Analis Kerja Sama Ahli Pertama': 2,
       'Analis Pengembangan Kompetensi ASN Ahli Pertama': 7, 'Analis Sumber Daya Manusia Aparatur Ahli Pertama': 37,
       'Auditor Ahli Pertama': 72, 'Manggala Informatika Ahli Pertama': 3, 'Penelaah Teknis Kebijakan': 1329,
       'Pengelola Pengadaan Barang/Jasa Ahli Pertama': 5, 'Perancang Peraturan Perundang-Undangan Ahli Pertama': 10,
       'Perencana Ahli Pertama': 60, 'Pranata Komputer Ahli Pertama': 26, 'Pustakawan Ahli Pertama': 1,
       'Sandiman Ahli Pertama': 1, 'Statistisi Ahli Pertama': 8}
REK['Sandiman Ahli Pertama'] = 1
byj = collections.Counter()
for r in R: byj[r['jab']] += r['jml']
assert dict(byj) == REK, {j: (byj.get(j), REK.get(j)) for j in set(byj) | set(REK) if byj.get(j) != REK.get(j)}

# ---- Rincian kebutuhan khusus (hal. 8-10); di sini urutan unit "Unit - Induk", di Lampiran "Induk - Unit" ----
CL, DS = [], []
for pi in (7, 8, 9):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            c = [x for x in (sp(x) for x in r) if x]
            if len(c) >= 4 and c[0].isdigit():
                (CL if (pi == 7 and len(CL) < 10) else DS).append((fix(c[1]), c[2], int(c[3])))
assert (len(CL), sum(x[2] for x in CL), len(DS), sum(x[2] for x in DS)) == (10, 16, 26, 33)
rev = lambda u: ' – '.join(reversed(u.split(' – '))) if u.count(' – ') == 1 else u
idx = collections.defaultdict(list)
for r in R: idx[(r['jab'], r['unit'])].append(r)

kuota = {r['no']: {'umum': r['jml']} for r in R}
def carve(jalur, j, u, n):
    m = idx.get((j, rev(u)), [])
    if not m and j == 'Penelaah Teknis Kebijakan':      # unit tingkat eselon II -> baris subunit di Lampiran
        m = [r for r in R if r['jab'] == j and r['unit'].startswith(rev(u) + ' – ')]
    return m
def potong(rows, n, ket):   # kebutuhan khusus tak terperinci: kurangi kuota umum baris terkait (1 per formasi, baris pertama berkuota >= 3) supaya tidak terhitung dua kali
    pilih = [r for r in rows if kuota[r['no']].get('umum', 0) >= 3][:n]
    assert len(pilih) == n, (ket, len(pilih), n)
    for r in pilih: kuota[r['no']]['umum'] -= 1
AMBIGU = []   # kebutuhan khusus yang tidak dapat dikaitkan ke satu baris Lampiran
for jalur, L in (('cumlaude', CL), ('disabilitas', DS)):
    for j, u, n in L:
        m = carve(jalur, j, u, n)
        if len(m) == 1 and m[0]['jml'] >= n:
            k = kuota[m[0]['no']]; k['umum'] -= n; k[jalur] = n
            if k['umum'] == 0: del k['umum']
        else:
            AMBIGU.append((jalur, j, u, n, [r['no'] for r in m]))
print('tidak terkait satu baris:', AMBIGU)

# Papua: 6 formasi di KPPG Kelas I wilayah Papua (hal. 8), tidak dirinci per unit -> satu entri gabungan
PAP = [r for r in R if re.match(r'^KPPG Kelas I Papua', r['unit'])]
print('baris KPPG Kelas I Papua:', len(PAP), 'alokasi', sum(r['jml'] for r in PAP))
potong(PAP, 6, 'Papua')

def jenjang_ok(k): return re.match(r'^(D-III|D-IV|S-1)\b', k)
def kual(s): return [{'p': x.strip()} for x in s.split(' | ') if x.strip()]
def jenis(j): return 'Fungsional' if 'Ahli' in j else 'Pelaksana'
UP = lambda s: s.upper()

formasi = []
for r in R:
    parts = r['unit'].split(' – ')
    f = {'id': str(r['no']), 'jabatan': UP(r['jab']), 'jenis': jenis(r['jab']), 'satker': parts[0], 'unit': ' – '.join(parts[1:]),
         'kualifikasi': kual(r['kual']), 'kuota': kuota[r['no']], 'hal': r['hal']}
    prov = re.match(r'^KPPG Kelas (?:I|II) (.+?) –', r['unit'])
    formasi.append(f)

# entri tambahan untuk kebutuhan khusus yang tidak terperinci per baris Lampiran
for jalur, j, u, n, nos in AMBIGU:
    rows = [r for r in R if r['no'] in nos] or [r for r in R if r['jab'] == j and r['unit'].startswith(rev(u))]
    potong(rows, n, u)
    ks = {r['kual'] for r in rows}
    formasi.append({'id': 'D' + str(len(formasi) + 1), 'jabatan': UP(j), 'jenis': jenis(j), 'satker': rev(u).split(' – ')[0],
        'unit': ' – '.join(rev(u).split(' – ')[1:]) + ' (kebutuhan khusus ' + jalur + ' tingkat eselon II; tidak dirinci per subbagian)',
        'kualifikasi': kual(sorted(ks)[0]), 'kuota': {jalur: n}, 'hal': 8 + (1 if jalur == 'disabilitas' else 0)})
ks = []
for r in PAP:
    for q in kual(r['kual']):
        if q not in ks: ks.append(q)
formasi.append({'id': 'PAPUA', 'jabatan': 'PENELAAH TEKNIS KEBIJAKAN', 'jenis': 'Pelaksana', 'satker': 'KPPG Kelas I wilayah Papua',
    'unit': 'Papua, Papua Barat, Papua Barat Daya, Papua Selatan, Papua Tengah, Papua Pegunungan (6 formasi Putra/Putri Papua; pembagian per KPPG tidak dirinci di pengumuman)',
    'kualifikasi': ks, 'kuota': {'papua': 6}, 'hal': 8})

tot = collections.Counter()
for f in formasi:
    for j, n in f['kuota'].items(): tot[j] += n
print(dict(tot))
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not jenjang_ok(q['p'])}); print('kualifikasi tanpa jenjang:', bad)
assert tot['cumlaude'] == 16 and tot['disabilitas'] == 33 and tot['papua'] == 6 and tot['umum'] == 1563 and sum(tot.values()) == 1618

meta = dict(id='bgn', nama='Badan Gizi Nasional', singkatan='BGN', tahun=2026, nomorPengumuman='001/PANSELNAS.BGN/XI/2026',
  sumber='https://sscasn.bkn.go.id',
  catatan='Data diekstrak dari Pengumuman Panselnas BGN No. 001/PANSELNAS.BGN/XI/2026 (Lampiran: 509 baris penempatan, 15 jabatan, total 1.618 formasi: 1.563 umum, 33 penyandang disabilitas, 6 Putra/Putri Papua, 16 cum laude). Cum laude hanya untuk Auditor, Analis Kebijakan, dan Analis Hukum Ahli Pertama; disabilitas pada unit setingkat eselon II kantor pusat; kebutuhan khusus Papua di KPPG Kelas I wilayah Papua. Kuota cum laude/disabilitas dipisah dari kuota umum pada baris Lampiran yang sama bila unitnya cocok satu-satu. Disabilitas Biro Umum dan Keuangan (3) tidak dirinci per subbagian, dan Papua (6) tidak dirinci per KPPG, sehingga keduanya dibuat sebagai entri tersendiri; kuota umum pada baris terkait dikurangi 1 per formasi (Biro Umum: 3 baris Penelaah Teknis pertama; Papua: 6 baris KPPG Kelas I Papua pertama yang berkuota 3) agar total tetap 1.618 dan tidak terhitung dua kali; pembagian per baris ini pendekatan karena pengumuman tidak merincinya. Syarat umum: WNI usia 18-35 tahun, IPK minimal 3,00 (2,75 untuk disabilitas/Papua), prodi terakreditasi minimal B/Baik Sekali; cum laude wajib kampus & prodi terakreditasi A/Unggul. Ikatan dinas 5 tahun. Pendaftaran melalui sscasn.bkn.go.id; SKD dijadwalkan Februari 2027.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - Badan Gizi Nasional TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/bgn.js', 'w').write('\n'.join(js))
print('ditulis js/instansi/bgn.js:', len(formasi), 'formasi')
