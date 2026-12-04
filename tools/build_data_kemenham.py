# Data formasi CPNS KEMENHAM TA 2026 (Pengumuman No. SEK-1143.KP.02.01 TAHUN 2026, Lampiran I hal. 12-15) -> js/instansi/kemenham.js
# 8 jabatan, total 1.000 formasi = 895 umum + 25 disabilitas + 10 cum laude + 70 Putra/Putri Papua.
# Pengumuman hanya menyebut penempatan "Unit Pusat" atau "Unit Pusat dan Wilayah" (tanpa rincian per unit/kanwil).
# Pakai: python3 tools/build_data_kemenham.py   (dari root proyek; data diketik manual dari lampiran, total divalidasi 1.000)
import json

def Q(*names): return [{'p': n} for n in names]

PUSAT = 'Unit Pusat'
PW = 'Unit Pusat dan Wilayah (rincian per unit/kanwil tidak dimuat di pengumuman)'
SAT = 'Kementerian Hak Asasi Manusia'

# (id, jabatan, jenis, unit, kualifikasi, kuota, hal)
ROWS = [
 ('1', 'WIDYAISWARA AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-2 KEBIJAKAN PUBLIK', 'S-2 MANAJEMEN', 'S-2 HUBUNGAN INTERNASIONAL', 'S-2 EKONOMI', 'S-2 HUKUM', 'S-2 ADMINISTRASI PUBLIK', 'S-2 ADMINISTRASI NEGARA'),
  {'umum': 5}, 12),
 ('2', 'ANALIS HAK ASASI MANUSIA AHLI PERTAMA', 'Fungsional', PW,
  Q('S-1 ILMU HUKUM', 'S-1 ILMU POLITIK', 'S-1 ILMU PEMERINTAHAN', 'S-1 KEBIJAKAN PUBLIK', 'S-1 PSIKOLOGI', 'S-1 HUBUNGAN INTERNASIONAL',
    'S-1 MANAJEMEN', 'S-1 SASTRA INGGRIS', 'S-1 ADMINISTRASI NEGARA', 'S-1 ADMINISTRASI PUBLIK', 'S-1 ILMU EKONOMI'),
  {'umum': 571, 'disabilitas': 20, 'papua': 48}, 12),
 ('3', 'AUDITOR AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-1 AKUNTANSI', 'S-1 MANAJEMEN', 'S-1 ILMU HUKUM', 'S-1 ADMINISTRASI NEGARA', 'S-1 ADMINISTRASI PUBLIK', 'S-1 ILMU EKONOMI'),
  {'umum': 28, 'disabilitas': 2}, 13),
 ('4', 'ANALIS KEBIJAKAN AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-1 ILMU HUKUM', 'S-1 ILMU POLITIK', 'S-1 ILMU PEMERINTAHAN', 'S-1 ADMINISTRASI NEGARA', 'S-1 ADMINISTRASI PUBLIK', 'S-1 ILMU EKONOMI', 'S-1 ILMU MANAJEMEN'),
  {'umum': 14, 'disabilitas': 2, 'cumlaude': 10}, 13),
 ('5', 'PENGELOLA PENGADAAN BARANG/JASA AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-1 AKUNTANSI', 'S-1 ADMINISTRASI PUBLIK', 'S-1 MANAJEMEN', 'S-1 ILMU HUKUM'),
  {'umum': 6}, 14),
 ('6', 'PRANATA HUBUNGAN MASYARAKAT AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('D-IV DESAIN KOMUNIKASI VISUAL', 'S-1 DESAIN KOMUNIKASI VISUAL', 'S-1 SASTRA INGGRIS', 'S-1 JURNALISTIK', 'S-1 ILMU HUKUM'),
  {'umum': 20, 'disabilitas': 1}, 14),
 ('7', 'PRANATA KOMPUTER AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('D-IV MANAJEMEN INFORMATIKA', 'S-1 TEKNOLOGI INFORMASI', 'S-1 ILMU KOMPUTER', 'S-1 SISTEM INFORMASI', 'S-1 INFORMATIKA',
    'S-1 TEKNIK INFORMATIKA', 'S-1 TEKNIK KOMPUTER', 'S-1 SISTEM KOMPUTER'),
  {'umum': 6}, 14),
 ('8', 'PENGADMINISTRASI PERKANTORAN', 'Pelaksana', PW,
  Q('SLTA SEDERAJAT'),
  {'umum': 245, 'papua': 22}, 15),
]

formasi = []
for id_, jab, jenis, unit, kual, kuota, hal in ROWS:
    formasi.append({'id': id_, 'jabatan': jab, 'jenis': jenis, 'satker': SAT, 'unit': unit, 'kualifikasi': kual, 'kuota': kuota, 'hal': hal})

# Validasi terhadap baris TOTAL Lampiran I
tot = {}
for f in formasi:
    for j, n in f['kuota'].items(): tot[j] = tot.get(j, 0) + n
assert tot == {'umum': 895, 'disabilitas': 25, 'cumlaude': 10, 'papua': 70}, tot
assert sum(tot.values()) == 1000

meta = dict(id='kemenham', nama='Kementerian Hak Asasi Manusia', singkatan='KEMENHAM', tahun=2026,
  nomorPengumuman='SEK-1143.KP.02.01 TAHUN 2026', sumber='https://www.kemenham.go.id',
  catatan='Data dari Lampiran I Pengumuman Ketua Panitia Seleksi Instansi KEMENHAM No. SEK-1143.KP.02.01 TAHUN 2026 tanggal 27 November 2026: 8 jabatan, total 1.000 formasi (895 umum + 25 disabilitas + 10 cum laude + 70 Putra/Putri Papua). '
          'Penempatan hanya dinyatakan "Unit Pusat" atau "Unit Pusat dan Wilayah"; pembagian per unit kerja/kantor wilayah tidak dirinci. Pelamar memilih unit kerja penempatan saat mendaftar di SSCASN. '
          'Pendaftaran 27 November s.d. 21 Desember 2026 di daftar-sscasn.bkn.go.id; hanya boleh 1 instansi dan 1 jabatan. '
          'Syarat: usia 18-35 tahun saat mendaftar, IPK minimal 2,75 dari PT/prodi terakreditasi saat lulus (S-1/D-IV dan S-2); Pengadministrasi Perkantoran untuk lulusan SLTA sederajat dari sekolah terdaftar. '
          'Cum laude (hanya Analis Kebijakan): PT dan prodi terakreditasi A/Unggul saat lulus. Disabilitas wajib surat dokter RS pemerintah/Puskesmas dan video singkat; Putra/Putri Papua wajib akta kelahiran/surat lahir dan surat kepala desa/kepala suku. '
          'Ambang batas SKD (Kepmen PANRB 674/2026): umum TWK 65, TIU 80, TKP 166; cum laude kumulatif 311 dan TIU 85; disabilitas dan Papua kumulatif 286 dan TIU 60. Pelamar boleh memakai nilai SKD 2024. '
          'Bobot: SKD 40%, SKB 60% (CAT 50%, praktik kerja 40%, wawancara 10%). SKD dijadwalkan 2-21 Februari 2027. '
          'Gaji CPNS 80% dari rentang: Widyaiswara Rp7.498.750-9.363.950; jabatan ahli lain Rp7.380.850-9.170.350; Pengadministrasi Rp5.318.250-6.777.650.')

js = ['/* ================================================================', ' * DATA FORMASI CPNS - KEMENHAM TA 2026',
      ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
      'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi]
js += [' ]', '});', '']
open('js/instansi/kemenham.js', 'w').write('\n'.join(js)); print('ditulis js/instansi/kemenham.js', tot)
