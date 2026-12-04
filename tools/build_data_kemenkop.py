# Ekstraksi Pengumuman CPNS Kementerian Koperasi TA 2026 (No. 12/Pum/SM.KOP/2026) -> js/instansi/kemenkop.js
# Sumber: hal. 2-3 (Tabel 1, rekap per jabatan), hal. 9-53 (Lampiran I: rincian penempatan, kualifikasi, jenis kebutuhan).
# Total divalidasi terhadap 986 (936 umum + 10 lulusan terbaik + 20 disabilitas + 20 Papua) dan per jabatan terhadap Tabel 1.
# Pakai: python3 tools/build_data_kemenkop.py <KEMENKOP.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()
def fix(s):   # sambung kata yang terpotong di akhir baris: "S- 1", "D -IV", "Perundang- undangan"
    s = re.sub(r'\b([SD]) ?- ?(1|2|3|III|IV)\b', r'\1-\2', s)
    s = re.sub(r'Perundang- ?[Uu]ndangan', 'Perundang-undangan', s)
    return s.strip().rstrip(';').strip()

# ---- Tabel 1 (hal. 2-3): nama resmi jabatan, jenjang, jumlah ----
T1 = [('Pengawas Koperasi', 'Ahli Pertama', 586), ('Pengolah Data dan Informasi', 'Pelaksana', 50), ('Analis Kebijakan', 'Ahli Pertama', 48),
 ('Arsiparis', 'Terampil', 48), ('Penelaah Teknis Kebijakan', 'Pelaksana', 41), ('Pranata Komputer', 'Ahli Pertama', 30),
 ('Pengembang Kewirausahaan', 'Ahli Pertama', 26), ('Arsiparis', 'Ahli Pertama', 18), ('Statistisi', 'Ahli Pertama', 15),
 ('Penata Laksana Barang', 'Terampil', 13), ('Pranata Komputer', 'Terampil', 13), ('Analis Anggaran', 'Ahli Pertama', 12),
 ('Analis Hukum', 'Ahli Pertama', 11), ('Analis Sumber Daya Manusia Aparatur', 'Ahli Pertama', 9), ('Auditor', 'Ahli Pertama', 9),
 ('Penyuluh Hukum', 'Ahli Pertama', 9), ('Perencana', 'Ahli Pertama', 8), ('Penata Keprotokolan', 'Pelaksana', 5),
 ('Perancang Peraturan Perundang-undangan', 'Ahli Pertama', 5), ('Pranata Keuangan APBN', 'Terampil', 4),
 ('Pranata Sumber Daya Manusia Aparatur', 'Terampil', 4), ('Analis Pengelolaan Keuangan APBN', 'Ahli Pertama', 3),
 ('Dokter', 'Ahli Pertama', 2), ('Dokter Gigi', 'Ahli Pertama', 2), ('Asesor Sumber Daya Manusia Aparatur', 'Ahli Pertama', 2),
 ('Auditor', 'Terampil', 2), ('Penerjemah Bahasa Inggris', 'Ahli Pertama', 2), ('Pengelola Pengadaan Barang/Jasa', 'Ahli Pertama', 2),
 ('Pranata Hubungan Masyarakat', 'Ahli Pertama', 2), ('Pranata Hubungan Masyarakat', 'Terampil', 2), ('Apoteker', 'Ahli Pertama', 1),
 ('Terapis Gigi dan Mulut', 'Ahli Pertama', 1), ('Terapis Gigi dan Mulut', 'Terampil', 1)]
assert len(T1) == 33 and sum(t[2] for t in T1) == 986

# ---- Lampiran I: urutan jabatan di Lampiran (nomor 1-33), dipetakan ke Tabel 1 ----
LAMP = [('Analis Anggaran', 'Ahli Pertama'), ('Analis Hukum', 'Ahli Pertama'), ('Analis Kebijakan', 'Ahli Pertama'),
 ('Analis Pengelolaan Keuangan APBN', 'Ahli Pertama'), ('Analis Sumber Daya Manusia Aparatur', 'Ahli Pertama'), ('Apoteker', 'Ahli Pertama'),
 ('Arsiparis', 'Ahli Pertama'), ('Arsiparis', 'Terampil'), ('Asesor Sumber Daya Manusia Aparatur', 'Ahli Pertama'), ('Auditor', 'Ahli Pertama'),
 ('Auditor', 'Terampil'), ('Dokter', 'Ahli Pertama'), ('Dokter Gigi', 'Ahli Pertama'), ('Penata Keprotokolan', 'Pelaksana'),
 ('Penata Laksana Barang', 'Terampil'), ('Penelaah Teknis Kebijakan', 'Pelaksana'), ('Penerjemah Bahasa Inggris', 'Ahli Pertama'),
 ('Pengawas Koperasi', 'Ahli Pertama'), ('Pengelola Pengadaan Barang/Jasa', 'Ahli Pertama'), ('Pengembang Kewirausahaan', 'Ahli Pertama'),
 ('Pengolah Data dan Informasi', 'Pelaksana'), ('Penyuluh Hukum', 'Ahli Pertama'), ('Perancang Peraturan Perundang-undangan', 'Ahli Pertama'),
 ('Perencana', 'Ahli Pertama'), ('Pranata Hubungan Masyarakat', 'Ahli Pertama'), ('Pranata Hubungan Masyarakat', 'Terampil'),
 ('Pranata Keuangan APBN', 'Terampil'), ('Pranata Komputer', 'Ahli Pertama'), ('Pranata Komputer', 'Terampil'),
 ('Pranata Sumber Daya Manusia Aparatur', 'Terampil'), ('Statistisi', 'Ahli Pertama'), ('Terapis Gigi dan Mulut', 'Ahli Pertama'),
 ('Terapis Gigi dan Mulut', 'Terampil')]
