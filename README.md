# Plot Alumni S2 Statistika ITS CPNS 2026

Web statis (tanpa build) untuk memetakan alumni yang akan mendaftar CPNS ke formasi yang tersedia. Cocok untuk GitHub Pages.

## Deploy ke GitHub Pages
1. Buat repo baru, upload seluruh isi folder ini (index.html, css/, js/, tools/).
2. Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/ (root)`.
3. Buka `https://<username>.github.io/<nama-repo>/`.

> Beranda berupa tabel alumni: ketik nama, lalu kolom Instansi, Jabatan, Kualifikasi, Penempatan, Jalur diisi dengan memilih dari daftar yang diambil dari file `js/instansi/*.js`. Satu alumni bisa punya beberapa pilihan formasi: buka menu **⋮** di barisnya lalu pilih *Tambah formasi lain* (atau ketik nama yang sama lagi) dan pilihan baru muncul di bawah namanya sebagai "Pilihan 2, 3, …". Alumni dikenali dari **nama** (huruf besar/kecil diabaikan), jadi dua orang bernama sama akan dianggap satu orang. Kuota dihitung per alumni unik, bukan per baris. Data alumni disimpan di localStorage browser masing-masing (tidak ikut ke repo); untuk berbagi antar pengurus dan cadangan, pakai Google Sheet (lihat bagian Multi-user). Unduh Excel/CSV lewat tab Rekap.

## Kunci baris (anti salah klik)
Baris alumni yang sudah terplot lengkap otomatis **terkunci** (hanya baca, tampak polos tanpa kotak). Untuk mengubah: klik **✏️** di kolom aksi atau **klik ganda** pada baris; setelah selesai klik **✓** untuk mengunci lagi. Baris baru atau yang belum lengkap selalu terbuka. Hapus (menu **⋮** → *Hapus*) tetap meminta konfirmasi. Status kunci hanya di layar (tidak disimpan), jadi setelah reload semua baris lengkap terkunci lagi. Logika di `js/app.js` (`OPENED`, `isLocked`).

## Navigasi halaman (URL)
| URL | Halaman |
|---|---|
| `/Alumni-ITS/` (tanpa hash) | otomatis ke `#Daftar-Alumni` |
| `/Alumni-ITS/#Daftar-Alumni` | Daftar Alumni |
| `/Alumni-ITS/#Rekap-Plot` | Rekap Plot |
| `/Alumni-ITS/#Jelajah-Formasi` | Jelajah Formasi (semua instansi) |
| `/Alumni-ITS/#Jelajah-Formasi/BGN` | Jelajah Formasi, terfilter instansi (klik logo / pilih dropdown instansi; nama = singkatan instansi) |

Reload, tombol back/forward, dan link yang dibagikan membuka halaman yang sama. `404.html` mengalihkan URL berbentuk path (`/Alumni-ITS/Jelajah-Formasi/BGN`) ke bentuk hash di atas. Logikanya ada di `js/app.js` (bagian "navigasi halaman lewat URL").

## Fitur bantu plotting
- **Peringatan duplikat & konflik** (banner di atas Daftar Alumni dan Rekap Plot; hanya tampil bila ada masalah): kuota terlampaui per jalur, alumni yang memilih formasi yang sama dua kali, nama yang mirip (kemungkinan satu orang ditulis dua kali), dan alumni yang terplot di beberapa formasi. Baris konflik diberi warna merah; "lihat baris" melompat ke barisnya.

