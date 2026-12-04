# Ekstraksi Lampiran Pengumuman Panitia Seleksi CPNS BIN TA 2026 (Peng-../XI/2026): 232 formasi, total 300.
# PDF berupa hasil scan dengan teks OCR yang banyak salah baca, jadi dirapikan di sini:
#   1) kolom dipisah berdasarkan koordinat kata (pdfplumber), 2) salah baca karakter diperbaiki, 3) kata terpecah digabung
#   berdasarkan kosakata dokumen, 4) sisa kesalahan unik diperbaiki lewat tabel koreksi (CORR) di bawah.
# Pakai: python3 tools/build_data_bin.py <Formasi_BIN.pdf>   (dari root proyek)
import pdfplumber, re, json, sys, collections, difflib
PDF = sys.argv[1]
VOW = 'AEIOU'
def jfix(s):  # J salah baca untuk I (J sah hanya sebelum vokal dan setelah vokal/R/N/awal kata)
    out = []
    for i, ch in enumerate(s):
        if ch == 'J':
            prev = out[-1] if out else ''; nxt = s[i + 1] if i + 1 < len(s) else ''
            ok = nxt in VOW and (prev == '' or prev in VOW or prev in 'RN')
            out.append('J' if ok else 'I')
        else: out.append(ch)
    return ''.join(out)
def chars(s):
    s = s.replace('~', '').replace('·', '')
    s = re.sub(r'(?<=[A-Za-z])[!\]|]', 'I', s)
    s = re.sub(r'(?<![A-Za-z0-9])!', 'I', s)
    s = re.sub(r'(?<=[A-Z])l|l(?=[A-Z])', 'I', s)
    s = re.sub(r'\b([A-Z]+)MN\b', r'\1AAN', s)
    s = re.sub(r'IIl\b', 'III', s)
    return re.sub(r'[A-Z]+', lambda m: jfix(m.group(0)), s)

# ---- 1. pisah kolom ----
pdf = pdfplumber.open(PDF)
def lines(ws):
    out, cur, ct = [], [], None
    for w in sorted(ws, key=lambda w: w['top']):
        if ct is None or abs(w['top'] - ct) > 5:
            if cur: out.append(cur)
            cur = [w]; ct = w['top']
        else: cur.append(w)
    if cur: out.append(cur)
    return [' '.join(x['text'] for x in sorted(l, key=lambda w: w['x0'])) for l in out]
raw = {}
LAST = dict(jab=77, kul=168, unit=358, jum=502, pen=554, per=675)
for pi, p in enumerate(pdf.pages):
    ws = p.extract_words()
    def hx(pat):
        c = [w for w in ws if re.match(pat, w['text']) and w['top'] < 200]
        return min(c, key=lambda w: w['top'])['x0'] if c else None
    H = dict(jab=hx(r'^JABATAN$'), kul=hx(r'^KUL'), unit=hx(r'^UNIT$'), jum=hx(r'^JUMLAH$'), pen=hx(r'^PENGELOMPOKAN$'), per=hx(r'^PERY'))
    for k in H:
        if H[k] is None: H[k] = LAST[k]
    LAST = dict(H)
    hb = max([w['bottom'] for w in ws if w['top'] < 200 and re.match(r'^(KETERANGAN|FORMASI|NO)$', w['text'])] or [0])
    nos = sorted([w for w in ws if w['x0'] < H['jab'] - 10 and re.match(r'^\d{1,3}\.?$', w['text']) and w['top'] > hb - 2], key=lambda w: w['top'])
    for k, nw in enumerate(nos):
        y0 = nw['top'] - 4; y1 = nos[k + 1]['top'] - 4 if k + 1 < len(nos) else p.height
        cell = {c: [] for c in ('jab', 'qual', 'unit', 'jum', 'pen', 'ket')}
        for w in ws:
            if not (y0 <= w['top'] < y1) or w['x0'] < H['jab'] - 20: continue
            x = w['x0']
            c = 'jab' if x < H['kul'] - 20 else 'qual' if x < H['unit'] - 45 else 'unit' if x < H['jum'] + 5 else 'jum' if x < H['pen'] - 10 else 'pen' if x < H['per'] - 20 else 'ket'
            cell[c].append(w)
        n = int(nw['text'].rstrip('.'))
        raw[n] = dict(page=pi + 1, **{c: lines(v) for c, v in cell.items()})
