# Pembangkit data CPNS Kemlu TA 2026 (Pengumuman No. PENGUMUMAN/00006/KP/11/2026/03) -> js/instansi/kemlu.js
# Sumber: PDF scan (tanpa teks), Bagian II hal. 2-7 (jabatan, kualifikasi, kuota, unit penempatan) ditranskripsi manual dari gambar halaman.
# Kuota dirinci per kualifikasi (bukan per unit); unit penempatan hanya berupa daftar, penempatan final ditentukan Panitia Seleksi.
# Total divalidasi terhadap baris Total di hal. 7: 273 umum + 6 Papua + 6 disabilitas = 285, dan per jabatan terhadap baris judul jabatan.
# Pakai: python3 tools/build_data_kemlu.py   (dari root proyek)
import json, re
U = dict(sj='Sekretariat Jenderal', ap='Direktorat Jenderal Asia Pasifik dan Afrika', ae='Direktorat Jenderal Amerika dan Eropa',
         as_='Direktorat Jenderal Kerja Sama ASEAN', ml='Direktorat Jenderal Kerja Sama Multilateral', hp='Direktorat Jenderal Hukum dan Perjanjian Internasional',
         he='Direktorat Jenderal Hubungan Ekonomi dan Kerja Sama Pembangunan', id='Direktorat Jenderal Informasi dan Diplomasi Publik',
         pk='Direktorat Jenderal Protokol dan Konsuler', ij='Inspektorat Jenderal', bs='Badan Strategi Kebijakan Luar Negeri')
