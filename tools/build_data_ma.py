# Data formasi CPNS MAHKAMAH AGUNG TA 2026 (Pengumuman No. 34/SEK/PENG.KP1.1.2/XI/2026, tabel Bab II hal. 2-4) -> js/instansi/ma.js
# 18 jabatan, total 4.430 formasi = 4.321 umum + 89 disabilitas + 20 Papua.
# Pakai: python3 tools/build_data_ma.py   (dari root proyek; data diketik manual dari tabel, total divalidasi terhadap Jumlah per jabatan dan 4.430)
import json

def Q(prefix, *names): return [{'p': f'{prefix} {n}'.upper()} for n in names]

SAT = 'Mahkamah Agung'
UNIT = 'Mahkamah Agung dan Badan Peradilan di Bawahnya (rincian satker per formasi ada di Lampiran I pengumuman, belum dimuat)'

H = ['Hukum', 'Ilmu Hukum']
SYARIAH = ['Hukum Keluarga', 'Hukum Keluarga (Ahwal Syakhsiyyah)', 'Hukum Keluarga (Akhwal Syaksiyah)', 'Hukum Keluarga Islam',
  'Hukum Keluarga Islam (Ahwal Al-Syakhsiyah)', 'Hukum Keluarga Islam (Ahwal Asy-Syakhsiyah)', 'Hukum Keluarga Islam (Akhwal Syaksiyah)',
  'Hukum Ekonomi Islam', "Hukum Ekonomi Syari`ah", 'Hukum Ekonomi Syariah', 'Hukum Ekonomi Syariah (Mu`amalah)', 'Hukum Ekonomi Syariah (Syariah)',
  'Hukum Tata Negara', 'Hukum Tata Negara dan Pidana Islam', 'Hukum Tata Negara Islam (Siyasah)', 'Pidana Islam', 'Perbandingan Mazhab',
  'Perbandingan Mazhab dan Hukum', 'Syariah Perbandingan Mazhab', 'Hukum Pidana (Jinayah)', 'Hukum Pidana Islam (Jinayah)', 'Jinayah',
  'Jinayah Siyasah', 'Muamalah Jinayah', 'Siyasah Jinayah', "Syar'iyah (Ahwal Syakhsiyah/Jinayah/Siyasah Syar'iyah/Muamalah)"]
D3 = ['Hukum', 'Administrasi Negara', 'Administrasi Publik', 'Manajemen', 'Komputer', 'Kearsipan', 'Manajemen Informasi dan Dokumen']

S_HAKIM = 'IPK min. 3,00; sertifikat bahasa Inggris maks. 2 tahun sebelum pendaftaran (TOEFL ITP 475 / iBT 50 / IELTS 5.0, dilengkapi setelah lulus SKD); usia maks. 35 tahun'
S_ENG = 'IPK min. 2,75; sertifikat bahasa Inggris maks. 2 tahun sebelum pendaftaran (TOEFL ITP 450 / iBT 45 / IELTS 5.0, dilengkapi setelah lulus SKD); usia maks. 35 tahun'
def withs(kual, s):
    return [dict(k, s=s) for k in kual]