assert sorted(raw) == list(range(1, 233)), 'nomor tidak lengkap'
flat = lambda r, c: re.sub(r'\s+', ' ', chars(' '.join(r[c]))).strip()

# ---- 2. kosakata untuk menggabung kata terpecah ----
cnt = collections.Counter()
for r in raw.values():
    for c in ('jab', 'qual', 'unit', 'ket'):
        for t in re.findall(r'[A-Z]{3,}', flat(r, c)): cnt[t] += 1
V = {t for t, n in cnt.items() if n >= 2}
V |= {'MANUSIA', 'PIMPINAN', 'SEKRETARIAT', 'BIDANG', 'INTELIJEN', 'UTAMA', 'SUMBER', 'AMERIKA', 'EROPA', 'RESIMEN', 'NEGARA', 'PEMUKA', 'MONITORING', 'PERENCANAAN', 'DIREKTORAT', 'SUBDIREKTORAT'}
def join(s):
    tk = s.split(); out = []; i = 0
    while i < len(tk):
        done = False
        for k in (4, 3, 2):
            if i + k <= len(tk):
                seg = tk[i:i + k]; core = re.sub(r'[^A-Z]+$', '', seg[-1]); tail = seg[-1][len(core):]
                cand = ''.join(seg[:-1]) + core
                if core and cand in V and any(re.sub(r'[^A-Z]', '', x) not in V for x in seg) and all(re.fullmatch(r'[A-Z]+', x) for x in seg[:-1]):
                    out.append(cand + tail); i += k; done = True; break
        if not done: out.append(tk[i]); i += 1
    return ' '.join(out)

