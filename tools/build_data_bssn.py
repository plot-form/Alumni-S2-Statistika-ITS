# Data formasi CPNS BSSN TA 2026 (Pengumuman No. PENG.102/BSSN/SU/KP.02.01/11/2026, Lampiran I hal. 13) -> js/instansi/bssn.js
# Hanya 1 jabatan (Pengadministrasi Perkantoran, lulusan SMA/MA/SMK): 200 formasi = 196 umum + 4 disabilitas. Tidak ada rincian per lokasi di pengumuman.
# Pakai: python3 tools/build_data_bssn.py   (dari root proyek; data diketik manual dari lampiran, total divalidasi 200)
import json
IPA = 'IPA untuk yang tidak menggunakan Kurikulum Merdeka; semua jurusan untuk lulusan Kurikulum Merdeka'
Q = [{'p': 'SMA IPA', 's': IPA}, {'p': 'MADRASAH ALIYAH IPA', 's': IPA}] + [{'p': p} for p in [
    'SMK KOMPUTER', 'SMK TEKNIK ELEKTRONIKA INDUSTRI', 'SMK TEKNIK ELEKTRONIKA KOMUNIKASI', 'SMK ELEKTRONIKA', 'SMK ELEKTRO',
    'SMK INFORMATIKA JURUSAN KOMPUTER TEKNIK JARINGAN', 'SMK REKAYASA PERANGKAT LUNAK', 'SMK AUDIO VIDEO', 'SMK TEKNIK AUDIO VIDEO',
    'SMK TEKNIK INFORMATIKA', 'SMK TEKNIK INFORMASI DAN KOMUNIKASI']]
f = {'id': '1', 'jabatan': 'PENGADMINISTRASI PERKANTORAN', 'jenis': 'Pelaksana', 'satker': 'BSSN',
     'unit': 'Jakarta / Depok / Bogor / Yogyakarta / Batam (pembagian per lokasi tidak dirinci)',
     'kualifikasi': Q, 'kuota': {'umum': 196, 'disabilitas': 4}, 'hal': 13}
assert sum(f['kuota'].values()) == 200
meta = dict(id='bssn', nama='Badan Siber dan Sandi Negara', singkatan='BSSN', tahun=2026, nomorPengumuman='PENG.102/BSSN/SU/KP.02.01/11/2026', sumber='https://www.bssn.go.id/cpns-bssn-2026/',
  catatan='Data dari Lampiran I Pengumuman Seleksi Pengadaan CPNS BSSN TA 2026 No. PENG.102/BSSN/SU/KP.02.01/11/2026 tanggal 26 November 2026: 1 jabatan (Pengadministrasi Perkantoran), 200 formasi (196 umum + 4 disabilitas) untuk lulusan SMA/MA/SMK. Pendaftaran 27 November s.d. 21 Desember 2026 di sscasn.bkn.go.id. Syarat: usia 18-35 tahun (berdasarkan ijazah), sudah memiliki ijazah (SKL tidak berlaku), nilai rapor matematika dan bahasa Inggris (teori) masing-masing minimal 80,00 pada semester I-VI, tidak buta warna, bersedia piket 24/7 dan ditempatkan di seluruh unit BSSN/seluruh Indonesia atau luar negeri, bersedia mengabdi minimal 5 tahun. Pelamar boleh memakai nilai SKD CPNS 2024 sesuai Kepmen PANRB 674/2026. SKB: CAT 50%, Seleksi Potensi 50%, serta Seleksi Kesehatan dan Litpers (menggugurkan).')
js = ['/* ================================================================', ' * DATA FORMASI CPNS — BSSN TA 2026', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
      'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [', '  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',', ' ]', '});', '']
open('js/instansi/bssn.js', 'w').write('\n'.join(js)); print('ditulis js/instansi/bssn.js')