# (id, kode, jabatan, jenis, kualifikasi, (umum, disabilitas, papua), jumlah, hal)
ROWS = [
 ('1', 'CHU', 'ANALIS PERKARA PERADILAN/CALON HAKIM PERADILAN UMUM', 'Fungsional', withs(Q('S-1', *H), S_HAKIM), (842, 0, 8), 850, 2),
 ('2', 'CHG', 'ANALIS PERKARA PERADILAN/CALON HAKIM PERADILAN AGAMA', 'Fungsional', withs(Q('S-1', *H, *SYARIAH), S_HAKIM), (588, 0, 12), 600, 2),
 ('3', 'CHT', 'ANALIS PERKARA PERADILAN/CALON HAKIM PERADILAN TATA USAHA NEGARA', 'Fungsional', withs(Q('S-1', *H), S_HAKIM), (150, 0, 0), 150, 3),
 ('4', 'KSD', 'KONSELOR SDM', 'Pelaksana', withs(Q('S-1', 'Psikologi', 'Manajemen SDM'), S_ENG), (45, 0, 0), 45, 3),
 ('5', 'PKPT', 'PENATA KEPROTOKOLAN', 'Pelaksana',
  withs(Q('S-1', 'Ilmu Komunikasi', 'Hubungan Internasional', 'Ilmu Pemerintahan', 'Ilmu Administrasi Negara', 'Ilmu Administrasi Publik'), S_ENG), (120, 0, 0), 120, 3),
 ('6', 'PSTI', 'PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI', 'Pelaksana',
  withs(Q('S-1', 'Teknologi Informasi', 'Teknik Informatika', 'Sistem Informasi', 'Ilmu Komputer', 'Komputer', 'Informatika'), S_ENG), (632, 84, 0), 716, 3),
 ('7', 'PTK', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', withs(Q('S-1', *H, *SYARIAH), S_ENG), (510, 0, 0), 510, 3),
 ('8', 'PTKA', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', withs(Q('S-1', 'Akuntansi'), S_ENG), (70, 0, 0), 70, 4),
 ('9', 'PTKS', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', withs(Q('S-1', 'Teknik Sipil'), S_ENG), (20, 0, 0), 20, 4),
 ('10', 'PTKB', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', withs(Q('S-1', 'Ekonomi', 'Akuntansi', 'Manajemen'), S_ENG), (100, 0, 0), 100, 4),
 ('11', 'PTKR', 'PENELAAH TEKNIS KEBIJAKAN', 'Pelaksana', withs(Q('S-1', 'Arsitektur'), S_ENG), (5, 0, 0), 5, 4),
 ('12', 'PBJ', 'PENGELOLA PENGADAAN BARANG/JASA AHLI PERTAMA', 'Fungsional', withs(Q('S-1', 'Ekonomi', 'Akuntansi', 'Hukum'), S_ENG), (80, 0, 0), 80, 4),
 ('13', 'PHM', 'PRANATA HUBUNGAN MASYARAKAT AHLI PERTAMA', 'Fungsional', withs(Q('S-1', 'Desain Grafis'), S_ENG), (3, 0, 0), 3, 4),
 ('14', 'ASDM', 'ASESOR SDMA AHLI PERTAMA', 'Fungsional', withs(Q('S-1', 'Psikologi'), S_ENG), (5, 0, 0), 5, 4),
 ('15', 'PWT', 'PERAWAT TERAMPIL', 'Fungsional',
  [{'p': 'D-III KEPERAWATAN', 's': 'Wajib STR yang masih berlaku saat melamar; IPK min. 2,75; sertifikat bahasa Inggris (TOEFL ITP 450 / iBT 45 / IELTS 5.0, dilengkapi setelah lulus SKD); usia maks. 35 tahun'}],
  (5, 0, 0), 5, 4),
 ('16', 'PNP', 'PENGELOLA PENANGANAN PERKARA', 'Pelaksana', withs(Q('D-III', *D3), S_ENG.replace('IPK min. 2,75', 'IPK min. 2,75')), (100, 0, 0), 100, 4),
 ('17', 'PDDI', 'PENGOLAH DATA DAN INFORMASI', 'Pelaksana', withs(Q('D-III', *D3), S_ENG), (140, 5, 0), 145, 4),
 ('18', 'PTP', 'PENGADMINISTRASI PERKANTORAN/PETUGAS PENGAMANAN PERSIDANGAN', 'Pelaksana',
  [{'p': 'SLTA SEDERAJAT', 's': 'Nilai rata-rata ijazah min. 7,0 (skala 10); usia maks. 25 tahun; tinggi min. pria 165 cm / wanita 158 cm; belum/tidak pernah menikah selama seleksi s.d. pendidikan; diutamakan punya sertifikat bela diri; SKB Kesamaptaan menggugurkan'}],
  (906, 0, 0), 906, 4),
]
TOTAL = {'umum': 4321, 'disabilitas': 89, 'papua': 20}

formasi, tot = [], dict.fromkeys(TOTAL, 0)
for id_, kode, jab, jenis, kual, k, jml, hal in ROWS:
    kuota = {j: n for j, n in zip(['umum', 'disabilitas', 'papua'], k) if n}
    assert sum(kuota.values()) == jml, (id_, kuota, jml)
    for j, n in kuota.items(): tot[j] += n
    formasi.append({'id': id_, 'kode': kode, 'jabatan': jab, 'jenis': jenis, 'satker': SAT, 'unit': UNIT, 'kualifikasi': kual, 'kuota': kuota, 'hal': hal})
assert tot == TOTAL, tot
assert sum(tot.values()) == 4430

meta = dict(id='ma', nama='Mahkamah Agung', singkatan='MA', tahun=2026, nomorPengumuman='34/SEK/PENG.KP1.1.2/XI/2026', sumber='https://rekrutmen.mahkamahagung.go.id/cpns2026',
  catatan='Data dari tabel Bab II Pengumuman Seleksi Pengadaan PNS Mahkamah Agung TA 2026 No. 34/SEK/PENG.KP1.1.2/XI/2026 tanggal 27 November 2026 (dasar: Kepmen PANRB 643/2026): 18 jabatan, total 4.430 formasi (4.321 umum + 89 disabilitas + 20 Papua). '
          'Penempatan pada satker Mahkamah Agung dan Badan Peradilan di bawahnya; rincian satker ada di Lampiran I pengumuman yang tidak disertakan, sehingga kolom unit belum dirinci. '
          'Pendaftaran 27 November s.d. 21 Desember 2026 di sscasn.bkn.go.id. Usia: Pengadministrasi Perkantoran/Petugas Pengamanan Persidangan maks. 25 tahun, jabatan lain maks. 35 tahun (0 bulan 0 hari saat melamar). '
          'IPK min. 3,00 untuk Analis Perkara/Calon Hakim (S-1), 2,75 untuk jabatan D-III/S-1 lainnya; SLTA sederajat nilai rata-rata ijazah min. 7,0. Ijazah sementara/SKL tidak diterima. '
          'Sertifikat bahasa Inggris (maks. 2 tahun sebelum pendaftaran): Calon Hakim TOEFL ITP 475 / iBT 50 / IELTS 5.0; jabatan lain (kecuali Pengadministrasi/Petugas Pengamanan Persidangan) TOEFL ITP 450 / iBT 45 / IELTS 5.0; diserahkan setelah lulus SKD (Certificate of Achievement) dan dibawa saat SKB Potensi Akademik. '
          'Perawat Terampil wajib STR berlaku. Pengadministrasi/Petugas Pengamanan: tinggi min. pria 165 cm, wanita 158 cm, belum menikah selama seleksi s.d. pendidikan, diutamakan sertifikat bela diri. '
          'Disabilitas: surat dokter RS pemerintah/Puskesmas dan video 1-2 menit. Papua: akta/surat lahir dan surat keterangan Kepala Desa/Kepala Suku (garis keturunan bapak dan/atau ibu asli Papua). '
          'Pelamar boleh memakai nilai SKD 2024. Bobot SKD 40% dan SKB 60%. SKB Calon Hakim: CAT 50%, Potensi Akademik 25%, Psikotes 15%, Wawancara 10% (Hakim Agama: wawancara + baca kitab kuning). '
          'SKB Pengadministrasi/Petugas Pengamanan: CAT 50%, Kesamaptaan 30% (menggugurkan), Psikotes 10%, Wawancara 10%. SKB jabatan lain: CAT 50%, Potensi Akademik 40%, Wawancara 10%. '
          'SKD dijadwalkan 2-21 Februari 2027, SKB 30 Maret-12 April 2027. Jenis jabatan (Fungsional/Pelaksana) disimpulkan dari nama jabatan, bukan tertulis di pengumuman. '
          'Tidak boleh mengajukan mutasi satker s.d. 5 tahun masa kerja; sanksi mundur: tidak boleh mendaftar 1 periode ASN berikutnya dan ganti rugi Rp15.000.000.')

js = ['/* ================================================================', ' * DATA FORMASI CPNS - MAHKAMAH AGUNG TA 2026',
      ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
      'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi]
js += [' ]', '});', '']
open('js/instansi/ma.js', 'w', newline='').write('\r\n'.join(js)); print('ditulis js/instansi/ma.js', tot)