## Struktur
```
index.html
css/style.css
js/config.js                  ← daftar instansi yang dimuat
js/app.js                     ← logika aplikasi (tidak perlu diubah per instansi)
js/instansi/kemdiktisaintek.js ← data formasi 1 instansi = 1 file
js/instansi/kemenag.js         ← Kemenag: 2.319 formasi dosen (5.711 umum + 117 disabilitas + 12 Papua)
tools/extract_kemdiktisaintek.py ← skrip ekstraksi PDF → data
tools/extract_kemenag.py, build_data_kemenag.py ← skrip ekstraksi Lampiran II Kemenag
js/instansi/polri.js           ← Polri: 605 formasi (722 umum, 9 cum laude, 15 disabilitas, 4 Papua)
tools/build_data_polri.py      ← skrip ekstraksi Lampiran A Polri (item 1-5 & 603-605 dari halaman scan ditranskripsi manual)
js/instansi/bps.js             ← BPS: 799 formasi (Pranata Komputer & Statistisi Ahli Pertama; 6.610 umum, 148 disabilitas, 527 Papua)
tools/build_data_bps.py        ← skrip ekstraksi Lampiran 1 BPS (dari teks hasil konversi PDF; total divalidasi terhadap 7.285)
js/instansi/bin.js             ← BIN: 232 formasi (300 orang, semua jalur umum); syarat khusus (jenis kelamin, TOEFL, dll.) ada di kolom syarat tiap kualifikasi
tools/build_data_bin.py        ← skrip ekstraksi PDF scan BIN (OCR dirapikan, total divalidasi terhadap 300; sampel dicek ke gambar halaman)
js/instansi/kemenhut.js        ← Kemenhut: 3.250 formasi (70.000 kuota: 69.274 umum, 26 disabilitas, 700 Papua); daftar kualifikasi dipakai bersama lewat kualSets + kq
tools/extract_kemenhut.py, build_data_kemenhut.py ← skrip ekstraksi Lampiran Kemenhut (per 60 halaman, total divalidasi terhadap 69.274/26/700)
js/instansi/bpkp.js            ← BPKP: 554 baris penempatan, 21 jabatan/sub-jabatan, total 2.007 formasi (1.966 umum + 41 disabilitas)
tools/build_data_bpkp.py       ← skrip ekstraksi Lampiran I (kualifikasi) & II (penempatan) BPKP langsung dari PDF (pdfplumber); total divalidasi terhadap 2.007 dan per jabatan terhadap Lampiran I
js/instansi/bgn.js             ← BGN: 511 entri (509 baris Lampiran + 1 disabilitas Biro Umum + 1 Papua), total 1.618 formasi (1.563 umum, 33 disabilitas, 6 Papua, 16 cum laude)
tools/build_data_bgn.py        ← skrip ekstraksi Lampiran BGN langsung dari PDF (pdfplumber); total divalidasi terhadap 1.618 dan per jabatan terhadap rekap; cum laude/disabilitas/Papua dipisah dari kuota umum per baris (yang tak terperinci: 1 per formasi dikurangi dari baris terkait, pendekatan)
js/instansi/bpk.js             ← BPK: 206 baris penempatan, 14 jabatan, total 952 formasi (920 umum + 12 Papua + 20 disabilitas); jalur umum/Papua/disabilitas digabung per baris dalam `kuota`
tools/build_data_bpk.py        ← skrip ekstraksi Lampiran 2 BPK langsung dari PDF (pdfplumber); total divalidasi terhadap 952 dan per jabatan/regional terhadap Lampiran 1
js/instansi/bssn.js            ← BSSN: 1 jabatan (Pengadministrasi Perkantoran, lulusan SMA/MA/SMK), 200 formasi (196 umum + 4 disabilitas); prodi SMA/MA/SMK ada di filter jenjang
tools/build_data_bssn.py       ← pembangkit data BSSN (diketik manual dari Lampiran I, total divalidasi 200)
js/instansi/kejagung.js        ← Kejagung: DATA PARSIAL, 94 baris / 175 formasi dari Lampiran Kepmen PANRB 638/2026 (total resmi 1.660: 280 kesehatan + 1.380 teknis); PDF sumber hanya memuat 6 dari 69 halaman
tools/build_data_kejagung.py   ← pembangkit data Kejagung (scan, diketik manual dari halaman yang ada); tambahkan baris di RAW_B / RAW_C saat PDF lengkap tersedia, lalu jalankan ulang
js/instansi/kemenham.js        ← KEMENHAM: 8 jabatan, total 1.000 formasi (895 umum + 25 disabilitas + 10 cum laude + 70 Papua); penempatan hanya "Unit Pusat" / "Unit Pusat dan Wilayah" (tidak dirinci per unit)
tools/build_data_kemenham.py   ← pembangkit data KEMENHAM (diketik manual dari Lampiran I, total divalidasi terhadap baris TOTAL 895/25/10/70)
js/instansi/kemenkum.js        ← KEMENKUM: 15 jabatan, total 1.297 formasi (1.219 umum + 26 cum laude + 26 disabilitas + 26 OAP); penempatan hanya "Unit Pusat" / "Unit Pusat dan Kantor Wilayah" / "Unit Pusat dan Balai Pelatihan Hukum"
tools/build_data_kemenkum.py   ← pembangkit data KEMENKUM (diketik manual dari Lampiran, total divalidasi terhadap baris Jumlah Kebutuhan 1.219/26/26/26 dan per jabatan)
js/instansi/kemenkes.js        ← KEMENKES: 9.922 baris PDF (29 baris kembar digabung → 9.893 formasi), 94 jabatan, total 12.612 formasi (Tenaga Medis 10.873 + Tenaga Kesehatan 1.739); PDF sumber tidak merinci jalur sehingga seluruhnya dicatat jalur umum; id formasi A-<no> (medis) / B-<no> (kesehatan); data diringkas lewat tabel acuan (J/S/R) di dalam file
tools/build_data_kemenkes.py   ← skrip ekstraksi PDF Kemenkes (pdfplumber, per 60 halaman); jalankan: python3 tools/build_data_kemenkes.py <pdf>; total dan urutan nomor divalidasi terhadap 8.560/10.873 dan 1.362/1.739
js/instansi/kemendikdasmen.js  ← KEMENDIKDASMEN: 1.165 baris, total 3.187 formasi (3.123 umum + 64 disabilitas); SNT 1.460 (guru 1.154 + teknis 306) per regional, UUP/UPT 1.727; JF Guru tanpa kualifikasi di lampiran (mengacu Kepdirjen GTK 59/2026, wajib sertifikat pendidik)
tools/build_data_kemendikdasmen.py ← skrip ekstraksi Lampiran I dari teks PDF; jalankan: python3 tools/build_data_kemendikdasmen.py <teks.txt> --tulis; total divalidasi terhadap 3.187/64, SNT 1.460, guru 1.154, UUP/UPT 1.727
js/instansi/kemenkop.js         ← KEMENKOP: 240 baris penempatan, 33 jabatan, total 986 formasi (936 umum + 10 lulusan terbaik/cum laude + 20 disabilitas + 20 Papua); kuota tiap jalur sudah dirinci per baris di Lampiran I; unit ditulis "Satker › Unit – Subunit" (Deputi/Sekretariat Kementerian/Inspektorat)
tools/build_data_kemenkop.py   ← skrip ekstraksi Lampiran I Kemenkop langsung dari PDF (pdfplumber); jalankan: python3 tools/build_data_kemenkop.py <pdf>; total divalidasi terhadap 986 (936/10/20/20) dan per jabatan terhadap Tabel 1; tata letak kolom tiap halaman dibaca otomatis (hal. 53 berbeda)
js/instansi/kemendukbangga.js   ← KEMENDUKBANGGA/BKKBN: 135 baris penempatan, 15 jabatan, 35 lokasi (Pusat, 29 Perwakilan Provinsi, 6 UPT Balai Diklat), total 1.049 formasi (966 umum + 21 disabilitas + 52 cum laude + 10 Papua; 938 JF Penyuluh KB/PLKB + 111 non-PKB/PLKB & pelaksana); kualifikasi per lokasi & jabatan dari Lampiran I; kolom `provinsi` diisi per lokasi
tools/build_data_kemendukbangga.py ← skrip ekstraksi Lampiran II (kuota) & Lampiran I (kualifikasi) langsung dari PDF (pdfplumber); jalankan: python3 tools/build_data_kemendukbangga.py <pdf>; total divalidasi terhadap 1.049 (966/21/52/10) dan setiap baris kuota harus punya kualifikasi
js/instansi/kemlu.js             ← KEMLU: 22 baris (kelompok kualifikasi) di 14 jabatan, total 285 formasi (273 umum + 6 Papua + 6 disabilitas; jabatan 1-13 fungsional, 14 pelaksana); kuota per kualifikasi, kolom unit = daftar unit penempatan di Pusat (penempatan final oleh Panitia Seleksi)
tools/build_data_kemlu.py      ← pembangkit data Kemlu (PDF scan, ditranskripsi manual dari tabel Bagian II hal. 2-7; total divalidasi terhadap 285 dan per jabatan)
js/instansi/kkp.js               ← KKP: 468 baris penempatan, 60 jabatan, total 2.132 formasi (2.091 umum Lampiran I + 6 disabilitas + 35 Papua Lampiran III); satker = unit eselon I, unit = unit penempatan di bawahnya; syarat wajib tambahan (BST/ANKAPIN/ATKAPIN, STR, TOEFL/IELTS) ada di kolom syarat tiap kualifikasi; jenis: Fungsional / Pelaksana / Awak Kapal Negara
tools/build_data_kkp.py        ← skrip ekstraksi Lampiran I & III KKP langsung dari PDF (pdfplumber; nama jabatan dibaca dari posisi kata + garis tabel karena sel No/Jabatan digabung lintas halaman); jalankan: python3 tools/build_data_kkp.py <KKP.pdf>; total divalidasi terhadap 452 baris (= jumlah penanda "Tidak Dapat" di PDF), 60 jabatan berurutan, 2.091/6/35
js/instansi/ma.js               ← MAHKAMAH AGUNG: 18 jabatan, total 4.430 formasi (4.321 umum + 89 disabilitas + 20 Papua); penempatan "Mahkamah Agung dan Badan Peradilan di bawahnya" (rincian satker ada di Lampiran I yang belum dimuat); syarat IPK/TOEFL/usia/tinggi badan ada di kolom syarat tiap kualifikasi
tools/build_data_ma.py         ← pembangkit data MA (diketik manual dari tabel Bab II pengumuman 34/SEK/PENG.KP1.1.2/XI/2026; total divalidasi terhadap 4.430 dan per jabatan)
```

