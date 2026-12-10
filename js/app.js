// Ikon SVG (garis, warna mengikuti teks) supaya tampil sama di semua perangkat, tidak bergantung font emoji.
const IC = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  edit: IC('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  done: IC('<path d="M20 6 9 17l-5-5"/>'),
  add: IC('<path d="M12 5v14M5 12h14"/>'),
  del: IC('<path d="M18 6 6 18M6 6l12 12"/>'),
  warn: IC('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>'),
  users: IC('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  save: IC('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>'),
  cloud: IC('<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10Z"/>'),
  lock: IC('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
  more: IC('<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>'),
  clock: IC('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>')
};
/* Plot Alumni CPNS - logika utama. Data instansi didaftarkan lewat CPNS.register() dari js/instansi/*.js */
const CPNS = { data: [], register(d) { this.data.push(d); } };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const nf = n => n.toLocaleString('id-ID');
const JALUR = { umum: 'Umum', cumlaude: 'Cum Laude', disabilitas: 'Disabilitas', papua: 'Putra/Putri Papua' };
const JREV = Object.fromEntries(Object.entries(JALUR).map(([k, v]) => [v, k]));
const JENJANG = ['SMA', 'MADRASAH ALIYAH', 'SMK', 'D-III', 'D-IV', 'S-1', 'S-2', 'S-3', 'PROFESI', 'SPESIALIS', 'SUBSPESIALIS'];
const COLS = ['inst', 'jabatan', 'kual', 'place', 'jalur'];
const KEY = 'cpns-alumni-v2';
let S = { rows: [] }, ALL = [], BY = {}, F = { q: '', inst: '', jenis: '', jenjang: '', jalur: '', limit: 50 };
try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch (e) {}
if (!Array.isArray(S.rows)) S = { rows: [] };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const pn = r => norm(r.nama);                                    // kunci alumni = nama
const grp = r => S.rows.filter(x => pn(x) === pn(r));              // semua pilihan formasi milik 1 alumni
const dn = rs => new Set(rs.map(pn)).size;                         // jumlah alumni unik (bukan jumlah baris)
const cnt = (key, jal) => dn(S.rows.filter(x => x.key === key && x.jalur === jal));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- muat data instansi ---------- */
function load(i = 0) {
  if (i >= INSTANSI_FILES.length) return init();
  const s = document.createElement('script');
  s.src = `js/instansi/${INSTANSI_FILES[i]}.js`;
  s.onload = () => load(i + 1);
  s.onerror = () => { console.warn('Gagal memuat', INSTANSI_FILES[i]); load(i + 1); };
  document.head.append(s);
}
function init() {
  CPNS.data.forEach(d => {
    const QC = new Map();   // daftar kualifikasi yang sama dihitung sekali (instansi besar memakai kualSets + kq)
    d.formasi.forEach(f => {
      if (f.kq !== undefined) f.kualifikasi = d.kualSets[f.kq];
      f.key = d.meta.id + ':' + f.id; f.inst = d.meta;
      f.total = Object.values(f.kuota).reduce((a, b) => a + b, 0);
      f.place = [f.satker, f.unit].filter(Boolean).join(' › ') + (f.provinsi ? ` (${f.provinsi})` : '');
      let c = QC.get(f.kualifikasi);
      if (!c) { const qs = new Set(f.kualifikasi.map(q => q.p)); c = { qs, txt: norm([...qs].join(' ')) }; QC.set(f.kualifikasi, c); }
      f.qs = c.qs;
      f.hay = norm([f.jabatan, f.place].join(' ')) + ' ' + c.txt;
      ALL.push(f); BY[f.key] = f;
    });
  });
  const opt = (id, arr) => $(id).insertAdjacentHTML('beforeend', arr.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(''));
  opt('#finst', CPNS.data.map(d => [d.meta.id, d.meta.singkatan]).sort((x, y) => x[1].localeCompare(y[1], 'id', { sensitivity: 'base', numeric: true })));
  opt('#fjenis', [...new Set(ALL.map(f => f.jenis))].sort((x, y) => String(x).localeCompare(String(y), 'id', { sensitivity: 'base', numeric: true })).map(j => [j, j]));
  opt('#fjenjang', JENJANG.map(j => [j, j]));
  opt('#fjalur', Object.entries(JALUR));
  S.rows.forEach(r => { fixInst(r); if (r.key && !BY[r.key]) r.key = ''; });
  renderLogos();
  renderAll();
  route();   // data sudah ada: terapkan filter instansi dari URL (mis. #Jelajah-Formasi/BGN)
  pull(true); if (API) setInterval(pull, 15000);
}

// Logo semua instansi (1 baris, rata tengah). File logo: img/logo/<id>.png (atau .svg); jika belum ada, tampil singkatan.
function renderLogos() {
  const box = $('#logos'); if (!box) return;
  box.innerHTML = [...CPNS.data].sort((x, y) => x.meta.singkatan.localeCompare(y.meta.singkatan, 'id', { sensitivity: 'base', numeric: true })).map(d => `<button type=\"button\" class=\"lg\" data-inst=\"${esc(d.meta.id)}\" title=\"Lihat formasi ${esc(d.meta.nama)}\" aria-label=\"Lihat formasi ${esc(d.meta.singkatan)}\"><img src=\"img/logo/${esc(d.meta.id)}.png\" alt=\"${esc(d.meta.singkatan)}\" data-s=\"${esc(d.meta.singkatan)}\"></button>`).join('');
  $$('#logos img').forEach(im => im.addEventListener('error', () => {
    if (!im.dataset.svg) { im.dataset.svg = 1; im.src = im.src.replace(/\.png$/, '.svg'); }
    else im.replaceWith(Object.assign(document.createElement('b'), { textContent: im.dataset.s }));
  }));
  initLogoNav(box);
}

// Tombol < > di kiri/kanan logo: muncul hanya bila logo melebihi lebar layar; geser juga bisa dengan swipe.
function initLogoNav(box) {
  const prev = $('#lgPrev'), next = $('#lgNext'); if (!prev || !next) return;
  const step = () => Math.max(120, box.clientWidth * 0.7);
  const upd = () => {
    const over = box.scrollWidth > box.clientWidth + 2;
    prev.hidden = next.hidden = !over;
    prev.disabled = box.scrollLeft <= 1;
    next.disabled = box.scrollLeft + box.clientWidth >= box.scrollWidth - 1;
  };
  if (!box.dataset.nav) {
    box.dataset.nav = 1;
    prev.addEventListener('click', () => box.scrollBy({ left: -step() }));
    next.addEventListener('click', () => box.scrollBy({ left: step() }));
    box.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
  }
  box.querySelectorAll('img').forEach(im => im.addEventListener('load', upd));
  upd();
}

// Samakan nama instansi pada data lama (mis. 'Kemenag') dengan singkatan terkini ('KEMENAG').
function fixInst(r) {
  if (!r.inst) return;
  const d = CPNS.data.find(d => d.meta.singkatan.toUpperCase() === String(r.inst).toUpperCase());
  if (d) r.inst = d.meta.singkatan;
}

/* ---------- pilihan bertingkat (cascading) ---------- */
// Kandidat formasi yang cocok dengan semua kolom terisi, kecuali kolom `skip`.
function cands(r, skip) {
  return ALL.filter(f => (skip === 'inst' || !r.inst || f.inst.singkatan === r.inst) &&
    (skip === 'jabatan' || !r.jabatan || f.jabatan === r.jabatan) &&
    (skip === 'kual' || !r.kual || f.qs.has(r.kual)) &&
    (skip === 'place' || !r.place || f.place === r.place) &&
    (skip === 'jalur' || !r.jalur || f.kuota[JREV[r.jalur]] > 0));
}
function opts(r, col) {
  const s = new Set();
  for (const f of cands(r, col)) {
    if (col === 'inst') s.add(f.inst.singkatan);
    else if (col === 'jabatan') s.add(f.jabatan);
    else if (col === 'place') s.add(f.place);
    else if (col === 'kual') f.qs.forEach(x => s.add(x));
    else Object.keys(f.kuota).forEach(j => s.add(JALUR[j]));
  }
  return [...s].sort();
}
// Isi otomatis kolom yang hanya punya satu pilihan, lalu tentukan formasi final.
const HOLD = {};   // id baris -> kolom yang sengaja dikosongkan pengguna: tidak diisi otomatis lagi sampai pengguna memilih nilainya
function fill(r) {
  for (let i = 0; i < 3; i++) for (const c of COLS) if (!r[c] && HOLD[r.id] !== c) { const o = opts(r, c); if (o.length === 1) r[c] = o[0]; }
  const c = cands(r, ''), need = COLS.filter(k => k !== 'kual' || c.some(f => f.qs.size));
  r.n = c.length; r.key = need.every(k => r[k]) && c.length ? c[0].key : '';
}
function status(r) {
  const f = BY[r.key];
  if (!f) return `<span class="muted">${r.n === undefined ? 'Pilih instansi / jabatan / prodi…' : nf(r.n) + ' formasi tersisa - lanjutkan memilih'}</span>`;
  const k = f.kuota[JREV[r.jalur]] || 0, c = cnt(r.key, r.jalur), dup = grp(r).some(x => x !== r && x.key === r.key);
  const q = f.kualifikasi.find(q => q.p === r.kual);
  return `<span class="${c > k ? 'bad' : 'ok'}">${c > k ? ICON.warn + ' Melebihi kuota' : ICON.done + ' Terplot'} (kuota ${k}, alumni ${c})</span><br><span class="muted">No. ${f.id}${f.hal ? ' · hal. ' + f.hal : ''}${q && q.s ? ' · syarat: ' + esc(q.s) : ''}</span>${dup ? '<br><span class="bad">' + ICON.warn + ' Formasi ini sudah dipilih alumni yang sama</span>' : ''}`;
}

/* ---------- tabel alumni (beranda) ---------- */
const BADIDS = new Set();   // id baris yang konflik (diberi warna merah); diisi oleh renderWarn()
/* Kunci baris: baris yang sudah terplot lengkap dikunci (hanya baca) supaya tidak berubah karena salah klik.
   Klik ✏️ (atau klik ganda pada baris) untuk membuka kunci, ✓ untuk mengunci lagi. Baris baru / belum lengkap selalu terbuka. */
const OPENED = new Set();
const isLocked = r => !!r.key && !OPENED.has(r.id);
// Tombol ✓ selalu tampil; baru bisa diklik setelah semua kolom terisi (formasi final terpilih).
const doneBtn = r => `<button data-act="done" class="ok"${r.key ? '' : ' disabled'} title="${r.key ? 'Selesai' : 'Lengkapi semua kolom dulu'}" aria-label="Selesai">${ICON.done}</button>`;
const rowHtml = (r, i = 0, n = 1) => { const lk = isLocked(r); const cl = [n > 1 && 'multi', n > 1 && !i && 'first', BADIDS.has(r.id) && 'conf', FLAG[r.id] && 'flagged', lk && 'lk'].filter(Boolean).join(' '); return `<tr data-id="${r.id}"${cl ? ` class="${cl}"` : ''}><td>` +
  (i ? `<span class="pil">↳ Pilihan ${i + 1}</span>` : `<input data-c="nama" value="${esc(r.nama)}"${lk ? ' readonly' : ''}>${n > 1 ? `<span class="pil">${n} pilihan formasi</span>` : ''}`) + flagHtml(r) + `</td>` +
  COLS.map(c => `<td><input data-c="${c}" autocomplete="off"${MOB() || lk ? ' readonly' : ''} placeholder="${MOB() ? 'ketuk untuk memilih' : 'ketik / pilih'}" value="${esc(r[c] || '')}" title="${esc(r[c] || '')}"></td>`).join('') +
  `<td class="st">${status(r)}</td><td class="act">${lk ? '<button data-act="edit" title="Edit baris ini" aria-label="Edit">'+ICON.edit+'</button>' : doneBtn(r)} <button data-act="menu" aria-haspopup="menu" aria-expanded="false" title="Opsi lainnya" aria-label="Opsi">${ICON.more}</button></td></tr>`; };
function renderTable() {
  $('#tb').innerHTML = alumniGroups().map(g => g.map((r, i) => rowHtml(r, i, g.length)).join('')).join('') || '<tr><td colspan="8" class="empty">Belum ada alumni. Ketik nama di atas lalu Enter.</td></tr>';
}
/* ---------- urutan (Daftar Alumni & Rekap Plot): kriteria + arah naik/turun, diingat di browser ---------- */
const SORT = { alumni: { k: '', d: 'desc' }, rekap: { k: '', d: 'desc' } };   // Daftar Alumni & Rekap Plot: bawaan turun (terbaru di atas)
try { const x = JSON.parse(localStorage.getItem('cpns-sort') || '{}'); ['alumni', 'rekap'].forEach(t => { if (x[t]) SORT[t] = { k: x[t].k || '', d: x[t].d === 'desc' || x[t].d === 'asc' ? x[t].d : SORT[t].d }; }); } catch (e) {}
const cmpV = (a, b, d) => {   // nilai kosong selalu di akhir, apa pun arahnya
  const e = v => v === '' || v == null;
  if (e(a) && e(b)) return 0; if (e(a)) return 1; if (e(b)) return -1;
  const c = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'id', { numeric: true, sensitivity: 'base' });
  return d === 'desc' ? -c : c;
};
const sortBy = (arr, t, val) => { const { k, d } = SORT[t]; return k ? arr.map((x, i) => [x, i]).sort((A, B) => cmpV(val(A[0], k), val(B[0], k), d) || A[1] - B[1]).map(x => x[0]) : d === 'desc' ? arr.slice().reverse() : arr; };   // "Urutan input": naik = terlama dulu, turun = terbaru dulu
// Alumni diurutkan per orang (nilai diambil dari pilihan formasi pertamanya); pilihan lain tetap di bawah namanya.
function alumniGroups() {
  const order = [], by = {};
  S.rows.forEach(r => { const k = pn(r); (by[k] = by[k] || (order.push(k), [])).push(r); });
  const V = (g, k) => { const r = g[0]; return k === 'nama' ? r.nama : k === 'status' ? (BY[r.key] ? 1 : 0) : k === 'dibuat' ? Math.max(0, ...g.map(madeAt)) : k === 'diubah' ? Math.max(0, ...g.map(x => Date.parse(x.updated || '') || madeAt(x))) : r[k]; };
  return sortBy(order.map(k => by[k]), 'alumni', V);
}
const alumniRows = () => alumniGroups().flat();
function rekapEntries() {
  const g = {};
  S.rows.filter(r => BY[r.key]).forEach(r => (g[r.key] = g[r.key] || []).push(r));
  const over = ([k, rs]) => Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (BY[k].kuota[j] || 0));
  const V = (e, k) => { const f = BY[e[0]]; return k === 'jabatan' ? f.jabatan : k === 'inst' ? f.inst.singkatan : k === 'place' ? f.place : k === 'alumni' ? dn(e[1]) : k === 'kuota' ? f.total : k === 'status' ? (over(e) ? 1 : 0) : ''; };
  return nestPilihan(sortBy(Object.entries(g), 'rekap', V));
}
/* Pilihan ke-2, 3, ... seorang alumni ditaruh tepat di bawah baris formasi pilihan pertamanya (seperti di Daftar Alumni),
   bukan tersebar mengikuti urutan sortir. Baris pilihan lanjutan diberi tanda "↳ Pilihan N" di kolom Alumni. */
