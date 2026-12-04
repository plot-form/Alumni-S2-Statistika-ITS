# Ekstraksi Pengumuman PNS KKP TA 2026 (No. B.1389/SJ/KP.310/XI/2026) -> js/instansi/kkp.js
# Sumber: hal. 13-82 (Lampiran I: kebutuhan umum), hal. 86-88 (Lampiran III: disabilitas & Putra/Putri Papua).
# Lampiran II (rencana unit penempatan per kelompok SSCASN) tidak dimuat karena sudah tercermin di kolom unit Lampiran I.
# Pakai: python3 tools/build_data_kkp.py <KKP.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections
pdf = pdfplumber.open(sys.argv[1])
sp = lambda s: re.sub(r'\s+', ' ', (s or '').replace('\n', ' ')).strip()
def fix(s):   # sambung kata terpotong di akhir baris: "S- 1", "D -IV", "Perundang- undangan"
    s = re.sub(r'\b([SD]) ?- ?(1|2|3|III|IV)\b', r'\1-\2', s)
    s = re.sub(r'Perundang- ?[Uu]ndangan', 'Perundang-undangan', s)
    return s.strip()
rp = lambda s: int(re.sub(r'\D', '', s) or 0)

def baca(h1, h2, dis_col):
    """Baca tabel hal. h1..h2. dis_col=True untuk Lampiran I (ada kolom 'Dapat Diisi Disabilitas').
    Sel No/Nama Jabatan digabung lintas baris & halaman sehingga extract_tables() sering kehilangannya (mis. jabatan 53, 59):
    nama jabatan dibaca dari posisi kata + garis horizontal kolom kiri; isi kolom lain dari extract_tables()."""
    R, jno, jab, jalur = [], 0, '', 'umum'
    for pi in range(h1 - 1, h2):
        pg = pdf.pages[pi]
        W = pg.extract_words()
        K = sorted([w for w in W if w['text'] == 'Kualifikasi'], key=lambda w: w['top'])
        vx = []
        for x in sorted(e['x0'] for e in pg.edges if e['orientation'] == 'v' and e['height'] > 15):   # batas kolom (garis vertikal)
            if not vx or x - vx[-1] > 3: vx.append(x)
        x0c, xno, xk, xj, xu = vx[:5]        # kiri tabel, kanan No, kanan Nama Jabatan, kiri Jumlah, kiri Unit
        # zona judul kolom (bisa dua pada satu halaman: Lampiran III) tidak ikut dibaca sebagai data
        zones = []
        for kw in K:
            mb = max(w['bottom'] for w in W if w['text'] in ('Maksimal', 'Formasi', 'Disabilitas') and abs(w['top'] - kw['top']) < 25)
            zones.append((kw['top'] - 12, mb + 2))
        inz = lambda y: any(a <= y <= b for a, b in zones)
        ymin = zones[0][0]
        # judul subbagian Lampiran III (Penyandang Disabilitas / Putra-Putri Papua) + posisinya
        marks = sorted([(w['top'], 'disabilitas') for w in W if w['text'] == 'Penyandang' and w['x0'] < xno] +
                       [(w['top'], 'papua') for w in W if w['text'].startswith('Putra') and w['x0'] < xno])
        # awal tiap baris data = angka di kolom Jumlah Formasi
        starts = sorted(w['top'] for w in W if w['text'].isdigit() and xj - 3 <= w['x0'] < xu - 3 and w['top'] > ymin and not inz(w['top']))
        # batas blok jabatan = garis horizontal yang melintasi kolom No & Nama Jabatan
        ed = sorted({round(e['top']) for e in pg.edges if e['orientation'] == 'h' and x0c - 3 <= e['x0'] < xk - 5 and e['x1'] > x0c + 5
                     and not inz(e['top']) and e['top'] > ymin} | {round(b) for a, b in zones})   # + dasar judul kolom = awal data
        ed2 = []
        for y in ed:
            if not ed2 or y - ed2[-1] > 3: ed2.append(y)
        left = [w for w in W if w['x1'] <= xk + 1 and w['top'] > ymin and not inz(w['top']) and 'Dokumen' not in w['text'] and w['top'] < 560]
        blocks = []
        for k, y0 in enumerate(ed2):
            y1 = ed2[k + 1] if k + 1 < len(ed2) else 9999
            ws = sorted([w for w in left if y0 - 2 <= w['top'] < y1 - 2], key=lambda w: (round(w['top']), w['x0']))
            no = next((w['text'] for w in ws if w['x0'] < xno and w['text'].isdigit()), '')
            nm = ' '.join(w['text'] for w in ws if not (w['x0'] < xno and w['text'].isdigit()))
            blocks.append((y0, no, sp(nm)))
        rows = []
        for t in pg.extract_tables():
            for r in t:
                c = [sp(x) for x in r]
                if c[0].startswith('Penyandang') or c[0].startswith('Putra'): continue
                if not any(c) or c[0] == 'No' or c[1] == 'Nama Jabatan': continue
                rows.append(c)
        assert len(rows) == len(starts), ('jumlah baris tabel != jumlah angka formasi', pi + 1, len(rows), len(starts))
        for c, y in zip(rows, starts):
            for my, mj in marks:
                if my < y: jalur = mj; 
            if jalur != (R[-1]['jalur'] if R else 'umum') and R and R[-1]['jalur'] != jalur: jno, jab = 0, ''
            b = [b for b in blocks if b[0] <= y + 2]
            if b and b[-1][2] and (b[-1][1] or b[-1][2]):
                if b[-1][1]: jno = int(b[-1][1])
                jab = b[-1][2]
            if dis_col: no, nj, kq, jm, un, di, ds, g1, g2 = c
            else: no, nj, kq, jm, un, ds, g1, g2 = c; di = ''
            R.append(dict(jalur=jalur, jno=jno, jab=jab, kual=kq, jml=int(jm), unit=un, dis=di, desk=ds, g1=rp(g1), g2=rp(g2), hal=pi + 1))
    return R