## Menambah instansi baru
1. Buat `js/instansi/<nama>.js`:
```js
CPNS.register({
  meta: { id:'kemenkeu', nama:'Kementerian Keuangan', singkatan:'KEMENKEU', tahun:2026, sumber:'https://…' },
  formasi: [
    { id:'1', jabatan:'ANALIS KEUANGAN AHLI PERTAMA', jenis:'Fungsional Non-Dosen',
      satker:'Sekretariat Jenderal', unit:'Biro Keuangan', kode:'1234', provinsi:'',
      kualifikasi:[ {p:'S-1 AKUNTANSI'}, {p:'S-1 MANAJEMEN', s:'syarat tambahan (opsional)'} ],
      kuota:{ umum:2, cumlaude:1, disabilitas:0, papua:0 },   // jalur dengan 0 boleh dihilangkan
      hal:12 }                                                 // halaman di PDF (opsional)
  ]
});
```
2. Tambahkan `'kemenkeu'` ke `INSTANSI_FILES` di `js/config.js`.

Opsional (instansi besar): taruh `kualSets:[ [ {p:..}, .. ], .. ]` di sejajar `meta` lalu tulis `kq:<indeks>` di formasi sebagai pengganti `kualifikasi` agar file lebih kecil.

Catatan: awali `kualifikasi.p` dengan jenjang (`D-III`, `D-IV`, `S-1`, `S-2`, `S-3`, `PROFESI`, `SPESIALIS`, `SUBSPESIALIS`) agar pencocokan prodi bekerja. `id` harus unik per instansi.