# (no jabatan, nama jabatan, jenis, total di judul, [ (no baris, [kualifikasi], umum, papua, disabilitas, [unit], hal) ])
D = [
 (1, 'Diplomat Ahli Pertama', 'Fungsional', 120, [
  ('1.1', ['S-1 Hubungan Internasional'], 30, 6, 0, 'sj ap ae as_ ml he id pk bs', 2),
  ('1.2', ['S-1 Hukum', 'S-1 Hukum Bisnis', 'S-1 Hukum Internasional'], 32, 0, 0, 'sj ap as_ ml hp he pk', 2),
  ('1.3', ['S-1 Ekonomi', 'S-1 Ekonomi Pembangunan', 'S-1 Manajemen Bisnis Internasional', 'S-1 Ekonomi Sumber Daya', 'S-1 Perdagangan Internasional'], 26, 0, 0, 'ap ae ml he bs', 3),
  ('1.4', ['S-1 Hubungan Masyarakat', 'S-1 Manajemen Komunikasi', 'S-1 Komunikasi', 'S-1 Jurnalistik', 'S-1 Sastra Inggris', 'S-1 Bahasa Inggris'], 7, 0, 0, 'ae id', 3),
  ('1.5', ['S-1 Ilmu Politik', 'S-1 Administrasi Publik', 'S-1 Manajemen dan Kebijakan Publik', 'S-1 Kesejahteraan Sosial', 'S-1 Ilmu Pemerintahan'], 10, 0, 0, 'sj ap ae as_ he id pk ij', 3),
  ('1.6', ['S-1 Bahasa Mandarin dan Kebudayaan Tiongkok', 'S-1 Bahasa Mandarin'], 2, 0, 0, 'ap', 4),
  ('1.7', ['S-1 Sastra Rusia', 'S-1 Bahasa Rusia'], 2, 0, 0, 'ae', 4),
  ('1.8', ['S-1 Sastra Arab', 'S-1 Bahasa Arab', 'S-1 Bahasa dan Kebudayaan Arab'], 3, 0, 0, 'ap', 4),
  ('1.9', ['S-1 Sastra Prancis', 'S-1 Bahasa Prancis', 'S-1 Bahasa dan Kebudayaan Prancis'], 2, 0, 0, 'ae', 4)]),
 (2, 'Penata Kanselerai Ahli Pertama', 'Fungsional', 40, [
  ('2.1', ['S-1 Manajemen', 'S-1 Akuntansi', 'S-1 Ekonomi', 'S-1 Administrasi Bisnis', 'S-1 Administrasi Niaga', 'S-1 Administrasi Fiskal', 'S-1 Administrasi Perpajakan', 'S-1 Administrasi Publik', 'S-1 Administrasi Negara'], 40, 0, 0, 'sj ap ae as_ ml hp he id pk ij', 4)]),
 (3, 'Pranata Informasi Diplomatik Ahli Pertama', 'Fungsional', 40, [
  ('3.1', ['S-1 Ilmu Komputer', 'S-1 Teknik Komputer', 'S-1 Teknik Informatika', 'S-1 Sistem Informasi', 'S-1 Rekayasa Perangkat Lunak', 'S-1 Ilmu Statistik', 'S-1 Matematika'], 40, 0, 0, 'sj', 5)]),
 (4, 'Auditor Ahli Pertama', 'Fungsional', 16, [('4.1', ['S-1 Akuntansi', 'S-1 Manajemen', 'S-1 Administrasi Bisnis'], 16, 0, 0, 'ij', 5)]),
 (5, 'Analis Sumber Daya Manusia Aparatur Ahli Pertama', 'Fungsional', 10, [
  ('5.1', ['S-1 Administrasi Publik', 'S-1 Manajemen', 'S-1 Ilmu Pemerintahan', 'S-1 Ilmu Administrasi Negara'], 10, 0, 0, 'sj ml he ij', 5)]),
 (6, 'Perencana Ahli Pertama', 'Fungsional', 10, [
  ('6.1', ['S-1 Ilmu Administrasi Negara', 'S-1 Administrasi Publik', 'S-1 Manajemen', 'S-1 Ilmu Pemerintahan', 'S-1 Statistika'], 10, 0, 0, 'sj hp he id ij', 5)]),
 (7, 'Arsiparis Ahli Pertama', 'Fungsional', 5, [
  ('7.1', ['S-1 Kearsipan', 'D-IV Kearsipan', 'D-IV Pengelolaan Arsip dan Rekaman Informasi', 'D-IV Kearsipan Digital', 'D-IV Perpustakaan dan Sains Informasi'], 5, 0, 0, 'sj hp he', 6)]),
 (8, 'Analis Pengembangan Kompetensi ASN Ahli Pertama', 'Fungsional', 8, [('8.1', ['S-1 Manajemen', 'S-1 Psikologi', 'S-1 Teknologi Pendidikan'], 8, 0, 0, 'sj', 6)]),
 (9, 'Pengelola Pengadaan Barang/Jasa Ahli Pertama', 'Fungsional', 5, [
  ('9.1', ['S-1 Akuntansi', 'S-1 Manajemen', 'S-1 Administrasi Bisnis', 'S-1 Administrasi Publik', 'S-1 Administrasi Negara'], 5, 0, 0, 'sj', 6)]),
 (10, 'Perancang Peraturan Perundang-Undangan Ahli Pertama', 'Fungsional', 2, [('10.1', ['S-1 Hukum'], 2, 0, 0, 'sj', 6)]),
 (11, 'Dokter Ahli Pertama', 'Fungsional', 2, [('11.1', ['Profesi Dokter'], 2, 0, 0, 'sj', 6)]),
 (12, 'Terapis Gigi dan Mulut Ahli Pertama', 'Fungsional', 1, [
  ('12.1', ['D-IV Terapis Gigi dan Mulut', 'D-IV Keperawatan Gigi', 'D-IV Kesehatan Gigi', 'D-IV Terapi Gigi'], 1, 0, 0, 'sj', 6)]),
 (13, 'Asisten Apoteker Terampil', 'Fungsional', 1, [('13.1', ['D-III Farmasi'], 1, 0, 0, 'sj', 7)]),
 (14, 'Pengolah Data dan Informasi', 'Pelaksana', 25, [
  ('14.1', ['D-III Akuntansi', 'D-III Manajemen', 'D-III Administrasi Perkantoran', 'D-III Kearsipan'], 19, 0, 6, 'sj ap as_ he id pk ij bs', 7)]),
]
BHS = {'1.6': 'wajib sertifikat bahasa Mandarin HSK Level 5', '1.7': 'wajib sertifikat bahasa Rusia TORFL II/B2', '1.8': 'wajib sertifikat bahasa Arab TOAFL 501-600', '1.9': 'wajib sertifikat bahasa Prancis DELF B2'}
formasi = []; tot = dict(umum=0, papua=0, disabilitas=0)
for jno, nama, jenis, jtot, rows in D:
    s = 0
    for no, kq, um, pp, ds, units, hal in rows:
        s += um + pp + ds
        k = {a: v for a, v in (('umum', um), ('papua', pp), ('disabilitas', ds)) if v}
        for a, v in (('umum', um), ('papua', pp), ('disabilitas', ds)): tot[a] += v
        ql = []
        for q in kq:
            d = {'p': q.upper()}
            if no in BHS: d['s'] = BHS[no]
            elif jno == 1: d['s'] = 'wajib TOEFL/IELTS/TOEIC sesuai jalur (umum: TOEFL PBT min. 550 / IELTS 6.5; Papua: 500 / 5.5)'
            ql.append(d)
        ul = [U[x] for x in units.split()]
        formasi.append({'id': no, 'jabatan': nama.upper(), 'jenis': jenis, 'satker': 'Kementerian Luar Negeri (Pusat)', 'unit': '; '.join(ul), 'provinsi': 'DKI Jakarta',
                        'kualifikasi': ql, 'kuota': k, 'hal': hal})
    assert s == jtot, (jno, s, jtot)