A = baca(13, 82, True)      # Lampiran I  : kebutuhan umum
B = baca(86, 88, False)     # Lampiran III: disabilitas & Putra/Putri Papua

# ---- validasi ----
assert all(r['dis'] == 'Tidak Dapat' for r in A)
assert [k for k in dict.fromkeys(r['jno'] for r in A)] == list(range(1, 61))        # 60 jabatan berurutan
assert len(A) == 452 and sum(r['jml'] for r in A) == 2091                            # 452 = jumlah penanda "Tidak Dapat" di PDF
assert (sum(r['jml'] for r in B if r['jalur'] == 'disabilitas'), sum(r['jml'] for r in B if r['jalur'] == 'papua')) == (6, 35)
for lst in (A, B):                                                                   # sel kualifikasi yang digabung -> ikut baris di atasnya
    for i, r in enumerate(lst):
        if not r['kual']:
            assert i and lst[i - 1]['jab'] == r['jab'] and lst[i - 1]['jalur'] == r['jalur'], r
            r['kual'] = lst[i - 1]['kual']
def jenis(j):
    if re.search(r'(Ahli Pertama|Terampil|Pemula)$', j) and not re.search(r'Kapal Kelas', j): return 'Fungsional'
    return 'Awak Kapal Negara' if re.search(r'Kapal Kelas', j) else 'Pelaksana'
def kual(s):
    out = []
    for x in re.split(r'\s*\|\s*', fix(s)):
        x = re.sub(r'^-\s*(?=[SD]-)', '', x).strip()      # "-D-IV ..." (salah ketik di PDF)
        x = {'SLTA': 'SMA (SLTA)', 'SMU': 'SMA (SMU)'}.get(x, x)   # agar ikut filter jenjang SMA
        if x and x not in out: out.append(x)
    return out

# ---- syarat wajib tambahan (pengumuman angka 8.c & 8.d) ----
KAPAL = {'Juru Masak Kapal Kelas II': 0, 'Juru Masak Kapal Kelas III': 0, 'Juru Minyak Kapal Kelas I': 'ATKAPIN', 'Juru Minyak Kapal Kelas II': 'ATKAPIN',
         'Juru Minyak Kapal Kelas III': 0, 'Juru Mudi Kapal Kelas II': 'ANKAPIN', 'Juru Mudi Kapal Kelas III': 'ANKAPIN', 'Kelasi Kapal Kelas I': 'ANKAPIN',
         'Kelasi Kapal Kelas II': 'ANKAPIN', 'Kelasi Kapal Kelas III': 0, 'Kelasi Kapal Kelas IV': 0, 'Masinis III Kapal Kelas II': 'ATKAPIN'}