## Multi-user: simpan data di Google Sheet (Apps Script)
1. Buat Google Sheet baru → **Extensions → Apps Script**, hapus isi default, tempel isi `apps-script/Code.gs`, simpan.
2. **Project Settings → Script properties → Add**: nama `KODE`, nilai = kode akses rahasia yang dibagikan ke pengisi. (Opsional: lewati langkah ini jika tidak ingin memakai kode - web akan terbuka untuk siapa saja yang punya link.)
3. **Deploy → New deployment → Web app** · Execute as: *Me* · Who has access: *Anyone* → Deploy → izinkan akses → salin URL berakhiran `/exec`.
4. Tempel URL itu ke `API_URL` di `js/config.js`, commit, tunggu GitHub Pages ter-update.
5. Buka web, masukkan kode akses saat diminta (tersimpan di browser tersebut). Data di sheet **Alumni** (dibuat otomatis) dibaca ulang tiap 15 detik.

Hapus di web **tidak membuang** data: barisnya dipindah ke sheet `dihapus sementara` (otomatis dibuat, tidak tampil di web). Untuk memulihkan: buka sheet itu, blok barisnya, lalu menu **Alumni → Pulihkan baris terpilih**. Menu **Alumni → Kosongkan sampah** membuang yang lebih dari 30 hari. Menu `Alumni` muncul setelah Sheet dimuat ulang. Jika `Code.gs` diubah, lakukan **Deploy → Manage deployments → Edit → New version**. Jangan ubah header/kolom pertama (`id`) di sheet. Jika dua orang mengedit alumni yang sama bersamaan, perubahan terakhir yang menang.


