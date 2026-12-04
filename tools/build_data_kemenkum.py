# Data formasi CPNS KEMENKUM TA 2026 (Pengumuman No. SEK.2-KP.02.01-326, Lampiran hal. 12-17) -> js/instansi/kemenkum.js
# 15 jabatan, total 1.297 formasi = 1.219 umum + 26 cum laude + 26 disabilitas + 26 Orang Asli Papua.
# Pakai: python3 tools/build_data_kemenkum.py   (dari root proyek; data diketik manual dari lampiran, total divalidasi terhadap baris Jumlah Kebutuhan)
import json

def Q(prefix, *names): return [{'p': f'{prefix} {n}'.upper()} for n in names]

PUSAT = 'Unit Pusat'
PK = 'Unit Pusat dan Kantor Wilayah'
SAT = 'Kementerian Hukum'
H = ['Hukum', 'Ilmu Hukum']

# (id, jabatan, jenis, unit, kualifikasi, (umum, cumlaude, disabilitas, papua), hal)
ROWS = [
 ('1', 'DOSEN ASISTEN AHLI', 'Dosen', PUSAT, Q('S-2', 'Ilmu Hukum', 'Hukum'), (2, 1, 0, 0), 12),
 ('2', 'WIDYAISWARA AHLI PERTAMA', 'Fungsional', 'Unit Pusat dan Balai Pelatihan Hukum',
  Q('S-2', 'Sistem Informasi', 'Kebijakan Publik', 'Hukum', 'Ilmu Politik', 'Psikologi', 'Ilmu Informatika', 'Sistem Informasi Manajemen', 'Ilmu Komputer', 'Teknologi Informasi', 'Ilmu Manajemen', 'Teknik Komputer'), (31, 1, 0, 0), 12),
 ('3', 'PERANCANG PERATURAN PERUNDANG-UNDANGAN AHLI PERTAMA', 'Fungsional', PK, Q('S-1', *H), (120, 3, 4, 4), 12),
 ('4', 'ANALIS KEKAYAAN INTELEKTUAL AHLI PERTAMA', 'Fungsional', PK,
  Q('S-1', 'Hukum', 'Teknik Mesin', 'Ekonomi Pembangunan', 'Manajemen', 'Teknik Elektro', 'Kimia', 'Ekonomi', 'Desain Produk Industri', 'Desain Komunikasi Visual',
    'Ilmu Komunikasi', 'Biologi', 'Musik', 'Sains Komunikasi', 'Seni Murni', 'Farmasi', 'Ilmu Komputer', 'Bahasa Inggris', 'Ilmu Informatika', 'Sastra Inggris', 'Statistika'), (123, 3, 4, 4), 12),
 ('5', 'PEMERIKSA MEREK AHLI PERTAMA', 'Fungsional', PUSAT, Q('S-1', *H), (18, 1, 1, 0), 13),
 ('6', 'PEMERIKSA PATEN AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-1', 'Teknik Mesin', 'Teknik Industri', 'Teknik Sipil', 'Teknik Biomedis', 'Biologi', 'Teknik Material', 'Teknik Pertambangan', 'Bioteknologi', 'Teknik Dirgantara', 'Farmasi',
    'Teknik Perminyakan', 'Bioinformatika', 'Peternakan', 'Teknologi Pertanian', 'Teknologi Pangan', 'Teknik Metalurgi', 'Teknik Metalurgi dan Material', 'Teknik Tekstil', 'Teknik Geologi',
    'Teknik Sistem Perkapalan', 'Biomedik', 'Teknik Nuklir', 'Teknik Lingkungan', 'Teknik Energi Terbarukan', 'Teknik Bioproses', 'Teknik Kelautan', 'Perikanan', 'Teknik Perkapalan',
    'Teknik Pertanian', 'Biokimia'), (38, 1, 1, 0), 13),
 ('7', 'PEMERIKSA DESAIN INDUSTRI AHLI PERTAMA', 'Fungsional', PUSAT,
  Q('S-1', 'Desain Komunikasi Visual', 'Seni Rupa', 'Kriya', 'Desain Produk', 'Seni Kriya', 'Seni Rupa Murni'), (8, 1, 1, 0), 14),
 ('8', 'ANALIS HUKUM AHLI PERTAMA', 'Fungsional', PK, Q('S-1', *H), (95, 3, 3, 3), 14),
 ('9', 'PENYULUH HUKUM AHLI PERTAMA', 'Fungsional', PK, Q('S-1', *H), (73, 2, 3, 3), 14),
 ('10', 'PENERJEMAH AHLI PERTAMA', 'Fungsional', PUSAT, Q('S-1', 'Bahasa Inggris', 'Sastra Inggris', 'Bahasa dan Kebudayaan Inggris'), (2, 1, 0, 0), 14),
 ('11', 'PRANATA KOMPUTER AHLI PERTAMA', 'Fungsional', PK,
  Q('D-IV', 'Sistem Informasi', 'Ilmu Komputer', 'Teknologi Informasi', 'Teknik Komputer', 'Teknik Informatika', 'Ilmu Informatika', 'Teknik Komputer dan Informatika')
  + Q('S-1', 'Teknologi Informasi', 'Teknik Informatika', 'Ilmu Komputer', 'Informatika', 'Teknik Komputer', 'Ilmu Informatika', 'Sistem Informasi'), (186, 5, 6, 3), 15),
 ('12', 'PENATA KELOLA INFORMATIKA SISTEM PEMERINTAHAN BERBASIS ELEKTRONIK (SPBE) AHLI PERTAMA', 'Fungsional', PK,
  Q('D-IV', 'Sistem Informasi', 'Ilmu Informatika', 'Ilmu Komputer', 'Teknologi Informasi', 'Teknik Komputer', 'Teknik Informatika')
  + Q('S-1', 'Teknologi Informasi', 'Teknik Informatika', 'Ilmu Komputer', 'Teknik Komputer', 'Ilmu Informatika', 'Sistem Informasi'), (70, 2, 3, 1), 15),
 ('13', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', PUSAT,
  Q('D-IV', 'Akuntansi Sektor Publik')
  + Q('S-1', 'Hukum', 'Manajemen', 'Ekonomi', 'Ilmu Politik', 'Ilmu Pemerintahan', 'Hubungan Internasional', 'Ilmu Komunikasi', 'Akuntansi', 'Administrasi Publik'), (81, 2, 0, 0), 16),
 ('14', 'PENGOLAH DATA DAN INFORMASI', 'Pelaksana', PK,
  Q('D-III', 'Administrasi Tata Perkantoran', 'Administrasi Keuangan', 'Manajemen Perkantoran', 'Manajemen Kepegawaian', 'Administrasi Perkantoran', 'Administrasi Bisnis', 'Administrasi Negara',
    'Administrasi Publik', 'Administrasi', 'Administrasi Niaga', 'Administrasi Pemerintahan', 'Akuntansi', 'Manajemen Sistem Informasi', 'Administrasi Pembangunan', 'Manajemen Akuntansi',
    'Manajemen Bisnis', 'Manajemen Keuangan', 'Manajemen Informasi', 'Keuangan', 'Administrasi Kesekretariatan', 'Manajemen Teknik Informatika'), (196, 0, 0, 4), 16),
 ('15', 'PENGADMINISTRASI PERKANTORAN', 'Pelaksana', PK, [{'p': 'SLTA SEDERAJAT', 's': 'SMA, SMK, MA, MAK, atau Paket C'}], (176, 0, 0, 4), 17),
]
TOTAL_ROW = {'umum': 1219, 'cumlaude': 26, 'disabilitas': 26, 'papua': 26}
TOTALS = {1:3,2:32,3:131,4:134,5:20,6:40,7:10,8:104,9:81,10:3,11:200,12:76,13:83,14:200,15:180}