function nestPilihan(ents) {
  const by = {}; S.rows.forEach(r => (by[pn(r)] = by[pn(r)] || []).push(r));
  const lead = new Map(), fol = new Map();   // kunci formasi -> kunci formasi pilihan pertama; kunci formasi -> daftar pilihan lanjutannya
  Object.values(by).forEach(rs => {
    const ks = [...new Set(rs.filter(r => BY[r.key]).map(r => r.key))];
    ks.slice(1).forEach(k => { if (!lead.has(k) && k !== ks[0]) lead.set(k, ks[0]); if (!fol.has(ks[0])) fol.set(ks[0], []); if (!fol.get(ks[0]).includes(k)) fol.get(ks[0]).push(k); });
  });
  const M = new Map(ents.map(e => [e[0], e])), done = new Set(), out = [];
  const put = k => { if (done.has(k) || !M.has(k)) return; done.add(k); out.push(M.get(k)); (fol.get(k) || []).forEach(put); };
  ents.forEach(([k]) => { if (lead.has(k) && !done.has(lead.get(k)) && M.has(lead.get(k))) return; put(k); });   // pilihan lanjutan menunggu baris pilihan pertamanya
  ents.forEach(([k]) => put(k));   // sisa (mis. saling menunjuk) tetap ditampilkan
  return out;
}
function sortBar(t, opts) {
  return `<div class="sortbar"><label>Urutkan <select data-sort="${t}" data-f="k"><option value="">Urutan input</option>${opts.map(([v, l]) => `<option value="${v}"${SORT[t].k === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <label>Arah <select data-sort="${t}" data-f="d"><option value="asc"${SORT[t].d === 'asc' ? ' selected' : ''}>Naik (A → Z, kecil → besar)</option><option value="desc"${SORT[t].d === 'desc' ? ' selected' : ''}>Turun (Z → A, besar → kecil)</option></select></label></div>`;
}
// kontrol urutan dibuat sekali (tidak ikut digambar ulang oleh sinkronisasi, supaya dropdown yang terbuka tidak tertutup)
$('#sortA').innerHTML = sortBar('alumni', [['nama', 'Nama'], ['inst', 'Instansi'], ['jabatan', 'Jabatan'], ['kual', 'Kualifikasi (prodi)'], ['place', 'Penempatan'], ['jalur', 'Jalur'], ['status', 'Status (terplot)'], ['dibuat', 'Terakhir ditambah'], ['diubah', 'Terakhir diubah']]);
$('#sortR').innerHTML = sortBar('rekap', [['jabatan', 'Jabatan'], ['inst', 'Instansi'], ['place', 'Penempatan'], ['alumni', 'Jumlah alumni'], ['kuota', 'Total kuota'], ['status', 'Status (melebihi kuota)']]);
document.addEventListener('change', e => {
  const el = e.target.closest('select[data-sort]'); if (!el) return;
  SORT[el.dataset.sort][el.dataset.f] = el.value;
  if (el.dataset.f === 'k' && (el.value === 'dibuat' || el.value === 'diubah')) { SORT[el.dataset.sort].d = 'desc'; const ds = $(`select[data-sort="${el.dataset.sort}"][data-f="d"]`); if (ds) ds.value = 'desc'; }   // yang terbaru di atas
  try { localStorage.setItem('cpns-sort', JSON.stringify(SORT)); } catch (x) {}
  el.dataset.sort === 'alumni' ? renderTable() : renderRekap();
});
const rowOf = el => S.rows.find(x => x.id === el.closest('tr').dataset.id);
function syncAll() {
  $$('#tb tr[data-id]').forEach(tr => {
    const r = S.rows.find(x => x.id === tr.dataset.id); if (!r) return;
    tr.querySelectorAll('input[data-c]').forEach(i => { if (i !== document.activeElement) i.value = r[i.dataset.c] || ''; i.title = i.value; });
    tr.querySelector('.st').innerHTML = status(r);
    const db = tr.querySelector('button[data-act="done"]'); if (db) { db.disabled = !r.key; db.title = r.key ? 'Selesai' : 'Lengkapi semua kolom dulu'; }
  });
  stats(); renderRekap(); renderList();
  $$('#tb tr[data-id]').forEach(tr => tr.classList.toggle('conf', BADIDS.has(tr.dataset.id)));
}
/* ---------- menu pilihan buatan (pengganti <datalist>) ----------
   PC   : popup di bawah kolom, bisa diketik, panah atas/bawah + Enter.
   HP   : panel layar penuh dengan kotak cari (tidak tertutup keyboard). */
const MOB = () => matchMedia('(max-width:700px), (pointer:coarse)').matches;
const COLNAME = { inst: 'Instansi / Kementerian', jabatan: 'Jabatan', kual: 'Kualifikasi (prodi)', place: 'Penempatan', jalur: 'Jalur' };
const ALLOPT = {};
const allOpts = c => ALLOPT[c] || (ALLOPT[c] = opts({ nama: '' }, c));
const dd = document.createElement('div');
dd.id = 'dd'; dd.hidden = true;
dd.innerHTML = '<div class="dd-h"><b id="dd-t"></b><button type="button" id="dd-x" aria-label="Tutup">' + ICON.del + '</button></div><input id="dd-q" type="search" placeholder="Cari…" autocomplete="off"><ul id="dd-l" role="listbox"></ul>';
document.body.append(dd);
const D = { inp: null, items: [], act: -1, sheet: false };
function ddItems(q) {
  const r = rowOf(D.inp), c = D.inp.dataset.c, t = norm(q).split(' ').filter(Boolean);
  const m = o => { const n = norm(o); return t.every(w => n.includes(w)); };
  const ok = opts(r, c).filter(m), okSet = new Set(ok);
  const rest = allOpts(c).filter(o => !okSet.has(o) && m(o));
  return { ok, rest };
}
function ddRender() {
  const q = D.sheet ? $('#dd-q').value : D.q, { ok, rest } = ddItems(q), LIM = 150;
  const cur = rowOf(D.inp)[D.inp.dataset.c] || '';   // nilai tersimpan (bukan teks yang sedang diketik)
  D.items = [];
  let h = '';
  if (cur) { D.items.push(''); h += '<li class="clr" data-i="0">' + ICON.del + ' Kosongkan kolom ini</li>'; }
  const add = (arr, other) => arr.slice(0, Math.max(0, LIM - D.items.length)).forEach(o => { D.items.push(o); h += `<li data-i="${D.items.length - 1}"${other ? ' class="other"' : ''}${o === cur ? ' aria-selected="true"' : ''}>${esc(o)}</li>`; });
  add(ok, false);
  if (rest.length && D.items.length < LIM) { h += '<li class="sep">Pilihan lain - memilihnya mengosongkan kolom yang tidak cocok</li>'; add(rest, true); }
  const n = ok.length + rest.length;
  if (!D.items.length || (D.items.length === 1 && cur)) h += '<li class="sep">Tidak ada pilihan yang cocok</li>';
  else if (n > LIM) h += `<li class="sep">Menampilkan ${LIM} dari ${nf(n)} - ketik untuk menyaring</li>`;
  $('#dd-l').innerHTML = h;
  D.act = -1;
}
function ddPlace() {
  if (D.sheet) {
    const v = window.visualViewport;
    dd.style.cssText = `top:${v ? v.offsetTop : 0}px;left:0;right:0;height:${v ? v.height : innerHeight}px`;
    return;
  }
  const r = D.inp.getBoundingClientRect(), w = Math.min(Math.max(r.width, 420), innerWidth - 16);
  const below = innerHeight - r.bottom - 8, above = r.top - 8, up = below < 220 && above > below, mh = Math.max(140, Math.min(340, up ? above : below));
  dd.style.cssText = `left:${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px;width:${w}px;max-height:${mh}px;` + (up ? `bottom:${innerHeight - r.top + 2}px` : `top:${r.bottom + 2}px`);
}
function ddOpen(inp) {
  if (!dd.hidden && D.inp === inp) return;
  D.inp = inp; D.q = ''; D.sheet = MOB(); D.rid = inp.closest('tr').dataset.id; D.col = inp.dataset.c;
  dd.className = D.sheet ? 'sheet' : 'pop';
  $('#dd-t').textContent = COLNAME[inp.dataset.c];
  $('#dd-q').value = '';
  dd.hidden = false; ddRender(); ddPlace();
  if (D.sheet) { document.body.classList.add('dd-open'); $('#dd-q').focus(); } else inp.select();
}
function ddClose() { dd.hidden = true; document.body.classList.remove('dd-open'); D.inp = null; }
function ddPick(v) {
  let i = D.inp; if (!i) return;
  if (!i.isConnected) i = $(`#tb tr[data-id="${D.rid}"] input[data-c="${D.col}"]`);   // tabel sempat digambar ulang saat menu terbuka
  if (!i) return ddClose();
  ddClose();
  i.value = v;
  i.dispatchEvent(new Event('change', { bubbles: true }));
}
const ddEls = () => [...$('#dd-l').querySelectorAll('li[data-i]:not(.clr)')];   // navigasi papan ketik melewati "Kosongkan"
const ddMove = d => {
  const els = ddEls(); if (!els.length) return;
  D.act = (D.act + d + els.length) % els.length;
  els.forEach((e, k) => e.classList.toggle('act', k === D.act));
  els[D.act].scrollIntoView({ block: 'nearest' });
};
dd.addEventListener('mousedown', e => { if (e.target.id !== 'dd-q') e.preventDefault(); });   // jangan ambil fokus dari kolom (PC)
$('#dd-l').addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) ddPick(D.items[+li.dataset.i]); });
$('#dd-x').onclick = ddClose;
$('#dd-q').addEventListener('input', ddRender);
const ddEnter = () => {   // Enter: pilih baris yang disorot, atau pilihan pertama
  const els = ddEls(), li = D.act >= 0 ? els[D.act] : els[0];
  if (li) ddPick(D.items[+li.dataset.i]);
};
$('#dd-q').addEventListener('keydown', e => { if (e.key === 'Escape') ddClose(); else if (e.key === 'Enter') { e.preventDefault(); ddEnter(); } else if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(-1); } });
const isSel = e => { const i = e.target.closest && e.target.closest('input[data-c]'); return i && i.dataset.c !== 'nama' && !i.closest('tr.lk') ? i : null; };
document.addEventListener('focusin', e => { const i = isSel(e); if (i && !MOB()) ddOpen(i); });
document.addEventListener('click', e => {
  const i = isSel(e);
  if (i) return ddOpen(i);
  if (!dd.hidden && !D.sheet && !dd.contains(e.target)) ddClose();
});
document.addEventListener('input', e => { const i = isSel(e); if (i && !D.sheet) { if (dd.hidden) ddOpen(i); D.q = i.value; ddRender(); ddPlace(); } });
document.addEventListener('keydown', e => {
  const i = isSel(e); if (!i || D.sheet || dd.hidden) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); ddMove(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); ddMove(-1); }
  else if (e.key === 'Enter' && D.act >= 0) { e.preventDefault(); ddEnter(); }
  else if (e.key === 'Escape' || e.key === 'Tab') ddClose();
});
document.addEventListener('focusout', e => { if (isSel(e) && !D.sheet) setTimeout(() => { if (!D.sheet && !(document.activeElement && isSel({ target: document.activeElement }))) ddClose(); }, 0); });
addEventListener('scroll', e => {   // tabel bisa bergulir sendiri saat kolom difokuskan: ikuti posisi kolom, jangan tutup
  if (dd.hidden || D.sheet || dd.contains(e.target)) return;
  const r = D.inp.getBoundingClientRect();
  if (!D.inp.isConnected || r.bottom < 0 || r.top > innerHeight) ddClose(); else ddPlace();
}, true);
addEventListener('resize', () => { if (!dd.hidden) ddPlace(); });
if (window.visualViewport) ['resize', 'scroll'].forEach(ev => visualViewport.addEventListener(ev, () => { if (!dd.hidden && D.sheet) ddPlace(); }));
function stats() {
  const q = ALL.reduce((s, f) => s + f.total, 0);
  $('#stat').textContent = `${CPNS.data.length} instansi · ${nf(ALL.length)} formasi · ${nf(q)} kuota · ${dn(S.rows)} alumni (${dn(S.rows.filter(r => r.key))} terplot)${S.rows.length > dn(S.rows) ? ` · ${S.rows.length} pilihan formasi` : ''}`;
  renderWarn();
}