## Peta sebaran formasi (tab Rekap)
Di bawah tabel Rekap ada peta provinsi Indonesia. Satu dot = satu formasi yang sudah terisi alumni (hijau = dalam kuota, merah = melebihi kuota); dot diletakkan di dalam provinsinya dan menampilkan detail saat kursor diarahkan.
- Provinsi sebuah formasi ditentukan oleh `js/wilayah.js` dengan urutan: (1) kolom `provinsi` bila ada; (2) nama kabupaten/kota di teks penempatan (misalnya "PUSKESMAS OKA KAB. FLORES TIMUR") lewat tabel `js/kabupaten.js`; (3) nama provinsi, singkatan Polda, atau nama kota/kampus/rumah sakit/taman nasional/DAS di teks; (4) unit kantor pusat (sekretariat, biro, direktorat, deputi, dst.) yang tidak menyebut daerah **diasumsikan di Jakarta** dan ditandai dot abu-abu. Formasi yang lokasinya tetap tidak bisa ditentukan tidak tampil di peta, hanya dihitung di keterangan di bawahnya.
- Jika ada nama unit baru yang belum terpetakan, tambahkan kata kuncinya ke `KOTA` / `KOTA_EXTRA` di `js/wilayah.js`.
- `js/kabupaten.js` dibuat oleh `tools/build_kabupaten.py` dari GeoJSON kabupaten 38 provinsi (sumber yang sama).
- **Tampilan Kabupaten/Kota** (tombol di atas peta; bawaannya Provinsi, pilihan diingat di browser): batas kabupaten/kota diwarnai makin pekat menurut jumlah formasi terisi, batas provinsi digambar sebagai garis. Lingkaran kecil di tiap kabupaten/kota menandai statusnya (hijau = semua dalam kuota, merah = ada yang melebihi kuota, abu-abu = unit pusat). Klik kabupaten atau lingkarannya (HP: ketuk dua kali pada lingkaran) untuk melihat daftar formasinya; daftar peringkat ikut berganti ke kabupaten/kota. Formasi yang kabupaten/kotanya belum diketahui tetap tampil sebagai dot kecil di dalam provinsinya. Tombol *Provinsi* mengembalikan tampilan lama (satu dot = satu formasi).
- Kabupaten/kota sebuah formasi dicari `js/wilayah.js` (`WILAYAH.kab(f)`) dari: "Kab./Kota ..." di teks penempatan; nama kota di tabel `KOTA`; tabel `UNIT_KAB` (kampus, rumah sakit, taman nasional yang namanya tidak menyebut daerah, letak kantor induknya); `BKSDA` (kantor di ibu kota provinsi); lalu pemindai longgar nama kabupaten yang provinsinya cocok. Tambahkan unit baru ke `UNIT_KAB` bila lingkarannya belum muncul di kabupaten yang benar.
- `js/peta-kab.js` (batas 514 kabupaten/kota, disederhanakan) dan `js/kab-titik.js` (titik di dalam tiap kabupaten untuk lingkaran) dibuat oleh `tools/build_kab_geo.py` dari Shapefile `Kab_Kota` (github.com/Alf-Anas/batas-administrasi-indonesia). Jalankan `python tools/build_kab_geo.py Kab_Kota.shp 0.02` dari folder proyek (butuh numpy; angka terakhir = toleransi penyederhanaan dalam derajat, makin kecil makin rinci dan makin besar berkasnya). Nama kabupaten dicocokkan ke kunci `js/kabupaten.js` sehingga `wilayah.js` tidak perlu berubah.
- `js/peta.js` dibuat otomatis oleh `tools/build_peta.py` dari GeoJSON 38 provinsi (github.com/ardian28/GeoJson-Indonesia-38-Provinsi): `python tools/build_peta.py provinsi.json`.