# ---- 3. tabel koreksi sisa salah baca (hasil pemeriksaan manual) ----
CORR = [  # (regex, pengganti) — dipakai untuk unit, kualifikasi, keterangan
 (r',(?=[A-Z])', ', '),
 (r'^D-IV A ?DMINISTRASI P?E?MBANGUNAN ?NEGARA$', 'D-IV ADMINISTRASI PEMBANGUNAN NEGARA'), (r'^D-IV A ?KUNTANSIS ?EKTOR PUBLIK$', 'D-IV AKUNTANSI SEKTOR PUBLIK'), (r'^D-IV S ?TUDIP ?EMBANGUNAN$', 'D-IV STUDI PEMBANGUNAN'), (r'PE?MBANGUNANNEGARA', 'PEMBANGUNAN NEGARA'),
 (r'\bSADAN\b', 'BADAN'), (r'SEKRETARIATU\s*TAMA|SEKRETARJATU\s*TAMA|SEKRETARIAT UTA MA', 'SEKRETARIAT UTAMA'), (r'\bTATAU SAHA\b', 'TATA USAHA'),
 (r'\bBELANIA\b', 'BELANJA'), (r'\bPELAKSANAANGGARAN\b', 'PELAKSANA ANGGARAN'), (r'\bPENGAMANANAPARATUR\b', 'PENGAMANAN APARATUR'),
 (r'DIREKTORATN ON', 'DIREKTORAT NON'), (r'DIREI<TORAT', 'DIREKTORAT'), (r'\bKERIA', 'KERJA'), (r'\bKERIJA', 'KERJA'), (r'KETENAGAKERIAAN', 'KETENAGAKERJAAN'),
 (r'AMERIKA-1\b', 'AMERIKA I'), (r'\bAMERIKA II\b', 'AMERIKA II'), (r'\bNEG ER[I!]\b', 'NEGERI'), (r'INDUSTRI, KOPERASI', 'INDUSTRI, KOPERASI'),
 (r'SUBDIREKTORAT\.\s*P ENGAMANAN', 'SUBDIREKTORAT PENGAMANAN'), (r'SUBDIREKTORATI NDUSTRI', 'SUBDIREKTORAT INDUSTRI'), (r'DIREKTORATI NDUSTRI', 'DIREKTORAT INDUSTRI'),
 (r'SUBDIREKTORATM ONITORING TERBUKA,\s*D IREKTORATM ONITORING,\s*DEPUTIB IDANGI NTELIJENT EKNOLOGI', 'SUBDIREKTORAT MONITORING TERBUKA, DIREKTORAT MONITORING, DEPUTI BIDANG INTELIJEN TEKNOLOGI'),
 (r'SUBDIREKTORATP EMUKA', 'SUBDIREKTORAT PEMUKA'), (r'SUBDIREKTORATS UMATERA WILAYAH II,\s*DIREKTORATS UMATERA DAN KALIMANTAN,\s*D EPUTI', 'SUBDIREKTORAT SUMATERA WILAYAH II, DIREKTORAT SUMATERA DAN KALIMANTAN, DEPUTI'),
 (r'KONFUK', 'KONFLIK'), (r'INTEUJEN|INTELJEN|INTELJJEN', 'INTELIJEN'), (r'DEPUT! ', 'DEPUTI '), (r'TINGG! ', 'TINGGI '), (r'(\w)\.\s+DIREKTORAT', r'\1, DIREKTORAT'),
 (r'(SUBBAGIAN [A-Z ]+) A\. BAGIAN', r'\1, BAGIAN'), (r'MANUSI A\b', 'MANUSIA'), (r'SUM BER', 'SUMBER'), (r'PIM PI NAN', 'PIMPINAN'),
 (r'\bBI DANG\b', 'BIDANG'), (r'\bSUBDI REKTORAT\b', 'SUBDIREKTORAT'), (r'EKONOM!', 'EKONOMI'),
 # kualifikasi
 (r'^-1 MATEMATIKA$', 'S-1 MATEMATIKA'), (r'^0-IV ?ADMINISTRAS! ?PUBLIK$', 'D-IV ADMINISTRASI PUBLIK'), (r'^S-1 STATISTIKAS$', 'S-1 STATISTIKA'),
 (r'BAHASAARAB', 'BAHASA ARAB'), (r'BAHASAINGGRIS', 'BAHASA INGGRIS'), (r'GAMBARARSITEKTUR', 'GAMBAR ARSITEKTUR'), (r'ILMU ?ADMINISTRASNI ?EGARA|ILMUADMINISTRASI NEGARA', 'ILMU ADMINISTRASI NEGARA'),
 (r'D-IVA ?DMINISTRASI P(E)?MBANGUNAN ?NEGARA', 'D-IV ADMINISTRASI PEMBANGUNAN NEGARA'), (r'D-IVA ?KUNTANSIS ?EKTOR PUBLIK', 'D-IV AKUNTANSI SEKTOR PUBLIK'),
 (r'ARGONOMI', 'AGRONOMI'), (r'KETAHANANN ?ASIONAL', 'KETAHANAN NASIONAL'), (r'SOSIALP ?OLITIK', 'SOSIAL POLITIK'), (r'D-IVS ?TUDIP ?EMBANGUNAN', 'D-IV STUDI PEMBANGUNAN'), (r'S-1 STUDIP ?EMBANGUNAN', 'S-1 STUDI PEMBANGUNAN'),
 (r'LING ?KUN ?GAN', 'LINGKUNGAN'), (r'SIPIL DAN UNGKUNGAN', 'SIPIL DAN LINGKUNGAN'), (r'ENERGIT ?ERBARUKAN', 'ENERGI TERBARUKAN'), (r'\bPOUTIK\b', 'POLITIK'), (r'PUBUK', 'PUBLIK'),
 (r'\bKUNIS\b', 'KLINIS'), (r'^PROFESINERS$', 'PROFESI NERS'), (r'SPESALIS', 'SPESIALIS'), (r'^SMAIPS$', 'SMA/IPS'), (r'\bSMK OTOMOTIF TOTAL$', 'SMK OTOMOTIF'),
 (r'KENDARAAN RI NGAN|KENDARAAN\s*RI\s*NGAN', 'KENDARAAN RINGAN'), (r'MAN USIA', 'MANUSIA'), (r'MANAJEMENB ISNIS', 'MANAJEMEN BISNIS'), (r'MANAJEMEND AN', 'MANAJEMEN DAN'), (r'MANAJEMENP EMERINTAHAN', 'MANAJEMEN PEMERINTAHAN'),
 (r'KOMUNIKASIV ISUAL', 'KOMUNIKASI VISUAL'), (r'ADMINISTRASIP ERKANTORAN', 'ADMINISTRASI PERKANTORAN'), (r'HUK UM', 'HUKUM'), (r'PENGEMBANGANK URIKULUM', 'PENGEMBANGAN KURIKULUM'),
 (r'\bAL SYAKHSHIYAH', 'AL SYAKHSHIYAH'), (r'MANAJEMEN SDM', 'MANAJEMEN SDM'), (r'SEDERAIAT', 'SEDERAJAT'), (r'PIDANA', 'PIDANA'), (r'\bSASTRA CINA\b', 'SASTRA CINA'),
 (r'TRANSPORTASIL ?AU', 'TRANSPORTASI LAUT'),
 # keterangan
 (r'LAK-LAKI', 'LAKI-LAKI'), (r'LAKI-LAKI ?[I/]+ ?PEREMPUAN', 'LAKI-LAKI/PEREMPUAN'), (r'(\d) \.', r'\1.'), (r'(\d\.)(?=[A-Z])', r'\1 '), (r'BAHASAASING', 'BAHASA ASING'), (r'MEMIUKI', 'MEMILIKI'),
 (r'PENGALAMANK ERJA', 'PENGALAMAN KERJA'), (r'DIBUKTIKAND ENGAN', 'DIBUKTIKAN DENGAN'), (r'KONSENTRASIPADA', 'KONSENTRASI PADA'), (r'STR ?AKTIF', 'STR AKTIF'), (r'INTERMEDIATE\}', 'INTERMEDIATE)'),
 (r'KOMPETISID ATAANALYTICS/ ?VISUALISATIONM ENJADI NILAI ?T AMBAH ?\(', 'KOMPETISI DATA ANALYTICS/ VISUALISATION MENJADI NILAI TAMBAH ('), (r'DENGANS ERTIFIKAT', 'DENGAN SERTIFIKAT'), (r'SURATK ET\.', 'SURAT KET.'), (r'MA GANG', 'MAGANG'),
 (r'MULTIMEDIAIBROADCASTING/D ESAIN', 'MULTIMEDIA/BROADCASTING/DESAIN'), (r'FOTOGRAFINIDEOGRAFI/', 'FOTOGRAFI/VIDEOGRAFI/'), (r'^LAKI-LAKI NEGARA SELEKSI$', 'LAKI-LAKI'), (r'PERPAIAKAN', 'PERPAJAKAN'), (r'ADMINISTRASIB ISNIS', 'ADMINISTRASI BISNIS'),
]
def corr(s):
    s = join(s)
    for a, b in CORR: s = re.sub(a, b, s)
    return re.sub(r'\s+', ' ', s).strip()