/* ---------- peringatan duplikat & konflik ---------- */
const lev = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
  return d[b.length];
};
function similarName(a, b) {   // a, b sudah dinormalkan dan berbeda
  const ta = a.split(' '), tb = b.split(' '), [sh, lo] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
  if (sh.length >= 2 && sh.every(w => lo.includes(w))) return true;   // "Budi Santoso" ~ "Budi Santoso Putra"
  const m = Math.min(a.length, b.length);
  return m >= 5 && lev(a, b) <= (m >= 12 ? 2 : 1);                    // salah ketik
}
let SIMKEY = null, SIMPAIRS = [];   // hasil perbandingan nama disimpan selama daftar nama tidak berubah (O(n²) bila dihitung tiap perubahan)
function similarPairs(names) {
  const key = names.join('\u0001');
  if (key === SIMKEY) return SIMPAIRS;
  const out = [];
  if (names.length <= 600) for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (similarName(names[i], names[j])) out.push([names[i], names[j]]);
  SIMKEY = key; return (SIMPAIRS = out);
}
function warnings() {
  const W = [], byKey = {}, byNama = {};
  S.rows.forEach(r => { (byNama[pn(r)] = byNama[pn(r)] || []).push(r); if (BY[r.key]) (byKey[r.key] = byKey[r.key] || []).push(r); });
  // 1. melebihi kuota (per jalur)
  for (const [k, rs] of Object.entries(byKey)) {
    const f = BY[k];
    for (const j of Object.keys(JALUR)) {
      const m = rs.filter(r => r.jalur === JALUR[j]), c = dn(m), q = f.kuota[j] || 0;
      if (c > q) W.push({ lvl: 'bad', ids: m.map(r => r.id), t: `<b>${esc(f.jabatan)}</b> · ${esc(f.inst.singkatan)} No. ${f.id} <span class="muted">(${esc(f.place)})</span> - jalur ${JALUR[j]}: ${c} alumni untuk kuota ${q} (${esc([...new Set(m.map(r => r.nama))].join(', '))})` });
    }
  }
  // 2. alumni yang sama memilih formasi yang sama lebih dari sekali
  for (const rs of Object.values(byNama)) {
    const seen = {}; rs.forEach(r => { if (BY[r.key]) (seen[r.key] = seen[r.key] || []).push(r); });
    for (const [k, m] of Object.entries(seen)) if (m.length > 1) { const f = BY[k]; W.push({ lvl: 'bad', ids: m.map(r => r.id), t: `<b>${esc(m[0].nama)}</b> memilih formasi yang sama ${m.length}×: ${esc(f.jabatan)} · ${esc(f.inst.singkatan)} No. ${f.id}` }); }
  }
  // 3. nama mirip (kemungkinan alumni yang sama ditulis dua kali)
  similarPairs(Object.keys(byNama)).forEach(([a, b]) => { if (byNama[a] && byNama[b])
    W.push({ lvl: 'warn', ids: [byNama[a][0].id], t: `Nama mirip: “${esc(byNama[a][0].nama)}” dan “${esc(byNama[b][0].nama)}” - jika orang yang sama, samakan penulisannya agar tidak terhitung dua alumni` }); });
  // 4. satu alumni terplot di beberapa formasi berbeda
  for (const rs of Object.values(byNama)) {
    const ks = [...new Set(rs.filter(r => BY[r.key]).map(r => r.key))];
    if (ks.length > 1) W.push({ lvl: 'info', ids: [rs[0].id], t: `<b>${esc(rs[0].nama)}</b> terplot di ${ks.length} formasi berbeda - dihitung terisi di masing-masing formasi (pilihan cadangan?)` });
  }
  return W;
}
let WOPEN = null;   // null = otomatis (terbuka jika ada konflik); true/false = pilihan pengguna
document.addEventListener('click', e => { const sm = e.target.closest('details.warn > summary'); if (sm) WOPEN = !sm.parentElement.open; });
function renderWarn() {
  const W = warnings();
  BADIDS.clear();
  W.forEach(w => { if (w.lvl === 'bad') w.ids.forEach(i => BADIDS.add(i)); });
  // Daftar Alumni dan Rekap Plot menampilkan peringatan yang sama
  const build = (list) => {
    const by = l => list.filter(w => w.lvl === l);
    const nb = by('bad').length, nw = by('warn').length, ni = by('info').length;
    if (!list.length) return '';
    const sum = [nb && `<span class="t-bad">${ICON.warn} ${nb} konflik</span>`, nw && `<span class="t-wr">${nw} peringatan</span>`, ni && `<span class="muted">${ni} info</span>`].filter(Boolean).join(' · ');
    const tg = { bad: ['t-bad', 'Konflik'], warn: ['t-wr', 'Cek'], info: ['t-in', 'Info'] };
    const all = [...by('bad'), ...by('warn'), ...by('info')], MAXW = 40;
    const li = all.slice(0, MAXW).map(w => `<li><span class="tg ${tg[w.lvl][0]}">${tg[w.lvl][1]}</span><span>${w.t} <button type="button" class="lk" data-go="${esc(w.ids[0])}">lihat baris</button></span></li>`).join('') + (all.length > MAXW ? `<li class="muted">… dan ${nf(all.length - MAXW)} lainnya (selesaikan yang di atas dulu)</li>` : '');
    return `<details class="warn ${nb ? 'w-bad' : nw ? 'w-mid' : ''}"${(WOPEN === null ? nb > 0 : WOPEN) ? ' open' : ''}><summary>${sum}</summary><ul>${li}</ul></details>`;
  };
  const hA = build(W), hR = hA;
  const key = hA + '\u0000' + hR;
  if (key === renderWarn.last) return;   // isi sama: jangan gambar ulang (tombol yang sedang diklik tidak ikut diganti)
  renderWarn.last = key;
  const a = $('#warnA'), r = $('#warnR'); if (a) a.innerHTML = hA; if (r) r.innerHTML = hR;
}
function gotoRow(id) {
  if (CUR === 'rekap') {   // dari Rekap Plot: lompat ke baris formasinya di rekap, jangan pindah tab
    const r = S.rows.find(x => x.id === id), tr = r && [...$$('#rkp tr[data-key]')].find(x => x.dataset.key === r.key);
    if (tr) { tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash'); return; }
  }
  tab('alumni');
  const tr = $(`#tb tr[data-id="${id}"]`);
  if (!tr) return;
  tr.scrollIntoView({ block: 'center', behavior: 'smooth' });
  tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash');
}

/* ---------- rekap ---------- */
function renderRekap() {
  const rows = rekapEntries().map(([k, rs]) => {
    const f = BY[k];
    const bad = Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0));
    return `<tr data-key="${esc(k)}"><td><b>${esc(f.jabatan)}</b><br><span class="muted">${esc(f.inst.singkatan)} · No. ${f.id}</span></td><td>${esc(f.place)}</td>
    <td>${rs.map(r => { const i = grp(r).indexOf(r); return `${esc(r.nama)} <span class="muted">(${esc(r.jalur)}${r.kual ? ', ' + esc(r.kual) : ''})</span>${i > 0 ? ` <span class="pil">↳ Pilihan ${i + 1}</span>` : ''}`; }).join('<br>')}</td>
    <td>${Object.entries(f.kuota).map(([j, n]) => `${JALUR[j]}: ${n}`).join('<br>')}</td>
    <td class="${bad ? 'bad' : 'ok'}">${bad ? ICON.warn + ' Melebihi kuota' : ICON.done + ' Dalam kuota'}</td></tr>`;
  });
  const un = S.rows.filter(r => !BY[r.key]);
  $('#rkp').innerHTML = (rows.length ? `<div class="tw"><table><tr><th>Formasi</th><th>Penempatan</th><th>Alumni</th><th>Kuota</th><th>Status</th></tr>${rows.join('')}</table></div>` : '<p class="empty">Belum ada alumni yang terplot.</p>') +
    (un.length ? `<p><b>Belum lengkap (${un.length}):</b> ${un.map(r => esc(r.nama)).join(', ')}</p>` : '');
  renderPeta();
}

