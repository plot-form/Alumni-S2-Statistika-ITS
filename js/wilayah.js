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
  const cari = n => { const t = norm(n).trim(); return CANON.find(c => c.toUpperCase() === t) || ALIAS[t] || null; };
  // "PUSKESMAS OKA KAB. FLORES TIMUR" / "... KOTA BOGOR" → provinsi lewat tabel kabupaten (js/kabupaten.js)
  const sq = s => s.replace(/ DAN /g, ' ').replace(/ /g, ''), SQ = {};
  Object.keys(KABUPATEN).forEach(k => { SQ[sq(k)] = KABUPATEN[k]; });
  const cariKab = nm => KABUPATEN[nm] || KABUPATEN['KOTA ' + nm] || SQ[sq(nm)] || SQ['KOTA' + sq(nm)] || ({ 'BUKITTINGI': 'Sumatera Barat' })[nm] || null;
  const KAB_RE = /\b(KAB(?:UPATEN)?|KOTA)\.?\s+(?:ADM\.?\s+)?([A-Z][A-Z0-9 .'\-]*)/g;
  function kabupaten(text) {
    const s = String(text || '').toUpperCase(); let m; KAB_RE.lastIndex = 0;
    const kp = /KPPG KELAS (?:I|II) ([A-Z0-9 .'\-]+)/.exec(s);   // BGN: "KPPG Kelas II Muara Enim" → kabupaten Muara Enim
    if (kp) { const w = kp[1].replace(/[^A-Z0-9]+/g, ' ').trim().split(' '); for (let n = w.length; n > 0; n--) { const p = cariKab(w.slice(0, n).join(' ')); if (p) return p; } }
    while ((m = KAB_RE.exec(s))) {
      const w = m[2].replace(/[^A-Z0-9]+/g, ' ').trim().split(' ');
      for (let n = w.length; n > 0; n--) {   // buang kata di belakang sampai cocok
        const nm = w.slice(0, n).join(' '), p = (m[1] === 'KOTA' && KABUPATEN['KOTA ' + nm]) || cariKab(nm);
        if (p) return p;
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
  function tentukan(f) {
    const teks = [f.satker, f.unit].filter(Boolean).join(' ');
    let p = f.provinsi ? (cari(f.provinsi) || dari(f.provinsi)) : null;
    if (!p) p = kabupaten(teks);
    if (!p) p = dari(teks);
    if (p) return { p, pusat: false };
    return pusat(f) ? { p: 'DKI Jakarta', pusat: true } : { p: null, pusat: false };
  }
  const get = f => { let r = cache.get(f.key); if (!r) cache.set(f.key, r = tentukan(f)); return r; };
  const provOf = f => get(f).p;
  provOf.pusat = f => get(f).pusat;   // true = Jakarta hanya karena unit pusat (asumsi), bukan karena data menyebut Jakarta
  return provOf;
})();