formasi, tot = [], dict.fromkeys(TOTAL_ROW, 0)
for id_, jab, jenis, unit, kual, k, hal in ROWS:
    kuota = {j: n for j, n in zip(['umum', 'cumlaude', 'disabilitas', 'papua'], k) if n}
    assert sum(kuota.values()) == TOTALS[int(id_)], (id_, kuota)
    for j, n in kuota.items(): tot[j] += n
    formasi.append({'id': id_, 'jabatan': jab, 'jenis': jenis, 'satker': SAT, 'unit': unit, 'kualifikasi': kual, 'kuota': kuota, 'hal': hal})
assert tot == TOTAL_ROW, tot
assert sum(tot.values()) == 1297

meta = dict(id='kemenkum', nama='Kementerian Hukum', singkatan='KEMENKUM', tahun=2026, nomorPengumuman='SEK.2-KP.02.01-326', sumber='https://casn.kemenkum.go.id',
  catatan='Data dari Lampiran Pengumuman Seleksi Pengadaan CPNS Kementerian Hukum TA 2026 No. SEK.2-KP.02.01-326 tanggal 27 November 2026: 15 jabatan, total 1.297 formasi (1.219 umum + 26 Putra/Putri Lulusan Terbaik/cum laude + 26 disabilitas + 26 Orang Asli Papua). '
          'Penempatan hanya dinyatakan "Unit Pusat", "Unit Pusat dan Kantor Wilayah", atau "Unit Pusat dan Balai Pelatihan Hukum"; rincian per unit tidak dimuat. '
          'Pendaftaran 27 November s.d. 21 Desember 2026 di daftar-sscasn.bkn.go.id; hanya boleh 1 instansi dan 1 jenis formasi jabatan. '
          'Batas usia (per 27 November 2026): S-2/S-1/D-IV maks 35 tahun, D-III maks 30 tahun, SLTA/sederajat maks 28 tahun. IPK minimal 2,75 (S-2/S-1/D-IV/D-III), PT/prodi terakreditasi pada tahun kelulusan. '
          'Cum laude: hanya S-2/S-1/D-IV, PT dan prodi terakreditasi A/Unggul; yang lulus mulai 28 Agustus 2025 wajib melampirkan dokumen kriteria predikat kelulusan dari PT. '
          'Disabilitas: hanya disabilitas fisik, surat dokter RS pemerintah/TNI-Polri dan video YouTube. OAP: surat keterangan lurah/kepala desa/kepala suku/MRP dan akta/surat lahir. '
          'Ambang batas SKD (Kepmen PANRB 674/2026): umum TWK 65, TIU 80, TKP 166; cum laude kumulatif 311 dan TIU 85; disabilitas dan OAP kumulatif 286 dan TIU 60. Pelamar boleh memakai nilai SKD 2024. '
          'Bobot SKD 40% dan SKB 60% (CAT BKN, 100 soal, 90 menit; SKB tidak menggugurkan, tidak hadir bernilai 0). SKD dijadwalkan 2-21 Februari 2027.')

js = ['/* ================================================================', ' * DATA FORMASI CPNS — KEMENKUM TA 2026',
      ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
      'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi]
js += [' ]', '});', '']
open('js/instansi/kemenkum.js', 'w').write('\n'.join(js)); print('ditulis js/instansi/kemenkum.js', tot)