/* Tooltip dot peta: kotak buatan sendiri (bukan <title>) supaya bisa memuat ikon SVG. Jalan juga di HP (ketuk dot). */
const ptip = document.createElement('div');
ptip.id = 'ptip'; ptip.hidden = true; document.body.append(ptip);
document.addEventListener('mousemove', e => {
  const c = e.target.closest && e.target.closest('.peta [data-tip]');
  if (!c) { if (!ptip.hidden) ptip.hidden = true; return; }
  if (ptip.dataset.src !== c.dataset.tip) { ptip.innerHTML = c.dataset.tip; ptip.dataset.src = c.dataset.tip; }
  ptip.hidden = false;
  const w = ptip.offsetWidth, h = ptip.offsetHeight;
  let l = e.clientX + 14, t = e.clientY + 14;
  if (l + w > innerWidth - 8) l = e.clientX - w - 14;
  if (t + h > innerHeight - 8) t = e.clientY - h - 14;
  ptip.style.left = Math.max(8, l) + 'px'; ptip.style.top = Math.max(8, t) + 'px';
});
document.addEventListener('scroll', () => { ptip.hidden = true; }, true);
/* Pilihan "Tambah ke dokumen" (peta ikut masuk ke file Excel atau tidak), diingat di browser. Bawaan: ya. */
let PETADOC = true;
try { PETADOC = localStorage.getItem('cpns-petadoc') !== '0'; } catch (e) {}
/* ---------- peta sebaran: satu dot = satu formasi yang sudah terisi alumni, diletakkan di dalam provinsinya ---------- */
let PRANKALL = false;   // daftar peringkat: false = 8 teratas saja
let PETAHL = '';   // provinsi yang sedang disorot (klik baris peringkat / provinsi di peta)
let PKHL = '';     // kabupaten/kota yang sedang disorot (tampilan Kabupaten/Kota)
let PKAB = false;   // tampilan peta: true = lingkaran per kabupaten/kota, false (bawaan) = dot per formasi di dalam provinsi (pilihan diingat di browser)
try { PKAB = localStorage.getItem('cpns-petakab') === '1'; } catch (e) {}
const kabName = k => { const t = w => w.toLowerCase().replace(/(^| )([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/ (Dan|Di) /g, x => x.toLowerCase()); k = k.replace(/^(KOTA )?ADMINISTRASI /, '$1'); return k.startsWith('KOTA ') ? 'Kota ' + t(k.slice(5)) : 'Kab. ' + t(k); };
/* Zoom & geser peta: yang diubah hanya viewBox SVG (PV = {x,y,w,h}; null = peta penuh). Dot dikecilkan saat zoom-in
   supaya dot yang bertumpuk terpisah. Pilihan wilayah (Sumatera, Jawa, ...) = zoom otomatis ke kotak batas provinsinya. */
let PV = null, PREG = '';
const PZMAX = 12;
const REG = {
  'Sumatera': ['Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi', 'Sumatera Selatan', 'Kepulauan Bangka Belitung', 'Bengkulu', 'Lampung'],
  'Jawa': ['Banten', 'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Daerah Istimewa Yogyakarta', 'Jawa Timur'],
  'Bali & Nusa Tenggara': ['Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur'],
  'Kalimantan': ['Kalimantan Barat', 'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara'],
  'Sulawesi': ['Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan', 'Sulawesi Tenggara'],
  'Maluku': ['Maluku', 'Maluku Utara'],
  'Papua': ['Papua', 'Papua Barat', 'Papua Barat Daya', 'Papua Tengah', 'Papua Pegunungan', 'Papua Selatan']
};
const REGBOX = {};
function regBox(n) {   // kotak batas wilayah, dihitung dari koordinat path provinsi
  if (REGBOX[n]) return REGBOX[n];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  PETA.prov.filter(p => REG[n].includes(p.n)).forEach(p => {
    const m = p.d.match(/-?\d+(?:\.\d+)?/g) || [];
    for (let i = 0; i + 1 < m.length; i += 2) { const x = +m[i], y = +m[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  });
  return REGBOX[n] = [x0, y0, x1, y1];
}
const pview = () => PV || { x: 0, y: 0, w: PETA.w, h: PETA.h };
const pclamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pscale = () => Math.pow(PETA.w / pview().w, .75);   // dot mengecil lebih lambat dari zoom
function petaApply(svg) {
  if (!svg) return;
  const v = pview();
  svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
  const sc = pscale();
  svg.querySelectorAll('circle[data-r0]').forEach(c => c.setAttribute('r', (c.dataset.r0 / sc).toFixed(2)));
  svg.classList.toggle('zm', !!PV);
  const root = svg.closest('.peta'); if (!root) return;
  root.querySelectorAll('.preg').forEach(b => { const on = b.dataset.v === PREG; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const rs = root.querySelector('[data-v="reset"]'); if (rs) rs.disabled = !PV;
}
function petaSet(svg, x, y, w, reg) {
  w = pclamp(w, PETA.w / PZMAX, PETA.w); const h = w * PETA.h / PETA.w;
  x = pclamp(x, 0, PETA.w - w); y = pclamp(y, 0, PETA.h - h);
  PV = w >= PETA.w - .5 ? null : { x, y, w, h }; PREG = PV ? (reg || '') : '';
  petaApply(svg);
}
function petaZoomAt(svg, f, ux, uy) {   // zoom dengan titik (ux,uy) tetap di tempatnya
  const v = pview(), w = pclamp(v.w / f, PETA.w / PZMAX, PETA.w), h = w * PETA.h / PETA.w;
  petaSet(svg, ux - (ux - v.x) * w / v.w, uy - (uy - v.y) * h / v.h, w);
}
function petaRegion(svg, n) {
  if (!n || !REG[n]) return petaSet(svg, 0, 0, PETA.w);
  const [x0, y0, x1, y1] = regBox(n), asp = PETA.w / PETA.h;
  const w = Math.max((x1 - x0) * 1.16, (y1 - y0) * 1.16 * asp, PETA.w / PZMAX), h = w / asp;
  petaSet(svg, (x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, n);
}
function petaWire(svg) {   // seret = geser, Ctrl+scroll / cubit 2 jari = zoom
  if (!svg) return;
  const P = new Map(); let drag = null, pinch = null, moved = false;
  const rc = () => svg.getBoundingClientRect();
  const toU = (cx, cy) => { const r = rc(), v = pview(); return [v.x + (cx - r.left) / r.width * v.w, v.y + (cy - r.top) / r.height * v.h]; };
  const startDrag = (x, y) => { drag = { x, y, v: { ...pview() }, on: false }; };
  svg.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) { moved = false; startDrag(e.clientX, e.clientY); }
    else if (P.size === 2 && PV) { const [a, b] = [...P.values()]; drag = null; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), w: pview().w, u: toU((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; }
  });
  svg.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && P.size === 2) {
      const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (!d || !pinch.d) return;
      const w = pclamp(pinch.w * pinch.d / d, PETA.w / PZMAX, PETA.w), h = w * PETA.h / PETA.w, r = rc();
      moved = true; ptip.hidden = true;
      return petaSet(svg, pinch.u[0] - ((a[0] + b[0]) / 2 - r.left) / r.width * w, pinch.u[1] - ((a[1] + b[1]) / 2 - r.top) / r.height * h, w);
    }
    if (!drag || P.size !== 1 || !PV) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on && Math.hypot(dx, dy) < 5) return;
    if (!drag.on) { drag.on = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} }
    moved = true; ptip.hidden = true;
    const r = rc(); petaSet(svg, drag.v.x - dx / r.width * drag.v.w, drag.v.y - dy / r.height * drag.v.h, drag.v.w, PREG);
  });
  const up = e => {
    P.delete(e.pointerId);
    if (P.size < 2) pinch = null;
    if (P.size === 0) drag = null; else if (P.size === 1) { const q = [...P.values()][0]; startDrag(q[0], q[1]); }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);   // seret bukan klik
  svg.addEventListener('wheel', e => {
    if (!(e.ctrlKey || e.metaKey)) return;   // scroll biasa tetap menggulir halaman
    e.preventDefault(); const [ux, uy] = toU(e.clientX, e.clientY); petaZoomAt(svg, Math.exp(-pclamp(e.deltaY, -120, 120) * .0025), ux, uy);
  }, { passive: false });
}
function renderPeta() {
  const el = $('#peta'); if (!el) return;
  const ents = rekapEntries().slice().sort((a, b) => a[0] < b[0] ? -1 : 1);   // urutan tetap supaya dot tidak berpindah-pindah
  const by = new Map(), pusat = [];
  ents.forEach(e => {
    const f = BY[e[0]], p = WILAYAH(f);
    const bad = Object.keys(JALUR).some(j => dn(e[1].filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0));
    const it = { f, bad, rs: e[1], pst: WILAYAH.pusat(f), k: WILAYAH.kab(f) };
    if (p) (by.get(p) || by.set(p, []).get(p)).push(it); else pusat.push(it);
  });
  if (!ents.length) { el.innerHTML = ''; return; }
  if (PETAHL && !by.has(PETAHL)) PETAHL = '';
  // tampilan kabupaten/kota: formasi yang kabupatennya diketahui (dan punya titik) dikelompokkan jadi satu lingkaran per kabupaten/kota
  const kabOn = PKAB, hasPt = it => kabOn && it.k && typeof KABTITIK !== 'undefined' && KABTITIK[it.k];
  const bykab = new Map();
  if (kabOn) by.forEach(L => L.forEach(it => { if (hasPt(it)) (bykab.get(it.k) || bykab.set(it.k, []).get(it.k)).push(it); }));
  if (PKHL && !bykab.has(PKHL)) PKHL = '';
  const nKabF = [...bykab.values()].reduce((a, L) => a + L.length, 0);
  const coarse = matchMedia('(pointer: coarse)').matches, sc = pscale(), vw = pview();
  const dot = (p, it, i) => {
    const n = p.p.length, r = Math.max(2.6, Math.min(5, p.r * 1.35));
    let x, y;
    if (i < n) { x = p.p[i][0]; y = p.p[i][1]; }
    else { const k = i - n + 1, a = k * 2.39996, d = r * 1.9 * Math.sqrt(k); x = p.c[0] + Math.cos(a) * d; y = p.c[1] + Math.sin(a) * d; }   // titik habis → gugus melingkar di tengah provinsi
    const tip = `<b>${esc(it.f.jabatan)}</b> - ${esc(it.f.inst.singkatan)} No. ${it.f.id}<br>${[...new Set(it.rs.map(r => esc(r.nama)))].join(', ')}<br><span class="${it.bad ? 'bad' : 'ok'}">${it.bad ? ICON.warn + ' Melebihi kuota' : ICON.done + ' Dalam kuota'}</span>${it.pst ? '<br><span class="muted">Unit pusat - lokasi diasumsikan di Jakarta</span>' : ''}<br><span class="muted">${coarse ? 'Ketuk lagi' : 'Klik'} untuk membuka formasi ini</span>`;
    const dim = PETAHL && p.n !== PETAHL ? ' dim' : '';
    return {
      v: `<circle cx="${x}" cy="${y}" r="${(r / sc).toFixed(2)}" data-r0="${r}" class="${it.bad ? 'pd-bad' : it.pst ? 'pd-pusat' : 'pd-ok'}${dim}"></circle>`,
      h: `<circle cx="${x}" cy="${y}" r="${((r + 2.5) / sc).toFixed(2)}" data-r0="${r + 2.5}" class="pd-hit" data-key="${esc(it.f.key)}" data-tip="${esc(tip)}"></circle>`   // area sentuh lebih lebar dari dot-nya
    };
  };
  const mx = Math.max(...[...by.values()].map(L => L.length), 1);
  const paths = PETA.prov.map(p => {
    const L = by.get(p.n) || [], nal = new Set(L.flatMap(it => it.rs.map(pn))).size, nb = L.filter(it => it.bad).length;
    const lv = L.length ? (mx <= 1 ? 1 : Math.ceil(4 * L.length / mx)) : 0;   // gradasi 1-4: makin pekat makin banyak formasi
    const tip = L.length ? `<b>${esc(p.n)}</b><br>${L.length} formasi terisi · ${nal} alumni${nb ? `<br><span class="bad">${ICON.warn} ${nb} formasi melebihi kuota</span>` : ''}` : `<b>${esc(p.n)}</b><br><span class="muted">Belum ada formasi terisi</span>`;
    return `<path d="${p.d}" class="pv${lv ? ' on l' + lv : ''}"${L.length ? ` data-prov="${esc(p.n)}"` : ''} data-tip="${esc(tip)}"></path>`;
  }).join('');
  const hl = PETAHL ? PETA.prov.filter(p => p.n === PETAHL).map(p => `<path d="${p.d}" class="pv-hl"></path>`).join('') : '';
  const dd = PETA.prov.map(p => (by.get(p.n) || []).filter(it => !hasPt(it)).map((it, i) => dot(p, it, i)));
  // lingkaran kabupaten/kota: yang besar digambar dulu supaya yang kecil tetap bisa diklik
  let kbv = '', kbh = '';
  const tips = new Map();
  if (kabOn) [...bykab].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)).forEach(([k, L]) => {
    const [x, y] = KABTITIK[k], n = L.length, nb = L.filter(it => it.bad).length, nal = new Set(L.flatMap(it => it.rs.map(pn))).size, np = L.filter(it => it.pst).length;
    const r = Math.min(4.5, 1.8 + Math.sqrt(n) * 0.65), cls = nb ? 'pd-bad' : np === n ? 'pd-pusat' : 'pd-ok';
    const dim = (PKHL && k !== PKHL) || (PETAHL && KABUPATEN[k] !== PETAHL) ? ' dim' : '';
    const tip = `<b>${esc(kabName(k))}</b> <span class="muted">${esc(KABUPATEN[k])}</span><br>${n} formasi terisi · ${nal} alumni${nb ? `<br><span class="bad">${ICON.warn} ${nb} formasi melebihi kuota</span>` : ''}${np ? `<br><span class="muted">${np} unit pusat - lokasi diasumsikan di Jakarta</span>` : ''}<br><span class="muted">${coarse ? 'Ketuk lagi' : 'Klik'} untuk melihat daftar formasinya</span>`;
    tips.set(k, tip);
    if (k === PKHL) kbv += `<circle cx="${x}" cy="${y}" r="${((r + 3) / sc).toFixed(2)}" data-r0="${r + 3}" class="pk-hl"></circle>`;
    kbv += `<circle cx="${x}" cy="${y}" r="${(r / sc).toFixed(2)}" data-r0="${r}" class="${cls} pk${dim}"></circle>`;
    kbh += `<circle cx="${x}" cy="${y}" r="${((r + 2.5) / sc).toFixed(2)}" data-r0="${r + 2.5}" class="pd-hit" data-kab="${esc(k)}" data-tip="${esc(tip)}"></circle>`;
  });
  // tampilan kabupaten/kota: batas kabupaten diwarnai menurut jumlah formasi, batas provinsi digambar sebagai garis di atasnya
  let kbp = '', kbo = '';
  if (kabOn && typeof PETAKAB !== 'undefined') {
    const mk = Math.max(...[...bykab.values()].map(L => L.length), 1);
    kbp = PETAKAB.map(g => {
      const L = bykab.get(g.k), lv = L ? (mk <= 1 ? 1 : Math.ceil(4 * L.length / mk)) : 0;
      const tp = L ? tips.get(g.k) : `<b>${esc(kabName(g.k))}</b> <span class="muted">${esc(g.p)}</span><br><span class="muted">Belum ada formasi terisi</span>`;
      return `<path d="${g.d}" class="kb${lv ? ' on l' + lv : ''}"${L ? ` data-kab="${esc(g.k)}"` : ''} data-tip="${esc(tp)}"></path>`;
    }).join('') + PETA.prov.map(p => `<path d="${p.d}" class="pvo"></path>`).join('');
    kbo = PKHL ? PETAKAB.filter(g => g.k === PKHL).map(g => `<path d="${g.d}" class="pv-hl"></path>`).join('') : '';
  }
  const dots = dd.map(a => a.map(o => o.v).join('')).join(''), hits = dd.map(a => a.map(o => o.h).join('')).join('');
  const rank = [...by].map(([n, L]) => [n, L.length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  // baris peringkat: [id, jumlah, label]; di tampilan kabupaten/kota yang diperingkat adalah kabupaten/kota
  const rrows = kabOn ? [...bykab].map(([k, L]) => [k, L.length, kabName(k) + ' · ' + KABUPATEN[k]]).sort((a, b) => b[1] - a[1] || (a[2] < b[2] ? -1 : 1)) : rank.map(([n, c]) => [n, c, n]);
  const rmx = Math.max(...rrows.map(r => r[1]), 1), ract = kabOn ? 'kabhl' : 'pethl', rhl = kabOn ? PKHL : PETAHL, runit = kabOn ? 'kabupaten/kota' : 'provinsi';
  const det = kabOn && PKHL ? (() => { const L = bykab.get(PKHL); return `<div class="pkdet"><div class="pkh"><b>${esc(kabName(PKHL))}</b> <span class="muted">${esc(KABUPATEN[PKHL])} · ${L.length} formasi</span> <button type="button" class="lk" data-act="kabhl" data-v="${esc(PKHL)}">Tutup</button></div><ul>${L.map(it => `<li><button type="button" data-act="gotof" data-v="${esc(it.f.key)}"><span class="${it.bad ? 'bad' : 'ok'}">${it.bad ? ICON.warn : ICON.done}</span> <b>${esc(it.f.jabatan)}</b> - ${esc(it.f.inst.singkatan)} No. ${it.f.id} · ${[...new Set(it.rs.map(r => esc(r.nama)))].join(', ')}</button></li>`).join('')}</ul></div>`; })() : '';
  const nalPusat = new Set(pusat.flatMap(it => it.rs.map(pn))).size;
  const nPst = [...by.values()].reduce((s, L) => s + L.filter(it => it.pst).length, 0);
  const nBad = ents.filter((e, k) => { const f = BY[e[0]]; return Object.keys(JALUR).some(j => dn(e[1].filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0)); }).length;
  const nAl = new Set(ents.flatMap(e => e[1].map(pn))).size;
  const box = (n, t, c) => `<div class="pbox${c ? ' ' + c : ''}"><b>${nf(n)}</b><span>${t}</span></div>`;
  el.innerHTML = `<div class="card peta"><div class="peta-h"><h3>Peta sebaran minat formasi</h3><div class="seg" role="group" aria-label="Tambah peta ke dokumen Excel"><span>Tambah ke dokumen:</span><button type="button" data-act="petadoc" data-v="1" aria-pressed="${PETADOC}"${PETADOC ? ' class="on"' : ''}>Ya</button><button type="button" data-act="petadoc" data-v="0" aria-pressed="${!PETADOC}"${PETADOC ? '' : ' class="on"'}>Tidak</button></div></div>
    <div class="ptog-row"><div class="ptog seg" role="group" aria-label="Tampilan peta"><span>Tampilan:</span><button type="button" data-act="pkab" data-v="0" aria-pressed="${!kabOn}"${kabOn ? '' : ' class="on"'}>Provinsi</button><button type="button" data-act="pkab" data-v="1" aria-pressed="${kabOn}"${kabOn ? ' class="on"' : ''}>Kabupaten/Kota</button></div></div>
    <div class="pboxes">${box(rank.length, 'provinsi')}${kabOn ? box(bykab.size, 'kabupaten/kota') : ''}${box(ents.length, 'formasi')}${box(nAl, 'alumni')}${box(nBad, 'melebihi kuota', nBad ? 'warn' : '')}</div>
    <div class="ptools"><div class="pz" role="group" aria-label="Zoom peta"><button type="button" data-act="pz" data-v="in" title="Perbesar" aria-label="Perbesar">+</button><button type="button" data-act="pz" data-v="out" title="Perkecil" aria-label="Perkecil">−</button><button type="button" data-act="pz" data-v="reset"${PV ? '' : ' disabled'}>Reset</button></div><span class="muted phint">${coarse ? 'Cubit/seret saat diperbesar' : 'Ctrl + scroll untuk zoom, seret untuk menggeser'}</span></div>
    <svg${PV ? ' class="zm"' : ''} viewBox="${vw.x.toFixed(1)} ${vw.y.toFixed(1)} ${vw.w.toFixed(1)} ${vw.h.toFixed(1)}" role="img" aria-label="Peta provinsi Indonesia dengan dot formasi yang terisi alumni">${kbp || paths}${hl}${kbo}${dots}${kbv}${hits}${kbh}</svg>
    <p class="muted"><span class="lg pd-ok"></span> dalam kuota <span class="lg pd-bad"></span> melebihi kuota <span class="lg pd-pusat"></span> unit pusat (ditempatkan di Jakarta)${kabOn ? ' · warna kabupaten/kota makin pekat = formasi makin banyak; lingkaran = satu kabupaten/kota (hijau/merah = status kuota); dot kecil = formasi yang baru diketahui provinsinya' : ' · satu dot = satu formasi'}<span class="phelp"> · warna provinsi makin pekat = formasi terisi makin banyak · ${coarse ? 'ketuk dot dua kali' : 'klik dot'} untuk membuka formasinya</span></p>
    <div class="prank" role="list" aria-label="Peringkat ${runit} menurut jumlah formasi terisi">${rrows.slice(0, PRANKALL || rrows.length <= 8 ? rrows.length : 8).map(([n, c, lb]) => `<button type="button" role="listitem" class="rk${n === rhl ? ' on' : ''}" data-act="${ract}" data-v="${esc(n)}" aria-pressed="${n === rhl}"><span class="rn" title="${esc(lb)}">${esc(lb)}</span><span class="rb"><i style="width:${(c / rmx * 100).toFixed(0)}%"></i></span><b>${c}</b></button>`).join('')}</div>${rrows.length > 8 ? `<button type="button" class="lk-more" data-act="rankall">${PRANKALL ? 'Ringkas daftar' : `Lihat semua ${rrows.length} ${runit}`}</button>` : ''}
    <p class="muted">${nf(ents.length - pusat.length)} formasi di ${rank.length} provinsi${nPst ? ` (termasuk ${nf(nPst)} unit pusat yang diasumsikan di Jakarta)` : ''}. Klik provinsi di peta atau di daftar untuk menyorotnya.${kabOn ? ` ${nf(nKabF)} formasi ditempatkan di ${bykab.size} kabupaten/kota; ${nf(ents.length - pusat.length - nKabF)} formasi baru diketahui provinsinya.` : ''}</p>
    ${det}
    ${pusat.length ? `<p class="muted">${nf(pusat.length)} formasi (${nalPusat} alumni) tidak tampil di peta karena lokasinya belum tercantum di data.</p>` : ''}</div>`;
  petaWire(el.querySelector('svg'));
}

/* ---------- jelajah formasi ---------- */
function filtered() {
  const t = norm(F.q).split(' ').filter(Boolean);
  return ALL.filter(f => (!F.only || f.key === F.only) && (!F.inst || f.inst.id === F.inst) && (!F.jenis || f.jenis === F.jenis) && (!F.jalur || f.kuota[F.jalur] > 0) &&
    (!F.jenjang || [...f.qs].some(p => /^[ \-\/]/.test(p.toUpperCase().slice(F.jenjang.length)) && p.toUpperCase().startsWith(F.jenjang))) && t.every(w => f.hay.includes(w)));
}
const OPEN = new Set();   // kartu yang kualifikasinya sedang dibuka; dipertahankan saat daftar dirender ulang (sinkron 15 dtk)
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-k]')) d.open ? OPEN.add(d.dataset.k) : OPEN.delete(d.dataset.k); }, true);
function card(f) {
  const P = S.rows.filter(r => r.key === f.key);
  const chips = Object.entries(f.kuota).map(([j, n]) => { const c = dn(P.filter(r => r.jalur === JALUR[j])); return `<span class="chip${c > n ? ' over' : c ? ' used' : ''}">${JALUR[j]} ${c}/${n}</span>`; }).join('');
  const kq = f.kualifikasi.length
    ? `<details data-k="${esc(f.key)}"${OPEN.has(f.key) ? ' open' : ''}><summary>Kualifikasi (${f.kualifikasi.length})</summary><ul>${f.kualifikasi.map(q => `<li>${esc(q.p)}${q.s ? ` <em>- ${esc(q.s)}</em>` : ''}</li>`).join('')}</ul></details>`
    : '<p class="muted">Kualifikasi tidak dirinci di lampiran.</p>';
  return `<article class="card"><div class="top"><b>${esc(f.jabatan)}</b><span class="badge">${esc(f.jenis)}</span></div>
  <p class="sub">${esc(f.place)}</p><p class="sub">${esc(f.inst.singkatan)} · No. ${f.id}${f.kode ? ` · kode ${esc(f.kode)}` : ''} ${f.hal ? ` · hal. ${f.hal}` : ''}</p>
  <div class="chips">${chips}</div>${kq}${P.length ? `<p class="muted">${ICON.users} ${P.map(r => esc(r.nama)).join(', ')}</p>` : ''}</article>`;
}
function renderList() {
  const r = filtered();
  $('#count').innerHTML = `${nf(r.length)} formasi · ${nf(r.reduce((s, f) => s + f.total, 0))} kuota` + (F.only ? ` · dipilih dari peta <button type="button" class="lk" data-act="clearonly">Tampilkan semua formasi instansi ini</button>` : '');
  const html = r.slice(0, F.limit).map(card).join('') || '<p class="empty">Tidak ada formasi yang cocok.</p>';
  if (html !== renderList.last) { $('#list').innerHTML = html; renderList.last = html; }   // lewati bila tidak berubah agar scroll/state tidak terganggu
  $('#more').hidden = r.length <= F.limit;
}
function renderAll() { stats(); renderTable(); renderRekap(); renderList(); }
// Klik logo instansi -> buka tab Jelajah Formasi dengan filter instansi terpilih (URL: #Jelajah-Formasi/BGN).
function gotoFormasi(key) {   // dari klik dot peta: buka Jelajah Formasi hanya untuk formasi itu
  const f = BY[key]; if (!f) return;
  F = { q: '', inst: f.inst.id, jenis: '', jenjang: '', jalur: '', limit: 50, only: key };
  $('#fq').value = ''; ['#fjenis', '#fjenjang', '#fjalur'].forEach(i => $(i).value = ''); $('#finst').value = f.inst.id;
  renderList(); navigate('formasi', f.inst.id); window.scrollTo({ top: 0, behavior: 'smooth' });
}
function gotoInstansi(id) { if (F.only) { F.only = ''; renderList(); } navigate('formasi', id); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function tab(n) { navigate(n); }

/* ---------- navigasi halaman lewat URL (hash) ----------
   #Daftar-Alumni · #Rekap-Plot · #Jelajah-Formasi · #Jelajah-Formasi/BGN (filter instansi)
   Tanpa hash -> #Daftar-Alumni. Reload / tombol back-forward / link yang dibagikan membuka halaman yang sama. */
const ROUTES = { alumni: 'Daftar-Alumni', rekap: 'Rekap-Plot', formasi: 'Jelajah-Formasi' };
const TITLES = { alumni: 'Daftar Alumni', rekap: 'Rekap Plot', formasi: 'Jelajah Formasi' };
const BASE_TITLE = document.title;
const instSlug = id => { const d = CPNS.data.find(x => x.meta.id === id); return d ? encodeURIComponent(d.meta.singkatan.replace(/\s+/g, '-')) : ''; };
const hashFor = (n, inst) => '#' + ROUTES[n] + (n === 'formasi' && inst ? '/' + instSlug(inst) : '');
function navigate(n, inst) {
  if (n === 'formasi' && inst === undefined) inst = F.inst;   // klik tab: pertahankan filter instansi yang sedang aktif
  const h = hashFor(n, inst);
  if (location.hash === h) return route();
  location.hash = h;
  route();   // langsung diterapkan (hashchange menyusul & aman dipanggil ulang)
}
function showTab(n) {
  $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === n));
  ['alumni', 'rekap', 'formasi'].forEach(t => $('#' + t).hidden = t !== n);
  CUR = n; zoomUI();
  document.title = TITLES[n] + ' · ' + BASE_TITLE;
}
function route() {
  let raw = location.hash.replace(/^#\/?/, '');
  try { raw = decodeURIComponent(raw); } catch (e) { raw = ''; }   // hash rusak (mis. %E0%A4) -> dianggap kosong, jatuh ke halaman default
  const parts = raw.split('/').filter(Boolean);
  const page = Object.keys(ROUTES).find(k => norm(ROUTES[k]) === norm(parts[0]));
  if (!page) {   // kosong / tidak dikenal -> halaman default
    history.replaceState(null, '', location.pathname + location.search + hashFor('alumni'));
    return showTab('alumni');
  }
  if (page === 'formasi' && CPNS.data.length) {
    const d = parts[1] && CPNS.data.find(x => norm(x.meta.singkatan) === norm(parts[1]) || norm(x.meta.id) === norm(parts[1]));
    const id = d ? d.meta.id : '';
    if (F.inst !== id) {   // filter lain direset: jenis jabatan dsb. berbeda tiap instansi
      F = { q: '', inst: id, jenis: '', jenjang: '', jalur: '', limit: 50 };
      $('#fq').value = ''; ['#fjenis', '#fjenjang', '#fjalur'].forEach(i => $(i).value = '');
      $('#finst').value = id;
      renderList();
    }
    if (parts[1] && !d) history.replaceState(null, '', location.pathname + location.search + hashFor('formasi'));   // instansi tidak dikenal
  }
  showTab(page);
}
window.addEventListener('hashchange', route);

/* ---------- zoom tabel (Daftar Alumni & Rekap Plot): tombol − / slider / + menempel di pojok kanan bawah kotak tabel, diingat per tab ---------- */
let CUR = 'alumni';
// Bawaan: Daftar Alumni & Rekap Plot di HP (layar <= 640px) mulai di 70%, di PC tetap 100%. Pilihan yang pernah diatur pengguna tetap didahulukan.
const ZDEF = window.matchMedia('(max-width:640px)').matches ? 70 : 100;
const ZOOM = { alumni: ZDEF, rekap: ZDEF }, ZSEL = { alumni: '#alumni .tw', rekap: '#rkp' };
const ZSAVED = {};   // hanya tab yang pernah diubah pengguna yang disimpan, supaya bawaan 70% (HP) tidak terbawa ke PC
try { const z = JSON.parse(localStorage.getItem('cpns-zoom') || '{}'); ['alumni', 'rekap'].forEach(t => { if (z[t] >= 50 && z[t] <= 150) ZOOM[t] = ZSAVED[t] = z[t]; }); } catch (e) {}
const zc = document.createElement('div');
zc.id = 'zoom'; zc.hidden = true;
zc.innerHTML = '<button type="button" data-z="-10" aria-label="Perkecil" title="Perkecil">−</button><input type="range" id="zr" min="50" max="150" step="5" aria-label="Zoom tabel"><button type="button" data-z="10" aria-label="Perbesar" title="Perbesar">+</button><button type="button" id="zv" title="Kembalikan ke 100%"></button>';
document.body.append(zc);
function zoomUI() {
  const show = CUR === 'alumni' || CUR === 'rekap';
  zc.hidden = !show; if (!show) return;
  // tidak melayang: tempel tepat di bawah kotak tabel (kanan)
  const anchor = CUR === 'alumni' ? $('#alumni .tw') : $('#rkp');
  if (anchor.nextElementSibling !== zc) anchor.after(zc);
  $('#zr').value = ZOOM[CUR]; $('#zv').textContent = ZOOM[CUR] + '%';
  $$(ZSEL[CUR]).forEach(el => el.style.zoom = ZOOM[CUR] === 100 ? '' : ZOOM[CUR] / 100);
}
function setZoom(v) {
  ZOOM[CUR] = Math.max(50, Math.min(150, Math.round(v / 5) * 5));
  ZSAVED[CUR] = ZOOM[CUR];
  try { localStorage.setItem('cpns-zoom', JSON.stringify(ZSAVED)); } catch (e) {}
  zoomUI();
}
zc.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setZoom(b.id === 'zv' ? 100 : ZOOM[CUR] + +b.dataset.z); });
$('#zr').addEventListener('input', e => setZoom(+e.target.value));

