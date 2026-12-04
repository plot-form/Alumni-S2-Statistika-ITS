# Data formasi CPNS Kejaksaan Agung TA 2026 (Kepmen PANRB No. 638 Tahun 2026 tgl 11 Nov 2026, Lampiran "Rincian Penetapan Kebutuhan PNS", 69 halaman) -> js/instansi/kejagung.js
# PDF yang diberikan berupa scan dan HANYA memuat 6 halaman tabel dari 69 (Halaman 1, 2, 8, 9, 10, 69): baris B 1-37 & 147-155, C 1-47 & 943 = 94 dari ~1.098 baris.
# Data diketik manual dari gambar halaman. Saat PDF lengkap tersedia, tambahkan baris yang kurang ke RAW_B / RAW_C lalu jalankan ulang; total diperiksa terhadap 280 (B) dan 1.380 (C).
# Pakai: python3 tools/build_data_kejagung.py   (dari root proyek)
import json, re

APT = 'PROFESI APOTEKER'; FARM = 'D-III FARMASI'
SUBNEURO = 'SUBSPESIALIS NEUROLOGI-NEUROVASKULER, NEUROINTERVENSI, IMAGING, OTOLOGI, OFTALMOLOGI'
GIGI = ['D-III KEPERAWATAN GIGI', 'D-III KESEHATAN GIGI', 'D-III KESEHATAN GIGI DAN MULUT', 'D-III TERAPIS GIGI DAN MULUT']
HUKUM = ['S-1 ILMU HUKUM', 'S-1 HUKUM']
SANDI = ['S-1 ILMU KOMPUTER', 'S-1 INFORMATIKA', 'S-1 TEKNIK INFORMATIKA', 'S-1 TEKNOLOGI INFORMASI', 'S-1 SISTEM INFORMASI', 'S-1 SISTEM KOMPUTER', 'S-1 TEKNIK KOMPUTER',
         'D-IV KEAMANAN SISTEM INFORMASI', 'D-IV REKAYASA KEAMANAN SIBER', 'D-IV REKAYASA KRIPTOGRAFI', 'D-IV REKAYASA PERANGKAT KERAS KRIPTOGRAFI', 'D-IV TEKNIK KOMPUTER', 'D-IV TEKNIK KOMPUTER DAN JARINGAN']
K = lambda *ps: [{'p': p} for p in ps]
Q = {'apt': K(APT), 'aat': K(FARM), 'neuro': K(SUBNEURO), 'psi': K('PROFESI PSIKOLOGI (MINAT PSIKOLOGI KLINIS)'), 'gigi': K(*GIGI), 'jaksa': K(*HUKUM), 'sandi': K(*SANDI)}
JAB = {'apt': 'APOTEKER AHLI PERTAMA', 'aat': 'ASISTEN APOTEKER TERAMPIL', 'neuro': 'DOKTER AHLI MUDA - DOKTER SUB SPESIALIS NEUROLOGI-NEUROVASKULER, NEUROINTERVENSI, IMAGING, OTOLOGI, OFTALMOLOGI',
       'psi': 'PSIKOLOG KLINIS AHLI PERTAMA', 'gigi': 'TERAPIS GIGI DAN MULUT TERAMPIL', 'jaksa': 'JAKSA AHLI PERTAMA', 'sandi': 'SANDIMAN AHLI PERTAMA'}