# ---- 4. jabatan ----
JAB = ['ASISTEN PENATA KELOLA INTELIJEN TERAMPIL', 'ASISTEN AGEN INTELIJEN TERAMPIL', 'PENATA KELOLA INTELIJEN AHLI PERTAMA', 'PENELAAH TEKNIS INTELIJEN',
       'PENGELOLA ADMINISTRASI INTELIJEN', 'PENGOLAH DATA INTELIJEN', 'AGEN INTELIJEN AHLI PERTAMA', 'ANALIS INTELIJEN AHLI PERTAMA', 'BIDAN AHLI PERTAMA',
       'DOKTER AHLI PERTAMA', 'PENGEMBANG SISTEM INTELIJEN AHLI PERTAMA', 'PERAWAT AHLI PERTAMA', 'PERAWAT TERAMPIL']
def jab(r):
    s = re.sub(r'[^A-Z]', '', flat(r, 'jab').upper().replace('!', 'I'))
    best = max(JAB, key=lambda j: difflib.SequenceMatcher(None, s, re.sub(' ', '', j)).ratio())
    sc = difflib.SequenceMatcher(None, s, re.sub(' ', '', best)).ratio()
    return best, sc

# ---- 5. kualifikasi ----
JM = [(r'^[D0O]\s*-?\s*[I1lJ!|\]]{3}\b', 'D-III'), (r'^[D0O]\s*-?\s*[I1lJ!|\]][IVNJ]\b', 'D-IV'), (r'^[D0O]\s*-\s*N\b', 'D-IV'), (r'^S\s*-?\s*[1lI!]\b', 'S-1'), (r'^S\s*-?\s*2\b', 'S-2'), (r'^S\s*-?\s*3\b', 'S-3')]
def fixjen(t):
    t = t.strip()
    for p, rep in JM:
        m = re.match(p, t)
        if m: return rep + ' ' + t[m.end():].strip()
    return t