/* ---------- ekspor / impor ---------- */
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
}
// Isi tabel Alumni: dipakai bersama oleh CSV dan sheet "Alumni" di Excel supaya keduanya selalu sama.
function alumniTable() {
  const A = [['No', 'Nama', 'Pilihan ke-', 'Instansi', 'Jabatan', 'Kualifikasi', 'Penempatan', 'Jalur', 'Kuota jalur', 'Alumni di formasi ini', 'No. formasi', 'Halaman PDF', 'Status']];
  alumniRows().forEach((r, i) => {
    const f = BY[r.key], k = f ? f.kuota[JREV[r.jalur]] || 0 : '', c = f ? cnt(r.key, r.jalur) : '';
    A.push([i + 1, r.nama, grp(r).indexOf(r) + 1, r.inst, r.jabatan, r.kual, r.place, r.jalur, k, c, f ? f.id : '', f ? (f.hal || '') : '', !f ? 'Belum lengkap' : c > k ? 'Melebihi kuota' : 'Dalam kuota']);
  });
  return A;
}
function csv() {
  // BOM di depan supaya Excel membaca huruf non-ASCII dengan benar
  download('rekap-plot-alumni.csv', '\ufeff' + alumniTable().map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
}

/* Gambar peta sebaran -> PNG. Gaya (warna dot / provinsi) disalin dari tampilan layar ke SVG, lalu digambar ke canvas. */
async function petaImage() {
  const svg = $('#peta svg'); if (!svg) return null;
  const c = svg.cloneNode(true), a = [...svg.querySelectorAll('path,circle')], b = [...c.querySelectorAll('path,circle')];
  a.forEach((e, k) => {
    const cs = getComputedStyle(e);
    b[k].setAttribute('style', `fill:${cs.fill};stroke:${cs.stroke};stroke-width:${cs.strokeWidth};stroke-opacity:${cs.strokeOpacity};stroke-linejoin:round`);
    if (b[k].dataset.r0) b[k].setAttribute('r', b[k].dataset.r0);   // ukuran dot asli, bukan ukuran zoom
    b[k].removeAttribute('class'); b[k].removeAttribute('data-tip'); b[k].removeAttribute('data-r0');
  });
  c.querySelectorAll('title').forEach(t => t.remove());
  c.querySelectorAll('.pd-hit,.pv-hl').forEach(t => t.remove());
  c.setAttribute('viewBox', `0 0 ${PETA.w} ${PETA.h}`);   // PNG / Excel selalu memuat peta penuh, apa pun zoom di layar
  const W = 1600, Hm = Math.round(W * PETA.h / PETA.w), H = Hm + 80;
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', W); c.setAttribute('height', Hm);
  const img = new Image();
  await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), rs = getComputedStyle(document.documentElement), v = (n, d) => rs.getPropertyValue(n).trim() || d;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, Hm);
  g.font = '28px sans-serif'; g.textBaseline = 'middle';
  let x = 30; const y = Hm + 40;
  [[v('--ok', '#16a34a'), 'dalam kuota'], [v('--bad', '#dc2626'), 'melebihi kuota'], [v('--mu', '#6b7280'), 'unit pusat (ditempatkan di Jakarta)']].forEach(([col, t]) => {
    g.fillStyle = col; g.beginPath(); g.arc(x + 10, y, 10, 0, 7); g.fill();
    g.fillStyle = '#333'; g.fillText(t, x + 30, y); x += 30 + g.measureText(t).width + 40;
  });
  g.fillStyle = '#666'; g.fillText(PKAB ? 'warna pekat = formasi lebih banyak, lingkaran = satu kabupaten/kota' : 'satu dot = satu formasi yang terisi', x, y);
  return { dataUrl: cv.toDataURL('image/png'), w: W, h: H };
}
async function petaPng() {
  let r = null; try { r = await petaImage(); } catch (e) {}
  if (!r) return ask({ title: 'Peta belum ada', msg: 'Belum ada formasi yang terisi alumni, jadi peta sebaran belum bisa dibuat.', ok: 'Mengerti', cancel: null });
  const a = document.createElement('a'); a.href = r.dataUrl; a.download = 'peta-sebaran.png'; a.click();
}