assert len(LAMP) == 33 and sorted(LAMP) == sorted((a, b) for a, b, _ in T1)

num = lambda x: 0 if x.strip() in ('-', '') else int(x)
R = []            # baris penempatan
jno = 0
for pi in range(8, 53):
    for t in pdf.pages[pi].extract_tables():
        for r in t:
            c = [sp(x) for x in r]
            if not any(c) or 'JUMLAH' in ' '.join(c).upper() or c[0].upper() == 'NO' or any(x in ('UMUM', 'TERBAIK', 'PAPUA', 'NAMA JABATAN') for x in c):
                continue                                               # judul kolom / baris JUMLAH TOTAL
            # susunan kolom berbeda antar halaman (mis. hal. 53 lebih lebar): cari sel lokasi, kualifikasi ada tepat sesudahnya
            L = next((i for i, x in enumerate(c) if x.startswith('Kementerian Koperasi')), None)
            K = (L + 1) if L is not None else 3
            vals = [x for x in c[K + 1:] if x != '']                   # umum, terbaik, disabilitas, papua, jumlah
            if len(vals) != 5:
                assert len(vals) == 0 and R and L is None, (pi + 1, c)   # baris sambungan teks (jabatan/kualifikasi terpotong halaman)
                R[-1]['kual'] += ' ' + c[3]
                continue
            if c[0]: jno = int(c[0])   # nomor jabatan (kosong = masih jabatan yang sama)
            assert jno, (pi + 1, c)
            u, lt, ds, pp, jm = (num(x) for x in vals)
            assert u + lt + ds + pp == jm, ('jumlah baris tidak cocok', pi + 1, c)
            lok = c[L] if L is not None else (R[-1]['lok'] if R else '')
            R.append(dict(jno=jno, lok=lok, kual=c[K], kuota=dict(umum=u, cumlaude=lt, disabilitas=ds, papua=pp), jml=jm, hal=pi + 1))
for r in R: r['kual'] = fix(r['kual'])
print('baris penempatan:', len(R))

tot = collections.Counter()
for r in R:
    for k, v in r['kuota'].items(): tot[k] += v
print(dict(tot))
assert (tot['umum'], tot['cumlaude'], tot['disabilitas'], tot['papua']) == (936, 10, 20, 20) and sum(r['jml'] for r in R) == 986
byj = collections.Counter()
for r in R: byj[LAMP[r['jno'] - 1]] += r['jml']
want = {(a, b): n for a, b, n in T1}
diff = {k: (byj.get(k), want.get(k)) for k in set(byj) | set(want) if byj.get(k) != want.get(k)}
assert not diff, diff

def kual(s): return [{'p': x.strip()} for x in s.split('/ ') if x.strip()]
def jenis(jenjang): return 'Pelaksana' if jenjang == 'Pelaksana' else 'Fungsional'
formasi = []
for i, r in enumerate(R, 1):
    nama, jenjang = LAMP[r['jno'] - 1]
    jab = (nama + ('' if jenjang == 'Pelaksana' else ' ' + jenjang)).upper()
    parts = [x.strip() for x in r['lok'].replace('|', ' | ').split(' | ') if x.strip()]   # Kementerian Koperasi | Satker | Unit | Subunit
    assert parts[0] == 'Kementerian Koperasi', parts
    parts = [fix(p) for p in parts[1:]]
    formasi.append({'id': str(i), 'jabatan': jab, 'jenis': jenis(jenjang), 'satker': parts[0], 'unit': ' – '.join(parts[1:]),
        'kualifikasi': kual(r['kual']), 'kuota': {k: v for k, v in r['kuota'].items() if v}, 'hal': r['hal']})
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1|PROFESI)\b', q['p'])})
print('kualifikasi tanpa jenjang:', bad)

meta = dict(id='kemenkop', nama='Kementerian Koperasi', singkatan='KEMENKOP', tahun=2026, nomorPengumuman='12/Pum/SM.KOP/2026',
  sumber='https://sscasn.bkn.go.id',
  catatan='Data diekstrak dari Pengumuman Kementerian Koperasi No. 12/Pum/SM.KOP/2026 tanggal 26 November 2026 (Lampiran I: 33 jabatan, total 986 formasi: 936 umum, 10 lulusan terbaik/cum laude, 20 penyandang disabilitas, 20 Putra/Putri Papua; kuota tiap jalur sudah dirinci per baris penempatan). Syarat umum: WNI usia 18-35 tahun (dokter/dokter gigi spesialis dikecualikan), IPK minimal 2,75, ijazah dari perguruan tinggi/prodi terakreditasi BAN-PT; jalur lulusan terbaik wajib cum laude dari kampus & prodi terakreditasi A/Unggul. Ikatan dinas minimal 5 tahun. Pendaftaran 27 November - 21 Desember 2026 melalui sscasn.bkn.go.id; SKD dijadwalkan 2-21 Februari 2027, bobot nilai SKD 40% dan SKB 60%. Peserta seleksi KDKMP/KNMP dengan nilai TPK >= 120 mendapat tambahan 10% dari nilai maksimal SKB.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS — Kementerian Koperasi TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kemenkop.js', 'w', encoding='utf-8').write('\n'.join(js))
print('ditulis js/instansi/kemenkop.js:', len(formasi), 'formasi')
