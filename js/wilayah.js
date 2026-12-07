/* Menentukan provinsi sebuah formasi: pakai kolom `provinsi` bila ada; jika tidak, dicari dari nama provinsi,
 * singkatan Polda, atau nama kota di teks penempatan. Hasil null = lokasi belum diketahui / unit pusat. */
const WILAYAH = (() => {
  const CANON = PETA.prov.map(p => p.n);
  const ALIAS = {
    'DAERAH KHUSUS IBUKOTA JAKARTA': 'DKI Jakarta', 'DAERAH KHUSUS JAKARTA': 'DKI Jakarta', 'JAKARTA': 'DKI Jakarta',
    'DI YOGYAKARTA': 'Daerah Istimewa Yogyakarta', 'YOGYAKARTA': 'Daerah Istimewa Yogyakarta', 'DIY': 'Daerah Istimewa Yogyakarta',
    'BANGKA BELITUNG': 'Kepulauan Bangka Belitung', 'BABEL': 'Kepulauan Bangka Belitung',
    'SUMUT': 'Sumatera Utara', 'SUMBAR': 'Sumatera Barat', 'SUMSEL': 'Sumatera Selatan', 'KEPRI': 'Kepulauan Riau',
    'KALBAR': 'Kalimantan Barat', 'KALTENG': 'Kalimantan Tengah', 'KALSEL': 'Kalimantan Selatan', 'KALTIM': 'Kalimantan Timur', 'KALTARA': 'Kalimantan Utara',
    'SULUT': 'Sulawesi Utara', 'SULTENG': 'Sulawesi Tengah', 'SULSEL': 'Sulawesi Selatan', 'SULTRA': 'Sulawesi Tenggara', 'SULBAR': 'Sulawesi Barat',
    'MALUT': 'Maluku Utara', 'NTB': 'Nusa Tenggara Barat', 'NTT': 'Nusa Tenggara Timur', 'JABAR': 'Jawa Barat', 'JATENG': 'Jawa Tengah', 'JATIM': 'Jawa Timur',
    'METRO JAYA': 'DKI Jakarta', 'PAPUA BARAT DAYA': 'Papua Barat Daya',
  };
  const KOTA = {   // kota → provinsi (untuk universitas, rumah sakit, balai, dll. yang hanya menyebut kota)
    'BANDA ACEH': 'Aceh', 'LHOKSEUMAWE': 'Aceh', 'MEDAN': 'Sumatera Utara', 'PADANG SIDEMPUAN': 'Sumatera Utara', 'PADANG': 'Sumatera Barat', 'BUKITTINGGI': 'Sumatera Barat', 'BATUSANGKAR': 'Sumatera Barat',
    'PEKANBARU': 'Riau', 'BATAM': 'Kepulauan Riau', 'TANJUNG PINANG': 'Kepulauan Riau', 'PALEMBANG': 'Sumatera Selatan', 'PANGKAL PINANG': 'Kepulauan Bangka Belitung',
    'BANDAR LAMPUNG': 'Lampung', 'LAMPUNG': 'Lampung', 'BOGOR': 'Jawa Barat', 'BANDUNG': 'Jawa Barat', 'CIREBON': 'Jawa Barat', 'BEKASI': 'Jawa Barat', 'DEPOK': 'Jawa Barat', 'TASIKMALAYA': 'Jawa Barat', 'JATINANGOR': 'Jawa Barat', 'SUKABUMI': 'Jawa Barat',
    'TANGERANG': 'Banten', 'SERANG': 'Banten', 'CILEGON': 'Banten', 'SEMARANG': 'Jawa Tengah', 'SURAKARTA': 'Jawa Tengah', 'SOLO': 'Jawa Tengah', 'KUDUS': 'Jawa Tengah', 'SALATIGA': 'Jawa Tengah', 'PURWOKERTO': 'Jawa Tengah', 'MAGELANG': 'Jawa Tengah', 'PEKALONGAN': 'Jawa Tengah', 'TEGAL': 'Jawa Tengah', 'SUKOHARJO': 'Jawa Tengah', 'BANYUMAS': 'Jawa Tengah',
    'SLEMAN': 'Daerah Istimewa Yogyakarta', 'SURABAYA': 'Jawa Timur', 'MALANG': 'Jawa Timur', 'JEMBER': 'Jawa Timur', 'KEDIRI': 'Jawa Timur', 'TULUNGAGUNG': 'Jawa Timur', 'PONOROGO': 'Jawa Timur', 'PACITAN': 'Jawa Timur', 'BLITAR': 'Jawa Timur', 'MADURA': 'Jawa Timur', 'JOMBANG': 'Jawa Timur', 'MADIUN': 'Jawa Timur', 'BANYUWANGI': 'Jawa Timur', 'SIDOARJO': 'Jawa Timur',
    'DENPASAR': 'Bali', 'MATARAM': 'Nusa Tenggara Barat', 'KUPANG': 'Nusa Tenggara Timur', 'PONTIANAK': 'Kalimantan Barat', 'PALANGKA RAYA': 'Kalimantan Tengah', 'PALANGKARAYA': 'Kalimantan Tengah', 'BANJARMASIN': 'Kalimantan Selatan', 'BANJARBARU': 'Kalimantan Selatan',
    'SAMARINDA': 'Kalimantan Timur', 'BALIKPAPAN': 'Kalimantan Timur', 'TARAKAN': 'Kalimantan Utara', 'MANADO': 'Sulawesi Utara', 'PALU': 'Sulawesi Tengah', 'MAKASSAR': 'Sulawesi Selatan', 'PAREPARE': 'Sulawesi Selatan', 'KENDARI': 'Sulawesi Tenggara', 'MAMUJU': 'Sulawesi Barat',
    'AMBON': 'Maluku', 'TERNATE': 'Maluku Utara', 'JAYAPURA': 'Papua', 'MERAUKE': 'Papua Selatan', 'SORONG': 'Papua Barat Daya', 'MANOKWARI': 'Papua Barat', 'TIMIKA': 'Papua Tengah', 'WAMENA': 'Papua Pegunungan', 'NABIRE': 'Papua Tengah',
  };
  const KOTA_EXTRA = {   // nama kampus, rumah sakit, taman nasional, DAS, dsb. → provinsi (lokasi kantor pusat unit)
    'REJANG LEBONG': 'Bengkulu', 'KETAHUN': 'Bengkulu',
    'PADANGPANJANG': 'Sumatera Barat', 'PAYAKUMBUH': 'Sumatera Barat', 'ANDALAS': 'Sumatera Barat', 'SIBERUT': 'Sumatera Barat',
    'BACHARUDDIN JUSUF HABIBIE': 'Sulawesi Selatan', 'UJUNG PANDANG': 'Sulawesi Selatan', 'PANGKAJENE KEPULAUAN': 'Sulawesi Selatan', 'HASANUDDIN': 'Sulawesi Selatan', 'BANTIMURUNG BULUSARAUNG': 'Sulawesi Selatan', 'TAKA BONE RATE': 'Sulawesi Selatan', 'JENEBERANG SADDANG': 'Sulawesi Selatan', 'GOWA': 'Sulawesi Selatan',
    'INSTITUT TEKNOLOGI KALIMANTAN': 'Kalimantan Timur', 'MULAWARMAN': 'Kalimantan Timur', 'IBU KOTA NUSANTARA': 'Kalimantan Timur', 'KUTAI': 'Kalimantan Timur', 'MAHAKAM BERAU': 'Kalimantan Timur',
    'SEPULUH NOPEMBER': 'Jawa Timur', 'AIRLANGGA': 'Jawa Timur', 'BRAWIJAYA': 'Jawa Timur', 'LAWANG': 'Jawa Timur', 'BROMO TENGGER SEMERU': 'Jawa Timur', 'ALAS PURWO': 'Jawa Timur', 'BALURAN': 'Jawa Timur',
    'INSTITUT TEKNOLOGI SUMATERA': 'Lampung', 'WAY KAMBAS': 'Lampung', 'BUKIT BARISAN SELATAN': 'Lampung', 'WAY SEPUTIH WAY SEKAMPUNG': 'Lampung',
    'POLITEKNIK MARITIM NEGERI INDONESIA': 'Jawa Tengah', 'CILACAP': 'Jawa Tengah', 'KLATEN': 'Jawa Tengah', 'SOERADJI': 'Jawa Tengah', 'DIPONEGORO': 'Jawa Tengah', 'JENDERAL SOEDIRMAN': 'Jawa Tengah', 'SEBELAS MARET': 'Jawa Tengah', 'UNIVERSITAS TIDAR': 'Jawa Tengah', 'GUNUNG MERBABU': 'Jawa Tengah', 'KARIMUNJAWA': 'Jawa Tengah', 'PEMALI JRATUN': 'Jawa Tengah',
    'BENGKALIS': 'Riau', 'TESSO NILO': 'Riau', 'INDRAGIRI ROKAN': 'Riau',
    'FAKFAK': 'Papua Barat', 'TELUK CENDRAWASIH': 'Papua Barat',
    'INDRAMAYU': 'Jawa Barat', 'SUBANG': 'Jawa Barat', 'UNIVERSITAS INDONESIA': 'Jawa Barat', 'PADJADJARAN': 'Jawa Barat', 'PENDIDIKAN INDONESIA': 'Jawa Barat', 'SILIWANGI': 'Jawa Barat', 'KARAWANG': 'Jawa Barat', 'GUNUNG GEDE PANGRANGO': 'Jawa Barat', 'GUNUNG CIREMAI': 'Jawa Barat', 'GUNUNG HALIMUN SALAK': 'Jawa Barat', 'CIMANUK CITANDUY': 'Jawa Barat', 'CITARUM CILIWUNG': 'Jawa Barat', 'KADIPATEN': 'Jawa Barat',
    'KETAPANG': 'Kalimantan Barat', 'SAMBAS': 'Kalimantan Barat', 'TANJUNGPURA': 'Kalimantan Barat', 'BETUNG KERIHUN': 'Kalimantan Barat', 'GUNUNG PALUNG': 'Kalimantan Barat', 'KAPUAS': 'Kalimantan Barat',
    'MEDIA KREATIF': 'DKI Jakarta', 'KEPULAUAN SERIBU': 'DKI Jakarta',
    'NUNUKAN': 'Kalimantan Utara', 'KAYAN MENTARANG': 'Kalimantan Utara',
    'SRIWIJAYA': 'Sumatera Selatan', 'BANYUASIN': 'Sumatera Selatan', 'RIVAI ABDULLAH': 'Sumatera Selatan', 'MUSI': 'Sumatera Selatan', 'BERBAK DAN SEMBILANG': 'Sumatera Selatan',
    'TANAH LAUT': 'Kalimantan Selatan', 'LAMBUNG MANGKURAT': 'Kalimantan Selatan', 'BARITO': 'Kalimantan Selatan',
    'TUAL': 'Maluku', 'PATTIMURA': 'Maluku', 'MANUSELA': 'Maluku', 'WAEHAPU BATU MERAH': 'Maluku',
    'CENDERAWASIH': 'Papua', 'MEMBERAMO': 'Papua',
    'HALU OLEO': 'Sulawesi Tenggara', 'KOLAKA': 'Sulawesi Tenggara', 'RAWA AOPA WATUMOHAI': 'Sulawesi Tenggara', 'WAKATOBI': 'Sulawesi Tenggara', 'KONAWEHA': 'Sulawesi Tenggara',
    'KHAIRUN': 'Maluku Utara',
    'MALIKUSSALEH': 'Aceh', 'UNIVERSITAS SAMUDRA': 'Aceh', 'SYIAH KUALA': 'Aceh', 'TEUKU UMAR': 'Aceh',
    'RAJA ALI HAJI': 'Kepulauan Riau', 'SEI JANG DURIANGKANG': 'Kepulauan Riau',
    'MUSAMUS': 'Papua Selatan', 'WASUR': 'Papua Selatan',
    'NUSA CENDANA': 'Nusa Tenggara Timur', 'UNIVERSITAS TIMOR': 'Nusa Tenggara Timur', 'KELIMUTU': 'Nusa Tenggara Timur', 'KOMODO': 'Nusa Tenggara Timur', 'MANUPEU TANAH DARU': 'Nusa Tenggara Timur', 'BENAIN NOELMINA': 'Nusa Tenggara Timur',
    'PENDIDIKAN GANESHA': 'Bali', 'UDAYANA': 'Bali', 'UNDA ANYAR': 'Bali',
    'SAM RATULANGI': 'Sulawesi Utara', 'RATATOTOK': 'Sulawesi Utara', 'BUYAT': 'Sulawesi Utara', 'BOGANI NANI WARTABONE': 'Sulawesi Utara', 'TONDANO': 'Sulawesi Utara',
    'SULTAN AGENG TIRTAYASA': 'Banten', 'UNIVERSITAS TERBUKA': 'Banten',
    'TADULAKO': 'Sulawesi Tengah', 'LORE LINDU': 'Sulawesi Tengah', 'KEPULAUAN TOGEAN': 'Sulawesi Tengah',
    'GUNUNG RINJANI': 'Nusa Tenggara Barat', 'TAMBORA': 'Nusa Tenggara Barat', 'DODOKAN MOYOSARI': 'Nusa Tenggara Barat',
    'SEBANGAU': 'Kalimantan Tengah', 'KAHAYAN': 'Kalimantan Tengah',
    'LORENTZ': 'Papua Tengah',
    'BATANGHARI': 'Jambi', 'BUKIT DUA BELAS': 'Jambi', 'KERINCI SEBLAT': 'Jambi',
    'GUNUNG LEUSER': 'Sumatera Utara', 'BATANG GADIS': 'Sumatera Utara', 'ASAHAN BARUMUN': 'Sumatera Utara', 'WAMPU SEI ULAR': 'Sumatera Utara',
    'BONE LIMBOTO': 'Gorontalo',
    'KARAMA': 'Sulawesi Barat',
    'SERAYU OPAK PROGO': 'Daerah Istimewa Yogyakarta',
  };
  Object.assign(KOTA, { 'STIK LEMDIKLAT': 'DKI Jakarta', 'PUSDOKKES POLRI': 'DKI Jakarta', 'PUSLABFOR BARESKRIM': 'DKI Jakarta', 'AKPOL': 'Jawa Tengah', 'KORBRIMOB': 'Jawa Barat' });
  Object.assign(KOTA, KOTA_EXTRA);
  Object.assign(KOTA, {   // tambahan kampus Kemenag, taman nasional dan BPDAS Kemenhut, dst.
    'GADJAH MADA': 'Daerah Istimewa Yogyakarta', 'GUNUNG MERAPI': 'Daerah Istimewa Yogyakarta',
    'TAKENGON': 'Aceh', 'LANGSA': 'Aceh', 'MEULABOH': 'Aceh', 'PALOPO': 'Sulawesi Selatan', 'IAIN BONE': 'Sulawesi Selatan', 'MAJENE': 'Sulawesi Barat',
    'TARUTUNG': 'Sumatera Utara', 'PADANGSIDIMPUAN': 'Sumatera Utara', 'MANDAILING NATAL': 'Sumatera Utara', 'CURUP': 'Bengkulu', 'IAKN TORAJA': 'Sulawesi Selatan',
    'WONOGIRI': 'Jawa Tengah', 'SENTANI': 'Papua', 'MPU KUTURAN': 'Bali', 'IAIN KERINCI': 'Jambi', 'UNIVERSITAS ISLAM INTERNASIONAL INDONESIA': 'Jawa Barat',
    'BUNAKEN': 'Sulawesi Utara', 'TANJUNG PUTING': 'Kalimantan Tengah', 'UJUNG KULON': 'Banten', 'AKETAJAWE LOLOBATA': 'Maluku Utara',
    'BUKIT BAKA BUKIT RAYA': 'Kalimantan Barat', 'MERU BETIRI': 'Jawa Timur', 'AGAM KUANTAN': 'Sumatera Barat', 'AKE MALAMO': 'Maluku Utara',
    'BRANTAS SAMPEAN': 'Jawa Timur', 'REMU RANSIKI': 'Papua Barat', 'PERHUTANAN SOSIAL KAMPAR': 'Riau',
  });
  const norm = s => ' ' + String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim() + ' ';
  const TERMS = [...CANON.map(n => [n.toUpperCase(), n]), ...Object.entries(ALIAS).map(([k, v]) => [k, v]), ...Object.entries(KOTA)]
    .sort((a, b) => b[0].length - a[0].length);      // yang terpanjang dulu: "PAPUA BARAT DAYA" sebelum "PAPUA"
  const TERMS_RE = TERMS.map(([k, v]) => [new RegExp(' ' + k.replace(/ /g, ' ') + ' '), k, v]);
  const cache = new Map();
  function dari(text) {
    let t = norm(text);
    for (const [re, k, v] of TERMS_RE) if (re.test(t)) return v;   // sudah urut panjang → cocok pertama = paling spesifik
    return null;
  }
  // sama seperti dari(), tetapi bila istilah yang cocok adalah nama kota (bukan provinsi) ikut dikembalikan kabupaten/kota-nya
  function dariKab(text) {
    const t = norm(text);
    for (const [re, k, v] of TERMS_RE) if (re.test(t)) { const kk = k in KOTA ? cariKabKey(k) : null; return { p: v, k: kk && KABUPATEN[kk] === v ? kk : null }; }
    return null;
  }
  const cari = n => { const t = norm(n).trim(); return CANON.find(c => c.toUpperCase() === t) || ALIAS[t] || null; };
  // "PUSKESMAS OKA KAB. FLORES TIMUR" / "... KOTA BOGOR" → provinsi lewat tabel kabupaten (js/kabupaten.js)
  const sq = s => s.replace(/ DAN /g, ' ').replace(/ /g, ''), SQ = {};
  Object.keys(KABUPATEN).forEach(k => { SQ[sq(k)] = k; });
  // nama (atau nama tanpa spasi/"dan") → kunci KABUPATEN, mis. "BOGOR" → "BOGOR", "JAMBI" → "KOTA JAMBI"
  const cariKabKey = nm => KABUPATEN[nm] ? nm : KABUPATEN['KOTA ' + nm] ? 'KOTA ' + nm : SQ[sq(nm)] || SQ['KOTA' + sq(nm)] || ({ 'BUKITTINGI': 'KOTA BUKITTINGGI' })[nm] || null;
  const cariKab = nm => { const k = cariKabKey(nm); return k ? KABUPATEN[k] : null; };
  const KAB_RE = /\b(KAB(?:UPATEN)?|KOTA)\.?\s+(?:ADM\.?\s+)?([A-Z][A-Z0-9 .'\-]*)/g;
  function kabupaten(text) {
    const s = String(text || '').toUpperCase(); let m; KAB_RE.lastIndex = 0;
    const kp = /KPPG KELAS (?:I|II) ([A-Z0-9 .'\-]+)/.exec(s);   // BGN: "KPPG Kelas II Muara Enim" → kabupaten Muara Enim
    if (kp) { const w = kp[1].replace(/[^A-Z0-9]+/g, ' ').trim().split(' '); for (let n = w.length; n > 0; n--) { const k = cariKabKey(w.slice(0, n).join(' ')); if (k) return { p: KABUPATEN[k], k }; } }
    while ((m = KAB_RE.exec(s))) {
      const w = m[2].replace(/[^A-Z0-9]+/g, ' ').trim().split(' ');
      for (let n = w.length; n > 0; n--) {   // buang kata di belakang sampai cocok
        const nm = w.slice(0, n).join(' '), k = (m[1] === 'KOTA' && KABUPATEN['KOTA ' + nm] && 'KOTA ' + nm) || cariKabKey(nm);
        if (k) return { p: KABUPATEN[k], k };
      }
    }
    return null;
  }
  // unit kantor pusat (sekretariat, biro, direktorat, deputi, dst.) yang tidak menyebut daerah → diasumsikan di Jakarta
  const PUSAT_YA = /UNIT PUSAT|TIDAK DICANTUMKAN|^(SEKRETARIAT|BIRO|DIREKTORAT|DEPUTI|INSPEKTORAT|PUSAT|BAGIAN|SUBBAGIAN|BIDANG)\b/;
  const PUSAT_TIDAK = /BALAI|KANTOR|REGIONAL|LEMBAGA LAYANAN|UNIVERSITAS|POLITEKNIK|AKADEMI|INSTITUT|PUSKESMAS|RUMAH SAKIT|RUMKIT|SEKOLAH|UPT\b|DAERAH(?! ALIRAN)|KPPG|KAB\b|KOTA\b|POLDA|TAMAN NASIONAL/;
  const pusat = f => {
    const a = String(f.satker || '').toUpperCase(), u = String(f.unit || '').split(' › ')[0].toUpperCase(), t = a + ' | ' + u;
    return !PUSAT_TIDAK.test(t) && (PUSAT_YA.test(a) || PUSAT_YA.test(u) || /\bPOLRI\b/.test(a));
  };
  // Pemindai longgar: nama kabupaten/kota yang muncul tanpa awalan "Kab."/"Kota" (mis. "UIN Sunan Kudus"). Hanya dipakai bila
  // kabupatennya berada di provinsi yang sudah ditentukan, dan nama provinsi dibuang dulu dari teks supaya tidak salah cocok.
  const NAMA_PROV = [...CANON.map(n => n.toUpperCase()), ...Object.keys(ALIAS)].sort((a, b) => b.length - a.length);
  const NAMA_KAB = (() => {
    const r = [];
    Object.keys(KABUPATEN).forEach(k => {
      r.push([k, k]);
      if (k.startsWith('KOTA ') && !KABUPATEN[k.slice(5)]) r.push([k.slice(5), k]);   // "JAMBI" → KOTA JAMBI bila tidak ada kabupaten bernama sama
    });
    return r.filter(([t]) => t.length >= 4).sort((a, b) => b[0].length - a[0].length);
  })();
  function kabLonggar(text, p) {
    let t = norm(text);
    NAMA_PROV.forEach(n => { t = t.split(' ' + n + ' ').join('  '); });
    for (const [term, k] of NAMA_KAB) if (KABUPATEN[k] === p && t.includes(' ' + term + ' ')) return k;
    return null;
  }
  // Unit yang namanya tidak menyebut kabupaten/kota (kampus, rumah sakit, taman nasional, BKSDA): letak kantor/kampus induknya.
  // Hanya yang letaknya pasti; sisanya tetap di tingkat provinsi. Format: [kata kunci (huruf besar), kunci KABUPATEN].
  const UNIT_KAB = [
    ['UNIVERSITAS HASANUDDIN', 'KOTA MAKASSAR'], ['POLITEKNIK NEGERI UJUNG PANDANG', 'KOTA MAKASSAR'], ['UNIVERSITAS GADJAH MADA', 'SLEMAN'], ['UNIVERSITAS NEGERI YOGYAKARTA', 'SLEMAN'],
    ['UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN YOGYAKARTA', 'SLEMAN'], ['UIN SUNAN KALIJAGA', 'KOTA YOGYAKARTA'], ['INSTITUT SENI INDONESIA YOGYAKARTA', 'BANTUL'],
    ['UNIVERSITAS NEGERI JAKARTA', 'KOTA ADMINISTRASI JAKARTA TIMUR'], ['RUMAH SAKIT UMUM PUSAT PERSAHABATAN', 'KOTA ADMINISTRASI JAKARTA TIMUR'], ['RUMAH SAKIT UMUM PUSAT FATMAWATI', 'KOTA ADMINISTRASI JAKARTA SELATAN'],
    ['RUMAH SAKIT JIWA DR SOEHARTO HEERDJAN', 'KOTA ADMINISTRASI JAKARTA BARAT'], ['UNIVERSITAS INDONESIA', 'KOTA DEPOK'], ['POLITEKNIK NEGERI JAKARTA', 'KOTA DEPOK'],
    ['UIN SYARIF HIDAYATULLAH', 'KOTA TANGERANG SELATAN'], ['UNIVERSITAS TERBUKA', 'KOTA TANGERANG SELATAN'], ['UNIVERSITAS SULTAN AGENG TIRTAYASA', 'KOTA SERANG'], ['UIN SULTAN MAULANA HASANUDDIN BANTEN', 'KOTA SERANG'],
    ['UNIVERSITAS BRAWIJAYA', 'KOTA MALANG'], ['RUMAH SAKIT JIWA DR RADJIMAN WEDIODININGRAT', 'MALANG'], ['UNIVERSITAS AIRLANGGA', 'KOTA SURABAYA'], ['INSTITUT TEKNOLOGI SEPULUH NOPEMBER', 'KOTA SURABAYA'],
    ['UNIVERSITAS PEMBANGUNAN NASIONAL VETERAN JAWA TIMUR', 'KOTA SURABAYA'], ['UNIVERSITAS NEGERI GORONTALO', 'KOTA GORONTALO'], ['UNIVERSITAS SEBELAS MARET', 'KOTA SURAKARTA'],
    ['UNIVERSITAS DIPONEGORO', 'KOTA SEMARANG'], ['UNIVERSITAS JENDERAL SOEDIRMAN', 'BANYUMAS'], ['UIN PROFESOR KIAI HAJI SAIFUDDIN ZUHRI', 'BANYUMAS'],
    ['UNIVERSITAS TIDAR', 'KOTA MAGELANG'], ['UIN RADEN INTAN', 'KOTA BANDAR LAMPUNG'], ['UNIVERSITAS LAMPUNG', 'KOTA BANDAR LAMPUNG'], ['POLITEKNIK NEGERI LAMPUNG', 'KOTA BANDAR LAMPUNG'],
    ['INSTITUT TEKNOLOGI SUMATERA', 'LAMPUNG SELATAN'], ['UNIVERSITAS UDAYANA', 'BADUNG'], ['POLITEKNIK NEGERI BALI', 'BADUNG'], ['UNIVERSITAS PENDIDIKAN GANESHA', 'BULELENG'],
    ['UNIVERSITAS ANDALAS', 'KOTA PADANG'], ['UNIVERSITAS SUMATERA UTARA', 'KOTA MEDAN'], ['UNIVERSITAS MULAWARMAN', 'KOTA SAMARINDA'], ['INSTITUT TEKNOLOGI KALIMANTAN', 'KOTA BALIKPAPAN'],
    ['UNIVERSITAS TANJUNGPURA', 'KOTA PONTIANAK'], ['UNIVERSITAS TEUKU UMAR', 'ACEH BARAT'], ['UNIVERSITAS SYIAH KUALA', 'KOTA BANDA ACEH'], ['UNIVERSITAS TADULAKO', 'KOTA PALU'],
    ['UNIVERSITAS PATTIMURA', 'KOTA AMBON'], ['UNIVERSITAS SULAWESI BARAT', 'MAJENE'], ['UNIVERSITAS NUSA CENDANA', 'KOTA KUPANG'], ['UNIVERSITAS BENGKULU', 'KOTA BENGKULU'],
    ['POLITEKNIK NEGERI SRIWIJAYA', 'KOTA PALEMBANG'], ['UNIVERSITAS SRIWIJAYA', 'OGAN ILIR'], ['UNIVERSITAS RIAU', 'KOTA PEKANBARU'], ['UIN SULTAN SYARIF KASIM', 'KOTA PEKANBARU'],
    ['UNIVERSITAS JAMBI', 'MUARO JAMBI'], ['UIN SULTHAN THAHA SAIFUDDIN', 'MUARO JAMBI'], ['UNIVERSITAS PADJADJARAN', 'SUMEDANG'], ['UNIVERSITAS PENDIDIKAN INDONESIA', 'KOTA BANDUNG'],
    ['UNIVERSITAS SILIWANGI', 'KOTA TASIKMALAYA'], ['UNIVERSITAS SAM RATULANGI', 'KOTA MANADO'],
    ['TAMAN NASIONAL KOMODO', 'MANGGARAI BARAT'], ['TAMAN NASIONAL WAY KAMBAS', 'LAMPUNG TIMUR'], ['TAMAN NASIONAL BALI BARAT', 'JEMBRANA'], ['TAMAN NASIONAL TANJUNG PUTING', 'KOTAWARINGIN BARAT'],
    ['TAMAN NASIONAL WASUR', 'MERAUKE'], ['TAMAN NASIONAL BROMO TENGGER SEMERU', 'KOTA MALANG'], ['TAMAN NASIONAL GUNUNG GEDE PANGRANGO', 'CIANJUR'], ['TAMAN NASIONAL UJUNG KULON', 'PANDEGLANG'],
    ['TAMAN NASIONAL LORE LINDU', 'KOTA PALU'], ['TAMAN NASIONAL BETUNG KERIHUN', 'KAPUAS HULU']
  ].map(([t, k]) => [' ' + t + ' ', k]).filter(([, k]) => KABUPATEN[k]);
  const BKSDA = { 'Sumatera Utara': 'KOTA MEDAN', 'Jawa Barat': 'KOTA BANDUNG', 'Riau': 'KOTA PEKANBARU', 'Jambi': 'KOTA JAMBI', 'Papua': 'KOTA JAYAPURA', 'Nusa Tenggara Timur': 'KOTA KUPANG',
    'Kalimantan Barat': 'KOTA PONTIANAK', 'Sulawesi Selatan': 'KOTA MAKASSAR', 'Kalimantan Timur': 'KOTA SAMARINDA', 'Nusa Tenggara Barat': 'KOTA MATARAM', 'Maluku': 'KOTA AMBON',
    'Bengkulu': 'KOTA BENGKULU', 'Kalimantan Selatan': 'KOTA BANJARBARU', 'Papua Barat Daya': 'KOTA SORONG' };
  function unitKab(text, p) {
    const t = norm(text).replace(/ (?:DAN|YANG) /g, ' ');
    for (const [term, k] of UNIT_KAB) if (KABUPATEN[k] === p && t.includes(term)) return k;
    if (/ BALAI (?:BESAR )?KONSERVASI SUMBER DAYA ALAM /.test(t) && BKSDA[p] && KABUPATEN[BKSDA[p]] === p) return BKSDA[p];
    return null;
  }
  function tentukan(f) {
    const teks = [f.satker, f.unit].filter(Boolean).join(' ');
    let p = f.provinsi ? (cari(f.provinsi) || dari(f.provinsi)) : null, k = null;
    if (!p) { const h = kabupaten(teks); if (h) { p = h.p; k = h.k; } }
    if (!p) { const h = dariKab(teks); if (h) { p = h.p; k = h.k; } }
    if (p && !k) k = unitKab(teks, p) || kabLonggar(teks, p);
    if (p) return { p, k, pusat: false };
    return pusat(f) ? { p: 'DKI Jakarta', k: 'KOTA ADMINISTRASI JAKARTA PUSAT', pusat: true } : { p: null, k: null, pusat: false };
  }
  const get = f => { let r = cache.get(f.key); if (!r) cache.set(f.key, r = tentukan(f)); return r; };
  const provOf = f => get(f).p;
  provOf.kab = f => get(f).k;   // kunci KABUPATEN (mis. "KOTA JAMBI") atau null bila hanya provinsinya yang diketahui
  provOf.pusat = f => get(f).pusat;   // true = Jakarta hanya karena unit pusat (asumsi), bukan karena data menyebut Jakarta
  return provOf;
})();