/* Excel (.xlsx) dibuat di browser dengan ExcelJS (bisa memuat gambar), dimuat dari CDN saat tombol diklik */
function loadScript(src) {
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
}
async function loadExcelJS() {
  if (window.ExcelJS) return;
  try { await loadScript('https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'); }
  catch (e) { await loadScript('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js'); }
}
function addSheet(wb, name, rows, widths) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  rows.forEach(r => ws.addRow(r));
  widths.forEach((w, k) => { ws.getColumn(k + 1).width = w; });
  const h = ws.getRow(1); h.font = { bold: true };
  h.eachCell(c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE5E7EB' } }; });
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: widths.length } };
  return ws;
}
async function excel() {
  try { await loadExcelJS(); } catch (e) { return ask({ title: 'Excel gagal dibuat', msg: 'Library Excel gagal dimuat (perlu internet). Gunakan Download CSV.', ok: 'Mengerti', cancel: null }); }
  const A = alumniTable();
  const B = [['Instansi', 'No. formasi', 'Jabatan', 'Penempatan', 'Kuota', 'Alumni terplot', 'Status']];
  const prov = new Map();
  rekapEntries().forEach(([k, rs]) => {
    const f = BY[k], bad = Object.keys(JALUR).some(j => dn(rs.filter(r => r.jalur === JALUR[j])) > (f.kuota[j] || 0));
    B.push([f.inst.singkatan, f.id, f.jabatan, f.place, Object.entries(f.kuota).map(([j, n]) => `${JALUR[j]}: ${n}`).join('; '), rs.map(r => `${r.nama} (${r.jalur})`).join('; '), bad ? 'Melebihi kuota' : 'Dalam kuota']);
    const p = WILAYAH(f); if (p) { const o = prov.get(p) || { n: 0, a: new Set() }; o.n++; rs.forEach(r => o.a.add(pn(r))); prov.set(p, o); }
  });
  const wb = new ExcelJS.Workbook();
  addSheet(wb, 'Alumni', A, [5, 24, 10, 16, 36, 34, 44, 16, 10, 12, 12, 10, 16]);
  addSheet(wb, 'Rekap Formasi', B, [16, 12, 36, 44, 28, 40, 16]);
  let img = null; if (PETADOC) try { img = await petaImage(); } catch (e) {}
  if (img) {
    const ws = wb.addWorksheet('Peta Sebaran'), iw = 900, ih = Math.round(iw * img.h / img.w);
    ws.getCell('A1').value = 'Peta sebaran minat formasi (hijau = dalam kuota, merah = melebihi kuota, abu-abu = unit pusat di Jakarta; satu dot = satu formasi)';
    ws.getCell('A1').font = { bold: true };
    ws.addImage(wb.addImage({ base64: img.dataUrl, extension: 'png' }), { tl: { col: 0, row: 2 }, ext: { width: iw, height: ih } });
    const r0 = Math.ceil(ih / 20) + 5;
    ws.getRow(r0).values = ['Provinsi', 'Formasi terisi', 'Alumni'];
    ws.getRow(r0).font = { bold: true };
    [...prov].sort((x, y) => y[1].n - x[1].n || (x[0] < y[0] ? -1 : 1)).forEach(([n, o], k) => { ws.getRow(r0 + 1 + k).values = [n, o.n, o.a.size]; });
    ws.getColumn(1).width = 28; ws.getColumn(2).width = 16; ws.getColumn(3).width = 10;
  }
  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = 'rekap-plot-alumni.xlsx'; a.click();
}

/* ---------- kotak dialog sendiri (pengganti confirm / alert / prompt bawaan browser) ----------
   ask({title, msg, ok, cancel, danger, input}) -> Promise: true/false (konfirmasi), teks/null (bila input), cancel:null = hanya satu tombol. */
