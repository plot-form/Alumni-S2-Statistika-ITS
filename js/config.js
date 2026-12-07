// Daftar instansi yang dimuat. Setiap nama = satu file di js/instansi/<nama>.js
// Untuk menambah instansi baru: buat file js/instansi/<nama>.js lalu tambahkan namanya di sini.
const INSTANSI_FILES = ['kemdiktisaintek', 'kemenag', 'polri', 'bps', 'bin', 'bpkp', 'kemenhut', 'bgn', 'bpk', 'bssn', 'kejagung', 'kemenham', 'kemenkum', 'kemenkes', 'kemendikdasmen', 'kemenkop', 'kemendukbangga', 'kemlu', 'kkp', 'ma'];

// Isi dengan URL Web App Apps Script (berakhiran /exec) agar data alumni tersimpan di Google Sheet dan bisa diisi banyak orang.
// Kosongkan untuk mode lokal (data hanya di browser masing-masing).

const API_URL = 'https://script.google.com/macros/s/AKfycbyWYedPKZDemJ8uHA6RMKG1NUAuV5CK-nar-L-1SjsFgF9p6Y5TResGoE3LW_s-6D8/exec';

