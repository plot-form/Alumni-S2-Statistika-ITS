# Ekstraksi Pengumuman Seleksi CPNS Kemendikdasmen TA 2026 (No. 26289/B/MDM.A/KP.01.01/2026) -> js/instansi/kemendikdasmen.js
# Sumber: Lampiran I (140 halaman) dari teks hasil konversi PDF.
# Total divalidasi terhadap 3.187 (64 disabilitas + 3.123 umum), SNT 1.460 (guru 1.154 + teknis 306), UUP/UPT 1.727 (kesehatan 2 + teknis 1.725).
# Pakai: python3 tools/build_data_kemendikdasmen.py <KEMENDIKDASMEN.pdf.txt> [--tulis]   (dari root proyek)
import re, json, sys, collections

lines = re.sub(r'(?<=\w)[\x01-\x08](?=\w)', '-', open(sys.argv[1], encoding='utf-8').read()).split('\n')   # tanda hubung rusak (S\x021 -> S-1)
start = next(i for i, l in enumerate(lines) if l.strip() == 'Lampiran I')
end = next(i for i, l in enumerate(lines) if l.strip() == 'Lampiran II')
body = lines[start:end]

HDR = re.compile(r'^(DISABILITAS UMUM TOTAL|\(1\) \(2\).*|NO JABATAN KUALIFIKASI PENDIDIKAN KETERANGAN|PENDIDIKAN PENEMPATAN|ALOKASI KEBUTUHAN|RINCIAN KEBUTUHAN.*|DI LINGKUNGAN KEMENTERIAN PENDIDIKAN DASAR DAN MENENGAH|TAHUN ANGGARAN 2026|Lampiran I|Nomor : .*|Hal : .*|\(CPNS\) di Lingkungan.*|Dasar dan Menengah Tahun Anggaran 2026)$')
recs, pending = [], []
def flush_page(pg):
    for t in pending:
        m = re.match(r'^(\d+) (\S.*)$', t)
        qty = re.match(r'^\d+ (?:\d+ )?(?:Kementerian Pendidikan Dasar|Sekolah Nasional Terintegrasi)', t)   # baris kuota, bukan awal baris data
        if m and not qty and int(m.group(1)) == (recs[-1]['no'] + 1 if recs else 1):
            recs.append({'no': int(m.group(1)), 'txt': [m.group(2)], 'hal': pg})
        elif recs:
            recs[-1]['txt'].append(t)
    pending.clear()
for l in body:
    s = l.strip()
    m = re.match(r'^(\d+) dari 140$', s)
    if m:
        flush_page(int(m.group(1))); continue
    if not s or HDR.match(s):
        continue
    if re.match(r'^\d+ \d+ \d+$', s) and not recs and not any(re.match(r'^\d+ ', p) for p in pending):
        continue   # baris rekap total di atas halaman 1 ("64 3123 3187")
    pending.append(s)
assert not pending, pending[:3]

QTY = re.compile(r'(?:(?<![\w-])(\d+) )?(\d+) (\d+) (?=Kementerian Pendidikan Dasar dan Menengah|Sekolah Nasional Terintegrasi)')
JEN = re.compile(r'(?:^|\s)((?:D-?III|D-?IV|S-?1|S-?2|S-?3|PROFESI|SPESIALIS|SUBSPESIALIS)\b)')
sp = lambda s: re.sub(r'\s+', ' ', s).strip()

R = []
for r in recs:
    t = sp(' '.join(r['txt']))
    m = QTY.search(t)
    assert m, (r['no'], t)
    pre, place = t[:m.start()].strip(), t[m.end():].strip()
    a, b, c = m.group(1), int(m.group(2)), int(m.group(3))
    j = JEN.search(' ' + pre)
    if j and not pre.startswith('GURU AHLI'):
        cut = max(j.start(1) - 1, 0)
        jab, kual = pre[:cut].strip(), pre[cut:].strip()
    else:
        jab, kual = pre, ''
    R.append(dict(no=r['no'], jab=jab, kual=kual, a=None if a is None else int(a), b=b, c=c, place=place, hal=r['hal']))
print('baris:', len(R))
assert [r['no'] for r in R] == list(range(1, len(R) + 1))

for r in R:
    if r['a'] is not None:
        assert r['a'] + r['b'] == r['c'], r
        r['d'], r['u'] = r['a'], r['b']
    else:
        assert r['b'] == r['c'], r
        r['d'], r['u'] = 0, r['b']   # satu kolom terisi: umum (divalidasi lewat total disabilitas)
print('total', sum(r['c'] for r in R), 'disabilitas', sum(r['d'] for r in R), 'umum', sum(r['u'] for r in R))

def fixq(s):
    s = re.sub(r'\bDIII\b', 'D-III', s)
    return re.sub(r'\bS1\b', 'S-1', s)
def kual_list(s):
    parts = re.split(r',\s*(?=(?:D-III|D-IV|S-1|S-2|S-3|PROFESI|SPESIALIS|SUBSPESIALIS)\b)', fixq(s))
    return [{'p': sp(p)} for p in parts if sp(p)]
def jenis(j):
    if j.startswith('GURU'): return 'Fungsional Guru'
    if re.search(r'\b(AHLI|TERAMPIL)\b', j): return 'Fungsional'
    return 'Pelaksana'