const dlg = document.createElement('dialog');
dlg.id = 'askdlg';
dlg.innerHTML = '<div class="ad"><h3 id="ad-t"></h3><p id="ad-m"></p><input id="ad-i" hidden autocomplete="off"><menu><button type="button" id="ad-c"></button><button type="button" id="ad-o"></button></menu></div>';
document.body.append(dlg);
let ASK = 0;   // jumlah dialog terbuka; sinkronisasi berkala ditunda selama ada dialog (supaya data lokal tidak tertimpa)
function ask({ title = '', msg = '', ok = 'OK', cancel = 'Batal', danger = false, input = false, ph = '' } = {}) {
  return new Promise(res => {
    const i = $('#ad-i'), bo = $('#ad-o'), bc = $('#ad-c');
    $('#ad-t').textContent = title; $('#ad-t').hidden = !title; $('#ad-m').textContent = msg; $('#ad-m').hidden = !msg;
    i.hidden = !input; i.value = ''; i.placeholder = ph;
    bo.textContent = ok; bo.className = danger ? 'ad-danger' : 'ad-ok';
    bc.hidden = cancel === null; bc.textContent = cancel || 'Batal';
    ASK++;
    const done = v => { ASK--; if (dlg.open) dlg.close(); res(v); };
    bo.onclick = () => done(input ? i.value : true);
    bc.onclick = () => done(input ? null : false);
    dlg.oncancel = e => { e.preventDefault(); done(input ? null : false); };           // tombol Esc
    dlg.onclick = e => { if (e.target === dlg) (bc.hidden ? bo : bc).click(); };        // klik di luar kotak
    i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); bo.click(); } };
    dlg.showModal();
    (input ? i : danger && !bc.hidden ? bc : bo).focus();   // hapus: fokus awal di "Batal" agar tidak terhapus tak sengaja
  });
}

/* ---------- sinkronisasi Google Sheet (opsional: aktif jika API_URL di config.js diisi) ---------- */
/* ---------- penanda "Baru" / "Diubah" dari orang lain, pemberitahuan, urungkan (semua di browser; server tidak diubah) ---------- */
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
let SEEN = lsGet('cpns-seen', null);   // id -> nilai `updated` terakhir yang sudah diketahui (null = belum pernah sinkron: isi diam-diam)
let FLAG = lsGet('cpns-flag', {});     // id -> 'baru' | 'diubah' (belum dilihat)
const PENDOWN = new Set();             // id yang baru saya simpan: jangan dianggap perubahan orang lain
const saveFlags = () => { try { localStorage.setItem('cpns-flag', JSON.stringify(FLAG)); if (SEEN) localStorage.setItem('cpns-seen', JSON.stringify(SEEN)); } catch (e) {} };
const madeAt = r => { const t = parseInt(String(r.id).slice(0, -4), 36); return t > 1.5e12 && t < Date.now() + 864e5 ? t : 0; };   // id = jam pembuatan + 4 karakter acak
const ago = t => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? 'baru saja' : s < 3600 ? Math.floor(s / 60) + ' mnt lalu' : s < 86400 ? Math.floor(s / 3600) + ' jam lalu' : Math.floor(s / 86400) + ' hari lalu'; };
function flagHtml(r) {
  const f = FLAG[r.id]; if (!f) return '';
  const t = (f === 'baru' && madeAt(r)) || Date.parse(r.updated || '') || 0;
  return `<button type="button" class="bdg ${f}" data-act="seen" title="Dari orang lain - klik untuk menandai sudah dilihat">${f === 'baru' ? 'Baru' : 'Diubah'}${t ? ' · ' + ago(t) : ''}</button>`;
}
function updateFlagUi() {
  const n = Object.keys(FLAG).filter(id => S.rows.some(r => r.id === id)).length, b = document.querySelector('nav [data-tab="alumni"]'); if (!b) return;
  let c = b.querySelector('.cnt');
  if (!n) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('span'); c.className = 'cnt'; b.appendChild(c); }
  c.textContent = n; c.title = `${n} baris baru/diubah oleh orang lain`;
}
function clearFlag(id) {
  if (!FLAG[id]) return; delete FLAG[id]; saveFlags();
  const tr = $(`#tb tr[data-id="${id}"]`); if (tr) { tr.classList.remove('flagged'); const b = tr.querySelector('.bdg'); if (b) b.remove(); }
  updateFlagUi();
}
function paintFlags() {   // pasang penanda tanpa menggambar ulang tabel (saat pengguna sedang mengetik)
  $$('#tb tr[data-id]').forEach(tr => {
    const r = S.rows.find(x => x.id === tr.dataset.id); if (!r || !FLAG[r.id] || tr.classList.contains('flagged')) return;
    tr.classList.add('flagged'); tr.firstElementChild.insertAdjacentHTML('beforeend', flagHtml(r));
  });
  updateFlagUi();
}
let toastT;
function toast(msg, acts = [], ms = 9000) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = `<span>${esc(msg)}</span>` + acts.map((a, i) => `<button type="button" data-ti="${i}">${esc(a[0])}</button>`).join('') + '<button type="button" data-ti="x" aria-label="Tutup">×</button>';
  el.hidden = false;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.ti !== 'x') acts[+b.dataset.ti][1](); el.hidden = true; };
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms);
}
function notifyFlags(nb, nd) {
  const m = [nb && `${nb} alumni baru`, nd && `${nd} diubah`].filter(Boolean).join(', ') + ' oleh orang lain';
  toast(m[0].toUpperCase() + m.slice(1), [
    ['Lihat', () => { tab('alumni'); renderAll(); const tr = $('#tb tr.flagged'); if (tr) tr.scrollIntoView({ block: 'center', behavior: 'smooth' }); }],
    ['Tandai dilihat', () => { FLAG = {}; saveFlags(); renderTable(); updateFlagUi(); }]
  ], 12000);
}
async function markOwn(ids) {   // catat `updated` terbaru baris yang barusan saya simpan, supaya tidak dikira perubahan orang lain
  try {
    const j = await fetch(`${API}?action=list&kode=${encodeURIComponent(kode)}`).then(r => r.json());
    if (j.ok && SEEN) { ids.forEach(id => { const x = j.rows.find(r => r.id === id); if (x) SEEN[id] = x.updated; else delete SEEN[id]; delete FLAG[id]; }); saveFlags(); }
  } catch (e) {} finally { ids.forEach(id => PENDOWN.delete(id)); }
}
// nama mirip (sama kata-katanya / selisih ejaan kecil) dengan alumni yang sudah ada
const levNama = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; };
function namaMirip(nama) {
  const a = norm(nama); if (!a) return null; const ta = a.split(' '), seen = new Set();
  for (const r of S.rows) {
    const b = pn(r); if (!b || b === a || seen.has(b)) continue; seen.add(b);
    const tb = b.split(' '), [sm, lg] = ta.length <= tb.length ? [ta, tb] : [tb, ta];
    if ((sm.length >= 2 && sm.every(w => lg.includes(w))) || (Math.min(a.length, b.length) >= 6 && levNama(a, b) <= 2)) return r.nama;
  }
  return null;
}
const API = typeof API_URL !== 'undefined' ? API_URL : '';
let kode = localStorage.getItem('cpns-kode') || '', chain = Promise.resolve();
const dirty = new Set();
const DEL = new Set();   // id yang baru saya hapus: jangan dimunculkan lagi oleh pull (daftar dari server bisa terlambat/lama)
let denied = false;
const SYNC_IC = { '💾': ICON.save, '☁️': ICON.cloud, '🔒': ICON.lock, '⚠️': ICON.warn, '⏳': ICON.clock };
const setSync = t => {
  t = API ? (t || '') : '💾 Mode lokal (data hanya di browser ini)';
  const m = /^(💾|☁️|🔒|⚠️|⏳)\s*/.exec(t);
  $('#sync').innerHTML = (m ? SYNC_IC[m[1]] + ' ' : '') + esc(m ? t.slice(m[0].length) : t);
};
const slim = r => ({ id: r.id, nama: r.nama, inst: r.inst || '', jabatan: r.jabatan || '', kual: r.kual || '', place: r.place || '', jalur: r.jalur || '', key: r.key || '' });
function send(body, ids) {
  if (!API) return;
  ids.forEach(i => { dirty.add(i); PENDOWN.add(i); }); setSync('⏳ Menyimpan…');
  chain = chain.then(async () => {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, kode }) });
    const j = await r.json();
    if (!j.ok) { if (j.error === 'kode') { kode = ''; localStorage.removeItem('cpns-kode'); } throw new Error(j.error || 'gagal'); }
    ids.forEach(i => dirty.delete(i)); setSync('☁️ Tersimpan'); markOwn(ids);
  }).catch(e => { if (body.action === 'delete') DEL.delete(body.id); setSync('⚠️ Gagal menyimpan (' + e.message + ')'); });
}
const push = (...rs) => { rs.forEach(r => { r.updated = new Date().toISOString(); }); return send({ action: 'upsert', rows: rs.map(slim) }, rs.map(r => r.id)); };
const remove = id => { DEL.add(id); return send({ action: 'delete', id }, [id]); };
async function pull(first) {
  if (!API) return setSync();
  if (denied || ASK) return;
  try {
    const get = () => fetch(`${API}?action=list&kode=${encodeURIComponent(kode)}`).then(r => r.json());
    let j = await get();
    if (!j.ok && j.error === 'kode') {   // server meminta kode akses
      kode = (await ask({ title: 'Kode akses', msg: kode ? 'Kode akses salah. Masukkan lagi:' : 'Masukkan kode akses:', input: true, ok: 'Masuk' })) || '';
      if (!kode) { denied = true; return setSync('🔒 Kode akses diperlukan - muat ulang halaman'); }
      j = await get();
    }
    if (!j.ok) { kode = ''; localStorage.removeItem('cpns-kode'); return setSync('🔒 Kode akses salah - muat ulang halaman'); }
    localStorage.setItem('cpns-kode', kode);
    if (first === true && !j.rows.length && S.rows.length && await ask({ title: 'Google Sheet masih kosong', msg: `Unggah ${S.rows.length} alumni dari browser ini?`, ok: 'Unggah' })) { push(...S.rows); return; }
    DEL.forEach(id => { if (!j.rows.some(x => x.id === id) && !dirty.has(id)) DEL.delete(id); });   // server sudah tidak punya: aman
    j.rows = j.rows.filter(x => !DEL.has(x.id));
    const loc = new Map(S.rows.map(r => [r.id, r]));
    // penanda "Baru"/"Diubah": bandingkan nilai `updated` dari server dengan yang terakhir diketahui browser ini
    const awal = SEEN === null; if (awal) SEEN = {};
    let nb = 0, nd = 0; const ada = new Set(j.rows.map(x => x.id));
    j.rows.forEach(x => {
      if (dirty.has(x.id) || PENDOWN.has(x.id)) return;
      if (awal) { SEEN[x.id] = x.updated; return; }
      if (!(x.id in SEEN)) { if (!loc.has(x.id)) { FLAG[x.id] = 'baru'; nb++; } SEEN[x.id] = x.updated; }
      else if (SEEN[x.id] !== x.updated) { SEEN[x.id] = x.updated; if (FLAG[x.id] !== 'baru') FLAG[x.id] = 'diubah'; nd++; }
    });
    Object.keys(SEEN).forEach(id => { if (!ada.has(id) && !dirty.has(id) && !PENDOWN.has(id)) { delete SEEN[id]; delete FLAG[id]; } });
    saveFlags();
    const rows = j.rows.filter(r => !(dirty.has(r.id) && !loc.has(r.id))).map(r => dirty.has(r.id) ? loc.get(r.id) : r);
    S.rows.filter(r => dirty.has(r.id) && !j.rows.some(x => x.id === r.id)).forEach(r => rows.push(r));
    S.rows = rows;
    S.rows.forEach(r => { fixInst(r); if (r.key && !BY[r.key]) r.key = ''; if (!r.key) r.n = cands(r, '').length; });
    save(); setSync('☁️ Tersinkron');
    if (!(document.activeElement && document.activeElement.closest('#tb')) && dd.hidden) renderAll(); else paintFlags();   // jangan gambar ulang saat menu pilihan terbuka
    updateFlagUi(); if (nb || nd) notifyFlags(nb, nd);
  } catch (e) { setSync('⚠️ Tidak bisa terhubung ke Google Sheet'); }
}