def quals(r):
    t = re.sub(r'\s+', ' ', ' '.join(r['qual']))
    out = []
    for it in re.split(r'\s*;\s*', t):
        it = it.strip()
        if not it: continue
        it = re.sub(r'^([D0O]-?IV)(?=[A-Z!])', r'\1 ', chars(it)); it = fixjen(it); it = re.sub(r'\s+', ' ', it)
        it = corr(it)
        if re.match(r'^S-1 ?/ ?D-IV ', it):
            rest = re.sub(r'^S-1 ?/ ?D-IV ', '', it); out += ['S-1 ' + rest, 'D-IV ' + rest]; continue
        m = re.match(r'^(.*?) (S-1 [A-Z ]+)$', it)  # dua prodi menyatu karena ';' hilang
        if m and re.search(r'TRANSPORTASI LAUT', m.group(1)): out += [m.group(1), m.group(2)]; continue
        out.append(it)
    return [x for i, x in enumerate(out) if x not in out[:i]]

formasi = []; flags = []; total = 0
for n in range(1, 233):
    r = raw[n]
    j, sc = jab(r)
    if sc < 0.85: flags.append(('jabatan', n, flat(r, 'jab'), j, round(sc, 2)))
    k = int(re.match(r'\d+', ' '.join(r['jum'])).group()); total += k
    q = quals(r)
    ket = corr(flat(r, 'ket'))
    unit = corr(flat(r, 'unit')) or 'Unit penempatan tidak dicantumkan pada lampiran'  # no. 21-23 kosong di PDF (dicek pada gambar hal. 5)
    kual = [{'p': p, **({'s': ket} if ket else {})} for p in q]
    fz = {'id': str(n), 'jabatan': j, 'jenis': 'Fungsional' if re.search(r'AHLI|TERAMPIL', j) else 'Pelaksana', 'satker': unit, 'unit': '',
          'kualifikasi': kual, 'kuota': {'umum': k}, 'hal': r['page']}
    formasi.append(fz)
print('formasi', len(formasi), 'total', total, '(target 300)')
assert total == 300 and len(formasi) == 232
# pemeriksaan sisa kata janggal
allv = collections.Counter()
for f in formasi:
    for t in re.findall(r'[A-Z]{3,}', f['satker'] + ' ' + ' '.join(x['p'] + ' ' + x.get('s', '') for x in f['kualifikasi'])): allv[t] += 1
print('FLAGS', flags)
print('RARE', sorted(t for t, c in allv.items() if c <= 1))
badq = sorted({x['p'] for f in formasi for x in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1|S-2|S-3|PROFESI|SLTA|SMK|SMA)\b', x['p'])})
print('QUAL tanpa jenjang', badq)
meta = dict(id='bin', nama='Badan Intelijen Negara', singkatan='BIN', tahun=2026, nomorPengumuman='Peng-../XI/2026 (Panitia Seleksi CPNS BIN)',
  catatan='Data diekstrak dari Lampiran Pengumuman Panitia Seleksi CPNS BIN TA 2026 (Rincian Formasi CPNS BIN, 232 formasi, total 300 orang; semua jalur umum). PDF berupa scan dengan teks OCR, hasil ekstraksi sudah dirapikan namun sebaiknya dicocokkan dengan PDF resmi. Persyaratan khusus/keterangan (jenis kelamin, TOEFL, sertifikat, dll.) ditulis pada kolom syarat tiap kualifikasi.')
js = ['/* ================================================================', ' * DATA FORMASI CPNS — BIN TA 2026', ' * File ini otomatis dibuat dari PDF pengumuman. Satu instansi = satu file.',
      ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */', 'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
open('js/instansi/bin.js', 'w').write('\n'.join(js))