# (no, kode jabatan, alokasi, satker, unit, halaman Lampiran)
# satker/unit untuk kesehatan: 'KT:<provinsi>' = Kejaksaan Tinggi <provinsi> + Klinik Adhyaksa-nya; 'PKY:<unit>' = Pusat Kesehatan Yustisial; 'BDK' = Badan Pendidikan dan Pelatihan
RAW_B = [
 (1,'apt',1,'KT:Kepulauan Bangka Belitung',1),(2,'apt',1,'KT:Maluku Utara',1),(3,'apt',3,'PKY:Klinik Adhyaksa Pusat Kesehatan Yustisial',1),(4,'apt',1,'KT:Sulawesi Barat',1),
 (5,'apt',1,'KT:Jawa Barat',1),(6,'apt',1,'KT:Maluku',1),(7,'apt',1,'KT:Nusa Tenggara Timur',1),(8,'apt',1,'KT:Kepulauan Riau',1),(9,'apt',1,'KT:Sulawesi Tenggara',1),
 (10,'apt',1,'KT:Daerah Istimewa Yogyakarta',1),(11,'apt',1,'KT:Papua Barat',1),(12,'apt',4,'PKY:Rumah Sakit Adhyaksa Jakarta',1),(13,'apt',2,'PKY:Rumah Sakit Adhyaksa Jambi',1),
 (14,'apt',1,'KT:Gorontalo',1),(15,'apt',2,'BDK',1),(16,'apt',4,'PKY:Rumah Sakit Adhyaksa Jawa Timur',1),(17,'aat',1,'KT:Kalimantan Selatan',1),
 (18,'aat',1,'KT:Maluku Utara',2),(19,'aat',1,'KT:Maluku',2),(20,'aat',1,'KT:Sulawesi Utara',2),(21,'aat',1,'KT:Sulawesi Barat',2),(22,'aat',1,'KT:Gorontalo',2),
 (23,'aat',1,'KT:Daerah Istimewa Yogyakarta',2),(24,'aat',1,'KT:Bali',2),(25,'aat',1,'KT:Kalimantan Tengah',2),(26,'aat',2,'BDK',2),(27,'aat',1,'KT:Sulawesi Tenggara',2),
 (28,'aat',1,'KT:Bengkulu',2),(29,'aat',1,'KT:Papua Barat',2),(30,'aat',1,'KT:Kepulauan Riau',2),(31,'aat',1,'KT:Nusa Tenggara Barat',2),(32,'aat',1,'KT:Papua',2),
 (33,'aat',3,'PKY:Klinik Adhyaksa Pusat Kesehatan Yustisial',2),(34,'aat',1,'KT:Kepulauan Bangka Belitung',2),(35,'aat',1,'KT:Sulawesi Tengah',2),
 (36,'neuro',1,'PKY:Rumah Sakit Adhyaksa Jawa Timur',2),(37,'neuro',1,'PKY:Rumah Sakit Adhyaksa Banten',2),
 (147,'psi',2,'PKY:Rumah Sakit Adhyaksa Jawa Timur',8),(148,'psi',1,'KT:Jawa Tengah',8),
 (149,'gigi',1,'KT:Maluku',8),(150,'gigi',1,'KT:Nusa Tenggara Timur',8),(151,'gigi',1,'KT:Papua',8),(152,'gigi',1,'KT:Sulawesi Barat',8),(153,'gigi',1,'KT:Papua Barat',8),
 (154,'gigi',1,'KT:Maluku Utara',8),(155,'gigi',1,'KT:Gorontalo',8)]
# Tenaga Teknis: (no, kode, alokasi, 'Provinsi|Kejaksaan Negeri ...', halaman)
RAW_C = [
 (1,'jaksa',3,'Jawa Barat|Cimahi',9),(2,'jaksa',3,'Jawa Tengah|Surakarta',9),(3,'jaksa',1,'Kalimantan Selatan|Hulu Sungai Utara',9),(4,'jaksa',3,'Jawa Timur|Bojonegoro',9),
 (5,'jaksa',3,'Jawa Tengah|Kabupaten Tegal',9),(6,'jaksa',3,'Jawa Tengah|Kota Semarang',9),(7,'jaksa',3,'Jawa Barat|Kabupaten Tasikmalaya',9),(8,'jaksa',3,'Jawa Tengah|Kota Pekalongan',9),
 (9,'jaksa',3,'Jawa Barat|Kota Sukabumi',9),(10,'jaksa',3,'Jawa Tengah|Kota Magelang',9),(11,'jaksa',3,'Jawa Barat|Kota Cirebon',9),(12,'jaksa',3,'Jawa Barat|Kabupaten Sukabumi',9),
 (13,'jaksa',2,'Bengkulu|Kaur',9),(14,'jaksa',2,'Sumatera Selatan|Ogan Komering Ilir',9),(15,'jaksa',2,'Jambi|Tebo',9),(16,'jaksa',2,'Bengkulu|Bengkulu Utara',9),(17,'jaksa',2,'Jambi|Merangin',9),
 (18,'jaksa',3,'Jawa Barat|Cianjur',9),(19,'jaksa',3,'Jawa Barat|Kabupaten Bogor',9),(20,'jaksa',3,'Jambi|Jambi',9),(21,'jaksa',2,'Riau|Kampar',9),(22,'jaksa',3,'Riau|Pekanbaru',9),
 (23,'jaksa',2,'Aceh|Lhokseumawe',9),(24,'jaksa',2,'Sumatera Utara|Asahan',9),
 (25,'jaksa',2,'Sumatera Selatan|Ogan Komering Ulu Timur',10),(26,'jaksa',2,'Sumatera Utara|Labuhan Batu',10),(27,'jaksa',3,'Banten|Kabupaten Tangerang',10),(28,'jaksa',2,'Maluku Utara|Ternate',10),
 (29,'jaksa',2,'Papua|Jayapura',10),(30,'jaksa',3,'Bali|Denpasar',10),(31,'jaksa',2,'Sulawesi Selatan|Makassar',10),(32,'jaksa',2,'Sulawesi Tenggara|Bau-Bau',10),(33,'jaksa',2,'Kepulauan Riau|Batam',10),
 (34,'jaksa',2,'Nusa Tenggara Barat|Mataram',10),(35,'jaksa',2,'Kalimantan Timur|Kutai Kartanegara',10),(36,'jaksa',3,'Jawa Timur|Tanjung Perak',10),(37,'jaksa',2,'Sulawesi Tengah|Palu',10),
 (38,'jaksa',2,'Papua Barat|Sorong',10),(39,'jaksa',2,'Papua Barat|Manokwari',10),(40,'jaksa',2,'Gorontalo|Kota Gorontalo',10),(41,'jaksa',2,'Kepulauan Riau|Tanjung Pinang',10),
 (42,'jaksa',3,'Banten|Tangerang Selatan',10),(43,'jaksa',3,'Banten|Kota Tangerang',10),(44,'jaksa',2,'Maluku|Ambon',10),(45,'jaksa',2,'Sulawesi Selatan|Palopo',10),(46,'jaksa',3,'Bali|Badung',10),
 (47,'jaksa',2,'Kalimantan Timur|Balikpapan',10),
 (943,'sandi',1,'Riau|Rokan Hilir',69)]