/* ---------- event ---------- */
/* ---------- menu opsi baris (titik tiga): Tambah formasi lain / Hapus ---------- */
const RM = { id: null, btn: null };
const rm = document.createElement('div');
rm.id = 'rowmenu'; rm.hidden = true; rm.setAttribute('role', 'menu');
document.body.append(rm);
function closeRowMenu() { rm.hidden = true; if (RM.btn) RM.btn.setAttribute('aria-expanded', 'false'); RM.id = null; RM.btn = null; }
function openRowMenu(btn) {
  const r = rowOf(btn); if (!r) return;
  if (RM.btn === btn && !rm.hidden) return closeRowMenu();
  const multi = grp(r).length > 1;
  rm.innerHTML = `<button type="button" role="menuitem" data-act="madd">${ICON.add} Tambah formasi lain</button><button type="button" role="menuitem" data-act="mdel" class="danger">${ICON.del} ${multi ? 'Hapus pilihan ini' : 'Hapus alumni'}</button>`;
  RM.id = r.id; RM.btn = btn; btn.setAttribute('aria-expanded', 'true');
  rm.hidden = false;
  const b = btn.getBoundingClientRect(), w = rm.offsetWidth, h = rm.offsetHeight;
  const up = innerHeight - b.bottom < h + 12 && b.top > h + 12;
  rm.style.left = Math.max(8, Math.min(b.right - w, innerWidth - w - 8)) + 'px';
  rm.style.top = (up ? b.top - h - 4 : b.bottom + 4) + 'px';
  rm.querySelector('button').focus();
}
addEventListener('scroll', e => { if (!rm.hidden && !rm.contains(e.target)) closeRowMenu(); }, true);
addEventListener('resize', closeRowMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !rm.hidden) { const b = RM.btn; closeRowMenu(); if (b && b.isConnected) b.focus(); } });
document.addEventListener('click', async e => {
  if (!rm.hidden && !e.target.closest('#rowmenu,[data-act="menu"]')) closeRowMenu();
  const hit = e.target.closest('.peta .pd-hit');
  if (!hit) ptip.dataset.armed = '';
  else {   // HP: ketukan pertama menampilkan tooltip, ketukan kedua membuka formasi (atau daftar formasi kabupaten/kota)
    const id = hit.dataset.key || 'k:' + hit.dataset.kab;
    if (matchMedia('(pointer: coarse)').matches && ptip.dataset.armed !== id) { ptip.dataset.armed = id; return; }
    ptip.dataset.armed = ''; ptip.hidden = true;
    if (hit.dataset.kab) { PKHL = PKHL === hit.dataset.kab ? '' : hit.dataset.kab; return renderPeta(); }
    return gotoFormasi(hit.dataset.key);
  }
  const kb = e.target.closest('.peta path[data-kab]'); if (kb) { PKHL = PKHL === kb.dataset.kab ? '' : kb.dataset.kab; return renderPeta(); }
  const pv = e.target.closest('.peta path[data-prov]'); if (pv) { PETAHL = PETAHL === pv.dataset.prov ? '' : pv.dataset.prov; return renderPeta(); }
  const lg = e.target.closest('#logos [data-inst]'); if (lg) return gotoInstansi(lg.dataset.inst);
  const go = e.target.closest('[data-go]'); if (go) return gotoRow(go.dataset.go);
  const t = e.target.closest('[data-tab],[data-act]'); if (!t) return;
  if (t.dataset.tab) return tab(t.dataset.tab);
  const a = t.dataset.act;
  if (a === 'menu') return openRowMenu(t);
  const mr = a === 'madd' || a === 'mdel' ? S.rows.find(x => x.id === RM.id) : null;   // baris yang menu-nya dibuka
  if (a === 'madd' || a === 'mdel') { closeRowMenu(); if (!mr) return; }
  if (a === 'add' || a === 'madd') { const b = mr || rowOf(t), r = { id: uid(), nama: b.nama }; fill(r); S.rows.push(r); save(); push(r); renderAll(); const el = $(`#tb tr[data-id="${r.id}"] input[data-c=inst]`); if (el) el.focus(); }
  else if (a === 'edit') { const r = rowOf(t); OPENED.add(r.id); renderTable(); const el = $(`#tb tr[data-id="${r.id}"] input[data-c=inst]`); if (el) el.focus(); }
  else if (a === 'done') { const r = rowOf(t); if (document.activeElement) document.activeElement.blur(); OPENED.delete(r.id); renderTable(); }
  else if (a === 'del' || a === 'mdel') {
    const r = mr || rowOf(t), g = grp(r), n = g.indexOf(r) + 1;
    const yes = await ask(g.length > 1
      ? { title: 'Hapus pilihan formasi?', msg: `Pilihan ${n} milik ${r.nama} akan dihapus.`, ok: 'Hapus', danger: true }
      : { title: 'Hapus alumni?', msg: `${r.nama} akan dihapus dari daftar.`, ok: 'Hapus', danger: true });
    if (yes) {
      const idx = S.rows.indexOf(r); S.rows = S.rows.filter(x => x !== r); delete FLAG[r.id]; save(); remove(r.id); renderAll();
      toast(g.length > 1 ? `Pilihan ${n} milik ${r.nama} dihapus` : `${r.nama} dihapus`, [['Urungkan', () => { DEL.delete(r.id); S.rows.splice(Math.min(idx, S.rows.length), 0, r); save(); push(r); renderAll(); }]], 10000);
    }
  }
  else if (a === 'csv') csv();
  else if (a === 'xlsx') excel();
  else if (a === 'petapng') petaPng();
  else if (a === 'pz') { const sv = $('#peta svg'), v = pview(); if (t.dataset.v === 'reset') petaRegion(sv, ''); else petaZoomAt(sv, t.dataset.v === 'in' ? 1.6 : 1 / 1.6, v.x + v.w / 2, v.y + v.h / 2); }
  else if (a === 'preg') petaRegion($('#peta svg'), t.dataset.v);
  else if (a === 'seen') clearFlag(t.closest('tr').dataset.id);
  else if (a === 'rankall') { PRANKALL = !PRANKALL; renderPeta(); }
  else if (a === 'pkab') { PKAB = t.dataset.v === '1'; PKHL = ''; try { localStorage.setItem('cpns-petakab', PKAB ? '1' : '0'); } catch (x) {} renderPeta(); }
  else if (a === 'kabhl') { PKHL = PKHL === t.dataset.v ? '' : t.dataset.v; renderPeta(); }
  else if (a === 'gotof') gotoFormasi(t.dataset.v);
  else if (a === 'pethl') { PETAHL = PETAHL === t.dataset.v ? '' : t.dataset.v; renderPeta(); }
  else if (a === 'clearonly') { F.only = ''; F.limit = 50; renderList(); }
  else if (a === 'petadoc') { PETADOC = t.dataset.v === '1'; try { localStorage.setItem('cpns-petadoc', PETADOC ? '1' : '0'); } catch (x) {} renderPeta(); }
});
document.addEventListener('dblclick', e => {   // klik ganda pada baris terkunci = buka kunci
  const tr = e.target.closest && e.target.closest('#tb tr.lk'); if (!tr || e.target.closest('button')) return;
  const r = S.rows.find(x => x.id === tr.dataset.id); if (!r) return;
  OPENED.add(r.id); renderTable();
});
document.addEventListener('change', e => {
  const i = e.target.closest('input[data-c]'); if (!i) return;
  const r = rowOf(i), c = i.dataset.c, v = i.value.trim();
  if (c === 'nama') { if (!v) { i.value = r.nama; return; } const g = grp(r); g.forEach(x => x.nama = v); push(...g.filter(x => x !== r)); }
  else if (!v) { r[c] = ''; HOLD[r.id] = c; }   // "Kosongkan kolom ini": kolom tetap kosong walau kolom lain hanya cocok dengan satu nilai
  else if (opts(r, c).includes(v)) r[c] = v;
  else if (opts({ nama: r.nama }, c).includes(v)) {   // nilai sah tapi tidak cocok dengan kolom lain: ganti, lalu pertahankan kolom lain yang masih cocok dan kosongkan sisanya
    const t = { nama: r.nama, [c]: v };
    for (const k of COLS) if (k !== c && r[k] && opts(t, k).includes(r[k])) t[k] = r[k];
    COLS.forEach(k => r[k] = t[k] || '');
    r.key = ''; r.n = undefined;
    $$('#tb tr[data-id="' + r.id + '"] input[data-c]').forEach(x => { if (x.dataset.c !== 'nama') x.value = r[x.dataset.c] || ''; });
  }
  else { r[c] = ''; i.value = ''; i.placeholder = 'pilih dari daftar yang muncul'; }
  if (v && HOLD[r.id] === c) delete HOLD[r.id];
  if (c !== 'nama') fill(r);
  save(); push(r); syncAll(); i.value = r[c] || ''; if (c === 'nama') renderAll();
});
/* Pesan validasi kolom nama dalam Bahasa Indonesia (menggantikan pesan bawaan browser, termasuk tooltip saat hover). */
const syncNn = () => $('#nn').setCustomValidity($('#nn').value.trim() ? '' : 'Silakan isi kolom ini.');
$('#nn').addEventListener('input', syncNn); syncNn();
$('#addf').addEventListener('submit', async e => {
  e.preventDefault();
  const r = { id: uid(), nama: $('#nn').value.trim() }; if (!r.nama) return;
  let ada = grp(r), sama = false;
  if (!ada.length) {   // belum ada nama persis sama: cek yang mirip (mis. "Yunus Iman" vs "Yunus Iman Katabba")
    const m = namaMirip(r.nama);
    if (m && await ask({ title: 'Nama mirip alumni lain', msg: `“${r.nama}” mirip dengan “${m}” yang sudah ada di daftar.\n\nApakah ini orang yang sama? Kalau ya, ini akan ditambahkan sebagai pilihan formasi berikutnya milik “${m}”.`, ok: 'Orang yang sama', cancel: 'Orang berbeda' })) { r.nama = m; ada = grp(r); sama = true; }
  }
  if (ada.length && !sama && !(await ask({ title: 'Nama sudah ada', msg: `“${ada[0].nama}” sudah ada di daftar.\nTambahkan sebagai pilihan formasi ke-${ada.length + 1} untuk alumni yang sama?\n\nJika ini orang berbeda, tambahkan pembeda pada nama.`, ok: 'Tambahkan' }))) return;
  fill(r); S.rows.push(r); save(); push(r); $('#nn').value = ''; syncNn();
  renderAll();
});
$('#more').onclick = () => { F.limit += 50; renderList(); };
[['#fq', 'q'], ['#finst', 'inst'], ['#fjenis', 'jenis'], ['#fjenjang', 'jenjang'], ['#fjalur', 'jalur']].forEach(([s, k]) =>
  $(s).addEventListener(k === 'q' ? 'input' : 'change', e => {
    F[k] = e.target.value; F.limit = 50; F.only = ''; renderList();
    if (k === 'inst') { const h = hashFor('formasi', F.inst); if (location.hash !== h) history.pushState(null, '', location.pathname + location.search + h); }   // URL ikut filter instansi
  }));
load();
route();

// Animasi latar header: simbol & rumus statistika melayang pelan. Dimatikan otomatis bila pengguna memilih "kurangi gerakan".
(function mathBg() {
  const hd = document.querySelector('header');
  if (!hd || hd.querySelector('.mathbg') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const T = ['Σ', 'π', 'μ', 'σ²', 'x̄', '∫', 'β', 'α', '√n', '±', '≈', 'χ²', 'ρ', 'λ', 'θ̂', 'H₀', 'p < 0,05', 'r = 0,87', 'z = (x−μ)/σ', 'N(μ, σ²)', 'E[X]', 'Var(X)', 'Σ(xᵢ−x̄)²', 'ŷ = a + bx', 'P(A|B)', 'R²', '∂', '∞', 'Δ', 'ε'];
  const box = document.createElement('div'); box.className = 'mathbg'; box.setAttribute('aria-hidden', 'true');
  const n = innerWidth < 640 ? 12 : 22, rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'), t = T[i % T.length], dur = rnd(22, 40);
    s.textContent = t;
    s.style.cssText = `--x:${((i + rnd(0.1, 0.9)) / n * 100).toFixed(1)}%;--s:${t.length > 3 ? rnd(13, 17).toFixed(0) : rnd(22, 38).toFixed(0)}px;--d:${dur.toFixed(1)}s;--dl:${(-rnd(0, dur)).toFixed(1)}s;--o:${rnd(0.1, 0.2).toFixed(2)};--dx:${rnd(-40, 40).toFixed(0)}px;--dy:-${(hd.offsetHeight + 80)}px;--r0:${rnd(-15, 15).toFixed(0)}deg;--r1:${rnd(-25, 25).toFixed(0)}deg`;
    box.appendChild(s);
  }
  hd.insertBefore(box, hd.firstChild);
})();
document.addEventListener('focusin', e => { const tr = e.target.closest && e.target.closest('#tb tr.flagged'); if (tr) clearFlag(tr.dataset.id); });   // mulai mengedit baris = dianggap sudah dilihat
updateFlagUi();