REG = {'I': 'Regional I (Sumatera)', 'II': 'Regional II (Jawa dan Kalimantan)', 'III': 'Regional III (Sulawesi)',
       'IV': 'Regional IV (Nusa Tenggara, Maluku, dan Papua)', 'III & IV': 'Regional III & IV (Sulawesi, Nusa Tenggara, Maluku, dan Papua)'}
def place(p):
    if p.startswith('Sekolah Nasional Terintegrasi'):
        return 'Sekolah Nasional Terintegrasi', REG[p.replace('Sekolah Nasional Terintegrasi Regional ', '').strip()]
    parts = [x.strip() for x in p.split('|')]
    assert parts[0] == 'Kementerian Pendidikan Dasar dan Menengah', p
    return parts[1], ' › '.join(parts[2:])

formasi = []
for r in R:
    sat, un = place(r['place'])
    jab = sp(r['jab'])
    kuota = {k: v for k, v in (('umum', r['u']), ('disabilitas', r['d'])) if v}
    formasi.append({'id': str(r['no']), 'jabatan': jab, 'jenis': jenis(jab), 'satker': sat, 'unit': un, 'kualifikasi': kual_list(r['kual']), 'kuota': kuota, 'hal': r['hal']})

isnt = lambda f: f['satker'] == 'Sekolah Nasional Terintegrasi'
snt = [f for f in formasi if isnt(f)]; uup = [f for f in formasi if not isnt(f)]
n = lambda L: sum(sum(f['kuota'].values()) for f in L)
guru = [f for f in snt if f['jenis'] == 'Fungsional Guru']
kes = [f for f in uup if 'APOTEKER' in f['jabatan']]
print('SNT', n(snt), 'guru', n(guru), 'teknis SNT', n(snt) - n(guru), '| UUP/UPT', n(uup), '| kesehatan', n(kes), 'teknis UUP/UPT', n(uup) - n(kes))
bad = sorted({q['p'] for f in formasi for q in f['kualifikasi'] if not re.match(r'^(D-III|D-IV|S-1|S-2|S-3|PROFESI|SPESIALIS|SUBSPESIALIS)\b', q['p'])})
print('kualifikasi tanpa jenjang:', bad)
print('non-guru tanpa kualifikasi:', [f['id'] for f in formasi if f['jenis'] != 'Fungsional Guru' and not f['kualifikasi']][:20])
print('jabatan non-guru:', sorted(collections.Counter(f['jabatan'] for f in formasi if f['jenis'] != 'Fungsional Guru').items()))

if '--tulis' in sys.argv:
    assert n(formasi) == 3187 and n(snt) == 1460 and n(guru) == 1154 and n(uup) == 1727 and n(kes) == 2, 'total tidak cocok'
    assert sum(f['kuota'].get('disabilitas', 0) for f in formasi) == 64
    meta = dict(id='kemendikdasmen', nama='Kementerian Pendidikan Dasar dan Menengah', singkatan='KEMENDIKDASMEN', tahun=2026,
      nomorPengumuman='26289/B/MDM.A/KP.01.01/2026', sumber='https://casn.kemendikdasmen.go.id',
      catatan=('Data diekstrak dari Lampiran I Pengumuman No. 26289/B/MDM.A/KP.01.01/2026 (30 November 2026): %d baris, total 3.187 formasi (3.123 umum + 64 disabilitas). '
              'Sekolah Nasional Terintegrasi (SNT) 1.460 (guru 1.154 + tenaga teknis 306) dikelompokkan per regional (I Sumatera, II Jawa dan Kalimantan, III Sulawesi, IV Nusa Tenggara-Maluku-Papua; Guru Agama Katolik untuk Regional III & IV); '
              'UUP/UPT 1.727 (tenaga kesehatan 2 + tenaga teknis 1.725). Lampiran tidak merinci kualifikasi pendidikan JF Guru (mengacu Kepdirjen GTK No. 59 Tahun 2026; wajib sertifikat pendidik linier, IPK min. 3,25). '
              'Syarat umum: WNI usia 18-35 tahun, IPK min. 3,00 untuk non-guru, prodi terakreditasi; JF Asisten Apoteker Terampil wajib STR. Ikatan dinas 5 tahun. Seleksi: administrasi, SKD, SKB (guru ditambah praktik mengajar dan bahasa Inggris).') % len(formasi))
    js = ['/* ================================================================', ' * DATA FORMASI CPNS — Kementerian Pendidikan Dasar dan Menengah TA 2026',
          ' * Dibangkitkan oleh tools/build_data_kemendikdasmen.py dari teks Lampiran I. Satu instansi = satu file.',
          ' * Skema formasi: lihat README.md bagian "Menambah instansi baru".', ' * ================================================================ */',
          'CPNS.register({', ' meta: ' + json.dumps(meta, ensure_ascii=False) + ',', ' formasi: [']
    js += ['  ' + json.dumps(f, ensure_ascii=False, separators=(',', ':')) + ',' for f in formasi] + [' ]', '});', '']
    open('js/instansi/kemendikdasmen.js', 'w', encoding='utf-8').write('\n'.join(js))
    print('ditulis js/instansi/kemendikdasmen.js:', len(formasi), 'formasi')