formasi = []
for kat, raw in (('B', RAW_B), ('C', RAW_C)):
    for no, kode, alo, loc, hal in raw:
        if kat == 'B':
            if loc.startswith('KT:'): prov = loc[3:]; satker, unit, p = f'Kejaksaan Tinggi {prov}', f'Klinik Adhyaksa Kejaksaan Tinggi {prov}', prov
            elif loc == 'BDK': satker, unit, p = 'Badan Pendidikan dan Pelatihan', 'Klinik Adhyaksa Badan Pendidikan dan Pelatihan Kejaksaan Agung', ''
            else: satker, unit, p = 'Pusat Kesehatan Yustisial', loc[4:], ''
        else:
            p, kn = loc.split('|'); satker, unit = f'Kejaksaan Tinggi {p}', f'Kejaksaan Negeri {kn}'
        f = {'id': f'{kat}-{no}', 'jabatan': JAB[kode], 'jenis': 'Fungsional', 'satker': satker, 'unit': unit}
        if p: f['provinsi'] = p
        f.update({'kualifikasi': Q[kode], 'kuota': {'umum': alo}, 'hal': hal})
        formasi.append(f)

ids = [f['id'] for f in formasi]; assert len(ids) == len(set(ids)), 'id ganda'
tot = {k: sum(f['kuota']['umum'] for f in formasi if f['id'].startswith(k)) for k in 'BC'}
n = {k: sum(1 for f in formasi if f['id'].startswith(k)) for k in 'BC'}
assert (n['B'], n['C']) == (46, 48), n
print('baris', n, 'alokasi tertranskripsi', tot, '(Lampiran: B=280, C=1380)')

meta = dict(id='kejagung', nama='Kejaksaan Agung Republik Indonesia', singkatan='KEJAGUNG', tahun=2026, nomorPengumuman='Kepmen PANRB No. 638 Tahun 2026',
  sumber='https://sscasn.bkn.go.id',
  catatan=f'DATA PARSIAL. Bersumber dari Lampiran Kepmen PANRB No. 638 Tahun 2026 tanggal 11 November 2026 tentang Penetapan Kebutuhan PNS di Lingkungan Kejaksaan Agung TA 2026 (total Lampiran: Tenaga Kesehatan 280 + Tenaga Teknis 1.380 = 1.660 formasi, 69 halaman). '
          f'PDF yang tersedia hanya memuat halaman 1, 2, 8, 9, 10, dan 69 dari Lampiran, sehingga baru {n["B"]+n["C"]} baris yang tercatat ({tot["B"]} formasi Tenaga Kesehatan: Apoteker, Asisten Apoteker, Dokter Subspesialis, Psikolog Klinis, Terapis Gigi dan Mulut; {tot["C"]} formasi Tenaga Teknis: Jaksa dan Sandiman). '
          'Nomor baris di id (B-/C-) mengikuti nomor di Lampiran. Lampiran hanya mencantumkan "alokasi CPNS" tanpa rincian jalur, sehingga semua dicatat sebagai jalur umum. Syarat STR jabatan fungsional kesehatan merujuk SE Dirjen SDM Kesehatan HK.02.02/F/4023/2026; '
          'syarat jabatan pelaksana teknisi merujuk Lampiran III Kepmen PANRB 282 Tahun 2025. Pengumuman seleksi (syarat usia, IPK, jadwal) belum tercakup. Pengisian formasi dilakukan oleh Pejabat Pembina Kepegawaian Kejaksaan Agung.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - Kejaksaan Agung TA 2026 (PARSIAL, lihat meta.catatan)', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
      'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kejagung.js', 'w').write('\n'.join(js)); print('ditulis js/instansi/kejagung.js')