FISIK = 'tinggi min. 160 cm, tanpa riwayat jantung/operasi besar/asma, tanpa tato & tindik, surat bebas buta warna'
def syarat(r):
    j = r['jab']
    if j in KAPAL:
        return 'Wajib sertifikat BST/BST-F' + (f' + minimal {KAPAL[j]} II' if KAPAL[j] else '') + '; ' + FISIK
    if j == 'Dokter Ahli Pertama': return 'Wajib STR (bukan STR Internship)'
    if j == 'Analis Kerja Sama Ahli Pertama': return 'Wajib TOEFL ITP min. 500 atau IELTS min. 5,5 (berlaku, maks. 2 tahun)'
    if j == 'Penerjemah Bahasa Inggris Ahli Pertama': return 'Wajib TOEFL ITP min. 550 atau IELTS min. 6 (berlaku, maks. 2 tahun)'
    if j == 'Penata Kelola Kelautan dan Perikanan' and 'abuhan' in r['desk']: return 'Penempatan di Pelabuhan Perikanan: wajib sertifikat ANKAPIN I atau ATKAPIN I'
    return ''

formasi = []
def tambah(r, jalur, kode):
    parts = [fix(p) for p in re.split(r'\s*\|\s*', r['unit']) if p.strip()]
    s = syarat(r)
    f = {'id': kode, 'jabatan': r['jab'].upper(), 'jenis': jenis(r['jab']), 'satker': parts[0], 'unit': ' – '.join(parts[1:]),
         'kualifikasi': [dict(p=q, s=s) if s else dict(p=q) for q in kual(r['kual'])], 'kuota': {jalur: r['jml']}, 'hal': r['hal']}
    formasi.append(f)
for i, r in enumerate(A, 1): tambah(r, 'umum', str(i))
for i, r in enumerate([x for x in B if x['jalur'] == 'disabilitas'], 1): tambah(r, 'disabilitas', f'D{i}')
for i, r in enumerate([x for x in B if x['jalur'] == 'papua'], 1): tambah(r, 'papua', f'P{i}')
tot = collections.Counter()
for f in formasi:
    for k, v in f['kuota'].items(): tot[k] += v
print(dict(tot), 'formasi:', len(formasi))
assert (tot['umum'], tot['disabilitas'], tot['papua']) == (2091, 6, 35)
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1|S-2|S-3|PROFESI|SPESIALIS)\b', q['p'])})
print('kualifikasi di luar jenjang baku:', bad)

meta = dict(id='kkp', nama='Kementerian Kelautan dan Perikanan', singkatan='KKP', tahun=2026, nomorPengumuman='B.1389/SJ/KP.310/XI/2026',
  sumber='https://sscasn.bkn.go.id',
  catatan='Data diekstrak dari Pengumuman KKP No. B.1389/SJ/KP.310/XI/2026 tanggal 27 November 2026 (Lampiran I kebutuhan umum: 452 baris penempatan, 60 jabatan, 2.091 formasi; Lampiran III kebutuhan khusus: 6 disabilitas + 35 Putra/Putri Papua; total 2.132 formasi). Di Lampiran I kolom "Dapat Diisi Disabilitas" semuanya "Tidak Dapat". Kolom satker = unit eselon I, kolom unit = unit penempatan di bawahnya (penempatan final ditentukan Panitia Seleksi; rencana unit penempatan per kelompok SSCASN ada di Lampiran II PDF). Syarat umum: usia 18-35 tahun, bersedia ditempatkan di seluruh wilayah NKRI/luar negeri, tidak bertato/bertindik berlubang. Syarat wajib tambahan (sertifikat BST/BST-F, ANKAPIN/ATKAPIN, STR, TOEFL/IELTS) tertera di kolom syarat tiap kualifikasi. Pendaftaran 27 November - 21 Desember 2026 melalui sscasn.bkn.go.id; SKD 2-21 Februari 2027; SKB CAT BKN 30 Maret - 6 April 2027. Bobot SKB: CAT BKN 50% + SKB Tambahan 50% (Tes Potensi & Kepribadian Karakter, SJT, Tes IQ, atau Fisik & Kesamaptaan untuk awak kapal). Peserta seleksi KDKMP/KNMP dengan nilai TPK >= 120 mendapat tambahan 10% dari nilai maksimal SKB CAT BKN.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS - Kementerian Kelautan dan Perikanan TA 2026',
      ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.', ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".',
      ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/kkp.js', 'w', encoding='utf-8').write('\n'.join(js))
print('ditulis js/instansi/kkp.js:', len(formasi), 'formasi')
