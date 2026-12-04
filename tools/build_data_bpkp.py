# Ekstraksi Lampiran I & II Pengumuman Seleksi CPNS BPKP TA 2026 (No. KP.00.01/PENG-2/SU/02/2026) -> js/instansi/bpkp.js
# Lampiran I (hal. 7-12) memuat kualifikasi per jabatan; Lampiran II (hal. 13-47) memuat 554 baris penempatan.
# Total divalidasi terhadap 2.007 (dan jumlah per jabatan terhadap Lampiran I).
# Pakai: python3 tools/build_data_bpkp.py <Formasi_BPKP.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()

# ---- Lampiran I: kualifikasi + jumlah formasi per jabatan ----
JAB_FIX = {'Auditor Ahli Pertama (Rumpun Akuntansi)': 'Auditor Ahli Pertama - Rumpun Akuntansi',
           'Auditor Ahli Pertama (Rumpun Manajemen)': 'Auditor Ahli Pertama - Rumpun Manajemen',
           'Auditor Ahli Pertama (Rumpun Teknologi Informasi)': 'Auditor Ahli Pertama - Rumpun Teknologi Informasi',
           'Auditor Ahli Pertama (Rumpun Teknik Sipil)': 'Auditor Ahli Pertama - Rumpun Teknik Sipil'}
def canon(j):  # samakan penulisan jabatan Lampiran I dan II
    j = sp(j)
    j = JAB_FIX.get(j, j)
    j = re.sub(r'^(Penelaah Teknis Kebijakan|Pengolah Data dan Informasi) \((.+)\)$', r'\1 - \2', j)
    j = j.replace('Pendidikan dan Pelatihan', 'Diklat')  # Lampiran II menulis lengkap, Lampiran I 'Diklat'
    return j
Q, JML, DESK, GAJI = {}, {}, {}, {}
cur = None
for pg in pdf.pages[6:12]:
    for t in pg.extract_tables():
        for r in t:
            c1 = sp(r[1]) if len(r) > 1 else ''
            if c1.startswith('Kualifikasi Pendidikan:'):
                assert cur, 'kualifikasi tanpa jabatan'
                items = [x.strip() for x in c1.split(':', 1)[1].split(';') if x.strip()]
                Q[cur] = [re.sub(r'\s+', ' ', x) for x in items]
            elif c1 and c1 != 'Jabatan':
                m = re.match(r'^(.*?)\s*(\d[\d.]*) formasi$', c1)
                if not m: continue
                cur = canon(m.group(1)); JML[cur] = int(m.group(2).replace('.', ''))
                DESK[cur] = sp(r[2]); GAJI[cur] = sp(r[3]) if len(r) > 3 else ''
assert len(Q) == len(JML) == 21, (len(Q), len(JML))
print('Lampiran I:', sum(JML.values()), 'formasi pada', len(JML), 'jabatan')

# ---- Lampiran II: penempatan ----
rows = []
for pi in range(12, 47):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            if not r or not re.match(r'^\d+$', (r[0] or '').strip()): continue
            rows.append(dict(no=int(r[0]), jab=canon(r[1]), jalur='disabilitas' if 'Disabilitas' in r[2] else 'umum', unit=sp(r[3]), jml=int(r[4]), hal=pi + 1))
assert [x['no'] for x in rows] == list(range(1, 555)), 'nomor tidak lengkap/berurutan'
tot = sum(x['jml'] for x in rows)
byj = collections.Counter()
for x in rows: byj[x['jab']] += x['jml']
for j in JML: assert byj[j] == JML[j], (j, byj[j], JML[j])
assert tot == 2007, tot
print('Lampiran II:', len(rows), 'baris, total', tot, '(cocok dengan Lampiran I per jabatan)')

# ---- bentuk data ----
FIXU = {'Perwakilan BPKP Aceh': 'Perwakilan BPKP Aceh'}
def prov(u):
    m = re.match(r'^Perwakilan BPKP (?:Provinsi )?(.+)$', u)
    return m.group(1) if m else ''
UP = lambda s: s.upper()
formasi = []
for x in rows:
    j = x['jab']; u = x['unit']; pv = prov(u)
    f = {'id': str(x['no']), 'jabatan': UP(j), 'jenis': 'Fungsional' if re.search(r'Ahli (Pertama|Muda)|Konselor', j) else 'Pelaksana',
         'satker': u, 'unit': ''}
    if pv: f['provinsi'] = pv
    f['kualifikasi'] = [{'p': UP(q)} for q in Q[j]]
    f['kuota'] = {x['jalur']: x['jml']}
    f['hal'] = x['hal']
    formasi.append(f)
cj = collections.Counter(f['jabatan'] for f in formasi); print(len(cj), 'jabatan:', dict(cj))
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1)\b', q['p'])}); print('kualifikasi tanpa jenjang:', bad)

meta = dict(id='bpkp', nama='Badan Pengawasan Keuangan dan Pembangunan', singkatan='BPKP', tahun=2026,
  nomorPengumuman='KP.00.01/PENG-2/SU/02/2026', sumber='https://rekrutmen.bpkp.go.id',
  catatan='Data diekstrak dari Lampiran I & II Pengumuman Pengadaan PNS BPKP TA 2026 No. KP.00.01/PENG-2/SU/02/2026 tanggal 27 November 2026 (554 baris penempatan, 21 jabatan/sub-jabatan, total 2.007 formasi; 1.966 umum + 41 penyandang disabilitas). Pendaftaran 27 November s.d. 21 Desember 2026 melalui sscasn.bkn.go.id. Syarat umum: usia 18-35 tahun, IPK minimal 3,00, prodi terakreditasi BAN-PT. Ikatan dinas 5 tahun. Kualifikasi prodi sama untuk semua penempatan satu jabatan. Pranata Humas Ahli Pertama, Konselor SDM, dan beberapa jabatan lain memiliki penempatan disabilitas terpisah.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS — BPKP TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/bpkp.js', 'w').write('\n'.join(js))
print('ditulis js/instansi/bpkp.js', sum(f['kuota'].get('umum', 0) for f in formasi), 'umum +', sum(f['kuota'].get('disabilitas', 0) for f in formasi), 'disabilitas')