assert (tot['umum'], tot['papua'], tot['disabilitas']) == (273, 6, 6), tot
print('baris:', len(formasi), tot, 'total', sum(tot.values()))
meta = dict(id='kemlu', nama='Kementerian Luar Negeri', singkatan='KEMLU', tahun=2026, nomorPengumuman='PENGUMUMAN/00006/KP/11/2026/03', sumber='https://e-casn.kemlu.go.id',
  catatan='Data ditranskripsi dari Pengumuman Kemlu No. PENGUMUMAN/00006/KP/11/2026/03 tanggal 28 November 2026 (PDF scan; Bagian II: 14 jabatan, 285 formasi = 273 umum + 6 Putra/Putri Papua + 6 penyandang disabilitas; jabatan 1-13 fungsional, 14 pelaksana). Kuota dirinci per kualifikasi, bukan per unit: kolom unit hanya daftar unit penempatan yang mungkin, penempatan final ditentukan Panitia Seleksi (Kepmen PANRB 652/2026); kesiapan ditempatkan di seluruh unit termasuk Perwakilan RI di dalam dan luar negeri. Syarat umum: usia 18-35 tahun, IPK minimal 2,80 (semua jalur), ijazah dari perguruan tinggi/prodi terakreditasi. Bahasa Inggris: Diplomat Ahli Pertama umum TOEFL PBT/ITP min. 550 (IBT 80, TOEIC 690, IELTS 6.5), Papua 500 (IBT 61, TOEIC 575, IELTS 5.5); jabatan lain TOEFL PBT/ITP min. 475 (IBT 53, TOEIC 510, IELTS 4.5). Prodi bahasa Mandarin/Rusia/Arab/Prancis wajib sertifikat bahasa asing tambahan (HSK 5 / TORFL II/B2 / TOAFL 501-600 / DELF B2). Dokter, Terapis Gigi dan Mulut, Asisten Apoteker wajib STR non-internship. Nilai ambang batas SKD umum TWK 65, TIU 80, TKP 166; Papua nilai kumulatif min. 286 (TIU 60); disabilitas kumulatif min. 60 (TIU 60). Pendaftaran 27 November - 21 Desember 2026 pukul 23.59 WIB di sscasn.bkn.go.id; SKD 2-21 Februari 2027; bobot SKD 40% dan SKB 60% (SKB mencakup tes substansi, pemeriksaan kesehatan, tes bahasa asing, esai/wawancara). Nilai SKD TA 2024 dapat dipakai dengan syarat NIK dan jenjang sama. Info resmi: sscasn.bkn.go.id dan e-casn.kemlu.go.id; kontak pengadaan.asn@kemlu.go.id.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS — Kementerian Luar Negeri TA 2026', ' * File ini dibuat oleh tools/build_data_kemlu.py dari PDF pengumuman. Satu instansi = satu file.',
      ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kemlu.js', 'w', encoding='utf-8').write('\n'.join(js))
print('ditulis js/instansi/kemlu.js')
